-- Tıkır Tıkır: kayıtların hesapla eşitlenmesi. Supabase > SQL Editor içinde bir kez çalıştırılır.
create table if not exists public.kayitlar (
  kisi uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  veri text not null check (octet_length(veri) < 5000000),
  surum integer not null default 1,
  guncel timestamptz not null default now()
);
alter table public.kayitlar enable row level security;
revoke all on public.kayitlar from anon;
grant select, insert, update, delete on public.kayitlar to authenticated;
create policy "herkes yalniz kendi kaydi" on public.kayitlar for all to authenticated
  using ((select auth.uid()) = kisi) with check ((select auth.uid()) = kisi);
