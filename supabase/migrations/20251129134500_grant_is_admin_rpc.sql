-- Lets the signed-in app call is_admin() after login (more reliable than profiles SELECT edge cases).
grant execute on function public.is_admin() to authenticated;