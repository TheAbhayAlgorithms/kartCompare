import { z } from "zod";
import {
  type AdapterExecutionStatus,
  type AggregatedSearchResponse,
  type Offer,
  OfferSchema,
  type SourceAdapter,
} from "./types";

export const DEFAULT_ADAPTER_TIMEOUT_MS = 8000;

class AdapterTimeoutError extends Error {
  constructor(adapterName: string, timeoutMs: number) {
    super(`${adapterName} timed out after ${timeoutMs}ms`);
    this.name = "AdapterTimeoutError";
  }
}

async function runSingleAdapter(
  adapter: SourceAdapter,
  query: string,
  timeoutMs: number
): Promise<{ status: AdapterExecutionStatus; offers: Offer[] }> {
  if (!adapter.isEnabled()) {
    return {
      status: {
        id: adapter.id,
        name: adapter.name,
        status: "disabled",
        offerCount: 0,
        durationMs: 0,
        error: adapter.getStatusReason ? adapter.getStatusReason() : "Adapter is disabled",
      },
      offers: [],
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new AdapterTimeoutError(adapter.name, timeoutMs));
    }, timeoutMs);
  });

  try {
    const rawOffers = await Promise.race([
      adapter.search(query, controller.signal),
      timeoutPromise,
    ]);
    const parsed = z.array(OfferSchema).safeParse(rawOffers);
    const durationMs = Date.now() - startedAt;

    if (!parsed.success) {
      return {
        status: {
          id: adapter.id,
          name: adapter.name,
          status: "error",
          offerCount: 0,
          durationMs,
          error: "Adapter returned invalid offer schema",
        },
        offers: [],
      };
    }

    return {
      status: {
        id: adapter.id,
        name: adapter.name,
        status: "ok",
        offerCount: parsed.data.length,
        durationMs,
        error: null,
      },
      offers: parsed.data,
    };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const isTimeout = err instanceof AdapterTimeoutError;
    const message = err instanceof Error ? err.message : "Unknown adapter failure";

    return {
      status: {
        id: adapter.id,
        name: adapter.name,
        status: isTimeout ? "timeout" : "error",
        offerCount: 0,
        durationMs,
        error: message,
      },
      offers: [],
    };
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export async function aggregateSearch(
  query: string,
  adapters: SourceAdapter[],
  options?: { timeoutMs?: number }
): Promise<AggregatedSearchResponse> {
  const timeoutMs = options?.timeoutMs ?? DEFAULT_ADAPTER_TIMEOUT_MS;
  const results = await Promise.all(
    adapters.map((adapter) => runSingleAdapter(adapter, query, timeoutMs))
  );

  const offers: Offer[] = [];
  const sources: AdapterExecutionStatus[] = [];
  const failedSources: string[] = [];

  for (const result of results) {
    sources.push(result.status);
    if (result.status.status === "error" || result.status.status === "timeout") {
      failedSources.push(result.status.name);
    } else if (result.status.status === "ok") {
      offers.push(...result.offers);
    }
  }

  const isDemo = results.some((r) => r.status.id === "demo" && r.status.status === "ok");

  return {
    query,
    offers,
    sources,
    failedSources,
    isDemo,
  };
}
