import type { Metadata } from "next";
import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { SearchResultsClient } from "@/components/SearchResultsClient";
import { searchDemoCatalog } from "@/lib/demo-data";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  return {
    title: trimmed ? `Results for "${trimmed}"` : "Search products",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const result = searchDemoCatalog(q);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <SearchBar defaultValue={result.query} size="compact" />
      </div>

      {!result.query ? (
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
      ) : result.error ? (
        <section
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-6 dark:border-red-800 dark:bg-red-950/50"
        >
          <h1 className="text-lg font-bold text-red-900 dark:text-red-200">
            Could not load price results
          </h1>
          <p className="mt-1 text-sm text-red-800 dark:text-red-300">{result.error}</p>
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
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Results for &ldquo;{result.query}&rdquo;
            </h1>
          </div>

          {result.failedSources.length > 0 ? (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <strong className="font-semibold">Partial results:</strong> Some sources did not
              respond ({result.failedSources.join(", ")}). Showing available offers below.
            </div>
          ) : null}

          {result.products.length === 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/70">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                No matching demo products found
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
            <SearchResultsClient products={result.products} />
          )}
        </>
      )}
    </main>
  );
}
