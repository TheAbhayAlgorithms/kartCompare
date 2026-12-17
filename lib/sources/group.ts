import type { Offer } from "./types";

export interface ProductGroup {
  id: string;
  title: string;
  variant: string;
  imageUrl: string | null;
  offers: Offer[];
}

/**
 * Basic grouping by normalized title + variant for Module 2.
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
    } else {
      groups.set(key, {
        id: `group-${groups.size + 1}`,
        title: offer.title,
        variant,
        imageUrl: offer.imageUrl,
        offers: [offer],
      });
    }
  }

  return Array.from(groups.values());
}
