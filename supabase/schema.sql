-- =====================================================================
-- AI Manhwa — skema Supabase (pengganti Firebase Firestore + Storage)
-- Jalankan SEKALI di: Supabase Dashboard > SQL Editor > New query > Run
-- =====================================================================

-- 1) Tabel utama (pengganti koleksi artifacts/comic-gen-app/public/data/comics)
create table if not exists public.comics (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  brand         text not null,
  product       text not null,
  audience_note text,
  protagonist   text,
  prompts       jsonb not null default '{}'::jsonb,   -- {p1,s1,p2,s2,p3,s3,p4,s4}
  style         text not null,
  platforms     text[] not null default '{}',
  headline      text,
  status        text not null default 'pending'
                check (status in ('pending','processing','completed','failed')),
  images        text[] not null default '{}',          -- URL publik tiap panel
  panels        jsonb not null default '[]'::jsonb,    -- dialog tiap panel [{n,text}]
  error_message text,
  created_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create index if not exists comics_created_at_idx on public.comics (created_at desc);

-- 2) Keamanan (Row Level Security)
--    - Web (anon key): boleh MEMBUAT job baru dan MEMBACA hasil.
--    - Hanya n8n (service_role key) yang boleh UPDATE. service_role otomatis
--      melewati RLS, jadi tidak perlu policy untuk update.
alter table public.comics enable row level security;

drop policy if exists "anon can create pending comics" on public.comics;
create policy "anon can create pending comics"
  on public.comics for insert
  to anon
  with check (status = 'pending' and images = '{}');

drop policy if exists "anyone can read comics" on public.comics;
create policy "anyone can read comics"
  on public.comics for select
  to anon
  using (true);

-- 3) Realtime (pengganti onSnapshot) — web langsung tahu saat gambar selesai
do $$
begin
  alter publication supabase_realtime add table public.comics;
exception when duplicate_object then null;
end $$;

-- 4) Storage bucket publik untuk gambar panel (pengganti Firebase Storage)
insert into storage.buckets (id, name, public)
values ('comics', 'comics', true)
on conflict (id) do update set public = true;

-- Semua orang boleh MELIHAT gambar (bucket publik). Upload hanya lewat
-- service_role (n8n), jadi tidak ada policy insert untuk anon.
drop policy if exists "public read comics images" on storage.objects;
create policy "public read comics images"
  on storage.objects for select
  to anon
  using (bucket_id = 'comics');
