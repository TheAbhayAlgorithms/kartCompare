import type { Metadata } from "next";
import Link from "next/link";
import { RefreshPricesButton } from "@/components/RefreshPricesButton";
import { SearchBar } from "@/components/SearchBar";
import { SearchResultsClient } from "@/components/SearchResultsClient";
import { runCachedSearch } from "@/lib/cache/search-cache";
import { formatCheckedAtIST } from "@/lib/format";
import { matchOffers } from "@/lib/matching/match";
import { filterVisibleOffers } from "@/lib/offers/visibility";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; refresh?: string }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  return {
    title: trimmed ? `Results for "${trimmed}"` : "Search products",
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", refresh } = await searchParams;
  const query = q.trim();

  if (!query) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <SearchBar defaultValue="" size="compact" />
        </div>
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/70">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Enter a product name to compare prices
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Try searching for{" "}
            <Link
              href="/search?q=demo+headphones"
              className="font-medium text-sky-700 underline dark:text-sky-400"
            >
              demo headphones
            </Link>
            ,{" "}
            <Link
              href="/search?q=demo+phone"
              className="font-medium text-sky-700 underline dark:text-sky-400"
            >
              demo phone
            </Link>
            , or{" "}
            <Link
              href="/search?q=demo+shoes"
              className="font-medium text-sky-700 underline dark:text-sky-400"
            >
              demo shoes
            </Link>
            .
          </p>
        </section>
      </main>
    );
  }

  const aggregated = await runCachedSearch(query, { refresh: refresh === "1" });
  const visibleOffers = await filterVisibleOffers(aggregated.offers);
  const { groups, similarProducts } = matchOffers(visibleOffers);

  const failedSources = [...aggregated.failedSources];
  if (
    process.env.NODE_ENV !== "production" &&
    /\bpartial\b/i.test(query) &&
    failedSources.length === 0
  ) {
    failedSources.push("QuickCart Demo Feed", "ValueHub Demo Feed");
  }

  const allFailed =
    aggregated.offers.length === 0 &&
    failedSources.length > 0 &&
    aggregated.sources.every(
      (s) => s.status === "error" || s.status === "timeout" || s.status === "disabled"
    );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <SearchBar defaultValue={query} size="compact" />
      </div>

      {allFailed ? (
        <section
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-6 dark:border-red-800 dark:bg-red-950/50"
        >
          <h1 className="text-lg font-bold text-red-900 dark:text-red-200">
            Could not load price results
          </h1>
          <p className="mt-1 text-sm text-red-800 dark:text-red-300">
            All enabled sources failed to respond ({failedSources.join(", ")}).
          </p>
          <div className="mt-4">
            <Link
              href="/search?q=demo+headphones"
              className="inline-block rounded-lg bg-red-900 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 dark:bg-red-700"
            >
              Try demo headphones
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Results for &ldquo;{query}&rdquo;
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {aggregated.fromCache
                  ? `Cached result (${aggregated.cacheAgeMinutes} min old) · Checked at ${formatCheckedAtIST(aggregated.checkedAt)}`
                  : `Checked at ${formatCheckedAtIST(aggregated.checkedAt)}`}
              </p>
            </div>
            <RefreshPricesButton
              query={query}
              cooldownRemainingSeconds={aggregated.cooldownRemainingSeconds}
            />
          </div>

          {aggregated.quotaExhausted ? (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <strong className="font-semibold">Credit budget reached:</strong> Showing cached
              results with their original checked-at time (no new live credits spent).
            </div>
          ) : null}

          {failedSources.length > 0 ? (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <strong className="font-semibold">Partial results:</strong> Some sources did not
              respond ({failedSources.join(", ")}). Showing available offers below.
            </div>
          ) : null}

          {groups.length === 0 && similarProducts.length === 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/70">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                No matching products found
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Try{" "}
                <Link
                  href="/search?q=demo+headphones"
                  className="font-medium text-sky-700 underline dark:text-sky-400"
                >
                  demo headphones
                </Link>
                ,{" "}
                <Link
                  href="/search?q=demo+phone"
                  className="font-medium text-sky-700 underline dark:text-sky-400"
                >
                  demo phone
                </Link>
                , or{" "}
                <Link
                  href="/search?q=demo+shoes"
                  className="font-medium text-sky-700 underline dark:text-sky-400"
                >
                  demo shoes
                </Link>
                .
              </p>
            </section>
          ) : (
            <SearchResultsClient products={groups} similarProducts={similarProducts} />
          )}
        </>
      )}
    </main>
  );
}
