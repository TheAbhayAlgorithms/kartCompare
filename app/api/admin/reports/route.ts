import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { setStoreHidden } from "@/lib/offers/visibility";
import { isAdminAuthenticated } from "@/lib/security/admin-auth";
import { verifySameOrigin } from "@/lib/security/csrf";

const AdminActionSchema = z.object({
  action: z.enum(["hide_offer", "unhide_offer", "hide_store", "unhide_store", "dismiss_report"]),
  reportId: z.string().min(1).max(128).optional(),
  offerId: z.string().min(1).max(128).optional(),
  storeName: z.string().min(1).max(120).optional(),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = AdminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action payload" }, { status: 400 });
  }

  const { action, reportId, offerId, storeName } = parsed.data;

  if (action === "hide_offer" && offerId) {
    await prisma.offer.updateMany({
      where: { id: offerId },
      data: { hidden: true },
    });
    if (reportId) {
      await prisma.priceReport.update({
        where: { id: reportId },
        data: { status: "resolved" },
      });
    }
  } else if (action === "unhide_offer" && offerId) {
    await prisma.offer.updateMany({
      where: { id: offerId },
      data: { hidden: false },
    });
  } else if (action === "hide_store" && storeName) {
    await setStoreHidden(storeName, true);
    if (reportId) {
      await prisma.priceReport.update({
        where: { id: reportId },
        data: { status: "resolved" },
      });
    }
  } else if (action === "unhide_store" && storeName) {
    await setStoreHidden(storeName, false);
  } else if (action === "dismiss_report" && reportId) {
    await prisma.priceReport.update({
      where: { id: reportId },
      data: { status: "dismissed" },
    });
  } else {
    return NextResponse.json({ error: "Missing required fields for action" }, { status: 400 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
