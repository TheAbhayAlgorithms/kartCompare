import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { saveOffersForRedirect } from "@/lib/offers/store";
import { fetchImmersiveProductStores } from "@/lib/sources/serpapi-adapter";

const TokenSchema = z.string().trim().min(10, "Invalid product token").max(2048);

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  const parsed = TokenSchema.safeParse(token);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product token", message: parsed.error.issues[0]?.message ?? "Bad token" },
      { status: 400 }
    );
  }

  try {
    const offers = await fetchImmersiveProductStores(parsed.data, request.signal);
    await saveOffersForRedirect(offers);
    return NextResponse.json({ offers }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load store links";
    return NextResponse.json({ error: "Store lookup failed", message }, { status: 502 });
  }
}
