-- Supabase RLS still requires base table privileges on anon/authenticated.

grant usage on schema public to anon, authenticated;

grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

grant select, insert, update, delete on table public.profiles to authenticated;

grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;

-- Optional tables (skip if you did not run those migrations)
do $grant$
begin
  if to_regclass('public.consultation_bookings') is not null then
    execute 'grant select, update on table public.consultation_bookings to authenticated';
  end if;

  if to_regclass('public.shop_settings') is not null then
    execute 'grant select on table public.shop_settings to anon, authenticated';
    execute 'grant insert, update on table public.shop_settings to authenticated';
  end if;

  if to_regclass('public.admin_login_config') is not null then
    execute 'grant select on table public.admin_login_config to authenticated';
  end if;
end
$grant$;