# Vanis Villa Monorepo

Production-ready monorepo for a Nigeria-wide Airbnb-like marketplace with short-stay and long-stay flows.

## Tech Stack
- **Web:** Next.js App Router + TypeScript + Tailwind
- **API:** NestJS + TypeScript + Swagger
- **Data:** PostgreSQL + Prisma
- **Queue/Jobs:** Redis + BullMQ
- **Monorepo:** pnpm workspaces (`/apps/web`, `/apps/api`, `/packages/shared`)

## Implemented Domains
- Hybrid inventory (`isVanisOwned` + external hosts)
- Short stay and long stay categories
- Booking and inquiry flows:
  - Short-stay: instant + request-to-book
  - Long-stay: inquiry-only (approval + lease URL)
- Payment orchestration for Paystack/Flutterwave via provider-agnostic interface
- Escrow default behavior + delayed release + payout records
- Host decision handling (approve/decline with automatic refund state)
- Search with Nigeria location hierarchy + optional map bounds filters
- Promo application and airport pickup fee support
- Admin analytics, commissions, moderation queue, SEO AI draft endpoint
- SEO route support in web app: `/nigeria/{state}/{city}/{area}/{category}`
- WhatsApp deep-link on SEO pages

## Repository Structure
- `apps/api`: NestJS API, Prisma schema, seed script
- `apps/web`: Next.js frontend
- `packages/shared`: shared TS types for typed API interactions

## Local Run (without Docker)
```bash
pnpm install
cp .env.example .env
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```
- API: http://localhost:4000
- Swagger: http://localhost:4000/docs
- Web: http://localhost:3000

## Docker Compose
```bash
docker compose up --build
```
Then run Prisma migration/seed inside API container:
```bash
docker compose exec api pnpm prisma:migrate
docker compose exec api pnpm prisma:seed
```


## One-command smoke test
After services are up and DB is seeded, run:
```bash
./scripts/smoke-test.sh
```

The script validates API docs, short/long search, booking, payment initiation + webhook, inquiry approval, and admin analytics.

Optional overrides:
```bash
API_URL=http://localhost:4000 GUEST_ID=<guest-id> SHORT_LISTING_ID=<short-id> LONG_LISTING_ID=<long-id> ./scripts/smoke-test.sh
```

By default it tries to discover IDs from `docker compose` Postgres data seeded with the demo users/listings.

## Core API Endpoints
- `GET /listings/search`
- `POST /bookings`
- `POST /inquiries`
- `PATCH /inquiries/:id/approve`
- `POST /payments/:bookingId/initiate`
- `POST /payments/webhook`
- `PATCH /payments/:bookingId/decision`
- `GET /admin/analytics`
- `POST /admin/seo/draft`

## Notes on external providers
- Cloudinary and Google Maps are env-driven and optional.
- Payment provider calls are mocked through webhook-driven state transitions to keep local/dev deterministic.
