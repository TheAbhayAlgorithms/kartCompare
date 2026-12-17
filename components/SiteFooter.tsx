import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-slate-600 dark:text-slate-400 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-slate-100">KartCompare</span>
            <span aria-hidden="true">·</span>
            <span>Compare here, buy anywhere.</span>
          </div>
          <nav aria-label="Legal and trust links" className="flex flex-wrap items-center gap-3">
            <Link
              href="/how-it-works"
              className="underline hover:text-slate-900 dark:hover:text-white"
            >
              How we get prices
            </Link>
            <Link href="/privacy" className="underline hover:text-slate-900 dark:hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="underline hover:text-slate-900 dark:hover:text-white">
              Terms
            </Link>
            <Link
              href="/disclaimer"
              className="underline hover:text-slate-900 dark:hover:text-white"
            >
              Disclaimer
            </Link>
            <Link
              href="/affiliate-disclosure"
              className="underline hover:text-slate-900 dark:hover:text-white"
            >
              Affiliate Disclosure
            </Link>
            <Link href="/contact" className="underline hover:text-slate-900 dark:hover:text-white">
              Contact
            </Link>
          </nav>
        </div>
        <p>
          Search-only comparison. &ldquo;Lowest&rdquo; means lowest among results found, not lowest
          price anywhere. Store names and trademarks belong to their respective owners.
        </p>
      </div>
    </footer>
  );
}
