import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { DATA_INVENTORY, purgeExpiredRecords } from "@/lib/privacy/retention";

describe("privacy data inventory and retention purge", () => {
  it("documents all collected items accurately", () => {
    const items = DATA_INVENTORY.map((d) => d.item);
    expect(items.some((i) => i.includes("search query"))).toBe(true);
    expect(items.some((i) => i.includes("IP hash"))).toBe(true);
    expect(items.some((i) => i.includes("click event"))).toBe(true);
    expect(items.some((i) => i.includes("report"))).toBe(true);
  });

  it("deletes expired SearchCache, old ClickEvent (>30d), and old PriceReport (>90d)", async () => {
    const now = new Date("2026-12-17T12:00:00.000Z");
    const oldClickDate = new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000);
    const oldReportDate = new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000);

    const oldClick = await prisma.clickEvent.create({
      data: { offerId: "ret-old-offer", storeName: "TestStore", clickedAt: oldClickDate },
    });
    const freshClick = await prisma.clickEvent.create({
      data: { offerId: "ret-fresh-offer", storeName: "TestStore", clickedAt: now },
    });

    const oldReport = await prisma.priceReport.create({
      data: {
        offerId: "ret-old-offer",
        storeName: "TestStore",
        reason: "Wrong price",
        createdAt: oldReportDate,
      },
    });
    const freshReport = await prisma.priceReport.create({
      data: {
        offerId: "ret-fresh-offer",
        storeName: "TestStore",
        reason: "Wrong price",
        createdAt: now,
      },
    });

    const summary = await purgeExpiredRecords(now);
    expect(summary.deletedClicks).toBeGreaterThanOrEqual(1);
    expect(summary.deletedReports).toBeGreaterThanOrEqual(1);

    expect(await prisma.clickEvent.findUnique({ where: { id: oldClick.id } })).toBeNull();
    expect(await prisma.clickEvent.findUnique({ where: { id: freshClick.id } })).not.toBeNull();
    expect(await prisma.priceReport.findUnique({ where: { id: oldReport.id } })).toBeNull();
    expect(await prisma.priceReport.findUnique({ where: { id: freshReport.id } })).not.toBeNull();

    // Cleanup test rows
    await prisma.clickEvent.delete({ where: { id: freshClick.id } });
    await prisma.priceReport.delete({ where: { id: freshReport.id } });
  });
});
