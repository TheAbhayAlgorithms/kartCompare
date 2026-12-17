import { NextRequest, NextResponse } from "next/server";
import { purgeExpiredRecords } from "@/lib/privacy/retention";
import { isAdminAuthenticated } from "@/lib/security/admin-auth";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await purgeExpiredRecords();
  return NextResponse.json({ ok: true, ...summary }, { status: 200 });
}
