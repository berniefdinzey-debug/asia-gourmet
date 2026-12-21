# ASIA GOURMET

React + Vite restaurant management interface.

## Development
```bash
npm install
npm run dev
```

## Prisma Postgres backend foundation

The `feature/prisma-postgres-inventory` branch introduces a server-side PostgreSQL
health endpoint and the first additive inventory/sales schema.

- API health check: `GET /api/health`
- Server-only connection variable: `DATABASE_URL`
- SQL migration: `database/migrations/001_inventory.sql`

The migration creates inventory items with optional stock tracking, stock movement
history, sales orders, order lines, and payment records. It does not alter the
existing menu or seed/change any menu products, photos, or prices.

## Important rollout safeguards

1. Configure `DATABASE_URL` as a server-side environment variable in the Vercel
   project; never put it in a `VITE_*` variable or commit it to Git.
2. Apply the SQL migration only after the connection has been verified.
3. Keep the existing production deployment and Cloudflare D1 database untouched
   until the new API has passed verification.
4. The current UI still contains demonstration profiles and temporary in-memory
   records. Do not expose inventory write endpoints until real server-side
   authentication and role checks are implemented.
