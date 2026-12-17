import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
        Module 0 Skeleton
      </span>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        KartCompare
      </h1>
      <p className="mt-3 text-lg text-slate-600">Compare here, buy anywhere.</p>
      <p className="mt-6 max-w-xl text-sm text-slate-500">
        Search-only price comparison website for India. Project skeleton is running.
      </p>
      <div className="mt-8 flex items-center gap-4">
        <Link
          href="/api/health"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          Check /api/health
        </Link>
      </div>
    </main>
  );
}
