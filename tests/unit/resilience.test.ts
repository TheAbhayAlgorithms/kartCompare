import { afterEach, describe, expect, it, vi } from "vitest";
import { runCachedSearch } from "@/lib/cache/search-cache";
import { prisma } from "@/lib/db";
import * as budget from "@/lib/quota/budget";
import type { Offer, SourceAdapter } from "@/lib/sources/types";

const CACHED_OFFER: Offer = {
  id: "res-cached-1",
  sourceId: "serpapi-shopping",
  storeName: "Example Store",
  title: "boAt Airdopes 141",
  brand: "boAt",
  model: "Airdopes 141",
  variant: "Black",
  gtin: null,
  priceINR: 129900,
  mrpINR: 449000,
  deliveryFeeINR: 0,
  inStock: true,
  url: "https://www.amazon.in/dp/B001",
  imageUrl: null,
  checkedAt: "2026-12-17T06:00:00.000Z",
};

describe("resilience: outages, timeouts, empty results, and exhausted quota", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("handles source outage (HTTP 500 / thrown error) gracefully without crashing", async () => {
    const failingAdapter: SourceAdapter = {
      id: "outage-source",
      name: "Outage Source",
      isEnabled: () => true,
      search: async () => {
        throw new Error("500 Internal Server Error");
      },
    };

    const res = await runCachedSearch(`resilience-outage-${Date.now()}`, {
      adapters: [failingAdapter],
    });
    expect(res.offers).toHaveLength(0);
    expect(res.failedSources).toContain("Outage Source");
  });

  it("handles empty results cleanly", async () => {
    const emptyAdapter: SourceAdapter = {
      id: "empty-source",
      name: "Empty Source",
      isEnabled: () => true,
      search: async () => [],
    };

    const res = await runCachedSearch(`resilience-empty-${Date.now()}`, {
      adapters: [emptyAdapter],
    });
    expect(res.offers).toHaveLength(0);
    expect(res.failedSources).toHaveLength(0);
  });

  it("serves expired cached results with real age when credit quota is exhausted", async () => {
    const query = `resilience-quota-${Date.now()}`;
    const oldCheckedAt = new Date(Date.now() - 4 * 60 * 60 * 1000); // 4h ago (expired)

    await prisma.searchCache.create({
      data: {
        normalizedQuery: query,
        sourceId: "aggregated",
        payloadJson: JSON.stringify({
          query,
          offers: [CACHED_OFFER],
          sources: [],
          failedSources: [],
          isDemo: false,
        }),
        checkedAt: oldCheckedAt,
        expiresAt: new Date(Date.now() - 60 * 60 * 1000), // expired 1h ago
      },
    });

    vi.spyOn(budget, "getBudgetStatus").mockResolvedValueOnce({
      dailyUsed: 15,
      dailyLimit: 15,
      monthlyUsed: 15,
      monthlyLimit: 250,
      exhausted: true,
    });

    const serpSpy = vi.fn(async () => []);
    const serpAdapter: SourceAdapter = {
      id: "serpapi-shopping",
      name: "Google Shopping (SerpApi)",
      isEnabled: () => true,
      search: serpSpy,
    };

    const res = await runCachedSearch(query, { adapters: [serpAdapter] });
    expect(serpSpy).not.toHaveBeenCalled();
    expect(res.quotaExhausted).toBe(true);
    expect(res.fromCache).toBe(true);
    expect(res.cacheAgeMinutes).toBeGreaterThanOrEqual(239);
    expect(res.offers).toHaveLength(1);

    await prisma.searchCache.deleteMany({ where: { normalizedQuery: query } });
  });
});
