import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-slate-100">KartCompare</span>
          <span aria-hidden="true">·</span>
          <span>Compare here, buy anywhere.</span>
          <span aria-hidden="true">·</span>
          <Link
            href="/how-it-works"
            className="underline hover:text-slate-900 dark:hover:text-white"
          >
            How we get prices
          </Link>
        </div>
        <p>
          Search-only comparison. &ldquo;Lowest&rdquo; means lowest among results found, not lowest
          price anywhere.
        </p>
      </div>
    </footer>
  );
}
