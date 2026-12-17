import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { prisma } from "@/lib/db";
import { getHiddenStoreNames } from "@/lib/offers/visibility";
import { isAdminAuthenticated } from "@/lib/security/admin-auth";

export const metadata: Metadata = {
  title: "Admin Moderation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const hasConfiguredPassword = Boolean(process.env.ADMIN_PASSWORD_HASH?.trim());

  const [reports, hiddenOffers, hiddenStores] = authenticated
    ? await Promise.all([
        prisma.priceReport.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
        prisma.offer.findMany({
          where: { hidden: true },
          select: { id: true, storeName: true, title: true },
          take: 50,
        }),
        getHiddenStoreNames(),
      ])
    : [[], [], []];

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">
        KartCompare Admin
      </h1>
      <AdminDashboardClient
        authenticated={authenticated}
        hasConfiguredPassword={hasConfiguredPassword}
        reports={reports.map((r) => ({
          id: r.id,
          offerId: r.offerId,
          storeName: r.storeName,
          reason: r.reason,
          note: r.note,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        }))}
        hiddenOffers={hiddenOffers}
        hiddenStores={hiddenStores}
      />
    </main>
  );
}
