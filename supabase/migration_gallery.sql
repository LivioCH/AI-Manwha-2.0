-- Galeri: tandai komik pilihan (tampil di galeri publik)
alter table public.comics add column if not exists featured boolean not null default false;
create index if not exists comics_featured_idx on public.comics (featured, created_at desc);
