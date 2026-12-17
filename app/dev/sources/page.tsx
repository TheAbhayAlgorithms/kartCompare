import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBudgetStatus } from "@/lib/quota/budget";
import { getRegisteredAdapters } from "@/lib/sources/registry";
import { fetchSerpApiAccountUsage } from "@/lib/sources/serpapi-adapter";

export const metadata: Metadata = {
  title: "Source Adapters (Dev)",
};

export const dynamic = "force-dynamic";

export default async function DevSourcesPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const adapters = getRegisteredAdapters();
  const [serpUsage, budget] = await Promise.all([
    fetchSerpApiAccountUsage(),
    getBudgetStatus(),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Development Only
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          Source Adapters Status
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Registered data sources for KartCompare. This page returns 404 in production.
        </p>
      </div>

      <section className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          SerpApi Monthly Quota & Local Budget
        </h2>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          Local daily budget: <strong>{budget.dailyUsed}</strong> / {budget.dailyLimit} · Local
          monthly budget: <strong>{budget.monthlyUsed}</strong> / {budget.monthlyLimit}
          {budget.exhausted ? " (Exhausted)" : ""}
        </p>
        {serpUsage ? (
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            Credits used this month: <strong>{serpUsage.this_month_usage}</strong>
            {serpUsage.searches_per_month !== undefined ? ` / ${serpUsage.searches_per_month}` : ""}
            {serpUsage.plan_searches_left !== undefined
              ? ` (${serpUsage.plan_searches_left} remaining)`
              : ""}
            {serpUsage.plan_name ? ` — Plan: ${serpUsage.plan_name}` : ""}
          </p>
        ) : (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Credits used this month: not available (set <code>SERPAPI_API_KEY</code> in{" "}
            <code>.env.local</code> to enable live quota reporting).
          </p>
        )}
      </section>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Adapter</th>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {adapters.map((adapter) => {
              const enabled = adapter.isEnabled();
              const state = adapter.getAvailabilityState
                ? adapter.getAvailabilityState()
                : enabled
                  ? "enabled"
                  : "waiting_for_credentials";
              const reason = adapter.getStatusReason
                ? adapter.getStatusReason()
                : enabled
                  ? "Ready"
                  : "Disabled";

              return (
                <tr key={adapter.id}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    {adapter.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {adapter.id}
                  </td>
                  <td className="px-4 py-3">
                    {state === "enabled" ? (
                      <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200">
                        Enabled
                      </span>
                    ) : state === "waiting_for_credentials" ? (
                      <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                        Waiting for credentials
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                        Unavailable
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{reason}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
