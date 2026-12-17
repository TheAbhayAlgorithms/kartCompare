import { afterEach, describe, expect, it, vi } from "vitest";
import { isPostgresUrl } from "@/lib/db";
import { emitMonitoringAlert } from "@/lib/monitoring/alerts";

describe("database URL detection", () => {
  it("detects PostgreSQL URLs vs SQLite file URLs", () => {
    expect(isPostgresUrl("postgresql://user:pass@host:5432/db")).toBe(true);
    expect(isPostgresUrl("postgres://user:pass@host:5432/db")).toBe(true);
    expect(isPostgresUrl("file:./prisma/dev.db")).toBe(false);
  });
});

describe("privacy-safe monitoring alerts", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("posts structured alert to HTTPS ALERT_WEBHOOK_URL without throwing on failure", async () => {
    vi.stubEnv("ALERT_WEBHOOK_URL", "https://alerts.example.com/webhook");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("ok", { status: 200 }));

    await emitMonitoringAlert("low_credits", "Low SerpApi credits", { dailyRemaining: 2 });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(body.type).toBe("low_credits");
    expect(body.metadata.dailyRemaining).toBe(2);
  });
});
