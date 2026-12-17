import { z } from "zod";
import { safeServerFetch } from "@/lib/security/ssrf";
import type { AdapterAvailabilityState, Offer, SourceAdapter } from "./types";

/**
 * Official Flipkart Affiliate API adapter.
 * Docs: https://affiliate.flipkart.com/api-docs/af_overview.html
 *
 * Rules:
 * - Requires Fk-Affiliate-Id and Fk-Affiliate-Token headers (direct sign-ups may be paused).
 * - Feed URLs expire within 10 hours (never cache longer than 10 hours).
 * - Outbound links must include affid=<trackingId>.
 */
export const FLIPKART_MAX_CACHE_SECONDS = 10 * 60 * 60; // 10 hours

const FlipkartFeedDirectorySchema = z.object({
  apiGroups: z
    .object({
      affiliate: z
        .object({
          apiListings: z.record(
            z.string(),
            z.object({
              availableVariants: z
                .record(
                  z.string(),
                  z.object({
                    get: z.string().url(),
                  })
                )
                .optional(),
            })
          ),
        })
        .optional(),
    })
    .optional(),
});

function getFlipkartCreds(): { affiliateId: string; token: string } | null {
  const affiliateId = process.env.FLIPKART_AFFILIATE_ID?.trim();
  const token = process.env.FLIPKART_AFFILIATE_TOKEN?.trim();
  if (!affiliateId || !token) return null;
  return { affiliateId, token };
}

export function appendFlipkartTrackingId(rawUrl: string, affiliateId: string): string {
  const url = new URL(rawUrl);
  url.searchParams.set("affid", affiliateId);
  return url.toString();
}

export class FlipkartAffiliateAdapter implements SourceAdapter {
  readonly id = "flipkart-affiliate";
  readonly name = "Flipkart Affiliate API";

  isEnabled(): boolean {
    return getFlipkartCreds() !== null;
  }

  getAvailabilityState(): AdapterAvailabilityState {
    return this.isEnabled() ? "enabled" : "waiting_for_credentials";
  }

  getStatusReason(): string {
    return this.isEnabled()
      ? "Enabled (FLIPKART_AFFILIATE_ID and FLIPKART_AFFILIATE_TOKEN configured)"
      : "Waiting for credentials: set FLIPKART_AFFILIATE_ID and FLIPKART_AFFILIATE_TOKEN in .env.local (direct sign-ups may be paused).";
  }

  async search(query: string, signal?: AbortSignal): Promise<Offer[]> {
    const creds = getFlipkartCreds();
    if (!creds || !query.trim()) {
      return [];
    }

    // Verify feed directory endpoint per official docs before querying category feeds
    const directoryUrl = `https://affiliate-api.flipkart.net/affiliate/api/${encodeURIComponent(creds.affiliateId)}.json`;
    const response = await safeServerFetch(directoryUrl, {
      headers: {
        "Fk-Affiliate-Id": creds.affiliateId,
        "Fk-Affiliate-Token": creds.token,
      },
      signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Flipkart Affiliate directory request failed (${response.status})`);
    }

    const json: unknown = await response.json();
    FlipkartFeedDirectorySchema.parse(json);

    // Category feed traversal & matching is intentionally deferred until live token is tested;
    // never invent prices or endpoints.
    return [];
  }
}
