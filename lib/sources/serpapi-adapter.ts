import { z } from "zod";
import { safeServerFetch } from "@/lib/security/ssrf";
import type { AdapterAvailabilityState, Offer, SourceAdapter } from "./types";

const SERPAPI_SEARCH_URL = "https://serpapi.com/search.json";
const SERPAPI_ACCOUNT_URL = "https://serpapi.com/account.json";

const SerpApiShoppingItemSchema = z.object({
  position: z.number().optional(),
  product_id: z.string().optional(),
  title: z.string().min(1),
  price: z.string().optional(),
  extracted_price: z.number().optional(),
  old_price: z.string().optional(),
  extracted_old_price: z.number().optional(),
  source: z.string().optional(),
  delivery: z.string().optional(),
  product_link: z.string().url().optional(),
  link: z.string().url().optional(),
  thumbnail: z.string().url().optional(),
  immersive_product_page_token: z.string().min(1).optional(),
});

const SerpApiShoppingResponseSchema = z.object({
  shopping_results: z.array(SerpApiShoppingItemSchema).optional().default([]),
});

const SerpApiImmersiveStoreSchema = z.object({
  name: z.string().optional(),
  source: z.string().optional(),
  price: z.string().optional(),
  extracted_price: z.number().optional(),
  original_price: z.string().optional(),
  extracted_original_price: z.number().optional(),
  link: z.string().url().optional(),
  shipping: z.string().optional(),
  extracted_shipping: z.number().optional(),
});

const SerpApiImmersiveResponseSchema = z.object({
  product_results: z
    .object({
      title: z.string().optional(),
      brand: z.string().optional(),
      thumbnails: z.array(z.string().url()).optional(),
      stores: z.array(SerpApiImmersiveStoreSchema).optional(),
    })
    .optional(),
  stores: z.array(SerpApiImmersiveStoreSchema).optional(),
});

export const SerpApiAccountSchema = z.object({
  plan_name: z.string().optional(),
  searches_per_month: z.number().int().nonnegative().optional(),
  this_month_usage: z.number().int().nonnegative(),
  plan_searches_left: z.number().int().nonnegative().optional(),
  total_searches_left: z.number().int().nonnegative().optional(),
});

export type SerpApiAccountUsage = z.infer<typeof SerpApiAccountSchema>;

export function isInrPriceString(priceStr: string | undefined): boolean {
  if (!priceStr) return false;
  const trimmed = priceStr.trim();
  if (/(\$|USD|€|EUR|£|GBP)/i.test(trimmed)) {
    return false;
  }
  return /(₹|\bINR\b|\bRs\.?\b)/i.test(trimmed);
}

export function toPaise(amount: number | undefined): number | null {
  if (amount === undefined || !Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  return Math.round(amount * 100);
}

export function parseDeliveryPaise(
  shippingStr: string | undefined,
  extractedShipping?: number
): number | null {
  if (extractedShipping !== undefined && Number.isFinite(extractedShipping)) {
    return extractedShipping >= 0 ? Math.round(extractedShipping * 100) : null;
  }
  if (!shippingStr) return null;
  if (/\bfree\b/i.test(shippingStr)) return 0;
  const match = shippingStr.match(/(?:₹|INR|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (match && match[1]) {
    const val = Number.parseFloat(match[1].replace(/,/g, ""));
    if (Number.isFinite(val) && val >= 0) {
      return Math.round(val * 100);
    }
  }
  return null;
}

function getSerpApiKey(): string | null {
  const key = process.env.SERPAPI_API_KEY?.trim();
  return key ? key : null;
}

export function mapShoppingResponseToOffers(
  rawJson: unknown,
  checkedAtIso: string = new Date().toISOString()
): Offer[] {
  const parsed = SerpApiShoppingResponseSchema.parse(rawJson);
  const offers: Offer[] = [];

  for (let i = 0; i < parsed.shopping_results.length; i++) {
    const item = parsed.shopping_results[i]!;
    if (!isInrPriceString(item.price)) continue;
    const priceINR = toPaise(item.extracted_price);
    if (priceINR === null) continue;

    const mrpINR =
      item.old_price && !isInrPriceString(item.old_price)
        ? null
        : toPaise(item.extracted_old_price);

    const storeName = item.source?.trim() || "Google Shopping";
    const idSeed = item.product_id ?? `${item.position ?? i}-${storeName}`;

    offers.push({
      id: `serpapi-${idSeed}`,
      sourceId: "serpapi-shopping",
      storeName,
      title: item.title.trim(),
      brand: null,
      model: null,
      variant: null,
      gtin: null,
      priceINR,
      mrpINR: mrpINR !== null && mrpINR > priceINR ? mrpINR : null,
      deliveryFeeINR: parseDeliveryPaise(item.delivery),
      inStock: null,
      url: item.product_link ?? item.link ?? null,
      imageUrl: item.thumbnail ?? null,
      checkedAt: checkedAtIso,
      immersiveToken: item.immersive_product_page_token ?? null,
    });
  }

  return offers;
}

export function mapImmersiveResponseToOffers(
  rawJson: unknown,
  checkedAtIso: string = new Date().toISOString()
): Offer[] {
  const parsed = SerpApiImmersiveResponseSchema.parse(rawJson);
  const productTitle = parsed.product_results?.title?.trim() || "Product";
  const productBrand = parsed.product_results?.brand?.trim() || null;
  const thumbnail = parsed.product_results?.thumbnails?.[0] ?? null;
  const stores = parsed.product_results?.stores ?? parsed.stores ?? [];

  const offers: Offer[] = [];
  for (let i = 0; i < stores.length; i++) {
    const store = stores[i]!;
    if (!isInrPriceString(store.price)) continue;
    const priceINR = toPaise(store.extracted_price);
    if (priceINR === null) continue;

    const mrpINR =
      store.original_price && !isInrPriceString(store.original_price)
        ? null
        : toPaise(store.extracted_original_price);

    const storeName = store.name?.trim() || store.source?.trim();
    if (!storeName) continue;

    offers.push({
      id: `serpapi-imm-${i}-${storeName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      sourceId: "serpapi-shopping",
      storeName,
      title: productTitle,
      brand: productBrand,
      model: null,
      variant: null,
      gtin: null,
      priceINR,
      mrpINR: mrpINR !== null && mrpINR > priceINR ? mrpINR : null,
      deliveryFeeINR: parseDeliveryPaise(store.shipping, store.extracted_shipping),
      inStock: null,
      url: store.link ?? null,
      imageUrl: thumbnail,
      checkedAt: checkedAtIso,
      immersiveToken: null,
    });
  }

  return offers;
}

export class SerpApiShoppingAdapter implements SourceAdapter {
  readonly id = "serpapi-shopping";
  readonly name = "Google Shopping (SerpApi)";

  isEnabled(): boolean {
    return getSerpApiKey() !== null;
  }

  getAvailabilityState(): AdapterAvailabilityState {
    return this.isEnabled() ? "enabled" : "waiting_for_credentials";
  }

  getStatusReason(): string {
    return this.isEnabled()
      ? "Enabled (SERPAPI_API_KEY configured)"
      : "Waiting for credentials: set SERPAPI_API_KEY in .env.local";
  }

  async search(query: string, signal?: AbortSignal): Promise<Offer[]> {
    const apiKey = getSerpApiKey();
    if (!apiKey) {
      return [];
    }

    const params = new URLSearchParams({
      engine: "google_shopping",
      q: query,
      gl: "in",
      hl: "en",
      google_domain: "google.co.in",
      api_key: apiKey,
    });

    const response = await safeServerFetch(`${SERPAPI_SEARCH_URL}?${params.toString()}`, {
      signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`SerpApi shopping request failed (${response.status})`);
    }

    const json: unknown = await response.json();
    return mapShoppingResponseToOffers(json);
  }
}

export async function fetchImmersiveProductStores(
  pageToken: string,
  signal?: AbortSignal
): Promise<Offer[]> {
  const apiKey = getSerpApiKey();
  if (!apiKey) {
    throw new Error("SERPAPI_API_KEY is not configured.");
  }

  const params = new URLSearchParams({
    engine: "google_immersive_product",
    page_token: pageToken,
    more_stores: "true",
    api_key: apiKey,
  });

  const response = await safeServerFetch(`${SERPAPI_SEARCH_URL}?${params.toString()}`, {
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`SerpApi immersive product request failed (${response.status})`);
  }

  const json: unknown = await response.json();
  return mapImmersiveResponseToOffers(json);
}

export async function fetchSerpApiAccountUsage(): Promise<SerpApiAccountUsage | null> {
  const apiKey = getSerpApiKey();
  if (!apiKey) {
    return null;
  }

  try {
    const params = new URLSearchParams({ api_key: apiKey });
    const response = await safeServerFetch(`${SERPAPI_ACCOUNT_URL}?${params.toString()}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    const json: unknown = await response.json();
    const parsed = SerpApiAccountSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
