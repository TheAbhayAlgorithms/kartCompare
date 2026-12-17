import type { Metadata } from "next";
import { DraftLegalBanner } from "@/components/DraftLegalBanner";

export const metadata: Metadata = {
  title: "Terms of Use",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <DraftLegalBanner />
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Terms of Use</h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            1. Search-only service
          </h2>
          <p className="mt-1">
            KartCompare is a search-only price comparison service for India. We do not sell
            products, process payments, accept orders, or manage deliveries. When you click an
            outbound store link, your purchase is made directly with that third-party store under
            its own terms and return policies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            2. Store names and trademarks
          </h2>
          <p className="mt-1">
            All store names, product names, and trademarks belong to their respective owners.
            KartCompare is not affiliated with, endorsed by, or sponsored by any listed store unless
            explicitly stated.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            3. Prices and availability
          </h2>
          <p className="mt-1">
            Prices and stock status can change rapidly on merchant websites. Always verify the final
            price, delivery fee, and product variant on the destination store page before buying.
            &ldquo;Lowest among results found&rdquo; refers only to the offers returned by our
            sources for your query, not the lowest price anywhere on the internet.
          </p>
        </section>
      </div>
    </main>
  );
}
