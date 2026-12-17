import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { SaltedIpRateLimiter } from "./rate-limit";

export const ADMIN_COOKIE_NAME = "kartcompare_admin";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export const adminLoginRateLimiter = new SaltedIpRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
});

export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyAdminPassword(password: string, storedHash: string | undefined): boolean {
  if (!storedHash || !password) return false;
  const parts = storedHash.trim().split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;

  try {
    const expected = Buffer.from(hexHash, "hex");
    const actual = scryptSync(password, salt, expected.length);
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD_HASH?.trim() ||
    "dev-only-fallback-secret"
  );
}

export function createAdminSessionToken(nowMs: number = Date.now()): string {
  const exp = nowMs + SESSION_TTL_MS;
  const payload = `admin.${exp}`;
  const sig = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "admin") return false;
  const exp = Number.parseInt(parts[1] ?? "", 10);
  const sig = parts[2];
  if (!Number.isFinite(exp) || exp <= nowMs || !sig) return false;

  const payload = `admin.${exp}`;
  const expectedSig = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
