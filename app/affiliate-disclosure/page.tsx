import type { Metadata } from "next";
import { DraftLegalBanner } from "@/components/DraftLegalBanner";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
};

export default function AffiliateDisclosurePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <DraftLegalBanner />
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Affiliate Disclosure</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          When affiliate links are enabled on KartCompare, clicking &ldquo;Go to store&rdquo; or
          &ldquo;Search on &lt;store&gt;&rdquo; and making a qualifying purchase may earn
          KartCompare a commission from the merchant or affiliate network at no additional cost to
          you.
        </p>
        <p>
          <strong>No paid ranking:</strong> Affiliate relationships never change the sort order of
          offers, never hide lower-priced non-affiliate offers, and never alter product matching.
        </p>
        <p>
          Outbound links that carry affiliate tracking include{" "}
          <code>rel=&quot;sponsored&quot;</code> and a visible affiliate disclosure next to the
          button when active.
        </p>
      </div>
    </main>
  );
}
