create or replace function public.list_customers()
returns table(id uuid, email text, name text, phone text, created_at timestamptz)
language sql security definer set search_path=public as $$
  select u.id, u.email::text, u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'phone', u.created_at
  from auth.users u where public.is_admin() order by u.created_at desc
$$;
revoke execute on function public.list_customers() from public, anon;
grant execute on function public.list_customers() to authenticated;
