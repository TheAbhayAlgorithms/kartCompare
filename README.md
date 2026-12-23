# KartCompare

> Compare here, buy anywhere.

A search-only price comparison website for India. Search for a product and view prices from multiple stores, each with a direct outbound link to that store.

## Key Features

- **Search-Only Comparison**: Displays product prices across multiple stores with direct outbound links (no accounts, cart, checkout, or payments).
- **Offer Freshness & Visibility**: Filters stale offers based on `MAX_OFFER_AGE_HOURS`.
- **Admin Dashboard (`/admin`)**: Password-protected admin login (`ADMIN_PASSWORD_HASH`) for managing sources and catalog data.
- **Dual Database Support**: Uses SQLite locally and PostgreSQL in production (`prisma/schema.postgresql.prisma`).

## Tech Stack

- **Framework**: Next.js 16.5 (App Router), React 19, TypeScript (`strict`), Tailwind CSS v4
- **Database**: Prisma 7 (`@prisma/client`, `@prisma/adapter-libsql`, `@prisma/adapter-pg`)
- **Validation & Testing**: Zod v4, Vitest, Playwright, `@axe-core/playwright`, ESLint, Prettier

## Prerequisites

- Node.js 20+ and npm

## Installation & Running

```bash
git clone https://github.com/TheAbhayAlgorithms/kartCompare.git
cd kartCompare
npm install
cp .env.example .env.local
npm run db:generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Available scripts in `package.json`:

- `npm run dev` — Start development server
- `npm run build` — Build for production (SQLite)
- `npm run build:pg` — Generate PostgreSQL Prisma client and build
- `npm run start` — Start production server
- `npm run lint` / `npm run typecheck` / `npm run format:check` — Quality checks
- `npm test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright end-to-end tests

## Environment Variables

See `.env.example`:

| Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | Prisma database URL (defaults to `file:./prisma/dev.db`) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for sitemap/robots/canonical tags |
| `ADMIN_PASSWORD_HASH` | Hashed password for `/admin` authentication |
| `MAX_OFFER_AGE_HOURS` | Maximum age (hours) for visible offers (default `24`) |
| `NEXT_PUBLIC_AFFILIATE_ENABLED` | Enable affiliate outbound link handling (`true`/`false`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact email displayed on privacy/info pages |
| `NEXT_PUBLIC_GRIEVANCE_OFFICER` | Grievance officer contact details |

## Tests

```bash
npm test
npm run test:e2e
```

## Folder Structure

```text
.
├── app/             # Next.js App Router pages, search, admin, and API routes
├── components/      # UI components
├── lib/             # Offer visibility, outbound security, privacy helpers
├── prisma/          # Prisma schemas and local SQLite database
├── DEPLOYMENT.md    # Deployment guide
└── SECURITY.md      # Security policy
```

## Design Decisions & Known Limitations

- **Dev-only routes**: `/dev/sources` is disabled in production (`NODE_ENV === "production"`).
- **Placeholder contacts**: `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_GRIEVANCE_OFFICER` fall back to placeholder strings if unset.

## Contributing

1. Fork the repository and create a feature branch.
2. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before opening a pull request.
