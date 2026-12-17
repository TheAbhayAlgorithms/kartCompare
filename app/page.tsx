import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";

const EXAMPLE_SEARCHES = [
  { label: "demo headphones", query: "demo headphones" },
  { label: "demo phone", query: "demo phone" },
  { label: "demo shoes", query: "demo shoes" },
  { label: "demo partial (partial failure)", query: "demo partial" },
  { label: "demo error (error state)", query: "demo error" },
];

export default function HomePage() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "KartCompare",
    url: siteUrl,
    description: "Search-only price comparison website for India. Compare here, buy anywhere.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 text-center sm:px-6 sm:py-24">
      <script type="application/ld+json">{JSON.stringify(websiteJsonLd)}</script>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
        Find the right price across Indian stores
      </h1>
      <p className="mt-3 max-w-xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
        Compare here, buy anywhere. Search once to see offers side by side with direct store links.
      </p>

      <div className="mt-8 w-full">
        <SearchBar size="large" />
      </div>

      <section aria-label="Example searches" className="mt-6 w-full">
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Try an example search
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {EXAMPLE_SEARCHES.map((item) => (
            <Link
              key={item.query}
              href={`/search?q=${encodeURIComponent(item.query)}`}
              className="rounded-full border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-sky-500 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-slate-800 dark:hover:text-sky-300"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      <section
        aria-label="Trust statement"
        className="mt-12 w-full rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left dark:border-slate-800 dark:bg-slate-900/70"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Built for straightforward comparison
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          KartCompare is search-only—no accounts, no cart, and no paid ranking. Every offer shows
          its source and when it was checked (IST). &ldquo;Lowest&rdquo; always means lowest among
          results found.
        </p>
      </section>
    </main>
  );
}
