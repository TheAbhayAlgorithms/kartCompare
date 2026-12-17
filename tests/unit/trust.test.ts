import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as reportPost } from "@/app/api/reports/route";
import { prisma } from "@/lib/db";
import { filterVisibleOffers, isOfferFresh } from "@/lib/offers/visibility";
import {
  createAdminSessionToken,
  hashAdminPassword,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "@/lib/security/admin-auth";
import type { Offer } from "@/lib/sources/types";

describe("offer freshness and hidden filtering", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects offers older than MAX_OFFER_AGE_HOURS (24h default)", () => {
    const now = Date.parse("2026-12-17T12:00:00.000Z");
    expect(isOfferFresh("2026-12-17T06:00:00.000Z", now)).toBe(true);
    expect(isOfferFresh("2026-12-15T10:00:00.000Z", now)).toBe(false);
  });

  it("filters out hidden offers and stale offers", async () => {
    const now = Date.parse("2026-12-17T12:00:00.000Z");
    vi.spyOn(prisma.offer, "findMany").mockResolvedValueOnce([{ id: "off-hidden" }] as never);
    vi.spyOn(prisma.searchCache, "findUnique").mockResolvedValueOnce(null);

    const offers: Offer[] = [
      {
        id: "off-ok",
        sourceId: "demo",
        storeName: "BazaarOne",
        title: "Good Offer",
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
        checkedAt: "2026-12-17T10:00:00.000Z",
      },
      {
        id: "off-hidden",
        sourceId: "demo",
        storeName: "DesiMart",
        title: "Hidden Offer",
        brand: null,
        model: null,
        variant: null,
        gtin: null,
        priceINR: 90000,
        mrpINR: null,
        deliveryFeeINR: 0,
        inStock: true,
        url: null,
        imageUrl: null,
        checkedAt: "2026-12-17T10:00:00.000Z",
      },
      {
        id: "off-stale",
        sourceId: "demo",
        storeName: "ValueHub",
        title: "Stale Offer",
        brand: null,
        model: null,
        variant: null,
        gtin: null,
        priceINR: 80000,
        mrpINR: null,
        deliveryFeeINR: 0,
        inStock: true,
        url: null,
        imageUrl: null,
        checkedAt: "2026-12-15T08:00:00.000Z",
      },
    ];

    const visible = await filterVisibleOffers(offers, now);
    expect(visible.map((o) => o.id)).toEqual(["off-ok"]);
  });
});

describe("admin auth & report spam protection", () => {
  it("hashes and verifies admin password with scrypt + timingSafeEqual", () => {
    const hash = hashAdminPassword("correct-horse-battery-staple");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(verifyAdminPassword("correct-horse-battery-staple", hash)).toBe(true);
    expect(verifyAdminPassword("wrong-password", hash)).toBe(false);
  });

  it("creates and verifies signed admin session tokens", () => {
    const now = Date.now();
    const token = createAdminSessionToken(now);
    expect(verifyAdminSessionToken(token, now + 1000)).toBe(true);
    expect(verifyAdminSessionToken(token, now + 9 * 60 * 60 * 1000)).toBe(false);
    expect(verifyAdminSessionToken("tampered.token.sig", now)).toBe(false);
  });

  it("silently drops honeypot spam reports without writing to DB", async () => {
    const createSpy = vi.spyOn(prisma.priceReport, "create");
    const req = new NextRequest("http://localhost:3000/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.10" },
      body: JSON.stringify({
        offerId: "demo-off-hp-1",
        storeName: "BazaarOne",
        reason: "Wrong price",
        website: "https://spam.example.com",
      }),
    });

    const res = await reportPost(req);
    expect(res.status).toBe(201);
    expect(createSpy).not.toHaveBeenCalled();
  });
});
