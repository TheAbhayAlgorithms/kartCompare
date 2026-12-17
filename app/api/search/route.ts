import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { saveOffersForRedirect } from "@/lib/offers/store";
import { aggregateSearch } from "@/lib/sources/aggregator";
import { getRegisteredAdapters } from "@/lib/sources/registry";

export const SearchQuerySchema = z
  .string()
  .trim()
  .min(2, "Query must be at least 2 characters.")
  .max(120, "Query must be 120 characters or fewer.");

export async function GET(request: NextRequest) {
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

  const adapters = getRegisteredAdapters();
  const result = await aggregateSearch(parsed.data, adapters);
  await saveOffersForRedirect(result.offers);

  return NextResponse.json(result, { status: 200 });
}
