# Supabase setup (shop + admin)

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. In the SQL editor, run the migration file:
   `supabase/migrations/20251129120000_shop_orders_admin.sql`
3. In **Authentication → Users**, create an admin user (email + password).
4. In the SQL editor, promote that user:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

5. Copy `frontend/.env.example` to `frontend/.env` and set:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

6. Run `supabase/migrations/20251209120000_shop_settings.sql` for admin-managed WhatsApp/phone.

7. Restart the dev server (`npm run dev` in `frontend/`).

## What you get

- Public shop reads active rows from `products` (falls back to static catalog if env vars are missing).
- Checkout calls RPC `place_order` and stores `orders` + `order_items`.
- Admin dashboard at `/admin` (sidebar: Overview, Products, Orders, Shop & WhatsApp).
  - `/admin/products` — product CRUD
  - `/admin/orders` — order list + status updates
  - `/admin/settings` — phone / WhatsApp number for checkout and contact links
  - Overview → **Run CRUD test** — live create/read/update/delete against Supabase (admin session).

## Automated tests

From `frontend/`:

```bash
npm test
```

Runs unit tests for product normalization and mocked Supabase CRUD calls (`src/lib/shopApi.test.ts`).

No separate FastAPI backend is required for this flow; RLS and RPC handle server-side rules in Postgres.