import type { NextRequest } from "next/server";

/**
 * Verifies same-origin for state-changing requests (CSRF defense-in-depth
 * alongside SameSite=Lax cookies).
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite === "cross-site") {
    return false;
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();

  const origin = request.headers.get("origin");
  if (origin) {
    if (!host) return false;
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return originHost === host.toLowerCase();
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    if (!host) return false;
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      return refererHost === host.toLowerCase();
    } catch {
      return false;
    }
  }

  // Allow non-browser requests that omit Origin/Referer when not cross-site
  return true;
}
