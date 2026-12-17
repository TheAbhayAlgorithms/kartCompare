export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <span className="font-semibold text-slate-900 dark:text-slate-100">KartCompare</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>Compare here, buy anywhere.</span>
        </div>
        <p>
          Search-only comparison. &ldquo;Lowest&rdquo; means lowest among results found, not lowest
          price anywhere.
        </p>
      </div>
    </footer>
  );
}
