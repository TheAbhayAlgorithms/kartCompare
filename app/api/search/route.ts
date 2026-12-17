import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runCachedSearch } from "@/lib/cache/search-cache";
import { filterVisibleOffers } from "@/lib/offers/visibility";
import { extractClientIp, searchRateLimiter } from "@/lib/security/rate-limit";

export const SearchQuerySchema = z
  .string()
  .trim()
  .min(2, "Query must be at least 2 characters.")
  .max(120, "Query must be 120 characters or fewer.");

export async function GET(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rate = searchRateLimiter.check(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded", message: "Too many search requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const parsed = SearchQuerySchema.safeParse(rawQuery);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid search query",
        message: parsed.error.issues[0]?.message ?? "Query must be 2 to 120 characters.",
      },
      { status: 400 }
    );
  }

  const refresh = request.nextUrl.searchParams.get("refresh") === "1";
  const result = await runCachedSearch(parsed.data, { refresh });
  const visibleOffers = await filterVisibleOffers(result.offers);

  return NextResponse.json({ ...result, offers: visibleOffers }, { status: 200 });
}
