-- Household pigs: price range + WhatsApp (not per-kg cart).

alter table public.products drop constraint if exists products_sale_type_check;

alter table public.products
  add constraint products_sale_type_check
  check (sale_type in ('commercial_live', 'per_kg', 'piglet', 'household', 'range_quote', 'fixed'));

update public.products
set
  sale_type = 'household',
  pricing_mode = 'fixed',
  price_rwf_max = greatest(coalesce(price_rwf_max, price_rwf), price_rwf, 50000),
  min_kg = null
where id = 'household-pigs' or (category = 'pigs' and sale_type = 'per_kg' and id <> 'b2b-live-pigs');