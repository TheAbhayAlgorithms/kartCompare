import { afterEach, describe, expect, it, vi } from "vitest";
import shoppingFixture from "@/tests/fixtures/serpapi-shopping.json";
import immersiveFixture from "@/tests/fixtures/serpapi-immersive.json";
import {
  SerpApiShoppingAdapter,
  fetchImmersiveProductStores,
  mapImmersiveResponseToOffers,
  mapShoppingResponseToOffers,
} from "@/lib/sources/serpapi-adapter";

describe("SerpApiShoppingAdapter", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("is disabled when SERPAPI_API_KEY is missing", async () => {
    vi.stubEnv("SERPAPI_API_KEY", "");
    const adapter = new SerpApiShoppingAdapter();
    expect(adapter.isEnabled()).toBe(false);
    expect(adapter.getStatusReason()).toContain("SERPAPI_API_KEY");
    expect(await adapter.search("boat airdopes")).toEqual([]);
  });

  it("maps Step 1 shopping results to Offer[], dropping non-INR and missing prices", () => {
    const offers = mapShoppingResponseToOffers(shoppingFixture, "2026-12-17T06:30:00.000Z");
    expect(offers).toHaveLength(1);
    const offer = offers[0]!;
    expect(offer.storeName).toBe("Example Store A");
    expect(offer.priceINR).toBe(129900);
    expect(offer.mrpINR).toBe(449000);
    expect(offer.deliveryFeeINR).toBe(0);
    expect(offer.immersiveToken).toBe("sample-immersive-token-1001");
  });

  it("maps Step 2 immersive product stores to Offer[], dropping non-INR prices", () => {
    const offers = mapImmersiveResponseToOffers(immersiveFixture, "2026-12-17T06:30:00.000Z");
    expect(offers).toHaveLength(2);
    expect(offers[0]!.storeName).toBe("Store Alpha");
    expect(offers[0]!.priceINR).toBe(129900);
    expect(offers[0]!.deliveryFeeINR).toBe(0);
    expect(offers[1]!.storeName).toBe("Store Beta");
    expect(offers[1]!.priceINR).toBe(134900);
    expect(offers[1]!.deliveryFeeINR).toBe(5000);
  });

  it("calls SerpApi with gl=in, hl=en, google_domain=google.co.in using mocked fetch", async () => {
    vi.stubEnv("SERPAPI_API_KEY", "test-key-not-real");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(shoppingFixture), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const adapter = new SerpApiShoppingAdapter();
    expect(adapter.isEnabled()).toBe(true);
    const offers = await adapter.search("boat airdopes");

    expect(offers).toHaveLength(1);
    const calledUrl = String(fetchSpy.mock.calls[0]?.[0]);
    expect(calledUrl).toContain("engine=google_shopping");
    expect(calledUrl).toContain("gl=in");
    expect(calledUrl).toContain("hl=en");
    expect(calledUrl).toContain("google_domain=google.co.in");
  });

  it("fetches Step 2 immersive stores on demand using mocked fetch", async () => {
    vi.stubEnv("SERPAPI_API_KEY", "test-key-not-real");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(immersiveFixture), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const offers = await fetchImmersiveProductStores("sample-immersive-token-1001");
    expect(offers).toHaveLength(2);
    const calledUrl = String(fetchSpy.mock.calls[0]?.[0]);
    expect(calledUrl).toContain("engine=google_immersive_product");
    expect(calledUrl).toContain("page_token=sample-immersive-token-1001");
  });
});
