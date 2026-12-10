-- Run in Supabase SQL Editor after Auth user admin@gmail.com exists.

insert into public.profiles (id, role, full_name)
select u.id, 'admin', coalesce(u.raw_user_meta_data ->> 'full_name', 'Admin')
from auth.users u
where lower(u.email) = lower('admin@gmail.com')
on conflict (id) do update
set role = 'admin', full_name = excluded.full_name;

grant execute on function public.is_admin() to authenticated;

select u.id, u.email, p.role
from auth.users u
left join public.profiles p on p.id = u.id
where lower(u.email) = lower('admin@gmail.com');