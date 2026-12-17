import type { Offer } from "@/lib/sources/types";

export type ItemCondition = "new" | "refurbished" | "used";
export type ItemKind = "main" | "accessory" | "bundle";

export interface NormalizedSpecs {
  normalizedTitle: string;
  tokens: string[];
  brand: string | null;
  model: string | null;
  storage: string | null;
  ram: string | null;
  colour: string | null;
  size: string | null;
  packCount: number | null;
  condition: ItemCondition;
  itemKind: ItemKind;
  gtin: string | null;
}

const KNOWN_BRANDS = [
  "apple",
  "samsung",
  "oneplus",
  "xiaomi",
  "redmi",
  "realme",
  "vivo",
  "oppo",
  "iqoo",
  "nothing",
  "google",
  "motorola",
  "boat",
  "jbl",
  "sony",
  "sennheiser",
  "noise",
  "nike",
  "adidas",
  "puma",
  "asics",
  "reebok",
  "skechers",
  "aurasound",
  "lumina",
  "swiftstride",
];

const COLOURS = [
  "midnight black",
  "glacier blue",
  "slate grey",
  "slate gray",
  "space black",
  "space gray",
  "space grey",
  "natural titanium",
  "black titanium",
  "white titanium",
  "blue titanium",
  "rose gold",
  "matte black",
  "pearl white",
  "starlight",
  "midnight",
  "black",
  "white",
  "blue",
  "red",
  "green",
  "pink",
  "yellow",
  "purple",
  "silver",
  "gold",
  "grey",
  "gray",
  "orange",
];

const STOP_WORDS = new Set([
  "with",
  "for",
  "and",
  "the",
  "a",
  "an",
  "in",
  "of",
  "on",
  "to",
  "by",
  "new",
  "latest",
  "model",
]);

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[()[\],|·/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractCondition(text: string): ItemCondition {
  if (/\b(refurbished|renewed|open[\s-]?box|reconditioned)\b/i.test(text)) {
    return "refurbished";
  }
  if (/\b(used|pre[\s-]?owned|preowned|second[\s-]?hand)\b/i.test(text)) {
    return "used";
  }
  return "new";
}

export function extractItemKind(text: string): ItemKind {
  if (/\b(bundle|combo|kit)\b/i.test(text) || /\+\s*(?:charger|case|cover|buds)\b/i.test(text)) {
    return "bundle";
  }
  if (
    /\b(case|back cover|flip cover|cover|screen guard|screen protector|tempered glass|charging cable|usb cable|charger|ear tips|watch strap|silicone strap)\b/i.test(
      text
    )
  ) {
    return "accessory";
  }
  return "main";
}

export function extractRamAndStorage(text: string): {
  ram: string | null;
  storage: string | null;
} {
  let ram: string | null = null;
  let storage: string | null = null;

  // Match slash/plus notation like "8/128GB" or "8GB/128GB" or "8GB + 256GB"
  const comboMatch = text.match(/\b(\d{1,2})\s*(?:gb)?\s*[\/+]\s*(\d{2,4})\s*(gb|tb)\b/i);
  if (comboMatch && comboMatch[1] && comboMatch[2] && comboMatch[3]) {
    ram = `${comboMatch[1]}GB`;
    storage = `${comboMatch[2]}${comboMatch[3].toUpperCase()}`;
    return { ram, storage };
  }

  // Explicit RAM e.g. "8 GB RAM" or "8GB RAM"
  const ramMatch = text.match(/\b(\d{1,2})\s*gb\s*ram\b/i);
  if (ramMatch && ramMatch[1]) {
    ram = `${ramMatch[1]}GB`;
  }

  // Storage: look for TB or >=16GB not followed by "ram"
  const cleanedForStorage = text.replace(/\b\d{1,2}\s*gb\s*ram\b/gi, " ");
  const storageMatches = Array.from(cleanedForStorage.matchAll(/\b(\d{1,4})\s*(gb|tb)\b/gi));
  for (const m of storageMatches) {
    const num = Number.parseInt(m[1] ?? "0", 10);
    const unit = (m[2] ?? "").toUpperCase();
    if (unit === "TB" || num >= 16) {
      storage = `${num}${unit}`;
      break;
    }
  }

  return { ram, storage };
}

export function extractColour(text: string): string | null {
  const lower = text.toLowerCase();
  for (const c of COLOURS) {
    const escaped = c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`, "i").test(lower)) {
      return c.replace("gray", "grey");
    }
  }
  return null;
}

export function extractSize(text: string): string | null {
  const ukMatch = text.match(/\buk\s*[-]?\s*(\d+(?:\.\d+)?)\b/i);
  if (ukMatch && ukMatch[1]) return `UK ${ukMatch[1]}`;

  const usMatch = text.match(/\bus\s*[-]?\s*(\d+(?:\.\d+)?)\b/i);
  if (usMatch && usMatch[1]) return `US ${usMatch[1]}`;

  const euMatch = text.match(/\beu\s*[-]?\s*(\d+(?:\.\d+)?)\b/i);
  if (euMatch && euMatch[1]) return `EU ${euMatch[1]}`;

  const sizeMatch = text.match(/\bsize\s*[:-]?\s*(\d+(?:\.\d+)?|xxxl|xxl|xl|xs|s|m|l)\b/i);
  if (sizeMatch && sizeMatch[1]) {
    const val = sizeMatch[1].toUpperCase();
    return /^\d/.test(val) ? `SIZE ${val}` : val;
  }

  const mmMatch = text.match(/\b(\d{2})\s*mm\b/i);
  if (mmMatch && mmMatch[1]) return `${mmMatch[1]}MM`;

  const inchMatch = text.match(/\b(\d{2,3})\s*(?:inch|inches)\b/i);
  if (inchMatch && inchMatch[1]) return `${inchMatch[1]}-INCH`;

  return null;
}

export function extractPackCount(text: string): number | null {
  const patterns = [
    /\bpack\s*of\s*(\d+)\b/i,
    /\b(\d+)\s*[-]?\s*pack\b/i,
    /\bset\s*of\s*(\d+)\b/i,
    /\bcombo\s*of\s*(\d+)\b/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const count = Number.parseInt(match[1], 10);
      if (Number.isFinite(count) && count > 0) return count;
    }
  }
  return null;
}

export function extractBrand(explicitBrand: string | null, normalizedTitle: string): string | null {
  if (explicitBrand && explicitBrand.trim()) {
    return explicitBrand.trim().toLowerCase();
  }
  for (const brand of KNOWN_BRANDS) {
    if (new RegExp(`\\b${brand}\\b`, "i").test(normalizedTitle)) {
      return brand;
    }
  }
  return null;
}

export function extractModel(
  explicitModel: string | null,
  normalizedTitle: string,
  brand: string | null
): string | null {
  if (explicitModel && explicitModel.trim()) {
    return normalizeText(explicitModel);
  }
  // Remove brand, storage/ram/size/colour/pack tokens to get core model signature
  let stripped = normalizedTitle;
  if (brand) {
    stripped = stripped.replace(new RegExp(`\\b${brand}\\b`, "gi"), " ");
  }
  stripped = stripped
    .replace(/\b\d{1,4}\s*(?:gb|tb)\b/gi, " ")
    .replace(/\b(?:uk|us|eu|size)\s*[:-]?\s*\d+(?:\.\d+)?\b/gi, " ")
    .replace(/\b(?:pack|set|combo)\s*of\s*\d+\b/gi, " ")
    .replace(/\b\d+\s*[-]?\s*pack\b/gi, " ")
    .replace(/\b(?:refurbished|renewed|used|pre-owned|open box)\b/gi, " ");

  for (const c of COLOURS) {
    stripped = stripped.replace(new RegExp(`\\b${c}\\b`, "gi"), " ");
  }

  const tokens = stripped.split(/\s+/).filter((t) => t.length > 0 && !STOP_WORDS.has(t));

  if (tokens.length === 0) return null;
  return tokens.slice(0, 4).join(" ");
}

export function normalizeOffer(offer: Offer): NormalizedSpecs {
  const combined = `${offer.title} ${offer.variant ?? ""}`.trim();
  const normalizedTitle = normalizeText(offer.title);
  const { ram, storage } = extractRamAndStorage(combined);
  const colour = extractColour(combined);
  const size = extractSize(combined);
  const packCount = extractPackCount(combined);
  const condition = extractCondition(combined);
  const itemKind = extractItemKind(combined);
  const brand = extractBrand(offer.brand, normalizedTitle);
  const model = extractModel(offer.model, normalizedTitle, brand);

  const tokens = normalizedTitle.split(/\s+/).filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  return {
    normalizedTitle,
    tokens,
    brand,
    model,
    storage,
    ram,
    colour,
    size,
    packCount,
    condition,
    itemKind,
    gtin: offer.gtin ? offer.gtin.trim() : null,
  };
}
