import { afterEach, describe, expect, it, vi } from "vitest";
import { AmazonCreatorsStubAdapter } from "@/lib/sources/amazon-stub";
import { CuelinksAffiliateAdapter } from "@/lib/sources/cuelinks-adapter";
import { FlipkartAffiliateAdapter, appendFlipkartTrackingId } from "@/lib/sources/flipkart-adapter";

describe("Module 6 store and affiliate adapters", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("AmazonCreatorsStubAdapter is unavailable and returns empty array", async () => {
    const adapter = new AmazonCreatorsStubAdapter();
    expect(adapter.isEnabled()).toBe(false);
    expect(adapter.getAvailabilityState()).toBe("unavailable");
    expect(adapter.getStatusReason()).toContain("10+ qualifying sales");
    expect(await adapter.search()).toEqual([]);
  });

  it("FlipkartAffiliateAdapter waits for credentials when env vars are missing", async () => {
    vi.stubEnv("FLIPKART_AFFILIATE_ID", "");
    vi.stubEnv("FLIPKART_AFFILIATE_TOKEN", "");
    const adapter = new FlipkartAffiliateAdapter();
    expect(adapter.isEnabled()).toBe(false);
    expect(adapter.getAvailabilityState()).toBe("waiting_for_credentials");
    expect(await adapter.search("headphones")).toEqual([]);
  });

  it("appendFlipkartTrackingId adds affid parameter per Flipkart docs", () => {
    expect(appendFlipkartTrackingId("https://www.flipkart.com/p/item", "mytrackid")).toBe(
      "https://www.flipkart.com/p/item?affid=mytrackid"
    );
  });

  it("CuelinksAffiliateAdapter waits for credentials when CUELINKS_API_KEY is missing", async () => {
    vi.stubEnv("CUELINKS_API_KEY", "");
    const adapter = new CuelinksAffiliateAdapter();
    expect(adapter.isEnabled()).toBe(false);
    expect(adapter.getAvailabilityState()).toBe("waiting_for_credentials");
    expect(await adapter.search("shoes")).toEqual([]);
  });
});
