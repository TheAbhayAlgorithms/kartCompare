import { z } from "zod";
import { safeServerFetch } from "@/lib/security/ssrf";
import type { AdapterAvailabilityState, Offer, SourceAdapter } from "./types";

/**
 * Cuelinks Publisher API v3 adapter (for Myntra, Ajio, and other Indian campaigns).
 * Docs: https://developers.cuelinks.com/ (Base URL: https://developers.cuelinks.com/pub_api/v3/)
 *
 * Important truthfulness rule:
 * - Cuelinks provides campaign discovery (read:campaigns) and tracked deeplink generation
 *   (write:links), NOT a universal live SKU price feed for Myntra/Ajio.
 * - Therefore this adapter NEVER invents prices; it can only verify campaign availability
 *   or generate tracked search/store links when CUELINKS_API_KEY is configured.
 */
const CUELINKS_BASE_URL = "https://developers.cuelinks.com/pub_api/v3";

const CuelinksCampaignsResponseSchema = z.object({
  campaigns: z
    .array(
      z.object({
        id: z.number().optional(),
        name: z.string().optional(),
        domain: z.string().optional(),
      })
    )
    .optional()
    .default([]),
});

function getCuelinksApiKey(): string | null {
  const key = process.env.CUELINKS_API_KEY?.trim();
  return key ? key : null;
}

export class CuelinksAffiliateAdapter implements SourceAdapter {
  readonly id = "cuelinks-affiliate";
  readonly name = "Cuelinks (Myntra, Ajio & Affiliate Links)";

  isEnabled(): boolean {
    return getCuelinksApiKey() !== null;
  }

  getAvailabilityState(): AdapterAvailabilityState {
    return this.isEnabled() ? "enabled" : "waiting_for_credentials";
  }

  getStatusReason(): string {
    return this.isEnabled()
      ? "Enabled (CUELINKS_API_KEY configured; tracked links only, no live price feed)"
      : "Waiting for credentials: set CUELINKS_API_KEY in .env.local (links only; no price feed confirmed).";
  }

  async search(query: string, signal?: AbortSignal): Promise<Offer[]> {
    const apiKey = getCuelinksApiKey();
    if (!apiKey || !query.trim()) {
      return [];
    }

    const response = await safeServerFetch(`${CUELINKS_BASE_URL}/campaigns`, {
      headers: {
        Authorization: `Token ${apiKey}`,
      },
      signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Cuelinks API request failed (${response.status})`);
    }

    const json: unknown = await response.json();
    CuelinksCampaignsResponseSchema.parse(json);

    // Cuelinks does not supply live SKU prices for Myntra/Ajio; never invent prices.
    return [];
  }
}
