import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import packageJson from "@/package.json";

export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "degraded"]),
  version: z.string().min(1),
  time: z.string().datetime(),
  db: z.enum(["ok", "error"]),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export async function GET() {
  let dbStatus: "ok" | "error" = "ok";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = "error";
  }

  const payload = HealthResponseSchema.parse({
    status: dbStatus === "ok" ? "ok" : "degraded",
    version: packageJson.version,
    time: new Date().toISOString(),
    db: dbStatus,
  });

  return NextResponse.json(payload, { status: dbStatus === "ok" ? 200 : 503 });
}
