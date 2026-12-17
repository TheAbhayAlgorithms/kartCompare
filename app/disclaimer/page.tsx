import type { Metadata } from "next";
import { DraftLegalBanner } from "@/components/DraftLegalBanner";

export const metadata: Metadata = {
  title: "Disclaimer",
};

export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <DraftLegalBanner />
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Disclaimer</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          KartCompare displays product prices, variants, and store links retrieved from official APIs
          and approved data providers. While we display the exact &ldquo;checked at&rdquo; timestamp
          (IST) and flag suspiciously low outliers, we cannot guarantee that a store&apos;s live
          price or stock matches at the moment you visit the store.
        </p>
        <p>
          When delivery fees or stock status are not provided by a source, KartCompare displays them
          as &ldquo;not known&rdquo; rather than assuming ₹0 or in-stock.
        </p>
        <p>
          Store names and trademarks belong to their respective owners, and KartCompare is not
          affiliated with any listed store unless expressly stated.
        </p>
      </div>
    </main>
  );
}
