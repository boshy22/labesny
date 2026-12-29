-- شغّله مرة واحدة في Supabase > SQL Editor (بعد update.sql)
create table if not exists public.staff(user_id uuid primary key references auth.users on delete cascade, email text not null, name text, phone text, active boolean not null default true, created_at timestamptz default now());
alter table public.staff enable row level security;
drop policy if exists boss on public.staff;
create policy boss on public.staff for all using(public.is_admin()) with check(public.is_admin());
revoke all on public.staff from anon;
grant select, update, delete on public.staff to authenticated;

create or replace function public.is_staff() returns boolean language sql security definer set search_path=public as $$
 select public.is_admin() or exists(select 1 from staff where user_id=auth.uid() and active) $$;
create or replace function public.my_role() returns text language sql security definer set search_path=public as $$
 select case when public.is_admin() then 'admin' when public.is_staff() then 'agent' end $$;
create or replace function public.add_agent(p_email text, p_name text, p_phone text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not public.is_admin() then raise 'not allowed'; end if;
 insert into staff(user_id,email,name,phone) select id,lower(email),p_name,p_phone from auth.users where lower(email)=lower(p_email);
 if not found then raise 'user not found'; end if;
end $$;
revoke execute on function public.add_agent(text,text,text) from public, anon;
grant execute on function public.add_agent(text,text,text) to authenticated;

-- الإيجنت: الطلبات والعملاء بس
drop policy if exists staff_read on public.orders;
create policy staff_read on public.orders for select using(public.is_staff());
drop policy if exists u on public.orders;
create policy u on public.orders for update using(public.is_staff());
revoke update on public.orders from anon, authenticated;
grant update(status,address,phone,location) on public.orders to authenticated;
drop policy if exists i on public.orders;
create policy i on public.orders for insert with check((user_id=auth.uid() and customer_email is null) or public.is_staff());
drop policy if exists admin_all on public.customers;
create policy admin_all on public.customers for all using(public.is_staff()) with check(public.is_staff());
drop policy if exists own_read on public.profiles;
create policy own_read on public.profiles for select using(user_id=auth.uid() or public.is_staff());
grant select, insert, update on public.profiles, public.customers to authenticated;

create or replace function public.list_customers()
returns table(id uuid, email text, name text, phone text, created_at timestamptz)
language sql security definer set search_path=public as $$
 select u.id, u.email::text, u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'phone', u.created_at
 from auth.users u where public.is_staff() and not exists(select 1 from staff s where s.user_id=u.id) order by u.created_at desc $$;
notify pgrst, 'reload schema';
