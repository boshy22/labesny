-- كل تحديثات قاعدة البيانات. شغّله مرة واحدة في Supabase > SQL Editor (بعد supabase.sql)
alter table public.products add column if not exists stock int check(stock>=0);

create or replace function public.price_order() returns trigger language plpgsql security definer set search_path=public as $$
declare i jsonb; p products; q int; unit numeric; list jsonb:='[]'; t numeric;
begin
  t:=coalesce((select (data->>'delivery')::numeric from settings where id=1),40);
  for i in select * from jsonb_array_elements(new.items) loop
    select * into strict p from products where id=(i->>'id')::uuid for update;
    q:=(i->>'qty')::int;
    if q<1 then raise 'bad quantity'; end if;
    if p.stock<q then raise 'الكمية غير متوفرة: %', p.name; end if;
    update products set stock=stock-q where id=p.id;
    unit:=round(p.price*(100-p.discount)/100);
    t:=t+unit*q;
    list:=list||jsonb_build_object('id',p.id,'name',p.name,'size',i->>'size','qty',q,'price',unit);
  end loop;
  if list='[]' then raise 'empty order'; end if;
  new.items:=list; new.total:=t; new.status:='قيد التجهيز'; new.created_at:=now();
  return new;
end $$;

create or replace function public.restock_order() returns trigger language plpgsql security definer set search_path=public as $$
declare i jsonb; d int;
begin
  d:=case when new.status='ملغي' and old.status<>'ملغي' then 1 when old.status='ملغي' and new.status<>'ملغي' then -1 else 0 end;
  if d<>0 then
    for i in select * from jsonb_array_elements(new.items) loop
      update products set stock=stock+d*(i->>'qty')::int where id=(i->>'id')::uuid;
    end loop;
  end if;
  return new;
end $$;
create or replace trigger restock_order before update of status on public.orders for each row execute function public.restock_order();

-- شغّله مرة واحدة في Supabase > SQL Editor
alter table public.products add column if not exists description text default '';
alter table public.products add column if not exists images jsonb default '[]';

create or replace function public.list_customers()
returns table(id uuid, email text, name text, phone text, created_at timestamptz)
language sql security definer set search_path=public as $$
  select u.id, u.email::text, u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'phone', u.created_at
  from auth.users u where public.is_admin() order by u.created_at desc
$$;
revoke execute on function public.list_customers() from public, anon;
grant execute on function public.list_customers() to authenticated;

-- الملف الشخصي (بيتخزن هنا مش في التوكن)
create table if not exists public.profiles(user_id uuid primary key references auth.users on delete cascade, data jsonb not null default '{}', updated_at timestamptz default now());
alter table public.profiles enable row level security;
drop policy if exists own_read on public.profiles;
create policy own_read on public.profiles for select using(user_id=auth.uid() or public.is_admin());
drop policy if exists own_insert on public.profiles;
create policy own_insert on public.profiles for insert with check(user_id=auth.uid());
drop policy if exists own_update on public.profiles;
create policy own_update on public.profiles for update using(user_id=auth.uid()) with check(user_id=auth.uid());

-- العملاء اللي الأدمن بيسجلهم (Gmail فقط، من غير كلمة سر)
create table if not exists public.customers(email text primary key check(email ~ '^[a-z0-9._+-]+@gmail\.com$'), name text not null, phone text, address text, created_at timestamptz default now());
alter table public.customers enable row level security;
drop policy if exists admin_all on public.customers;
create policy admin_all on public.customers for all using(public.is_admin()) with check(public.is_admin());

-- الطلبات اليدوية
alter table public.orders alter column user_id drop not null;
alter table public.orders add column if not exists customer_email text check(customer_email ~ '^[a-z0-9._+-]+@gmail\.com$');
alter table public.orders add column if not exists location text;
drop policy if exists i on public.orders;
create policy i on public.orders for insert with check((user_id=auth.uid() and customer_email is null) or public.is_admin());

-- العميل يشوف طلبه اليدوي بس لو داخل بـ Google بنفس الجيميل
create or replace function public.my_orders() returns setof public.orders language sql security definer set search_path=public as $$
  select * from orders o where o.user_id=auth.uid()
   or o.customer_email in (select lower(identity_data->>'email') from auth.identities where user_id=auth.uid() and provider='google')
  order by o.created_at desc
$$;
revoke execute on function public.my_orders() from public, anon;
grant execute on function public.my_orders() to authenticated;
