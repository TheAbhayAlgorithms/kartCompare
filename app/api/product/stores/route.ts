import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { saveOffersForRedirect } from "@/lib/offers/store";
import { getBudgetStatus, recordSerpApiCreditUsed } from "@/lib/quota/budget";
import { extractClientIp, searchRateLimiter } from "@/lib/security/rate-limit";
import { fetchImmersiveProductStores } from "@/lib/sources/serpapi-adapter";

const TokenSchema = z.string().trim().min(10, "Invalid product token").max(2048);

export async function GET(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rate = searchRateLimiter.check(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded", message: "Too many requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const token = request.nextUrl.searchParams.get("token") ?? "";
  const parsed = TokenSchema.safeParse(token);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product token", message: parsed.error.issues[0]?.message ?? "Bad token" },
      { status: 400 }
    );
  }

  const budget = await getBudgetStatus();
  if (budget.exhausted) {
    return NextResponse.json(
      {
        error: "Quota exhausted",
        message: "Daily or monthly search credit budget is exhausted.",
      },
      { status: 429 }
    );
  }

  try {
    const offers = await fetchImmersiveProductStores(parsed.data, request.signal);
    await recordSerpApiCreditUsed(1);
    await saveOffersForRedirect(offers);
    return NextResponse.json({ offers }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load store links";
    return NextResponse.json({ error: "Store lookup failed", message }, { status: 502 });
  }
}
