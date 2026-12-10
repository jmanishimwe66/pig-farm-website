-- Farm consultation booking requests (home page booking bar).

create table if not exists public.consultation_bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  consultation_days integer not null check (consultation_days >= 1 and consultation_days <= 30),
  rate_per_day_usd integer not null default 15 check (rate_per_day_usd >= 0),
  estimated_total_usd integer not null check (estimated_total_usd >= 0),
  preferred_start text not null default '',
  notes text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists consultation_bookings_created_idx
  on public.consultation_bookings (created_at desc);

drop trigger if exists consultation_bookings_updated_at on public.consultation_bookings;
create trigger consultation_bookings_updated_at
  before update on public.consultation_bookings
  for each row execute function public.set_updated_at();

alter table public.consultation_bookings enable row level security;

drop policy if exists "consultation_bookings admin read" on public.consultation_bookings;
create policy "consultation_bookings admin read"
  on public.consultation_bookings for select
  using (public.is_admin());

drop policy if exists "consultation_bookings admin update" on public.consultation_bookings;
create policy "consultation_bookings admin update"
  on public.consultation_bookings for update
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.submit_consultation_booking(
  p_customer_name text,
  p_customer_phone text,
  p_consultation_days integer,
  p_rate_per_day_usd integer,
  p_preferred_start text,
  p_notes text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_days integer;
  v_rate integer;
  v_total integer;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 then
    raise exception 'Name is required';
  end if;
  if p_customer_phone is null or length(trim(p_customer_phone)) < 3 then
    raise exception 'Phone is required';
  end if;

  v_days := greatest(1, least(coalesce(p_consultation_days, 1), 30));
  v_rate := greatest(0, coalesce(p_rate_per_day_usd, 15));
  v_total := v_days * v_rate;

  insert into public.consultation_bookings (
    customer_name,
    customer_phone,
    consultation_days,
    rate_per_day_usd,
    estimated_total_usd,
    preferred_start,
    notes
  )
  values (
    trim(p_customer_name),
    trim(p_customer_phone),
    v_days,
    v_rate,
    v_total,
    coalesce(p_preferred_start, ''),
    coalesce(p_notes, '')
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_consultation_booking(text, text, integer, integer, text, text) from public;
grant execute on function public.submit_consultation_booking(text, text, integer, integer, text, text) to anon, authenticated;