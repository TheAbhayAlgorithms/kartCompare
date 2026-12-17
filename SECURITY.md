# Security Policy — KartCompare

## OWASP Top 10 Review (2021)

| OWASP Category                                    | Status      | Implementation & Notes                                                                                                                                                                                                                                      |
| ------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A01: Broken Access Control**                    | **Pass**    | `/admin` and `/api/admin/reports` require signed `httpOnly` `SameSite=Lax` admin session cookie; `/dev/sources` returns `404` in production; `/go/[offerId]` resolves URLs strictly on the server (no open redirects).                                      |
| **A02: Cryptographic Failures**                   | **Pass**    | Secrets stored only in `.env.local` / host secret store; admin password hashed with `scrypt` + `timingSafeEqual`; session tokens HMAC-SHA256 signed; IP rate-limiter uses 1-hour rotating salted SHA-256 hashes; HSTS enabled in production.                |
| **A03: Injection**                                | **Pass**    | Prisma parameterized queries only; all inputs (`q`, `token`, reports, admin actions) validated and length-limited with Zod; zero `dangerouslySetInnerHTML`; React auto-escapes all external text.                                                           |
| **A04: Insecure Design**                          | **Pass**    | Search-only architecture with no user accounts, cart, or payments; daily/monthly credit budget prevents quota abuse; demo data impossible to enable in production.                                                                                          |
| **A05: Security Misconfiguration**                | **Pass**    | CSP (`frame-ancestors 'none'`, `object-src 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, and `HSTS` (production) configured in `next.config.ts`.                                           |
| **A06: Vulnerable & Outdated Components**         | **Partial** | Production runtime dependencies (`npm audit --omit=dev`) have **0 vulnerabilities**. Dev-only `prisma` CLI transitive dependency `effect` has a ReDoS advisory (`GHSA-7589-6fvf-x4pw`) that is not reachable at runtime.                                    |
| **A07: Identification & Authentication Failures** | **Pass**    | Admin login uses `scrypt` password hashes from env, `timingSafeEqual`, and rate limiting (5 attempts / 15 minutes per salted IP hash).                                                                                                                      |
| **A08: Software & Data Integrity Failures**       | **Pass**    | All upstream API responses validated with Zod schemas before use; `package-lock.json` committed for reproducible installs.                                                                                                                                  |
| **A09: Security Logging & Monitoring Failures**   | **Partial** | Rate-limit, admin, and error responses are structured; centralized error/uptime alerting and log retention automation are added in Modules 10 and 12.                                                                                                       |
| **A10: Server-Side Request Forgery (SSRF)**       | **Pass**    | All server-side upstream API calls go through `safeServerFetch()` in `lib/security/ssrf.ts`, enforcing `https:`, no credentials, `redirect: "error"`, and an exact-host allowlist (`serpapi.com`, `affiliate-api.flipkart.net`, `developers.cuelinks.com`). |

---

## Key Rotation Procedure

1. **SerpApi (`SERPAPI_API_KEY`)**: Generate a new key in SerpApi Dashboard → update `.env.local` (or host secret store) → restart/redeploy → revoke the old key.
2. **Flipkart / Cuelinks (`FLIPKART_AFFILIATE_TOKEN`, `CUELINKS_API_KEY`)**: Rotate in the respective affiliate portal → update host secrets → redeploy → invalidate old token.
3. **Admin Password & Session Secret (`ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`)**:
   - Generate a new `scrypt` hash locally (never commit it).
   - Update `ADMIN_PASSWORD_HASH` and rotate `ADMIN_SESSION_SECRET` (immediately invalidating all active admin sessions).

---

## Incident Response Steps

1. **Contain:** Revoke compromised API keys or rotate `ADMIN_SESSION_SECRET` / `ADMIN_PASSWORD_HASH` immediately. If an upstream source returns bad/malicious data, disable its env key or hide affected offers/stores via `/admin`.
2. **Assess:** Check server logs, Prisma `PriceReport` queue, and SerpApi `/account.json` usage for unexpected spikes.
3. **Notify:** Follow CERT-In 6-hour incident reporting requirements if a qualifying security incident occurs in production (detailed below).
4. **Recover & Review:** Patch root cause, add a regression test, redeploy, and document the postmortem.

---

## Breach-Response Checklist (CERT-In & DPDP)

_(DRAFT: needs review by a lawyer)_

1. **Detect & Contain (0–1 hour):**
   - Revoke compromised API keys (`SERPAPI_API_KEY`, affiliate keys) and rotate `ADMIN_SESSION_SECRET` / `ADMIN_PASSWORD_HASH`.
   - Disable affected source adapters or take `/admin` offline if needed.
2. **Preserve Evidence (1–3 hours):**
   - Snapshot server logs, database state, and error traces without altering timestamps.
   - Maintain NTP-synced logs (per CERT-In directions).
3. **CERT-In Reporting (Within 6 Hours):**
   - If the incident falls under CERT-In's reportable categories (e.g., unauthorized access to systems/data, data breach, DoS/DDoS, compromise of credentials/keys, or malicious code), submit an incident report to **CERT-In** (`incident@cert-in.org.in` / CERT-In portal) within **6 hours** of noticing or being notified of the incident.
4. **DPDP Breach Notification:**
   - Assess whether any personal data was exposed (note: KartCompare stores no user accounts, raw IPs, or emails on reports).
   - If personal data is affected, notify the **Data Protection Board of India** and affected individuals without undue delay in accordance with DPDP Act/Rules timelines.
5. **Post-Incident Review:**
   - Document root cause, verify retention purge (`purgeExpiredRecords`), add regression tests, and update this checklist.

---

## Breach-Response Checklist (CERT-In & DPDP)

_(DRAFT: needs review by a lawyer)_

1. **Detect & Contain (0–1 hour):**
   - Revoke compromised API keys (`SERPAPI_API_KEY`, affiliate keys) and rotate `ADMIN_SESSION_SECRET` / `ADMIN_PASSWORD_HASH`.
   - Disable affected source adapters or take `/admin` offline if needed.
2. **Preserve Evidence (1–3 hours):**
   - Snapshot server logs, database state, and error traces without altering timestamps.
   - Maintain NTP-synced logs (per CERT-In directions).
3. **CERT-In Reporting (Within 6 Hours):**
   - If the incident falls under CERT-In's reportable categories (e.g., unauthorized access to systems/data, data breach, DoS/DDoS, compromise of credentials/keys, or malicious code), submit an incident report to **CERT-In** (`incident@cert-in.org.in` / CERT-In portal) within **6 hours** of noticing or being notified of the incident.
4. **DPDP Breach Notification:**
   - Assess whether any personal data was exposed (note: KartCompare stores no user accounts, raw IPs, or emails on reports).
   - If personal data is affected, notify the **Data Protection Board of India** and affected individuals without undue delay in accordance with DPDP Act/Rules timelines.
5. **Post-Incident Review:**
   - Document root cause, verify retention purge (`purgeExpiredRecords`), add regression tests, and update this checklist.
