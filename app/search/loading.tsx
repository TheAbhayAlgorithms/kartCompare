export default function SearchLoading() {
  return (
    <main
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6"
      aria-busy="true"
      aria-label="Loading search results"
    >
      <div className="mb-6 h-11 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="mb-6 h-8 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-4 rounded-2xl border border-slate-200 p-6 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <div className="h-24 w-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="flex-1 space-y-2">
            <div className="h-6 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
        <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
        <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
      </div>
    </main>
  );
}
