export interface DemoOffer {
  id: string;
  sourceId: string;
  sourceName: string;
  storeName: string;
  title: string;
  variant: string;
  pricePaise: number;
  mrpPaise: number | null;
  deliveryFeePaise: number | null;
  inStock: boolean | null;
  checkedAt: string;
  demoUrlNote: string;
}

export interface DemoProductGroup {
  id: string;
  title: string;
  variant: string;
  imageUrl: string;
  offers: DemoOffer[];
}

export interface DemoSearchResult {
  query: string;
  isDemo: boolean;
  products: DemoProductGroup[];
  failedSources: string[];
  error: string | null;
}

/**
 * Demo data is strictly impossible to enable in production.
 */
export function isDemoModeEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

const DEMO_PRODUCTS: Record<string, DemoProductGroup> = {
  headphones: {
    id: "demo-prod-headphones",
    title: "AuraSound Pro Wireless Headphones",
    variant: "Midnight Black · Over-Ear ANC",
    imageUrl: "/demo/headphones.svg",
    offers: [
      {
        id: "demo-off-hp-1",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "BazaarOne",
        title: "AuraSound Pro Wireless Headphones (Midnight Black)",
        variant: "Midnight Black · Over-Ear ANC",
        pricePaise: 249900,
        mrpPaise: 399900,
        deliveryFeePaise: 0,
        inStock: true,
        checkedAt: "2026-12-17T06:30:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-hp-2",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "DesiMart",
        title: "AuraSound Pro Wireless Headphones - Midnight Black",
        variant: "Midnight Black · Over-Ear ANC",
        pricePaise: 264900,
        mrpPaise: 399900,
        deliveryFeePaise: 4900,
        inStock: true,
        checkedAt: "2026-12-17T06:25:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-hp-3",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "QuickCart India",
        title: "AuraSound Pro Wireless ANC Headphones",
        variant: "Midnight Black · Over-Ear ANC",
        pricePaise: 279900,
        mrpPaise: null,
        deliveryFeePaise: null,
        inStock: null,
        checkedAt: "2026-12-17T06:10:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-hp-4",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "ValueHub",
        title: "AuraSound Pro Wireless Headphones",
        variant: "Midnight Black · Over-Ear ANC",
        pricePaise: 239900,
        mrpPaise: 399900,
        deliveryFeePaise: 0,
        inStock: false,
        checkedAt: "2026-12-17T05:50:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
    ],
  },
  phone: {
    id: "demo-prod-phone",
    title: "LuminaPhone X1 5G",
    variant: "128 GB · Glacier Blue",
    imageUrl: "/demo/phone.svg",
    offers: [
      {
        id: "demo-off-ph-1",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "DesiMart",
        title: "LuminaPhone X1 5G (128 GB, Glacier Blue)",
        variant: "128 GB · Glacier Blue",
        pricePaise: 1899900,
        mrpPaise: 2199900,
        deliveryFeePaise: 0,
        inStock: true,
        checkedAt: "2026-12-17T06:28:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-ph-2",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "BazaarOne",
        title: "LuminaPhone X1 5G Glacier Blue 128GB",
        variant: "128 GB · Glacier Blue",
        pricePaise: 1949900,
        mrpPaise: 2199900,
        deliveryFeePaise: null,
        inStock: true,
        checkedAt: "2026-12-17T06:20:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-ph-3",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "UrbanKiosk",
        title: "LuminaPhone X1 5G 128 GB",
        variant: "128 GB · Glacier Blue",
        pricePaise: 1999900,
        mrpPaise: null,
        deliveryFeePaise: 9900,
        inStock: null,
        checkedAt: "2026-12-17T06:00:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
    ],
  },
  shoes: {
    id: "demo-prod-shoes",
    title: "SwiftStride CloudRun Shoes",
    variant: "UK 9 · Slate Grey",
    imageUrl: "/demo/shoes.svg",
    offers: [
      {
        id: "demo-off-sh-1",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "UrbanKiosk",
        title: "SwiftStride CloudRun Running Shoes UK 9",
        variant: "UK 9 · Slate Grey",
        pricePaise: 329900,
        mrpPaise: 449900,
        deliveryFeePaise: 0,
        inStock: true,
        checkedAt: "2026-12-17T06:15:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-sh-2",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "QuickCart India",
        title: "SwiftStride CloudRun Slate Grey (Size 9)",
        variant: "UK 9 · Slate Grey",
        pricePaise: 349900,
        mrpPaise: 449900,
        deliveryFeePaise: 7900,
        inStock: true,
        checkedAt: "2026-12-17T06:05:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
      {
        id: "demo-off-sh-3",
        sourceId: "demo-catalog",
        sourceName: "Demo Catalog",
        storeName: "ValueHub",
        title: "SwiftStride CloudRun Shoes",
        variant: "UK 9 · Slate Grey",
        pricePaise: 319900,
        mrpPaise: 449900,
        deliveryFeePaise: null,
        inStock: false,
        checkedAt: "2026-12-17T05:45:00.000Z",
        demoUrlNote: "Fictional demo store link",
      },
    ],
  },
};

export function searchDemoCatalog(rawQuery: string): DemoSearchResult {
  const query = rawQuery.trim();
  if (!isDemoModeEnabled()) {
    return {
      query,
      isDemo: false,
      products: [],
      failedSources: [],
      error: "Demo data is disabled in production.",
    };
  }

  const lower = query.toLowerCase();
  if (!lower) {
    return {
      query,
      isDemo: true,
      products: [],
      failedSources: [],
      error: null,
    };
  }

  if (lower.includes("error")) {
    return {
      query,
      isDemo: true,
      products: [],
      failedSources: [],
      error: "Simulated source error: demo adapters timed out while fetching prices.",
    };
  }

  if (lower.includes("partial")) {
    const base = DEMO_PRODUCTS.headphones!;
    return {
      query,
      isDemo: true,
      products: [
        {
          ...base,
          offers: base.offers.slice(0, 2),
        },
      ],
      failedSources: ["QuickCart Demo Feed", "ValueHub Demo Feed"],
      error: null,
    };
  }

  const matches: DemoProductGroup[] = [];
  if (lower.includes("headphone") || lower.includes("aurasound") || lower.includes("audio")) {
    matches.push(DEMO_PRODUCTS.headphones!);
  }
  if (lower.includes("phone") || lower.includes("lumina") || lower.includes("128")) {
    matches.push(DEMO_PRODUCTS.phone!);
  }
  if (lower.includes("shoe") || lower.includes("swiftstride") || lower.includes("run")) {
    matches.push(DEMO_PRODUCTS.shoes!);
  }

  return {
    query,
    isDemo: true,
    products: matches,
    failedSources: [],
    error: null,
  };
}
