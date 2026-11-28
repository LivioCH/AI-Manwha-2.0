-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run
-- Memberi izin akses API ke tabel comics (kurang di schema sebelumnya)

grant usage on schema public to anon, authenticated, service_role;

-- Web (publishable/anon key): boleh membuat job dan membaca hasil
grant select, insert on public.comics to anon;

-- n8n (secret/service_role key): akses penuh
grant all on public.comics to service_role;
grant select on public.comics to authenticated;

-- Pastikan service_role boleh mengelola storage
grant usage on schema storage to service_role;
grant all on all tables in schema storage to service_role;
