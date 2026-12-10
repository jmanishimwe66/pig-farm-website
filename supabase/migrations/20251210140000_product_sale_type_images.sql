-- Product sale types (pricing rules) + public image bucket for admin uploads.

alter table public.products
  add column if not exists sale_type text not null default 'fixed'
    check (sale_type in ('commercial_live', 'per_kg', 'piglet', 'household', 'range_quote', 'fixed'));

alter table public.products
  add column if not exists price_rwf_max integer
    check (price_rwf_max is null or price_rwf_max >= 0);

update public.products set sale_type = 'commercial_live', pricing_mode = 'per_kg' where id = 'b2b-live-pigs';
update public.products
set sale_type = 'household', pricing_mode = 'fixed', price_rwf_max = greatest(price_rwf, 55000), min_kg = null
where id = 'household-pigs';
update public.products set sale_type = 'range_quote', price_rwf_max = greatest(price_rwf, 120000) where id = 'breeding-stock' and price_rwf_max is null;
update public.products set sale_type = 'per_kg', pricing_mode = 'per_kg' where id = 'organic-manure';
update public.products set sale_type = 'range_quote', price_rwf_max = greatest(price_rwf, 40000) where id = 'farm-visit' and price_rwf_max is null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());