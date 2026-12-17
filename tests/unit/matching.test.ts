import { describe, expect, it } from "vitest";
import { computeMedian, matchOffers } from "@/lib/matching/match";
import {
  extractColour,
  extractCondition,
  extractItemKind,
  extractPackCount,
  extractRamAndStorage,
  extractSize,
  normalizeOffer,
} from "@/lib/matching/normalize";
import type { Offer } from "@/lib/sources/types";

let seq = 1;
function makeOffer(overrides: Partial<Offer> & { title: string; priceINR?: number }): Offer {
  const id = `test-${seq++}`;
  return {
    id,
    sourceId: "test",
    storeName: `Store-${id}`,
    brand: null,
    model: null,
    variant: null,
    gtin: null,
    priceINR: 100000,
    mrpINR: null,
    deliveryFeeINR: 0,
    inStock: true,
    url: null,
    imageUrl: null,
    checkedAt: "2026-12-17T06:30:00.000Z",
    ...overrides,
  };
}

describe("normalization (16 cases)", () => {
  it("1. extracts storage in GB", () => {
    expect(extractRamAndStorage("Apple iPhone 15 128GB").storage).toBe("128GB");
  });

  it("2. extracts storage in TB", () => {
    expect(extractRamAndStorage("Apple iPhone 15 Pro 1 TB").storage).toBe("1TB");
  });

  it("3. extracts RAM + storage slash notation 8/128GB", () => {
    expect(extractRamAndStorage("OnePlus Nord 8/128GB")).toEqual({ ram: "8GB", storage: "128GB" });
  });

  it("4. extracts RAM + storage plus notation 12GB + 256GB", () => {
    expect(extractRamAndStorage("Samsung S24 12GB + 256GB")).toEqual({
      ram: "12GB",
      storage: "256GB",
    });
  });

  it("5. extracts explicit RAM without confusing with storage", () => {
    expect(extractRamAndStorage("Redmi Note 13 8GB RAM 256GB")).toEqual({
      ram: "8GB",
      storage: "256GB",
    });
  });

  it("6. extracts multi-word colour", () => {
    expect(extractColour("AuraSound Headphones Midnight Black")).toBe("midnight black");
  });

  it("7. normalizes gray to grey", () => {
    expect(extractColour("Running Shoes Slate Gray")).toBe("slate grey");
  });

  it("8. extracts UK shoe size", () => {
    expect(extractSize("Nike Running Shoes UK 9")).toBe("UK 9");
  });

  it("9. extracts US shoe size", () => {
    expect(extractSize("Asics Gel US 10.5")).toBe("US 10.5");
  });

  it("10. extracts generic size", () => {
    expect(extractSize("Running Shoes Size 9")).toBe("SIZE 9");
  });

  it("11. extracts apparel size XL", () => {
    expect(extractSize("Cotton T-Shirt Size XL")).toBe("XL");
  });

  it("12. extracts pack of N", () => {
    expect(extractPackCount("AA Batteries Pack of 4")).toBe(4);
  });

  it("13. extracts N-pack", () => {
    expect(extractPackCount("Socks 3-Pack Cotton")).toBe(3);
  });

  it("14. detects refurbished / renewed / open box", () => {
    expect(extractCondition("Refurbished iPhone 14")).toBe("refurbished");
    expect(extractCondition("Renewed OnePlus 11")).toBe("refurbished");
    expect(extractCondition("Open Box Sony Headphones")).toBe("refurbished");
  });

  it("15. detects used / pre-owned", () => {
    expect(extractCondition("Used iPhone 13 128GB")).toBe("used");
    expect(extractCondition("Pre-Owned Samsung S23")).toBe("used");
  });

  it("16. detects accessories and bundles", () => {
    expect(extractItemKind("Silicone Back Cover Case for iPhone 15")).toBe("accessory");
    expect(extractItemKind("Tempered Glass Screen Protector iPhone 15")).toBe("accessory");
    expect(extractItemKind("iPhone 15 128GB + Charger Combo Bundle")).toBe("bundle");
    expect(extractItemKind("Apple iPhone 15 128GB Black")).toBe("main");
  });
});

describe("matching & near-miss separation (26 cases)", () => {
  it("17. merges identical GTIN offers as Exact match", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black", gtin: "195949035944", priceINR: 6599900 }),
      makeOffer({ title: "iPhone 15 (128 GB, Black)", gtin: "195949035944", priceINR: 6699900 }),
    ]);
    expect(res.groups).toHaveLength(1);
    expect(res.groups[0]?.confidence).toBe("Exact match");
    expect(res.groups[0]?.offers).toHaveLength(2);
  });

  it("18. merges same brand + model + variant as Exact match", () => {
    const res = matchOffers([
      makeOffer({
        title: "boAt Airdopes 141 Black",
        brand: "boAt",
        model: "Airdopes 141",
        priceINR: 129900,
      }),
      makeOffer({
        title: "boAt Airdopes 141 Black TWS",
        brand: "boAt",
        model: "Airdopes 141",
        priceINR: 139900,
      }),
    ]);
    expect(res.groups).toHaveLength(1);
    expect(res.groups[0]?.confidence).toBe("Exact match");
  });

  it("19. NEVER merges 128GB with 256GB even with identical brand/model", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black", brand: "Apple", model: "iPhone 15" }),
      makeOffer({ title: "Apple iPhone 15 256GB Black", brand: "Apple", model: "iPhone 15" }),
    ]);
    const totalInGroups = res.groups.reduce((n, g) => n + (g.offers.length > 1 ? 1 : 0), 0);
    expect(totalInGroups).toBe(0);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("20. NEVER merges 256GB with 512GB", () => {
    const res = matchOffers([
      makeOffer({ title: "Samsung Galaxy S24 256GB Black" }),
      makeOffer({ title: "Samsung Galaxy S24 512GB Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("21. NEVER merges 128GB with 1TB", () => {
    const res = matchOffers([
      makeOffer({ title: "iPhone 15 Pro 128GB Titanium" }),
      makeOffer({ title: "iPhone 15 Pro 1TB Titanium" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("22. NEVER merges 8GB RAM with 12GB RAM on same storage", () => {
    const res = matchOffers([
      makeOffer({ title: "OnePlus 12R 8GB RAM 256GB Blue" }),
      makeOffer({ title: "OnePlus 12R 12GB RAM 256GB Blue" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("23. NEVER merges Black with Blue colour", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black" }),
      makeOffer({ title: "Apple iPhone 15 128GB Blue" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("24. NEVER merges UK 9 with UK 10 shoe size", () => {
    const res = matchOffers([
      makeOffer({ title: "Nike Revolution Running Shoes UK 9 Black" }),
      makeOffer({ title: "Nike Revolution Running Shoes UK 10 Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("25. NEVER merges UK 9 with US 9 shoe size", () => {
    const res = matchOffers([
      makeOffer({ title: "Adidas Ultraboost UK 9 Black" }),
      makeOffer({ title: "Adidas Ultraboost US 9 Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("26. NEVER merges Size L with Size XL", () => {
    const res = matchOffers([
      makeOffer({ title: "Puma Training T-Shirt Size L Black" }),
      makeOffer({ title: "Puma Training T-Shirt Size XL Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("27. NEVER merges Pack of 1 with Pack of 2", () => {
    const res = matchOffers([
      makeOffer({ title: "Duracell AA Battery Pack of 1" }),
      makeOffer({ title: "Duracell AA Battery Pack of 2" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("28. NEVER merges unspecified pack with Pack of 4", () => {
    const res = matchOffers([
      makeOffer({ title: "Cotton Ankle Socks Black" }),
      makeOffer({ title: "Cotton Ankle Socks Black Pack of 4" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("29. NEVER merges New with Refurbished", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black" }),
      makeOffer({ title: "Refurbished Apple iPhone 15 128GB Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
    expect(res.similarProducts.some((g) => g.condition === "refurbished")).toBe(true);
  });

  it("30. NEVER merges New with Used", () => {
    const res = matchOffers([
      makeOffer({ title: "Sony WH-1000XM5 Black" }),
      makeOffer({ title: "Used Sony WH-1000XM5 Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
    expect(res.similarProducts.some((g) => g.condition === "used")).toBe(true);
  });

  it("31. NEVER merges Phone with Phone Case accessory", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black" }),
      makeOffer({ title: "Silicone Back Cover Case for Apple iPhone 15 128GB Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
    expect(res.similarProducts.some((g) => g.itemKind === "accessory")).toBe(true);
  });

  it("32. NEVER merges Phone with Tempered Glass screen guard", () => {
    const res = matchOffers([
      makeOffer({ title: "Samsung Galaxy S24 256GB Black" }),
      makeOffer({ title: "Tempered Glass Screen Protector for Samsung Galaxy S24" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("33. NEVER merges Single unit with Bundle", () => {
    const res = matchOffers([
      makeOffer({ title: "boAt Airdopes 141 Black" }),
      makeOffer({ title: "boAt Airdopes 141 Black Combo Bundle" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
    expect(res.similarProducts.some((g) => g.itemKind === "bundle")).toBe(true);
  });

  it("34. NEVER merges 42mm watch with 46mm watch", () => {
    const res = matchOffers([
      makeOffer({ title: "Samsung Galaxy Watch 6 42mm Black" }),
      makeOffer({ title: "Samsung Galaxy Watch 6 46mm Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("35. NEVER merges 43-inch TV with 55-inch TV", () => {
    const res = matchOffers([
      makeOffer({ title: "Sony Bravia 43 inch 4K TV" }),
      makeOffer({ title: "Sony Bravia 55 inch 4K TV" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("36. NEVER merges when one has storage and the other omits storage", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black" }),
      makeOffer({ title: "Apple iPhone 15 Black" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("37. NEVER merges when GTINs match but condition differs (new vs refurbished)", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black", gtin: "111222333" }),
      makeOffer({ title: "Refurbished Apple iPhone 15 128GB Black", gtin: "111222333" }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(1);
  });

  it("38. classifies high-similarity titles without explicit brand/model as Possible match", () => {
    const res = matchOffers([
      makeOffer({ title: "UltraQuiet Wireless ANC Over Ear Headphones Black" }),
      makeOffer({ title: "UltraQuiet Wireless ANC Over Ear Headphones Black Edition" }),
    ]);
    expect(res.groups).toHaveLength(1);
    expect(res.groups[0]?.confidence).toBe("Possible match");
  });

  it("39. lists uncertain lower-similarity products under Similar products instead of merging", () => {
    const res = matchOffers([
      makeOffer({ title: "boAt Airdopes 141 Wireless Earbuds Black" }),
      makeOffer({ title: "boAt Airdopes 131 Wireless Earbuds Black" }),
    ]);
    expect(res.groups).toHaveLength(1);
    expect(res.groups[0]?.offers).toHaveLength(1);
    expect(res.similarProducts).toHaveLength(1);
  });

  it("40. flags outlier price far below median as check carefully", () => {
    const res = matchOffers([
      makeOffer({ title: "Apple iPhone 15 128GB Black", gtin: "195949035944", priceINR: 6600000 }),
      makeOffer({ title: "Apple iPhone 15 128GB Black", gtin: "195949035944", priceINR: 6700000 }),
      makeOffer({ title: "Apple iPhone 15 128GB Black", gtin: "195949035944", priceINR: 2500000 }),
    ]);
    expect(res.groups[0]?.offers).toHaveLength(3);
    const flagged = res.groups[0]?.offers.filter((o) => o.checkCarefully);
    expect(flagged).toHaveLength(1);
    expect(flagged?.[0]?.priceINR).toBe(2500000);
  });

  it("41. does NOT flag normal competitive prices near median", () => {
    const res = matchOffers([
      makeOffer({ title: "boAt Airdopes 141 Black", priceINR: 129900 }),
      makeOffer({ title: "boAt Airdopes 141 Black", priceINR: 139900 }),
      makeOffer({ title: "boAt Airdopes 141 Black", priceINR: 149900 }),
    ]);
    expect(res.groups[0]?.offers.every((o) => !o.checkCarefully)).toBe(true);
  });

  it("42. computes median accurately for odd and even counts and normalizes specs", () => {
    expect(computeMedian([100, 300, 200])).toBe(200);
    expect(computeMedian([100, 200, 300, 400])).toBe(250);
    const specs = normalizeOffer(makeOffer({ title: "Apple iPhone 15 128GB Black" }));
    expect(specs.brand).toBe("apple");
    expect(specs.storage).toBe("128GB");
    expect(specs.colour).toBe("black");
  });
});
