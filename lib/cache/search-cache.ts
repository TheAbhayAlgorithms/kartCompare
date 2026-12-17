import { prisma } from "@/lib/db";
import { emitMonitoringAlert } from "@/lib/monitoring/alerts";
import { saveOffersForRedirect } from "@/lib/offers/store";
import { getBudgetStatus, recordSerpApiCreditUsed } from "@/lib/quota/budget";
import { aggregateSearch } from "@/lib/sources/aggregator";
import { getRegisteredAdapters } from "@/lib/sources/registry";
import {
  type AggregatedSearchResponse,
  AggregatedSearchResponseSchema,
  type SourceAdapter,
} from "@/lib/sources/types";

export const DEFAULT_CACHE_TTL_MS = 3 * 60 * 60 * 1000; // 3 hours
export const REFRESH_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
const CACHE_SOURCE_ID = "aggregated";

export interface CachedSearchResult extends AggregatedSearchResponse {
  normalizedQuery: string;
  checkedAt: string;
  fromCache: boolean;
  cacheAgeMinutes: number;
  cooldownRemainingSeconds: number;
  quotaExhausted: boolean;
}

export function normalizeSearchQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

const inFlightSearches = new Map<string, Promise<CachedSearchResult>>();

export async function runCachedSearch(
  rawQuery: string,
  options?: {
    refresh?: boolean;
    adapters?: SourceAdapter[];
    ttlMs?: number;
    cooldownMs?: number;
  }
): Promise<CachedSearchResult> {
  const normalizedQuery = normalizeSearchQuery(rawQuery);
  const refresh = options?.refresh === true;
  const inflightKey = `${normalizedQuery}::${refresh ? "refresh" : "normal"}`;

  const existingInflight = inFlightSearches.get(inflightKey);
  if (existingInflight) {
    return existingInflight;
  }

  const promise = executeCachedSearch(rawQuery, normalizedQuery, options).finally(() => {
    inFlightSearches.delete(inflightKey);
  });

  inFlightSearches.set(inflightKey, promise);
  return promise;
}

async function executeCachedSearch(
  rawQuery: string,
  normalizedQuery: string,
  options?: {
    refresh?: boolean;
    adapters?: SourceAdapter[];
    ttlMs?: number;
    cooldownMs?: number;
  }
): Promise<CachedSearchResult> {
  const ttlMs = options?.ttlMs ?? DEFAULT_CACHE_TTL_MS;
  const cooldownMs = options?.cooldownMs ?? REFRESH_COOLDOWN_MS;
  const now = new Date();
  const nowMs = now.getTime();

  const cachedRow = await prisma.searchCache.findUnique({
    where: {
      normalizedQuery_sourceId: {
        normalizedQuery,
        sourceId: CACHE_SOURCE_ID,
      },
    },
  });

  let parsedCached: AggregatedSearchResponse | null = null;
  if (cachedRow) {
    const check = AggregatedSearchResponseSchema.safeParse(JSON.parse(cachedRow.payloadJson));
    if (check.success) {
      parsedCached = check.data;
    }
  }

  if (cachedRow && parsedCached) {
    const ageMs = Math.max(0, nowMs - cachedRow.checkedAt.getTime());
    const ageMinutes = Math.floor(ageMs / 60000);
    const isFresh = cachedRow.expiresAt.getTime() > nowMs;
    const cooldownRemainingMs = Math.max(0, cooldownMs - ageMs);

    // Normal hit if fresh; or refresh hit if still inside cooldown
    if (isFresh && (!options?.refresh || cooldownRemainingMs > 0)) {
      return {
        ...parsedCached,
        normalizedQuery,
        checkedAt: cachedRow.checkedAt.toISOString(),
        fromCache: true,
        cacheAgeMinutes: ageMinutes,
        cooldownRemainingSeconds: Math.ceil(cooldownRemainingMs / 1000),
        quotaExhausted: false,
      };
    }
  }

  // Check SerpApi daily/monthly credit budget before calling live paid adapters
  const adapters = options?.adapters ?? getRegisteredAdapters();
  const budget = await getBudgetStatus(now);
  const serpAdapter = adapters.find((a) => a.id === "serpapi-shopping" && a.isEnabled());

  if (serpAdapter && budget.exhausted) {
    if (cachedRow && parsedCached) {
      const ageMs = Math.max(0, nowMs - cachedRow.checkedAt.getTime());
      return {
        ...parsedCached,
        normalizedQuery,
        checkedAt: cachedRow.checkedAt.toISOString(),
        fromCache: true,
        cacheAgeMinutes: Math.floor(ageMs / 60000),
        cooldownRemainingSeconds: 0,
        quotaExhausted: true,
      };
    }

    // No cached data and quota exhausted: run only non-SerpApi adapters (never invent results)
    const nonQuotaAdapters = adapters.filter((a) => a.id !== "serpapi-shopping");
    const fallbackResult = await aggregateSearch(rawQuery.trim(), nonQuotaAdapters);
    return {
      ...fallbackResult,
      normalizedQuery,
      checkedAt: now.toISOString(),
      fromCache: false,
      cacheAgeMinutes: 0,
      cooldownRemainingSeconds: 0,
      quotaExhausted: true,
    };
  }

  const aggregated = await aggregateSearch(rawQuery.trim(), adapters);
  await saveOffersForRedirect(aggregated.offers);

  if (aggregated.failedSources.length > 0) {
    void emitMonitoringAlert("source_failure", "One or more source adapters failed", {
      failedSources: aggregated.failedSources.join(", "),
    });
  }

  // Record credit if SerpApi actually ran
  const serpStatus = aggregated.sources.find((s) => s.id === "serpapi-shopping");
  if (serpStatus && serpStatus.status !== "disabled") {
    await recordSerpApiCreditUsed(1, now);
    const updatedBudget = await getBudgetStatus(now);
    const dailyRemaining = updatedBudget.dailyLimit - updatedBudget.dailyUsed;
    const monthlyRemaining = updatedBudget.monthlyLimit - updatedBudget.monthlyUsed;
    if (
      dailyRemaining <= Math.ceil(updatedBudget.dailyLimit * 0.2) ||
      monthlyRemaining <= Math.ceil(updatedBudget.monthlyLimit * 0.2)
    ) {
      void emitMonitoringAlert("low_credits", "SerpApi credit budget is running low", {
        dailyRemaining,
        monthlyRemaining,
      });
    }
  }

  // Cache only if at least one adapter succeeded or returned valid empty results without total failure
  const allErrored =
    aggregated.offers.length === 0 &&
    aggregated.failedSources.length > 0 &&
    aggregated.sources.every((s) => s.status !== "ok");

  if (!allErrored) {
    const expiresAt = new Date(nowMs + ttlMs);
    await prisma.searchCache.upsert({
      where: {
        normalizedQuery_sourceId: {
          normalizedQuery,
          sourceId: CACHE_SOURCE_ID,
        },
      },
      update: {
        payloadJson: JSON.stringify(aggregated),
        checkedAt: now,
        expiresAt,
      },
      create: {
        normalizedQuery,
        sourceId: CACHE_SOURCE_ID,
        payloadJson: JSON.stringify(aggregated),
        checkedAt: now,
        expiresAt,
      },
    });
  }

  return {
    ...aggregated,
    normalizedQuery,
    checkedAt: now.toISOString(),
    fromCache: false,
    cacheAgeMinutes: 0,
    cooldownRemainingSeconds: Math.ceil(cooldownMs / 1000),
    quotaExhausted: false,
  };
}
