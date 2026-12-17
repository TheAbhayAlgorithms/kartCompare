import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/DraftLegalBanner";
import { DATA_INVENTORY, getContactConfig } from "@/lib/privacy/retention";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  const { contactEmail, grievanceOfficer } = getContactConfig();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <DraftLegalBanner />
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Plain-language privacy notice prepared for India&apos;s Digital Personal Data Protection
        (DPDP) framework.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          1. What we collect (Data Inventory)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          KartCompare has no user accounts, carts, or payments. We collect only the minimum data
          required to run price searches, protect against abuse, and review wrong-price reports:
        </p>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 uppercase dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Purpose</th>
                <th className="px-4 py-3">Retention</th>
                <th className="px-4 py-3">Who receives it</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {DATA_INVENTORY.map((row) => (
                <tr key={row.item}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    {row.item}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.purpose}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.retention}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.recipients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          2. Cookies and analytics
        </h2>
        <p>
          KartCompare uses{" "}
          <strong>no non-essential cookies, advertising trackers, or third-party analytics</strong>.
          Because no non-essential cookies are set, no cookie consent banner is shown. Only a
          strictly necessary <code>httpOnly</code> session cookie is used when an administrator
          signs into <code>/admin</code>.
        </p>
      </section>

      <section className="mt-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          3. Your rights (access, correction, deletion, and complaints)
        </h2>
        <p>
          Under India&apos;s DPDP rules, you may request access to, correction of, or deletion of
          any personal data you may have submitted (for example, if you included details in a report
          note), or raise a complaint. Because searches and click logs do not store user IDs or raw
          IP addresses, we cannot link past searches to you.
        </p>
        <p>
          To submit a request or complaint, contact our Grievance Officer:{" "}
          <strong>{grievanceOfficer}</strong> at <strong>{contactEmail}</strong>, or visit our{" "}
          <Link href="/contact" className="text-sky-700 underline dark:text-sky-400">
            Contact page
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
