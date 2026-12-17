import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifySameOrigin } from "@/lib/security/csrf";
import { SaltedIpRateLimiter, extractClientIp } from "@/lib/security/rate-limit";

const reportRateLimiter = new SaltedIpRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 5,
});

export const ReportPayloadSchema = z.object({
  offerId: z.string().trim().min(1).max(128),
  storeName: z.string().trim().min(1).max(120),
  reason: z.enum([
    "Wrong price",
    "Out of stock / wrong availability",
    "Broken or wrong store link",
    "Wrong product variant matched",
    "Other",
  ]),
  note: z.string().trim().max(500).optional(),
  /** Honeypot spam-trap field: must remain empty. */
  website: z.string().max(100).optional(),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const ip = extractClientIp(request.headers);
  const rate = reportRateLimiter.check(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded", message: "Too many reports submitted. Please wait." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ReportPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid report", message: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  // Silently accept honeypot triggers without storing spam
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const report = await prisma.priceReport.create({
    data: {
      offerId: parsed.data.offerId,
      storeName: parsed.data.storeName,
      reason: parsed.data.reason,
      note: parsed.data.note ? parsed.data.note : null,
      status: "open",
    },
  });

  return NextResponse.json({ ok: true, reportId: report.id }, { status: 201 });
}
