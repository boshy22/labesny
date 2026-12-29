create table admins(user_id uuid primary key references auth.users);
create table settings(id int primary key, data jsonb not null);
create table products(id uuid primary key default gen_random_uuid(), name text not null, category text, price numeric not null check(price>0), discount int default 0 check(discount between 0 and 90), sizes text default '', image text, best boolean default false, created_at timestamptz default now());
create table orders(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users, name text, phone text, address text, items jsonb not null, total numeric, status text default 'قيد التجهيز', created_at timestamptz default now());
create function is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
alter table admins enable row level security;
alter table settings enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
create policy r on settings for select using(true);
create policy w on settings for all using(is_admin()) with check(is_admin());
create policy r on products for select using(true);
create policy w on products for all using(is_admin()) with check(is_admin());
create policy r on orders for select using(user_id=auth.uid() or is_admin());
create policy i on orders for insert with check(user_id=auth.uid());
create policy u on orders for update using(is_admin());
-- السيرفر يحسب الأسعار بنفسه عشان محدش يلعب فيها من المتصفح
create function price_order() returns trigger language plpgsql security definer set search_path=public as $$
declare i jsonb; p products; q int; unit numeric; list jsonb:='[]'; t numeric;
begin
  t:=coalesce((select (data->>'delivery')::numeric from settings where id=1),40);
  for i in select * from jsonb_array_elements(new.items) loop
    select * into strict p from products where id=(i->>'id')::uuid;
    q:=(i->>'qty')::int; if q<1 then raise 'bad quantity'; end if;
    unit:=round(p.price*(100-p.discount)/100);
    t:=t+unit*q;
    list:=list||jsonb_build_object('id',p.id,'name',p.name,'size',i->>'size','qty',q,'price',unit);
  end loop;
  if list='[]' then raise 'empty order'; end if;
  new.items:=list; new.total:=t; new.status:='قيد التجهيز'; new.created_at:=now();
  return new;
end $$;
create trigger price_order before insert on orders for each row execute function price_order();
insert into products(name,category,price,discount,sizes,image,best) values
('هودي كاجوال','الهوديز',600,20,'M,L,XL','hoodie.jpg',true),
('تيشيرت قطن','التيشيرتات',300,15,'M,L,XL','tshirt.jpg',true),
('حذاء رياضي','الأحذية',1000,25,'41,42,43,44','shoe.jpg',true);
-- بعد ما تعمل حسابك من الموقع، شغّل السطر ده بإيميلك:
-- insert into admins select id from auth.users where email='you@example.com';
