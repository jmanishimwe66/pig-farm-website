-- Strong Livestock shop, orders, and admin CMS (run in Supabase SQL editor or via CLI)

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  detail text not null default '',
  image_url text not null default '',
  alt text not null default '',
  category text not null check (category in ('pigs', 'manure', 'regen')),
  pricing_mode text not null check (pricing_mode in ('per_kg', 'fixed')),
  price_rwf integer not null check (price_rwf >= 0),
  min_kg integer check (min_kg is null or min_kg >= 1),
  reviews integer not null default 0 check (reviews >= 0),
  stock_qty integer,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  interest text not null default '',
  notes text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  total_rwf integer not null default 0 check (total_rwf >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id),
  product_name text not null,
  qty integer not null check (qty > 0),
  unit_price_rwf integer not null check (unit_price_rwf >= 0),
  pricing_mode text not null check (pricing_mode in ('per_kg', 'fixed')),
  line_total_rwf integer not null check (line_total_rwf >= 0)
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_active_idx on public.products (is_active, sort_order);
create index if not exists orders_created_idx on public.orders (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

grant usage on schema public to anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "products public read active" on public.products;
create policy "products public read active"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "products admin write" on public.products;
create policy "products admin insert"
  on public.products for insert
  with check (public.is_admin());

create policy "products admin update"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "products admin delete"
  on public.products for delete
  using (public.is_admin());

drop policy if exists "orders admin read" on public.orders;
create policy "orders admin read"
  on public.orders for select
  using (public.is_admin());

drop policy if exists "order_items admin read" on public.order_items;
create policy "order_items admin read"
  on public.order_items for select
  using (public.is_admin());

-- Anonymous checkout: only via RPC (no direct insert policies for anon)

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_interest text,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_total integer := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_line_total integer;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 then
    raise exception 'Customer name is required';
  end if;
  if p_customer_phone is null or length(trim(p_customer_phone)) < 3 then
    raise exception 'Customer phone is required';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must include at least one item';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'qty')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid quantity for product %', v_item ->> 'product_id';
    end if;

    select * into v_product
    from public.products
    where id = v_item ->> 'product_id' and is_active = true;

    if not found then
      raise exception 'Product % is not available', v_item ->> 'product_id';
    end if;

    v_line_total := v_product.price_rwf * v_qty;
    v_total := v_total + v_line_total;
  end loop;

  insert into public.orders (customer_name, customer_phone, interest, notes, total_rwf)
  values (
    trim(p_customer_name),
    trim(p_customer_phone),
    coalesce(p_interest, ''),
    coalesce(p_notes, ''),
    v_total
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'qty')::integer;

    select * into v_product
    from public.products
    where id = v_item ->> 'product_id' and is_active = true;

    v_line_total := v_product.price_rwf * v_qty;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      qty,
      unit_price_rwf,
      pricing_mode,
      line_total_rwf
    )
    values (
      v_order_id,
      v_product.id,
      v_product.name,
      v_qty,
      v_product.price_rwf,
      v_product.pricing_mode,
      v_line_total
    );
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.place_order(text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, jsonb) to anon, authenticated;

-- Seed catalog (matches frontend static defaults; image_url uses site paths until CMS uploads)
insert into public.products (
  id, name, detail, image_url, alt, category, pricing_mode, price_rwf, min_kg, reviews, is_featured, sort_order
) values
  ('b2b-live-pigs', 'B2B live pigs', 'Live pigs for butcheries and meat traders—sold by weight (per kg)', '/images/services-pigs.jpg', 'Live pigs for B2B sale at Strong Livestock', 'pigs', 'per_kg', 2000, 30, 12, true, 1),
  ('household-pigs', 'Household pigs', 'Pigs for households and families—fixed price per animal', '/images/oval-pigs.jpg', 'Pigs ready for household buyers', 'pigs', 'fixed', 40000, null, 10, true, 2),
  ('breeding-stock', 'Breeding stock', 'Pigs for farmers and livestock producers—fixed price per animal', '/images/service-breeding.jpg', 'Breeding stock for farmers and producers', 'pigs', 'fixed', 80000, null, 8, true, 3),
  ('organic-manure', 'Organic manure', 'Fertilizer for crop farmers—sold by the kilogram', '/images/service-wholesale.jpg', 'Organic pig manure for crop farmers', 'manure', 'per_kg', 150, 1, 6, false, 4),
  ('farm-visit', 'Farm visit & advice', 'Learn practical skills from our growing regenerative pig farm', '/images/page-backdrop.jpg', 'Visitors learning practical farming at Strong Livestock', 'regen', 'fixed', 25000, null, 5, false, 5)
on conflict (id) do nothing;