import { beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeSearchQuery, runCachedSearch } from "@/lib/cache/search-cache";
import { prisma } from "@/lib/db";
import { SaltedIpRateLimiter } from "@/lib/security/rate-limit";
import type { Offer, SourceAdapter } from "@/lib/sources/types";

const SAMPLE_OFFER: Offer = {
  id: "cache-test-1",
  sourceId: "test-adapter",
  storeName: "TestStore",
  title: "Cached Headphones",
  brand: "Test",
  model: "C1",
  variant: "Black",
  gtin: null,
  priceINR: 199900,
  mrpINR: 249900,
  deliveryFeeINR: 0,
  inStock: true,
  url: "https://www.amazon.in/dp/B001",
  imageUrl: null,
  checkedAt: "2026-12-17T06:30:00.000Z",
};

describe("SaltedIpRateLimiter", () => {
  it("hashes IP with a short-lived salt and enforces rate limits", () => {
    const limiter = new SaltedIpRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    const baseNow = Date.now();
    const h1 = limiter.hashClientIp("203.0.113.5", baseNow);
    expect(h1).not.toContain("203.0.113.5");
    expect(h1).toHaveLength(64);

    // Same IP within same salt hour produces same hash
    expect(limiter.hashClientIp("203.0.113.5", baseNow + 1000)).toBe(h1);
    // After 1-hour salt rotation, hash changes
    expect(limiter.hashClientIp("203.0.113.5", baseNow + 60 * 60 * 1000 + 1)).not.toBe(h1);

    expect(limiter.check("203.0.113.5", baseNow + 2000).allowed).toBe(true);
    expect(limiter.check("203.0.113.5", baseNow + 2001).allowed).toBe(true);
    const blocked = limiter.check("203.0.113.5", baseNow + 2002);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});

describe("normalizeSearchQuery", () => {
  it("trims, lowercases, and collapses spaces", () => {
    expect(normalizeSearchQuery("  boAt   Airdopes  141 ")).toBe("boat airdopes 141");
  });
});

describe("runCachedSearch", () => {
  beforeEach(async () => {
    await prisma.searchCache.deleteMany({
      where: { normalizedQuery: { startsWith: "unit-cache-" } },
    });
  });

  it("caches results and serves repeat queries without calling adapters again", async () => {
    const searchSpy = vi.fn(async () => [SAMPLE_OFFER]);
    const adapter: SourceAdapter = {
      id: "test-adapter",
      name: "Test Adapter",
      isEnabled: () => true,
      search: searchSpy,
    };

    const first = await runCachedSearch("  Unit-Cache-One ", { adapters: [adapter] });
    expect(first.fromCache).toBe(false);
    expect(first.offers).toHaveLength(1);
    expect(searchSpy).toHaveBeenCalledTimes(1);

    const second = await runCachedSearch("unit-cache-one", { adapters: [adapter] });
    expect(second.fromCache).toBe(true);
    expect(second.checkedAt).toBe(first.checkedAt);
    expect(searchSpy).toHaveBeenCalledTimes(1);
  });

  it("combines identical in-flight searches into a single adapter call", async () => {
    let resolveSearch!: (offers: Offer[]) => void;
    const searchSpy = vi.fn(
      () =>
        new Promise<Offer[]>((resolve) => {
          resolveSearch = resolve;
        })
    );
    const adapter: SourceAdapter = {
      id: "test-adapter",
      name: "Test Adapter",
      isEnabled: () => true,
      search: searchSpy,
    };

    const p1 = runCachedSearch("unit-cache-inflight", { adapters: [adapter] });
    const p2 = runCachedSearch("unit-cache-inflight", { adapters: [adapter] });

    // Allow microtasks to invoke adapter.search once
    await new Promise((r) => setTimeout(r, 10));
    expect(searchSpy).toHaveBeenCalledTimes(1);

    resolveSearch([SAMPLE_OFFER]);
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1.offers).toHaveLength(1);
    expect(r2.offers).toHaveLength(1);
  });

  it("respects refresh cooldown before bypassing cache", async () => {
    const searchSpy = vi.fn(async () => [SAMPLE_OFFER]);
    const adapter: SourceAdapter = {
      id: "test-adapter",
      name: "Test Adapter",
      isEnabled: () => true,
      search: searchSpy,
    };

    await runCachedSearch("unit-cache-cooldown", { adapters: [adapter], cooldownMs: 60_000 });
    expect(searchSpy).toHaveBeenCalledTimes(1);

    // Refresh inside cooldown still returns cached result
    const duringCooldown = await runCachedSearch("unit-cache-cooldown", {
      refresh: true,
      adapters: [adapter],
      cooldownMs: 60_000,
    });
    expect(duringCooldown.fromCache).toBe(true);
    expect(duringCooldown.cooldownRemainingSeconds).toBeGreaterThan(0);
    expect(searchSpy).toHaveBeenCalledTimes(1);
  });
});
