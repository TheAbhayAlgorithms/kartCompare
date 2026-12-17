"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface RefreshPricesButtonProps {
  query: string;
  cooldownRemainingSeconds: number;
}

export function RefreshPricesButton({
  query,
  cooldownRemainingSeconds,
}: RefreshPricesButtonProps) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);

  function handleRefresh() {
    if (cooldownRemainingSeconds > 0) {
      const mins = Math.max(1, Math.ceil(cooldownRemainingSeconds / 60));
      setNotice(`Prices were checked recently. Refresh available in ~${mins} min.`);
      return;
    }
    setNotice(null);
    router.push(`/search?q=${encodeURIComponent(query)}&refresh=1`);
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        type="button"
        onClick={handleRefresh}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        Refresh prices
      </button>
      {notice ? (
        <p role="status" className="text-xs text-amber-800 dark:text-amber-300">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
