-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run
-- Menambah kolom untuk menyimpan dialog tiap panel: [{ "n": 1, "text": "..." }, ...]
alter table public.comics add column if not exists panels jsonb not null default '[]'::jsonb;
