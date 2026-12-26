-- Tıkır Tıkır: uygulama kapalıyken bildirim. Supabase > SQL Editor içinde bir kez çalıştırılır.
-- Saklanan: tarayıcının bildirim adresi ve haber verilecek saatler. Abonelik adı ya da tutar burada durmaz.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.bildirimler (
  adres text primary key check (length(adres) < 1000 and adres ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'),
  kisi uuid not null references auth.users(id) on delete cascade,
  zaman timestamptz[] not null default '{}',
  guncel timestamptz not null default now()
);
create index if not exists bildirimler_kisi on public.bildirimler (kisi);
create table if not exists public.bildirim_anahtar (tek boolean primary key default true check (tek), acik text not null, gizli jsonb not null);
alter table public.bildirimler enable row level security;
alter table public.bildirim_anahtar enable row level security;
revoke all on public.bildirimler, public.bildirim_anahtar from public, anon, authenticated;

-- uygulamanın çağırdıkları
create or replace function public.bildirim_anahtari() returns text
language sql stable security definer set search_path = '' as $$ select acik from public.bildirim_anahtar $$;

create or replace function public.bildirim_kaydet(p_adres text, p_zaman timestamptz[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  if coalesce(array_length(p_zaman, 1), 0) > 100 then raise exception 'cok fazla saat'; end if;
  insert into public.bildirimler as b (adres, kisi, zaman) values (p_adres, auth.uid(), coalesce(p_zaman, '{}'))
  on conflict (adres) do update set kisi = excluded.kisi, guncel = now(),
    zaman = array(select unnest(excluded.zaman) union select z from unnest(b.zaman) z where z <= now() and b.kisi = excluded.kisi);
  -- kişi başına en yeni 10 cihaz
  delete from public.bildirimler where kisi = auth.uid() and adres not in (select adres from public.bildirimler where kisi = auth.uid() order by guncel desc limit 10);
end $$;

create or replace function public.bildirim_kapat(p_adres text) returns void
language sql security definer set search_path = '' as $$ delete from public.bildirimler where adres = p_adres and kisi = auth.uid() $$;

-- yalnızca gönderici işlevin çağırdıkları
create or replace function public.bildirim_al() returns table (hedef text, ani timestamptz)
language sql security definer set search_path = '' as $$
  with s as (select b.adres, (select max(z) from unnest(b.zaman) z where z <= now()) as son from public.bildirimler b
             where exists (select 1 from unnest(b.zaman) z where z <= now()) limit 500 for update skip locked),
  g as (update public.bildirimler b set zaman = array(select z from unnest(b.zaman) z where z > now()) from s where b.adres = s.adres returning b.adres, s.son)
  select adres, son from g where son > now() - interval '6 hours'
$$;
create or replace function public.bildirim_sonuc(p_olu text[], p_tekrar jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.bildirimler where adres = any(p_olu);
  update public.bildirimler b set zaman = b.zaman || (t->>'ani')::timestamptz from jsonb_array_elements(p_tekrar) t where b.adres = t->>'hedef';
end $$;
create or replace function public.bildirim_anahtar_al() returns jsonb
language sql stable security definer set search_path = '' as $$ select jsonb_build_object('acik', acik, 'gizli', gizli) from public.bildirim_anahtar $$;
create or replace function public.bildirim_anahtar_koy(p_acik text, p_gizli jsonb) returns void
language sql security definer set search_path = '' as $$ insert into public.bildirim_anahtar (acik, gizli) values (p_acik, p_gizli) on conflict do nothing $$;

revoke execute on function public.bildirim_anahtari(), public.bildirim_kaydet(text, timestamptz[]), public.bildirim_kapat(text), public.bildirim_al(), public.bildirim_sonuc(text[], jsonb), public.bildirim_anahtar_al(), public.bildirim_anahtar_koy(text, jsonb) from public, anon, authenticated;
grant execute on function public.bildirim_anahtari(), public.bildirim_kaydet(text, timestamptz[]), public.bildirim_kapat(text) to authenticated;
grant execute on function public.bildirim_al(), public.bildirim_sonuc(text[], jsonb), public.bildirim_anahtar_al(), public.bildirim_anahtar_koy(text, jsonb) to service_role;

-- 15 dakikada bir göndericiyi uyandırır. İşlevin adresi projeye göre değişir.
select cron.schedule('tikir-bildirim', '*/15 * * * *', $$ select net.http_post(url := 'https://ubhrsyavccupuwkmhphg.supabase.co/functions/v1/bildirim-gonder', body := '{}'::jsonb) $$);
