import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How we get prices",
  description:
    "How KartCompare collects, refreshes, matches, and sorts product prices without paid ranking.",
};

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        How we get prices
      </h1>
      <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
        KartCompare is a search-only price comparison site for India. Here is exactly how prices
        are sourced, matched, and displayed.
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">1. Data sources</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            We only use official APIs, licensed data providers, and approved affiliate feeds. We do
            not run custom scrapers against Amazon, Flipkart, Myntra, Ajio, or any other store.
            Because some stores do not offer a public price API, coverage varies—especially for
            fashion. When a store has no direct price feed, we only show a plain &ldquo;Search on
            store&rdquo; link with no price.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            2. Refresh time and maximum age
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Normalised search queries are cached for up to 3 hours by default (or shorter where a
            provider&apos;s terms require it) to protect API quotas and keep searches fast. Every
            offer always shows the real date and time it was checked in IST. Offers older than the
            maximum age (24 hours by default) are automatically hidden.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            3. Product matching
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Offers are matched in order: GTIN barcode first, then brand + model + all variant fields
            (storage, RAM, colour, size, pack count), then a title similarity score. Different
            variants (such as 128 GB vs 256 GB, or UK 9 vs UK 10), refurbished/used items,
            accessories, and bundles are never merged into the main group and are listed separately
            under &ldquo;Similar products&rdquo;. Prices far below the group median are flagged with
            &ldquo;check carefully&rdquo;.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            4. Sorting and fairness
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Results are sorted strictly by price (or user-selected sort). Affiliate relationships
            never change sort order. We never use fake countdowns, fake scarcity notices, paid
            ranking, or preselected boxes. &ldquo;Lowest among results found&rdquo; means the lowest
            price among the offers returned for that search—not the lowest price anywhere on the
            internet.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            5. Affiliate income and limits
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            When affiliate links are active, KartCompare may earn a small commission if you buy
            through an outbound store link—at no extra cost to you. An affiliate disclosure is
            shown next to those links. Unknown delivery fees or stock status are always displayed as
            &ldquo;not known&rdquo;, never as ₹0.
          </p>
        </section>
      </div>

      <div className="mt-8">
        <Link
          href="/"
          className="inline-block rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
        >
          Back to search
        </Link>
      </div>
    </main>
  );
}
