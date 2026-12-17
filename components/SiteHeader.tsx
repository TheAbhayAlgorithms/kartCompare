import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
        >
          <span className="text-lg font-bold tracking-tight text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-400 sm:text-xl">
            KartCompare
          </span>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            Compare here, buy anywhere.
          </span>
        </Link>
        <nav aria-label="Site controls" className="flex items-center gap-4">
          <Link
            href="/how-it-works"
            className="text-xs font-medium text-slate-700 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
          >
            How we get prices
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
