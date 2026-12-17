import { prisma } from "@/lib/db";
import type { Offer } from "@/lib/sources/types";

/**
 * Persists fetched offers in SQLite/PostgreSQL so /go/[offerId] can resolve
 * destination URLs purely on the server without accepting URLs from query strings.
 */
export async function saveOffersForRedirect(offers: Offer[]): Promise<void> {
  if (offers.length === 0) return;

  await Promise.all(
    offers.map((offer) =>
      prisma.offer.upsert({
        where: { id: offer.id },
        update: {
          sourceId: offer.sourceId,
          storeName: offer.storeName,
          title: offer.title,
          brand: offer.brand,
          model: offer.model,
          variant: offer.variant,
          gtin: offer.gtin,
          priceINR: offer.priceINR,
          mrpINR: offer.mrpINR,
          deliveryFeeINR: offer.deliveryFeeINR,
          inStock: offer.inStock,
          url: offer.url,
          imageUrl: offer.imageUrl,
          checkedAt: new Date(offer.checkedAt),
        },
        create: {
          id: offer.id,
          sourceId: offer.sourceId,
          storeName: offer.storeName,
          title: offer.title,
          brand: offer.brand,
          model: offer.model,
          variant: offer.variant,
          gtin: offer.gtin,
          priceINR: offer.priceINR,
          mrpINR: offer.mrpINR,
          deliveryFeeINR: offer.deliveryFeeINR,
          inStock: offer.inStock,
          url: offer.url,
          imageUrl: offer.imageUrl,
          checkedAt: new Date(offer.checkedAt),
        },
      })
    )
  );
}
