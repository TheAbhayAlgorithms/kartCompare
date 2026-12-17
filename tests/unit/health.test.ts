import { describe, expect, it } from "vitest";
import { GET, HealthResponseSchema } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("returns ok status, version, and valid ISO timestamp", async () => {
    const response = await GET();
    expect(response.status).toBe(200);

    const json = await response.json();
    const parsed = HealthResponseSchema.safeParse(json);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.status).toBe("ok");
      expect(parsed.data.version).toBeTruthy();
      expect(Number.isNaN(Date.parse(parsed.data.time))).toBe(false);
    }
  });
});
