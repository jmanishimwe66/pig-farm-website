-- Backfill profiles for Auth users created before the trigger (e.g. dashboard "Add user").
insert into public.profiles (id, role, full_name)
select
  u.id,
  case when lower(u.email) = lower('admin@gmail.com') then 'admin' else 'customer' end,
  coalesce(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

update public.profiles
set role = 'admin', full_name = coalesce(nullif(full_name, ''), 'Admin')
where id in (select id from auth.users where lower(email) = lower('admin@gmail.com'));

create or replace function public.ensure_user_profile()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return;
  end if;
  insert into public.profiles (id, role, full_name)
  values (
    auth.uid(),
    'customer',
    coalesce(auth.jwt() ->> 'email', '')
  )
  on conflict (id) do nothing;
end;
$$;

grant execute on function public.ensure_user_profile() to authenticated;
grant execute on function public.is_admin() to authenticated;