import { createHash, randomBytes } from "node:crypto";

const SALT_ROTATION_MS = 60 * 60 * 1000; // 1 hour short-lived salt
const DEFAULT_WINDOW_MS = 60 * 1000; // 1 minute
const DEFAULT_MAX_REQUESTS = 30;

interface RateEntry {
  timestamps: number[];
}

export class SaltedIpRateLimiter {
  private salt: string;
  private saltCreatedAt: number;
  private buckets = new Map<string, RateEntry>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(options?: { windowMs?: number; maxRequests?: number }) {
    this.salt = randomBytes(16).toString("hex");
    this.saltCreatedAt = Date.now();
    this.windowMs = options?.windowMs ?? DEFAULT_WINDOW_MS;
    this.maxRequests = options?.maxRequests ?? DEFAULT_MAX_REQUESTS;
  }

  private getSalt(now: number): string {
    if (now - this.saltCreatedAt >= SALT_ROTATION_MS) {
      this.salt = randomBytes(16).toString("hex");
      this.saltCreatedAt = now;
      this.buckets.clear();
    }
    return this.salt;
  }

  hashClientIp(ip: string, now: number = Date.now()): string {
    const salt = this.getSalt(now);
    return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
  }

  check(
    ip: string,
    now: number = Date.now()
  ): {
    allowed: boolean;
    remaining: number;
    retryAfterSeconds: number;
  } {
    const key = this.hashClientIp(ip, now);
    const cutoff = now - this.windowMs;
    const entry = this.buckets.get(key) ?? { timestamps: [] };
    const recent = entry.timestamps.filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.buckets.set(key, { timestamps: recent });
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    recent.push(now);
    this.buckets.set(key, { timestamps: recent });
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      retryAfterSeconds: 0,
    };
  }
}

export function extractClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export const searchRateLimiter = new SaltedIpRateLimiter();
