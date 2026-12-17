import type { AdapterAvailabilityState, Offer, SourceAdapter } from "./types";

/**
 * Documented stub for Amazon Creators API (amazon.in).
 *
 * Official docs:
 * - https://webservices.amazon.com/paapi5/documentation/register-for-pa-api.html
 * - Associates Central -> Tools -> Creators API
 *
 * Eligibility:
 * - Legacy PA-API 5.0 was retired in May 2026 and replaced by Creators API (OAuth credentials).
 * - Requires an approved Amazon Associates India account AND at least 10 qualifying sales
 *   in the last 30 days.
 */
export class AmazonCreatorsStubAdapter implements SourceAdapter {
  readonly id = "amazon-creators";
  readonly name = "Amazon.in (Creators API)";

  isEnabled(): boolean {
    return false;
  }

  getAvailabilityState(): AdapterAvailabilityState {
    return "unavailable";
  }

  getStatusReason(): string {
    return "Unavailable: requires approved Amazon Associates India account with 10+ qualifying sales in the last 30 days.";
  }

  async search(): Promise<Offer[]> {
    return [];
  }
}
