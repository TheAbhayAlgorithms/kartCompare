import { NextResponse } from "next/server";
import { z } from "zod";
import packageJson from "@/package.json";

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  version: z.string().min(1),
  time: z.string().datetime(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export async function GET() {
  const payload = HealthResponseSchema.parse({
    status: "ok",
    version: packageJson.version,
    time: new Date().toISOString(),
  });

  return NextResponse.json(payload, { status: 200 });
}
