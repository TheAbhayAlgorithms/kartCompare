import { describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { GET as goGet } from "@/app/go/[offerId]/route";
import { getStoreSearchFallbackUrl, validateOutboundUrl } from "@/lib/security/outbound";

describe("outbound URL validation", () => {
  it("allows https URLs on exact allowlisted store hosts", () => {
    expect(validateOutboundUrl("https://www.amazon.in/dp/B001")).toBe(
      "https://www.amazon.in/dp/B001"
    );
    expect(validateOutboundUrl("https://www.flipkart.com/item/p/123")).toBe(
      "https://www.flipkart.com/item/p/123"
    );
  });

  it("blocks non-https schemes, credentials, and untrusted or spoofed hosts", () => {
    expect(validateOutboundUrl("http://www.amazon.in/dp/B001")).toBeNull();
    expect(validateOutboundUrl("javascript:alert(1)")).toBeNull();
    expect(validateOutboundUrl("data:text/html,hi")).toBeNull();
    expect(validateOutboundUrl("https://user:pass@www.amazon.in/dp/B001")).toBeNull();
    expect(validateOutboundUrl("https://evil.com/phish")).toBeNull();
    expect(validateOutboundUrl("https://amazon.in.evil.com/phish")).toBeNull();
  });

  it("builds allowlisted Search on <store> fallback URLs", () => {
    expect(getStoreSearchFallbackUrl("Myntra", "running shoes")).toBe(
      "https://www.myntra.com/running-shoes"
    );
    expect(getStoreSearchFallbackUrl("Ajio", "denim jacket")).toBe(
      "https://www.ajio.com/search/?text=denim%20jacket"
    );
    expect(getStoreSearchFallbackUrl("UnknownStore", "item")).toBeNull();
  });
});

describe("GET /go/[offerId]", () => {
  it("returns friendly 404 for invented offerId and ignores query-string urls", async () => {
    vi.spyOn(prisma.offer, "findUnique").mockResolvedValueOnce(null);

    const req = new Request("http://localhost:3000/go/invented-id?url=https://evil.example.com");
    const res = await goGet(req, { params: Promise.resolve({ offerId: "invented-id" }) });

    expect(res.status).toBe(404);
    const html = await res.text();
    expect(html).toContain("Store link not found (404)");
  });

  it("redirects 302 to validated stored URL and records only offerId, storeName, and time", async () => {
    vi.spyOn(prisma.offer, "findUnique").mockResolvedValueOnce({
      id: "offer-123",
      storeName: "Amazon.in",
      url: "https://www.amazon.in/dp/B09TEST123",
      hidden: false,
    } as never);
    const createSpy = vi.spyOn(prisma.clickEvent, "create").mockResolvedValueOnce({} as never);

    const req = new Request("http://localhost:3000/go/offer-123?url=https://evil.com");
    const res = await goGet(req, { params: Promise.resolve({ offerId: "offer-123" }) });

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://www.amazon.in/dp/B09TEST123");
    expect(createSpy).toHaveBeenCalledWith({
      data: {
        offerId: "offer-123",
        storeName: "Amazon.in",
      },
    });
  });
});
