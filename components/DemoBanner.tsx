export function DemoBanner() {
  return (
    <div
      role="region"
      aria-label="Demo data notice"
      className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
    >
      <span className="mr-2 inline-block rounded bg-amber-500 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-slate-950 uppercase">
        DEMO DATA
      </span>
      Prices, products, and store names below are fictional placeholders for interface preview and
      are disabled in production.
    </div>
  );
}
