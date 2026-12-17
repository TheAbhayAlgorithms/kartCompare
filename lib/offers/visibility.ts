import { z } from "zod";
import { prisma } from "@/lib/db";
import type { Offer } from "@/lib/sources/types";

const HIDDEN_STORES_QUERY_KEY = "__hidden_stores__";
const HIDDEN_STORES_SOURCE_ID = "__moderation__";

export function getMaxOfferAgeMs(): number {
  const raw = Number.parseFloat(process.env.MAX_OFFER_AGE_HOURS ?? "24");
  const hours = Number.isFinite(raw) && raw > 0 ? raw : 24;
  return hours * 60 * 60 * 1000;
}

export function isOfferFresh(checkedAtIso: string, nowMs: number = Date.now()): boolean {
  const ts = Date.parse(checkedAtIso);
  if (Number.isNaN(ts)) return false;
  return nowMs - ts <= getMaxOfferAgeMs();
}

export async function getHiddenStoreNames(): Promise<string[]> {
  try {
    const row = await prisma.searchCache.findUnique({
      where: {
        normalizedQuery_sourceId: {
          normalizedQuery: HIDDEN_STORES_QUERY_KEY,
          sourceId: HIDDEN_STORES_SOURCE_ID,
        },
      },
    });
    if (!row) return [];
    const parsed = z.array(z.string()).safeParse(JSON.parse(row.payloadJson));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export async function setStoreHidden(storeName: string, hide: boolean): Promise<void> {
  const normalized = storeName.trim();
  if (!normalized) return;
  const current = new Set(await getHiddenStoreNames());
  if (hide) {
    current.add(normalized);
  } else {
    current.delete(normalized);
  }
  const now = new Date();
  await prisma.searchCache.upsert({
    where: {
      normalizedQuery_sourceId: {
        normalizedQuery: HIDDEN_STORES_QUERY_KEY,
        sourceId: HIDDEN_STORES_SOURCE_ID,
      },
    },
    update: {
      payloadJson: JSON.stringify(Array.from(current)),
      checkedAt: now,
      expiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
    },
    create: {
      normalizedQuery: HIDDEN_STORES_QUERY_KEY,
      sourceId: HIDDEN_STORES_SOURCE_ID,
      payloadJson: JSON.stringify(Array.from(current)),
      checkedAt: now,
      expiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.offer.updateMany({
    where: { storeName: normalized },
    data: { hidden: hide },
  });
}

export async function filterVisibleOffers(
  offers: Offer[],
  nowMs: number = Date.now()
): Promise<Offer[]> {
  if (offers.length === 0) return [];

  const freshOffers = offers.filter((o) => isOfferFresh(o.checkedAt, nowMs));
  if (freshOffers.length === 0) return [];

  const ids = freshOffers.map((o) => o.id);
  const [hiddenOfferRows, hiddenStores] = await Promise.all([
    prisma.offer.findMany({
      where: { id: { in: ids }, hidden: true },
      select: { id: true },
    }),
    getHiddenStoreNames(),
  ]);

  const hiddenIds = new Set(hiddenOfferRows.map((r) => r.id));
  const hiddenStoreSet = new Set(hiddenStores.map((s) => s.toLowerCase()));

  return freshOffers.filter(
    (o) => !hiddenIds.has(o.id) && !hiddenStoreSet.has(o.storeName.toLowerCase())
  );
}
