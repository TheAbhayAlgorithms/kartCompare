import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as searchGet } from "@/app/api/search/route";
import { aggregateSearch } from "@/lib/sources/aggregator";
import type { Offer, SourceAdapter } from "@/lib/sources/types";

const VALID_OFFER: Offer = {
  id: "test-1",
  sourceId: "good-source",
  storeName: "TestStore",
  title: "Test Headphones",
  brand: "TestBrand",
  model: "T1",
  variant: "Black",
  gtin: null,
  priceINR: 199900,
  mrpINR: 299900,
  deliveryFeeINR: 0,
  inStock: true,
  url: "https://example.com/product",
  imageUrl: null,
  checkedAt: "2026-12-17T06:30:00.000Z",
};

describe("aggregateSearch", () => {
  it("runs adapters in parallel and isolates failures, timeouts, and invalid schemas", async () => {
    const goodAdapter: SourceAdapter = {
      id: "good-source",
      name: "Good Source",
      isEnabled: () => true,
      search: async () => [VALID_OFFER],
    };

    const throwingAdapter: SourceAdapter = {
      id: "bad-source",
      name: "Bad Source",
      isEnabled: () => true,
      search: async () => {
        throw new Error("Network failure");
      },
    };

    const slowAdapter: SourceAdapter = {
      id: "slow-source",
      name: "Slow Source",
      isEnabled: () => true,
      search: async (_q, signal) =>
        new Promise((resolve) => {
          const timer = setTimeout(() => resolve([]), 500);
          signal?.addEventListener("abort", () => clearTimeout(timer));
        }),
    };

    const invalidAdapter: SourceAdapter = {
      id: "invalid-source",
      name: "Invalid Source",
      isEnabled: () => true,
      search: async () =>
        [
          {
            ...VALID_OFFER,
            priceINR: -100, // invalid negative paise
          },
        ] as Offer[],
    };

    const disabledAdapter: SourceAdapter = {
      id: "disabled-source",
      name: "Disabled Source",
      isEnabled: () => false,
      search: async () => [VALID_OFFER],
    };

    const result = await aggregateSearch(
      "headphones",
      [goodAdapter, throwingAdapter, slowAdapter, invalidAdapter, disabledAdapter],
      { timeoutMs: 50 }
    );

    expect(result.offers).toHaveLength(1);
    expect(result.offers[0]?.id).toBe("test-1");
    expect(result.failedSources).toEqual(["Bad Source", "Slow Source", "Invalid Source"]);
    expect(result.sources.find((s) => s.id === "slow-source")?.status).toBe("timeout");
    expect(result.sources.find((s) => s.id === "disabled-source")?.status).toBe("disabled");
  });
});

describe("GET /api/search", () => {
  it("returns 400 for queries shorter than 2 characters", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?q=a");
    const res = await searchGet(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Invalid search query");
  });

  it("returns 200 and offers for a valid query", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?q=headphones");
    const res = await searchGet(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.query).toBe("headphones");
    expect(body.offers.length).toBeGreaterThanOrEqual(3);
  });
});
