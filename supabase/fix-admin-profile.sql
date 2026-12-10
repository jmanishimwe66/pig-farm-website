-- Optional manual fix. Normal setup: use VITE_ADMIN_* in frontend/.env and sign in at /admin.

-- Run after migrations (including 20251210120000_admin_env_promote.sql).
-- Set email to match VITE_ADMIN_EMAIL in frontend/.env:
do $$
declare
  admin_em text := 'admin@gmail.com';
begin
  insert into public.admin_login_config (id, admin_email)
  values (1, lower(trim(admin_em)))
  on conflict (id) do update set admin_email = excluded.admin_email;
end $$;

insert into public.profiles (id, role, full_name)
select
  u.id,
  case when lower(u.email) = (select lower(admin_email) from public.admin_login_config where id = 1) then 'admin' else 'customer' end,
  coalesce(u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1))
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

insert into public.profiles (id, role, full_name)
select u.id, 'admin', coalesce(u.raw_user_meta_data ->> 'full_name', 'Admin')
from auth.users u
where lower(u.email) = (select lower(admin_email) from public.admin_login_config where id = 1 limit 1)
on conflict (id) do update set role = 'admin', full_name = excluded.full_name;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.sync_admin_login_email(text) to authenticated;
grant execute on function public.promote_current_user_to_admin() to authenticated;

select c.admin_email as configured_admin, u.email, p.role
from public.admin_login_config c
left join auth.users u on lower(u.email) = lower(c.admin_email)
left join public.profiles p on p.id = u.id
where c.id = 1;