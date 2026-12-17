import type { Offer } from "@/lib/sources/types";
import {
  type ItemCondition,
  type ItemKind,
  type NormalizedSpecs,
  normalizeOffer,
} from "./normalize";

export type MatchConfidence = "Exact match" | "Possible match" | "Similar product";

export interface MatchedOffer extends Offer {
  specs: NormalizedSpecs;
  checkCarefully: boolean;
}

export interface MatchedProductGroup {
  id: string;
  title: string;
  variant: string;
  imageUrl: string | null;
  immersiveToken: string | null;
  confidence: MatchConfidence;
  condition: ItemCondition;
  itemKind: ItemKind;
  medianPriceINR: number;
  offers: MatchedOffer[];
}

export interface MatchResult {
  groups: MatchedProductGroup[];
  similarProducts: MatchedProductGroup[];
}

function areSpecsCompatible(a: NormalizedSpecs, b: NormalizedSpecs): boolean {
  if (a.condition !== b.condition) return false;
  if (a.itemKind !== b.itemKind) return false;

  // Pack count: 1 vs 2 or specified vs unspecified must not merge
  if ((a.packCount ?? 1) !== (b.packCount ?? 1)) return false;

  // Critical variant fields: if either specifies storage or size, the other must match
  if (a.storage !== b.storage) return false;
  if (a.size !== b.size) return false;

  // RAM: if both specify, must match; if only one specifies, do not merge
  if (a.ram !== b.ram) return false;

  // Colour: if both specify and they differ, never merge
  if (a.colour && b.colour && a.colour !== b.colour) return false;

  return true;
}

export function computeTitleSimilarity(tokensA: string[], tokensB: string[]): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection++;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

export function classifyPair(
  a: NormalizedSpecs,
  b: NormalizedSpecs
): "exact" | "possible" | "separate" {
  if (!areSpecsCompatible(a, b)) {
    return "separate";
  }

  // 1. GTIN match
  if (a.gtin && b.gtin && a.gtin === b.gtin) {
    return "exact";
  }

  // 2. Brand + model + all variant fields match
  if (
    a.brand &&
    b.brand &&
    a.brand === b.brand &&
    a.model &&
    b.model &&
    a.model === b.model &&
    a.colour === b.colour
  ) {
    return "exact";
  }

  // 3. Title similarity score
  const similarity = computeTitleSimilarity(a.tokens, b.tokens);
  if (similarity >= 0.8 && a.colour === b.colour) {
    return "possible";
  }

  return "separate";
}

export function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((x, y) => x - y);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid]!;
  }
  return Math.round((sorted[mid - 1]! + sorted[mid]!) / 2);
}

function buildVariantLabel(offer: Offer, specs: NormalizedSpecs): string {
  if (offer.variant && offer.variant.trim()) {
    return offer.variant.trim();
  }
  const parts: string[] = [];
  if (specs.ram) parts.push(`${specs.ram} RAM`);
  if (specs.storage) parts.push(specs.storage);
  if (specs.colour) parts.push(specs.colour);
  if (specs.size) parts.push(specs.size);
  if (specs.packCount && specs.packCount > 1) parts.push(`Pack of ${specs.packCount}`);
  return parts.length > 0 ? parts.join(" · ") : "Standard";
}

export function matchOffers(offers: Offer[]): MatchResult {
  const normalized = offers.map((offer) => ({
    offer,
    specs: normalizeOffer(offer),
  }));

  interface InternalBucket {
    anchorSpecs: NormalizedSpecs;
    confidence: MatchConfidence;
    items: { offer: Offer; specs: NormalizedSpecs }[];
  }

  const buckets: InternalBucket[] = [];

  for (const item of normalized) {
    let matchedBucket: InternalBucket | null = null;
    let matchedKind: "exact" | "possible" = "exact";

    for (const bucket of buckets) {
      const relation = classifyPair(bucket.anchorSpecs, item.specs);
      if (relation === "exact") {
        matchedBucket = bucket;
        matchedKind = "exact";
        break;
      }
      if (relation === "possible" && !matchedBucket) {
        matchedBucket = bucket;
        matchedKind = "possible";
      }
    }

    if (matchedBucket) {
      matchedBucket.items.push(item);
      if (matchedKind === "possible" && matchedBucket.confidence === "Exact match") {
        matchedBucket.confidence = "Possible match";
      }
    } else {
      buckets.push({
        anchorSpecs: item.specs,
        confidence: "Exact match",
        items: [item],
      });
    }
  }

  const groups: MatchedProductGroup[] = [];
  const similarProducts: MatchedProductGroup[] = [];

  buckets.forEach((bucket, index) => {
    const first = bucket.items[0]!;
    const prices = bucket.items.map((x) => x.offer.priceINR);
    const medianPriceINR = computeMedian(prices);

    const matchedOffers: MatchedOffer[] = bucket.items.map(({ offer, specs }) => ({
      ...offer,
      specs,
      checkCarefully: bucket.items.length >= 2 && offer.priceINR < medianPriceINR * 0.65,
    }));

    const immersiveToken =
      bucket.items.find((x) => x.offer.immersiveToken)?.offer.immersiveToken ?? null;
    const imageUrl = bucket.items.find((x) => x.offer.imageUrl)?.offer.imageUrl ?? null;

    const group: MatchedProductGroup = {
      id: `matched-${index + 1}`,
      title: first.offer.title,
      variant: buildVariantLabel(first.offer, first.specs),
      imageUrl,
      immersiveToken,
      confidence: bucket.confidence,
      condition: first.specs.condition,
      itemKind: first.specs.itemKind,
      medianPriceINR,
      offers: matchedOffers,
    };

    // Single-item accessory/refurbished/used/bundle or secondary unmerged variants go to groups if main,
    // or Similar products when there's already a primary group and this is an unmerged single-offer variant.
    if (
      groups.length > 0 &&
      bucket.items.length === 1 &&
      (first.specs.itemKind !== "main" ||
        first.specs.condition !== "new" ||
        computeTitleSimilarity(buckets[0]!.anchorSpecs.tokens, first.specs.tokens) >= 0.35)
    ) {
      similarProducts.push({
        ...group,
        confidence: "Similar product",
      });
    } else {
      groups.push(group);
    }
  });

  return { groups, similarProducts };
}
