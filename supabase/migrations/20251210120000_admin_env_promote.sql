-- Admin role sync for dashboard (email in frontend/.env must match after first login).

create table if not exists public.admin_login_config (
  id smallint primary key default 1 check (id = 1),
  admin_email text not null default ''
);

comment on table public.admin_login_config is
  'Set automatically on first env-based admin sign-in, or run fix-admin-profile.sql';

-- Link session user email to allowed admin email (only when p_email matches auth.users).
create or replace function public.sync_admin_login_email(p_email text)
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_auth_email text;
begin
  if auth.uid() is null or p_email is null or length(trim(p_email)) < 3 then
    return false;
  end if;

  select lower(trim(u.email)) into v_auth_email
  from auth.users u
  where u.id = auth.uid();

  if v_auth_email is null or v_auth_email <> lower(trim(p_email)) then
    return false;
  end if;

  insert into public.admin_login_config (id, admin_email)
  values (1, v_auth_email)
  on conflict (id) do update set admin_email = excluded.admin_email;

  return true;
end;
$$;

create or replace function public.promote_current_user_to_admin()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_auth_email text;
  v_config_email text;
begin
  if auth.uid() is null then
    return false;
  end if;

  select lower(trim(u.email)) into v_auth_email
  from auth.users u
  where u.id = auth.uid();

  select lower(trim(c.admin_email)) into v_config_email
  from public.admin_login_config c
  where c.id = 1;

  if v_auth_email is null or v_config_email is null or v_config_email = '' then
    return false;
  end if;

  if v_auth_email <> v_config_email then
    return false;
  end if;

  insert into public.profiles (id, role, full_name)
  values (auth.uid(), 'admin', split_part(v_auth_email, '@', 1))
  on conflict (id) do update set role = 'admin';

  return true;
end;
$$;

revoke all on function public.sync_admin_login_email(text) from public;
revoke all on function public.promote_current_user_to_admin() from public;
grant execute on function public.sync_admin_login_email(text) to authenticated;
grant execute on function public.promote_current_user_to_admin() to authenticated;

grant execute on function public.is_admin() to authenticated;

drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());