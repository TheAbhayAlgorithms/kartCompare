"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface ReportItem {
  id: string;
  offerId: string;
  storeName: string;
  reason: string;
  note: string | null;
  status: string;
  createdAt: string;
}

interface HiddenOfferItem {
  id: string;
  storeName: string;
  title: string;
}

interface AdminDashboardClientProps {
  authenticated: boolean;
  hasConfiguredPassword: boolean;
  reports: ReportItem[];
  hiddenOffers: HiddenOfferItem[];
  hiddenStores: string[];
}

export function AdminDashboardClient({
  authenticated,
  hasConfiguredPassword,
  reports,
  hiddenOffers,
  hiddenStores,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error ?? "Login failed");
        return;
      }
      setPassword("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function runAdminAction(payload: {
    action: "hide_offer" | "unhide_offer" | "hide_store" | "unhide_store" | "dismiss_report";
    reportId?: string;
    offerId?: string;
    storeName?: string;
  }) {
    setBusy(true);
    try {
      await fetch("/api/admin/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Admin Sign In</h2>
        {!hasConfiguredPassword ? (
          <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <code>ADMIN_PASSWORD_HASH</code> is not configured in <code>.env.local</code>. Set a
            scrypt password hash in <code>.env.local</code> to enable admin login.
          </p>
        ) : null}
        <form onSubmit={handleLogin} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Admin password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={!hasConfiguredPassword || busy}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          {loginError ? (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {loginError}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={!hasConfiguredPassword || busy}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Review user reports and manage hidden offers or stores.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Sign out
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Price &amp; Link Reports ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            No reports submitted yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {reports.map((report) => (
              <li
                key={report.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {report.storeName}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {report.offerId}
                    </span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                      {report.status}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">Reason: {report.reason}</p>
                  {report.note ? (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Note: {report.note}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAdminAction({
                        action: "hide_offer",
                        reportId: report.id,
                        offerId: report.offerId,
                      })
                    }
                    className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                  >
                    Hide offer
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAdminAction({
                        action: "hide_store",
                        reportId: report.id,
                        storeName: report.storeName,
                      })
                    }
                    className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/50"
                  >
                    Hide store
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAdminAction({ action: "dismiss_report", reportId: report.id })
                    }
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    Dismiss
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Hidden Offers ({hiddenOffers.length})
          </h2>
          {hiddenOffers.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">No hidden offers.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {hiddenOffers.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-slate-700 dark:text-slate-300">
                    {o.storeName}: {o.title}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAdminAction({ action: "unhide_offer", offerId: o.id })}
                    className="shrink-0 rounded border border-slate-300 px-2 py-1 font-medium hover:bg-slate-100 dark:border-slate-700"
                  >
                    Unhide
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Hidden Stores ({hiddenStores.length})
          </h2>
          {hiddenStores.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">No hidden stores.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {hiddenStores.map((store) => (
                <li key={store} className="flex items-center justify-between gap-2">
                  <span className="text-slate-700 dark:text-slate-300">{store}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAdminAction({ action: "unhide_store", storeName: store })}
                    className="shrink-0 rounded border border-slate-300 px-2 py-1 font-medium hover:bg-slate-100 dark:border-slate-700"
                  >
                    Unhide
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
