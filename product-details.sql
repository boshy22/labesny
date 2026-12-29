-- شغّله مرة واحدة في Supabase > SQL Editor
alter table public.products add column if not exists description text default '';
alter table public.products add column if not exists images jsonb default '[]';
