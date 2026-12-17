import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemoModeEnabled, searchDemoCatalog } from "@/lib/demo-data";
import {
  formatAvailability,
  formatCheckedAtIST,
  formatDeliveryFee,
  formatINRFromPaise,
} from "@/lib/format";
import { filterAndSortOffers } from "@/components/SearchResultsClient";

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

describe("demo catalog & production guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is impossible to enable demo mode in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isDemoModeEnabled()).toBe(false);
    const res = searchDemoCatalog("demo headphones");
    expect(res.isDemo).toBe(false);
    expect(res.products).toHaveLength(0);
    expect(res.error).toBeTruthy();
  });

  it("returns matching products, partial, error, and empty states in dev", () => {
    vi.stubEnv("NODE_ENV", "test");
    expect(isDemoModeEnabled()).toBe(true);

    const hp = searchDemoCatalog("demo headphones");
    expect(hp.products).toHaveLength(1);
    expect(hp.products[0]?.offers.length).toBeGreaterThanOrEqual(3);

    const partial = searchDemoCatalog("demo partial");
    expect(partial.failedSources.length).toBeGreaterThan(0);
    expect(partial.products).toHaveLength(1);

    const err = searchDemoCatalog("demo error");
    expect(err.error).toBeTruthy();

    const empty = searchDemoCatalog("nonexistent xyz");
    expect(empty.products).toHaveLength(0);
    expect(empty.error).toBeNull();
  });

  it("filters and sorts offers accurately", () => {
    const hp = searchDemoCatalog("demo headphones").products[0]!;
    const asc = filterAndSortOffers(hp.offers, "all", "all", "price-asc");
    expect(asc[0]!.pricePaise).toBeLessThanOrEqual(asc[1]!.pricePaise);

    const desc = filterAndSortOffers(hp.offers, "all", "all", "price-desc");
    expect(desc[0]!.pricePaise).toBeGreaterThanOrEqual(desc[1]!.pricePaise);

    const inStockOnly = filterAndSortOffers(hp.offers, "all", "in-stock", "price-asc");
    expect(inStockOnly.every((o) => o.inStock === true)).toBe(true);

    const bazaarOnly = filterAndSortOffers(hp.offers, "BazaarOne", "all", "price-asc");
    expect(bazaarOnly).toHaveLength(1);
    expect(bazaarOnly[0]!.storeName).toBe("BazaarOne");
  });
});
