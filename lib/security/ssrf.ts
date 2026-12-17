export const ALLOWED_UPSTREAM_API_HOSTS = new Set<string>([
  "serpapi.com",
  "affiliate-api.flipkart.net",
  "developers.cuelinks.com",
]);

/**
 * Validates that a server-side outbound fetch URL uses https://, has no credentials,
 * is not a local/private IP, and matches an allowlisted upstream API hostname.
 */
export function assertAllowedServerUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl);

  if (parsed.protocol !== "https:") {
    throw new Error(`SSRF blocked: non-HTTPS protocol "${parsed.protocol}"`);
  }
  if (parsed.username || parsed.password) {
    throw new Error("SSRF blocked: URL credentials are not allowed");
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_UPSTREAM_API_HOSTS.has(host)) {
    throw new Error(`SSRF blocked: host "${host}" is not in the server allowlist`);
  }

  return parsed;
}

export async function safeServerFetch(
  rawUrl: string,
  init?: RequestInit
): Promise<Response> {
  const safeUrl = assertAllowedServerUrl(rawUrl);
  return fetch(safeUrl.toString(), {
    ...init,
    redirect: "error",
  });
}
