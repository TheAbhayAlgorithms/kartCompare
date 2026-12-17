export const ALLOWED_STORE_HOSTS = new Set<string>([
  "amazon.in",
  "www.amazon.in",
  "flipkart.com",
  "www.flipkart.com",
  "myntra.com",
  "www.myntra.com",
  "ajio.com",
  "www.ajio.com",
  "croma.com",
  "www.croma.com",
  "reliancedigital.in",
  "www.reliancedigital.in",
  "tatacliq.com",
  "www.tatacliq.com",
  "nykaa.com",
  "www.nykaa.com",
  "boat-lifestyle.com",
  "www.boat-lifestyle.com",
  "apple.com",
  "www.apple.com",
  "samsung.com",
  "www.samsung.com",
  "vijay-sales.com",
  "www.vijaysales.com",
  "vijaysales.com",
  "meesho.com",
  "www.meesho.com",
  "www.google.com",
]);

/**
 * Validates that an outbound store URL uses https://, has no embedded credentials,
 * and matches an exact allowlisted store hostname.
 */
export function validateOutboundUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") {
    return null;
  }
  if (parsed.username || parsed.password) {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_STORE_HOSTS.has(host)) {
    return null;
  }

  return parsed.toString();
}

const STORE_SEARCH_BUILDERS: Record<string, (query: string) => string> = {
  "amazon.in": (q) => `https://www.amazon.in/s?k=${encodeURIComponent(q)}`,
  amazon: (q) => `https://www.amazon.in/s?k=${encodeURIComponent(q)}`,
  flipkart: (q) => `https://www.flipkart.com/search?q=${encodeURIComponent(q)}`,
  myntra: (q) => `https://www.myntra.com/${encodeURIComponent(q.replace(/\s+/g, "-"))}`,
  ajio: (q) => `https://www.ajio.com/search/?text=${encodeURIComponent(q)}`,
  croma: (q) => `https://www.croma.com/searchB?q=${encodeURIComponent(q)}`,
  "reliance digital": (q) =>
    `https://www.reliancedigital.in/search?q=${encodeURIComponent(q)}`,
  "tata cliq": (q) =>
    `https://www.tatacliq.com/search/?searchCategory=all&text=${encodeURIComponent(q)}`,
  nykaa: (q) => `https://www.nykaa.com/search/result/?q=${encodeURIComponent(q)}`,
};

/**
 * Returns an allowlisted https:// store search URL when no direct product link exists.
 */
export function getStoreSearchFallbackUrl(storeName: string, productTitle: string): string | null {
  const key = storeName.trim().toLowerCase();
  const builder = STORE_SEARCH_BUILDERS[key];
  if (!builder) return null;
  return validateOutboundUrl(builder(productTitle));
}

export function isAffiliateLinksEnabled(): boolean {
  return process.env.NEXT_PUBLIC_AFFILIATE_ENABLED === "true";
}
