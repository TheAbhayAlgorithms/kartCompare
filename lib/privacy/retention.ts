import { prisma } from "@/lib/db";

export interface DataInventoryItem {
  item: string;
  purpose: string;
  retention: string;
  recipients: string;
}

export const DATA_INVENTORY: DataInventoryItem[] = [
  {
    item: "Product search query (q)",
    purpose: "Fetch matching offers from enabled sources and cache normalized queries.",
    retention: "Up to 3 hours in SearchCache (no user ID or IP attached).",
    recipients:
      "KartCompare server; enabled search providers (e.g., SerpApi) receive the query text.",
  },
  {
    item: "Salted, short-lived IP hash",
    purpose: "Protect API endpoints and forms from abuse and rate-limit bursts.",
    retention: "1 hour in server memory only (salt rotates hourly; raw IP is never stored).",
    recipients: "KartCompare server memory only; never shared externally.",
  },
  {
    item: "Outbound click event (offerId, storeName, timestamp)",
    purpose: "Measure aggregate store link reliability without tracking individuals.",
    retention: "30 days, then automatically deleted.",
    recipients: "KartCompare database only (no IP address or user ID).",
  },
  {
    item: "Wrong price / link report (offerId, storeName, reason, optional note)",
    purpose: "Review and hide inaccurate prices or broken store links.",
    retention: "90 days, then automatically deleted.",
    recipients: "KartCompare database / admin moderation review only (no email required).",
  },
  {
    item: "Admin session cookie (kartcompare_admin)",
    purpose: "Strictly necessary authentication for site administrators on /admin.",
    retention: "8 hours (httpOnly, SameSite=Lax); not set for regular visitors.",
    recipients: "KartCompare server only.",
  },
  {
    item: "Theme preference (kartcompare-theme in browser localStorage)",
    purpose: "Remember light or dark mode choice on your device.",
    retention: "Until cleared by the user in browser settings.",
    recipients: "Stored locally in your browser only; never sent to the server.",
  },
];

export const CLICK_EVENT_RETENTION_DAYS = 30;
export const PRICE_REPORT_RETENTION_DAYS = 90;

export async function purgeExpiredRecords(now: Date = new Date()): Promise<{
  deletedCache: number;
  deletedClicks: number;
  deletedReports: number;
}> {
  const clickCutoff = new Date(now.getTime() - CLICK_EVENT_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const reportCutoff = new Date(now.getTime() - PRICE_REPORT_RETENTION_DAYS * 24 * 60 * 60 * 1000);

  const [cacheRes, clickRes, reportRes] = await Promise.all([
    prisma.searchCache.deleteMany({
      where: {
        expiresAt: { lt: now },
        sourceId: { notIn: ["__quota__", "__moderation__"] },
      },
    }),
    prisma.clickEvent.deleteMany({
      where: { clickedAt: { lt: clickCutoff } },
    }),
    prisma.priceReport.deleteMany({
      where: { createdAt: { lt: reportCutoff } },
    }),
  ]);

  return {
    deletedCache: cacheRes.count,
    deletedClicks: clickRes.count,
    deletedReports: reportRes.count,
  };
}

export function getContactConfig(): {
  contactEmail: string;
  grievanceOfficer: string;
} {
  return {
    contactEmail:
      process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "contact@kartcompare.example (placeholder)",
    grievanceOfficer:
      process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER?.trim() ||
      "Grievance Officer — KartCompare (placeholder)",
  };
}
