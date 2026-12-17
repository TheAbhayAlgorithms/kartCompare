import { afterEach, describe, expect, it, vi } from "vitest";
import { filterAndSortOffers } from "@/components/SearchResultsClient";
import {
  formatAvailability,
  formatCheckedAtIST,
  formatDeliveryFee,
  formatINRFromPaise,
} from "@/lib/format";
import { DemoAdapter, isDemoModeEnabled } from "@/lib/sources/demo-adapter";

describe("format utilities", () => {
  it("formats INR from paise and handles null as not known", () => {
    expect(formatINRFromPaise(249900)).toBe("₹2,499");
    expect(formatINRFromPaise(null)).toBe("not known");
  });

  it("formats delivery fee as Free, INR, or not known", () => {
    expect(formatDeliveryFee(0)).toBe("Free");
    expect(formatDeliveryFee(4900)).toBe("₹49");
    expect(formatDeliveryFee(null)).toBe("not known");
  });

  it("formats availability as In stock, Out of stock, or not known", () => {
    expect(formatAvailability(true)).toBe("In stock");
    expect(formatAvailability(false)).toBe("Out of stock");
    expect(formatAvailability(null)).toBe("not known");
  });

  it("formats timestamp in IST", () => {
    const formatted = formatCheckedAtIST("2026-12-17T06:30:00.000Z");
    expect(formatted).toContain("IST");
    expect(formatted).toContain("2026");
  });
});

describe("DemoAdapter & production guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is impossible to enable demo mode in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isDemoModeEnabled()).toBe(false);
    const adapter = new DemoAdapter();
    expect(adapter.isEnabled()).toBe(false);
    expect(await adapter.search("headphones")).toEqual([]);
  });

  it("returns matching offers and simulates error in dev/test", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const adapter = new DemoAdapter();
    expect(adapter.isEnabled()).toBe(true);

    const hp = await adapter.search("headphones");
    expect(hp.length).toBeGreaterThanOrEqual(3);

    await expect(adapter.search("demo error")).rejects.toThrow();

    const empty = await adapter.search("nonexistent xyz");
    expect(empty).toHaveLength(0);
  });

  it("filters and sorts offers accurately", async () => {
    const adapter = new DemoAdapter();
    const offers = await adapter.search("headphones");

    const asc = filterAndSortOffers(offers, "all", "all", "price-asc");
    expect(asc[0]!.priceINR).toBeLessThanOrEqual(asc[1]!.priceINR);

    const desc = filterAndSortOffers(offers, "all", "all", "price-desc");
    expect(desc[0]!.priceINR).toBeGreaterThanOrEqual(desc[1]!.priceINR);

    const inStockOnly = filterAndSortOffers(offers, "all", "in-stock", "price-asc");
    expect(inStockOnly.every((o) => o.inStock === true)).toBe(true);

    const bazaarOnly = filterAndSortOffers(offers, "BazaarOne", "all", "price-asc");
    expect(bazaarOnly).toHaveLength(1);
    expect(bazaarOnly[0]!.storeName).toBe("BazaarOne");
  });
});
