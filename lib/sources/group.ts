import type { Offer } from "./types";

export interface ProductGroup {
  id: string;
  title: string;
  variant: string;
  imageUrl: string | null;
  immersiveToken: string | null;
  offers: Offer[];
}

/**
 * Basic grouping by normalized title + variant for Modules 2-3.
 * Full GTIN / spec / similarity matching will be implemented in Module 4.
 */
export function groupOffersBasic(offers: Offer[]): ProductGroup[] {
  const groups = new Map<string, ProductGroup>();

  for (const offer of offers) {
    const variant = offer.variant ?? "Standard";
    const key = `${offer.title.toLowerCase()}::${variant.toLowerCase()}`;
    const existing = groups.get(key);
    if (existing) {
      existing.offers.push(offer);
      if (!existing.imageUrl && offer.imageUrl) {
        existing.imageUrl = offer.imageUrl;
      }
      if (!existing.immersiveToken && offer.immersiveToken) {
        existing.immersiveToken = offer.immersiveToken;
      }
    } else {
      groups.set(key, {
        id: `group-${groups.size + 1}`,
        title: offer.title,
        variant,
        imageUrl: offer.imageUrl,
        immersiveToken: offer.immersiveToken ?? null,
        offers: [offer],
      });
    }
  }

  return Array.from(groups.values());
}
