# Deployment & Monitoring Runbook — KartCompare

## 1. Hosting Options (Choose Before Deploying)

- **Option A — Vercel + Neon PostgreSQL:**
  - _Personal / non-commercial:_ Vercel Hobby (`$0/mo`) + Neon Free (`$0/mo`).
  - _Commercial / public:_ Vercel Pro (`$20/seat/mo`) + Neon Launch (pay-as-you-go `~$5–$15/mo`).
- **Option B — Railway (Next.js + Managed PostgreSQL):**
  - Hobby plan (`$5/mo` base + usage, typically `~$8–$12/mo` total for 24/7 uptime without cold starts).

---

## 2. Moving to PostgreSQL (Fresh Migrations, Backups & Restore)

`lib/db.ts` automatically uses PostgreSQL (`@prisma/adapter-pg`) when `DATABASE_URL` starts with `postgres://` or `postgresql://`, and local SQLite when `DATABASE_URL` starts with `file:`.

1. Generate Prisma Client for PostgreSQL (or set the host build command to `npm run build:pg`):
   ```bash
   npx prisma generate --schema=prisma/schema.postgresql.prisma
   ```
2. Apply the initial migration (`prisma/migrations-pg/0001_init.sql`) against your managed PostgreSQL instance:
   ```bash
   psql "$DATABASE_URL" -f prisma/migrations-pg/0001_init.sql
   ```
3. **Backups & Restore:**
   - Enable automated daily snapshots on Neon or Railway.
   - Manual logical backup & restore verification:
     ```bash
     pg_dump "$DATABASE_URL" --format=custom --file=kartcompare-backup.dump
     pg_restore --dbname="$DATABASE_URL" --clean --if-exists kartcompare-backup.dump
     ```

---

## 3. Secrets & Production Safety

Set all secrets in the host's secret store (never commit `.env.local`):

- `NODE_ENV=production` (`DemoAdapter` is hardcoded to return `false` and `[]` in production; `/dev/*` routes return `404`).
- `DATABASE_URL=postgresql://...`
- `NEXT_PUBLIC_SITE_URL=https://yourdomain.in`
- `SERPAPI_API_KEY=...`
- `ADMIN_PASSWORD_HASH=scrypt:...`
- `ADMIN_SESSION_SECRET=...`
- `NEXT_PUBLIC_CONTACT_EMAIL=...`
- `NEXT_PUBLIC_GRIEVANCE_OFFICER=...`
- `ALERT_WEBHOOK_URL=https://...` _(optional, for source-failure & low-credit alerts)_

---

## 4. HTTPS, Domain & Uptime Monitoring

- Point your custom domain's DNS to the host and enable automatic TLS/HTTPS (`Strict-Transport-Security` is active in production builds).
- Point an external uptime monitor (e.g., Better Stack / UptimeRobot) at `GET https://yourdomain.in/api/health` (checks app + DB connectivity; returns `200` when healthy, `503` if DB is degraded, with zero personal data).
- Source-adapter failures and low SerpApi credit budgets (`<= 20%` remaining) emit structured `[kartcompare-alert]` logs and optional `ALERT_WEBHOOK_URL` notifications without any personal data.

---

## 5. Rollback Steps

1. **Application rollback:** In Vercel/Railway, promote the previous known-good deployment immediately.
2. **Source emergency disable:** Remove or unset the failing provider's API key in the host secret store and redeploy—other adapters and cached results keep working.
3. **Database restore:** Restore from the latest Neon branch/snapshot or `pg_restore` backup, then verify `GET /api/health` returns `{ "status": "ok", "db": "ok" }`.
