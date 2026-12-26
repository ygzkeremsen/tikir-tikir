-- Tıkır Tıkır: günlük yedek. sunucu.sql'den sonra bir kez çalıştırılır.
-- Her gece yalnızca değişen kayıtlar kopyalanır, eski hâller 14 gün saklanır. Hesap silinince yedekleri de hemen silinir.
-- Uygulama ve yönetim paneli bu tabloya erişemez; yalnızca Supabase panelinden kullanılır.
create extension if not exists pg_cron;
create table if not exists public.yedekler (
  kisi uuid not null references auth.users(id) on delete cascade,
  gun date not null,
  veri text not null,
  surum integer not null,
  primary key (kisi, gun)
);
alter table public.yedekler enable row level security;
revoke all on public.yedekler from public, anon, authenticated, service_role;

create or replace function public.yedek_al() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  insert into public.yedekler as y (kisi, gun, veri, surum)
  select k.kisi, current_date, k.veri, k.surum from public.kayitlar k
  where md5(k.veri) is distinct from (select md5(e.veri) from public.yedekler e where e.kisi = k.kisi order by e.gun desc limit 1)
  on conflict (kisi, gun) do update set veri = excluded.veri, surum = excluded.surum;
  get diagnostics n = row_count;
  -- son hâl hep kalır; yerine yenisi geleli 14 gün olmuş hâller silinir
  delete from public.yedekler y where exists (select 1 from public.yedekler z where z.kisi = y.kisi and z.gun > y.gun and z.gun <= current_date - 14);
  return n;
end $$;

-- Bir kişiyi seçilen güne (ya da ondan önceki en yakın yedeğe) döndürür. O anki hâl önce yedeklenir.
create or replace function public.yedekten_don(p_kisi uuid, p_gun date) returns date
language plpgsql security definer set search_path = '' as $$
declare e record;
begin
  select * into e from public.yedekler y where y.kisi = p_kisi and y.gun <= p_gun order by y.gun desc limit 1;
  if not found then raise exception 'bu tarihte yedek yok'; end if;
  insert into public.yedekler as y (kisi, gun, veri, surum) select k.kisi, current_date, k.veri, k.surum from public.kayitlar k where k.kisi = p_kisi and e.gun < current_date
  on conflict (kisi, gun) do update set veri = excluded.veri, surum = excluded.surum;
  insert into public.kayitlar as k (kisi, veri, surum) values (p_kisi, e.veri, e.surum + 1)
  on conflict (kisi) do update set veri = excluded.veri, surum = k.surum + 1, guncel = now();
  return e.gun;
end $$;
revoke execute on function public.yedek_al(), public.yedekten_don(uuid, date) from public, anon, authenticated, service_role;

select cron.schedule('tikir-yedek', '15 1 * * *', $$ select public.yedek_al() $$);
select public.yedek_al() as yedeklenen;

-- Geri döndürmek için (adresi ve günü yazıp ayrıca çalıştır):
-- select public.yedekten_don((select id from auth.users where email = 'ADRES'), '2027-01-15');
