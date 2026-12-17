import type { Metadata } from "next";
import { DraftLegalBanner } from "@/components/DraftLegalBanner";
import { getContactConfig } from "@/lib/privacy/retention";

export const metadata: Metadata = {
  title: "Contact & Grievance",
};

export default function ContactPage() {
  const { contactEmail, grievanceOfficer } = getContactConfig();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <DraftLegalBanner />
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
        Contact &amp; Grievance Officer
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            General &amp; Privacy Contact
          </h2>
          <p className="mt-2">
            <strong>Email:</strong> {contactEmail}
          </p>
          <p className="mt-1">
            <strong>Named Grievance Officer (DPDP):</strong> {grievanceOfficer}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Data Access, Correction, Deletion &amp; Complaints
          </h2>
          <p className="mt-1">
            If you wish to request access, correction, or deletion of personal data, or raise a
            grievance regarding how KartCompare handles data, please email the Grievance Officer
            above with your request details. We aim to acknowledge grievances promptly and resolve
            them within applicable statutory timelines.
          </p>
        </section>
      </div>
    </main>
  );
}
