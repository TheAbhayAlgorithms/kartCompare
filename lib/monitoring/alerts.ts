export interface MonitoringEvent {
  type: "source_failure" | "low_credits" | "runtime_error";
  message: string;
  metadata?: Record<string, string | number | boolean>;
  timestamp: string;
}

/**
 * Emits privacy-safe structured monitoring alerts (no personal data, IPs, or secrets).
 * Optionally forwards to ALERT_WEBHOOK_URL when configured in production.
 */
export async function emitMonitoringAlert(
  type: MonitoringEvent["type"],
  message: string,
  metadata?: Record<string, string | number | boolean>
): Promise<void> {
  const event: MonitoringEvent = {
    type,
    message,
    metadata,
    timestamp: new Date().toISOString(),
  };

  if (process.env.NODE_ENV !== "test") {
    console.warn("[kartcompare-alert]", JSON.stringify(event));
  }

  const webhookUrl = process.env.ALERT_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== "https:") return;
    await fetch(parsed.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    });
  } catch {
    // Never let alerting failure break user requests
  }
}
