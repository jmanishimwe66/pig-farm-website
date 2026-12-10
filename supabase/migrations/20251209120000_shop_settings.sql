-- Shop contact + WhatsApp (single row, managed in admin dashboard).

create table if not exists public.shop_settings (
  id smallint primary key default 1 check (id = 1),
  phone_e164 text not null default '+250783839970',
  phone_display text not null default '+250 783 839 970',
  whatsapp_digits text not null default '250783839970',
  whatsapp_checkout_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.shop_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists shop_settings_updated_at on public.shop_settings;
create trigger shop_settings_updated_at
  before update on public.shop_settings
  for each row execute function public.set_updated_at();

alter table public.shop_settings enable row level security;

drop policy if exists "shop_settings public read" on public.shop_settings;
create policy "shop_settings public read"
  on public.shop_settings for select
  using (true);

drop policy if exists "shop_settings admin update" on public.shop_settings;
create policy "shop_settings admin update"
  on public.shop_settings for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "shop_settings admin insert" on public.shop_settings;
create policy "shop_settings admin insert"
  on public.shop_settings for insert
  with check (public.is_admin());