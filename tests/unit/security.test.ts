import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { verifySameOrigin } from "@/lib/security/csrf";
import { assertAllowedServerUrl } from "@/lib/security/ssrf";

describe("CSRF same-origin verification", () => {
  it("allows same-origin requests", () => {
    const req = new NextRequest("http://localhost:3000/api/reports", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "sec-fetch-site": "same-origin",
      },
    });
    expect(verifySameOrigin(req)).toBe(true);
  });

  it("blocks cross-origin and cross-site requests", () => {
    const crossOrigin = new NextRequest("http://localhost:3000/api/reports", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil.example.com",
      },
    });
    expect(verifySameOrigin(crossOrigin)).toBe(false);

    const crossSite = new NextRequest("http://localhost:3000/api/reports", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(verifySameOrigin(crossSite)).toBe(false);
  });
});

describe("SSRF upstream host allowlist", () => {
  it("allows approved https upstream API hosts", () => {
    expect(assertAllowedServerUrl("https://serpapi.com/search.json").hostname).toBe("serpapi.com");
    expect(
      assertAllowedServerUrl("https://affiliate-api.flipkart.net/affiliate/api/test.json").hostname
    ).toBe("affiliate-api.flipkart.net");
  });

  it("blocks non-https, private IPs, and unapproved hosts", () => {
    expect(() => assertAllowedServerUrl("http://serpapi.com/search.json")).toThrow(/SSRF/);
    expect(() => assertAllowedServerUrl("https://127.0.0.1/admin")).toThrow(/SSRF/);
    expect(() => assertAllowedServerUrl("https://169.254.169.254/latest/meta-data")).toThrow(
      /SSRF/
    );
    expect(() => assertAllowedServerUrl("https://serpapi.com.evil.com/x")).toThrow(/SSRF/);
  });
});
