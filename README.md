# KartCompare

> Compare here, buy anywhere.

A search-only price comparison website for India. Search for a product and view prices from multiple stores, each with a direct link to the product on that store. No user accounts, cart, checkout, orders, or payments.

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript (`strict`) + Tailwind CSS
- **Database:** Prisma (SQLite locally, PostgreSQL in production)
- **Validation:** Zod
- **Testing:** Vitest (unit) + Playwright (end-to-end)
- **Lint & Format:** ESLint + Prettier

---

## Beginner Setup Guide

### 1. Prerequisites

- **Node.js** v20+ (tested on v22)
- **npm** v10+

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file to `.env.local`:

```bash
cp .env.example .env.local
```

Never commit `.env.local` or paste API keys into chat.

### 4. Generate Prisma client

```bash
npm run db:generate
```

### 5. Start the development server

```bash
npm run dev
```

Open:

- Home page: http://localhost:3000
- Health check API: http://localhost:3000/api/health

---

## Useful Commands

| Command               | Purpose                                 |
| --------------------- | --------------------------------------- |
| `npm run dev`         | Start local development server          |
| `npm run build`       | Create production build                 |
| `npm start`           | Start production server (after `build`) |
| `npm run lint`        | Run ESLint                              |
| `npm run typecheck`   | Run TypeScript compiler check           |
| `npm run format`      | Format files with Prettier              |
| `npm test`            | Run Vitest unit tests                   |
| `npm run test:e2e`    | Run Playwright end-to-end tests         |
| `npm run db:generate` | Generate Prisma Client                  |
