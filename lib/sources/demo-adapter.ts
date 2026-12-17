import type { AdapterAvailabilityState, Offer, SourceAdapter } from "./types";

export function isDemoModeEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

const DEMO_OFFERS_BY_CATEGORY: Record<
  "headphones" | "phone" | "shoes" | "iphone" | "running",
  Offer[]
> = {
  headphones: [
    {
      id: "demo-off-hp-1",
      sourceId: "demo",
      storeName: "BazaarOne",
      title: "AuraSound Pro Wireless Headphones",
      brand: "AuraSound",
      model: "Pro ANC",
      variant: "Midnight Black · Over-Ear ANC",
      gtin: null,
      priceINR: 249900,
      mrpINR: 399900,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/headphones.svg",
      checkedAt: "2026-12-17T06:30:00.000Z",
    },
    {
      id: "demo-off-hp-2",
      sourceId: "demo",
      storeName: "DesiMart",
      title: "AuraSound Pro Wireless Headphones",
      brand: "AuraSound",
      model: "Pro ANC",
      variant: "Midnight Black · Over-Ear ANC",
      gtin: null,
      priceINR: 264900,
      mrpINR: 399900,
      deliveryFeeINR: 4900,
      inStock: true,
      url: null,
      imageUrl: "/demo/headphones.svg",
      checkedAt: "2026-12-17T06:25:00.000Z",
    },
    {
      id: "demo-off-hp-3",
      sourceId: "demo",
      storeName: "QuickCart India",
      title: "AuraSound Pro Wireless Headphones",
      brand: "AuraSound",
      model: "Pro ANC",
      variant: "Midnight Black · Over-Ear ANC",
      gtin: null,
      priceINR: 279900,
      mrpINR: null,
      deliveryFeeINR: null,
      inStock: null,
      url: null,
      imageUrl: "/demo/headphones.svg",
      checkedAt: "2026-12-17T06:10:00.000Z",
    },
    {
      id: "demo-off-hp-4",
      sourceId: "demo",
      storeName: "ValueHub",
      title: "AuraSound Pro Wireless Headphones",
      brand: "AuraSound",
      model: "Pro ANC",
      variant: "Midnight Black · Over-Ear ANC",
      gtin: null,
      priceINR: 239900,
      mrpINR: 399900,
      deliveryFeeINR: 0,
      inStock: false,
      url: null,
      imageUrl: "/demo/headphones.svg",
      checkedAt: "2026-12-17T05:50:00.000Z",
    },
  ],
  phone: [
    {
      id: "demo-off-ph-1",
      sourceId: "demo",
      storeName: "DesiMart",
      title: "LuminaPhone X1 5G",
      brand: "Lumina",
      model: "X1 5G",
      variant: "128 GB · Glacier Blue",
      gtin: null,
      priceINR: 1899900,
      mrpINR: 2199900,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:28:00.000Z",
    },
    {
      id: "demo-off-ph-2",
      sourceId: "demo",
      storeName: "BazaarOne",
      title: "LuminaPhone X1 5G",
      brand: "Lumina",
      model: "X1 5G",
      variant: "128 GB · Glacier Blue",
      gtin: null,
      priceINR: 1949900,
      mrpINR: 2199900,
      deliveryFeeINR: null,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:20:00.000Z",
    },
    {
      id: "demo-off-ph-3",
      sourceId: "demo",
      storeName: "UrbanKiosk",
      title: "LuminaPhone X1 5G",
      brand: "Lumina",
      model: "X1 5G",
      variant: "128 GB · Glacier Blue",
      gtin: null,
      priceINR: 1999900,
      mrpINR: null,
      deliveryFeeINR: 9900,
      inStock: null,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:00:00.000Z",
    },
  ],
  shoes: [
    {
      id: "demo-off-sh-1",
      sourceId: "demo",
      storeName: "UrbanKiosk",
      title: "SwiftStride CloudRun Shoes",
      brand: "SwiftStride",
      model: "CloudRun",
      variant: "UK 9 · Slate Grey",
      gtin: null,
      priceINR: 329900,
      mrpINR: 449900,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/shoes.svg",
      checkedAt: "2026-12-17T06:15:00.000Z",
    },
    {
      id: "demo-off-sh-2",
      sourceId: "demo",
      storeName: "QuickCart India",
      title: "SwiftStride CloudRun Shoes",
      brand: "SwiftStride",
      model: "CloudRun",
      variant: "UK 9 · Slate Grey",
      gtin: null,
      priceINR: 349900,
      mrpINR: 449900,
      deliveryFeeINR: 7900,
      inStock: true,
      url: null,
      imageUrl: "/demo/shoes.svg",
      checkedAt: "2026-12-17T06:05:00.000Z",
    },
    {
      id: "demo-off-sh-3",
      sourceId: "demo",
      storeName: "ValueHub",
      title: "SwiftStride CloudRun Shoes",
      brand: "SwiftStride",
      model: "CloudRun",
      variant: "UK 9 · Slate Grey",
      gtin: null,
      priceINR: 319900,
      mrpINR: 449900,
      deliveryFeeINR: null,
      inStock: false,
      url: null,
      imageUrl: "/demo/shoes.svg",
      checkedAt: "2026-12-17T05:45:00.000Z",
    },
  ],
  iphone: [
    {
      id: "demo-off-ip-1",
      sourceId: "demo",
      storeName: "BazaarOne",
      title: "Apple iPhone 15 128GB Black",
      brand: "Apple",
      model: "iPhone 15",
      variant: "128GB · Black",
      gtin: "0195949035944",
      priceINR: 6599900,
      mrpINR: 7990000,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:30:00.000Z",
    },
    {
      id: "demo-off-ip-2",
      sourceId: "demo",
      storeName: "DesiMart",
      title: "Apple iPhone 15 (128 GB, Black)",
      brand: "Apple",
      model: "iPhone 15",
      variant: "128GB · Black",
      gtin: "0195949035944",
      priceINR: 6699900,
      mrpINR: 7990000,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:25:00.000Z",
    },
    {
      id: "demo-off-ip-3",
      sourceId: "demo",
      storeName: "UrbanKiosk",
      title: "Apple iPhone 15 128GB Black",
      brand: "Apple",
      model: "iPhone 15",
      variant: "128GB · Black",
      gtin: "0195949035944",
      priceINR: 3499900,
      mrpINR: 7990000,
      deliveryFeeINR: null,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:10:00.000Z",
    },
    {
      id: "demo-off-ip-256",
      sourceId: "demo",
      storeName: "BazaarOne",
      title: "Apple iPhone 15 256GB Black",
      brand: "Apple",
      model: "iPhone 15",
      variant: "256GB · Black",
      gtin: null,
      priceINR: 7599900,
      mrpINR: 8990000,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:30:00.000Z",
    },
    {
      id: "demo-off-ip-refurb",
      sourceId: "demo",
      storeName: "ValueHub",
      title: "Refurbished Apple iPhone 15 128GB Black",
      brand: "Apple",
      model: "iPhone 15",
      variant: "128GB · Black · Refurbished",
      gtin: null,
      priceINR: 5199900,
      mrpINR: null,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T06:00:00.000Z",
    },
    {
      id: "demo-off-ip-case",
      sourceId: "demo",
      storeName: "QuickCart India",
      title: "Silicone Back Cover Case for Apple iPhone 15 128GB Black",
      brand: "QuickCart",
      model: null,
      variant: "Black Case",
      gtin: null,
      priceINR: 49900,
      mrpINR: 99900,
      deliveryFeeINR: 4900,
      inStock: true,
      url: null,
      imageUrl: "/demo/phone.svg",
      checkedAt: "2026-12-17T05:50:00.000Z",
    },
  ],
  running: [
    {
      id: "demo-off-run-1",
      sourceId: "demo",
      storeName: "BazaarOne",
      title: "SwiftStride Velocity Running Shoes UK 9 Slate Grey",
      brand: "SwiftStride",
      model: "Velocity",
      variant: "UK 9 · Slate Grey",
      gtin: null,
      priceINR: 399900,
      mrpINR: 549900,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/shoes.svg",
      checkedAt: "2026-12-17T06:20:00.000Z",
    },
    {
      id: "demo-off-run-2",
      sourceId: "demo",
      storeName: "DesiMart",
      title: "SwiftStride Velocity Running Shoes Size 9 Slate Grey",
      brand: "SwiftStride",
      model: "Velocity",
      variant: "UK 9 · Slate Grey",
      gtin: null,
      priceINR: 419900,
      mrpINR: 549900,
      deliveryFeeINR: 0,
      inStock: true,
      url: null,
      imageUrl: "/demo/shoes.svg",
      checkedAt: "2026-12-17T06:15:00.000Z",
    },
    {
      id: "demo-off-run-10",
      sourceId: "demo",
      storeName: "UrbanKiosk",
      title: "SwiftStride Velocity Running Shoes UK 10 Slate Grey",
      brand: "SwiftStride",
      model: "Velocity",
      variant: "UK 10 · Slate Grey",
      gtin: null,
      priceINR: 389900,
      mrpINR: 549900,
      deliveryFeeINR: 4900,
      inStock: true,
      url: null,
      imageUrl: "/demo/shoes.svg",
      checkedAt: "2026-12-17T06:10:00.000Z",
    },
  ],
};

export class DemoAdapter implements SourceAdapter {
  readonly id = "demo";
  readonly name = "Demo Catalog";

  isEnabled(): boolean {
    return isDemoModeEnabled();
  }

  getAvailabilityState(): AdapterAvailabilityState {
    return this.isEnabled() ? "enabled" : "unavailable";
  }

  getStatusReason(): string {
    return this.isEnabled()
      ? "Enabled in development only (fictional products and stores)"
      : "Disabled in production";
  }

  async search(query: string, signal?: AbortSignal): Promise<Offer[]> {
    if (!this.isEnabled()) {
      return [];
    }

    if (signal?.aborted) {
      throw new Error("Search aborted");
    }

    const lower = query.trim().toLowerCase();
    if (!lower) return [];

    if (/\berror\b/.test(lower)) {
      throw new Error("Simulated source error: demo adapter timed out while fetching prices.");
    }

    if (/\bpartial\b/.test(lower)) {
      return DEMO_OFFERS_BY_CATEGORY.headphones.slice(0, 2);
    }

    const results: Offer[] = [];
    if (/\b(headphones?|aurasound|audio)\b/.test(lower)) {
      results.push(...DEMO_OFFERS_BY_CATEGORY.headphones);
    }
    if (/\b(iphone)\b/.test(lower)) {
      results.push(...DEMO_OFFERS_BY_CATEGORY.iphone);
    } else if (/\b(phones?|lumina|128)\b/.test(lower)) {
      results.push(...DEMO_OFFERS_BY_CATEGORY.phone);
    }
    if (/\b(running)\b/.test(lower)) {
      results.push(...DEMO_OFFERS_BY_CATEGORY.running);
    } else if (/\b(shoes?|swiftstride|run)\b/.test(lower)) {
      results.push(...DEMO_OFFERS_BY_CATEGORY.shoes);
    }

    return results;
  }
}
