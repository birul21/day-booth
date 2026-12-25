-- Day Booth v1.0 — Schema Supabase untuk Flipbook Scrapbook
-- Jalankan sekali di Supabase Dashboard -> SQL Editor -> New Query -> Run

-- 1. Tabel utama buku scrapbook
create table if not exists public.daybooth_books (
  id text primary key,
  title text not null default 'Scrapbook Day Booth',
  sender text not null default '',
  recipient text not null default '',
  cover_theme text not null default 'noir',
  data jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create index if not exists idx_daybooth_books_expires_at
  on public.daybooth_books (expires_at);

-- 2. Aktifkan Row Level Security (RLS)
alter table public.daybooth_books enable row level security;

-- Siapa pun yang memegang tautan/id boleh membaca buku yang belum kedaluwarsa
drop policy if exists "daybooth_books_public_read" on public.daybooth_books;
create policy "daybooth_books_public_read"
  on public.daybooth_books
  for select
  to anon, authenticated
  using (expires_at is null or expires_at > now());

-- 3. Storage bucket publik untuk foto scrapbook (maks 1 MB per gambar)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scrapbooks',
  'scrapbooks',
  true,
  1048576,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 1048576,
  allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];

drop policy if exists "daybooth_scrapbooks_public_read" on storage.objects;
create policy "daybooth_scrapbooks_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'scrapbooks');

-- =====================================================================
-- OPSIONAL: Khusus jika kamu TIDAK memakai /api/book.js di Vercel dan
-- ingin menulis langsung dari browser memakai supabaseAnonKey di site-config.js.
-- Kalau pakai /api/book.js + SUPABASE_SERVICE_ROLE_KEY (DIREKOMENDASIKAN),
-- biarkan blok di bawah tetap diberi tanda komentar (--).
-- =====================================================================
-- drop policy if exists "daybooth_books_anon_insert" on public.daybooth_books;
-- create policy "daybooth_books_anon_insert"
--   on public.daybooth_books
--   for insert
--   to anon
--   with check (char_length(id) between 6 and 24);
--
-- drop policy if exists "daybooth_scrapbooks_anon_upload" on storage.objects;
-- create policy "daybooth_scrapbooks_anon_upload"
--   on storage.objects
--   for insert
--   to anon
--   with check (bucket_id = 'scrapbooks');

-- =====================================================================
-- Query pembersihan manual buku kedaluwarsa (opsional, jalankan berkala):
-- delete from public.daybooth_books
-- where expires_at is not null and expires_at < now();
-- =====================================================================
