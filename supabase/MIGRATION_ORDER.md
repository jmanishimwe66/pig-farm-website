# Run migrations in order (Supabase SQL Editor)

1. `20251129120000_shop_orders_admin.sql` — products, orders, admin RLS, `place_order`
2. `20251129134500_grant_is_admin_rpc.sql` — `is_admin()` for logged-in admins
3. `20251129140000_backfill_profiles.sql` — profiles + `ensure_user_profile()`
4. `20251209120000_shop_settings.sql` — optional phone/WhatsApp row
5. `20251209130000_consultation_bookings.sql` — consultation form + admin list
6. `20251210120000_admin_env_promote.sql` — env-based admin role sync + order status updates
7. `20251210130000_public_table_grants.sql` — **required** if admin CRUD shows “permission denied for table products”
8. `20251210140000_product_sale_type_images.sql` — sale types, price ranges, product image uploads bucket
9. `20251210150000_household_range_sale_type.sql` — household pigs as range + WhatsApp (if you already ran #8 before this existed)

**Frontend `frontend/.env`**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` only.

**Admin access**: create the user in Supabase **Authentication**, then run `fix-admin-profile.sql` (or set `profiles.role = 'admin'`). Sign in at `/admin` with that email and password — checked by Supabase Auth + `is_admin()`.