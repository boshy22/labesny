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
