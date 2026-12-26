-- Yönetim paneli ve duyurular. sunucu.sql'den sonra bir kez çalıştırılır.
-- Yetki kontrolü burada, sunucuda yapılır: yönetici olmayan hiçbir işlevden veri alamaz.
create table if not exists public.yoneticiler (
  kisi uuid primary key references auth.users(id) on delete cascade
);
alter table public.yoneticiler enable row level security;
revoke all on public.yoneticiler from anon, authenticated;

create table if not exists public.duyurular (
  id bigint generated always as identity primary key,
  tr text not null check (char_length(tr) between 1 and 280),
  en text not null default '' check (char_length(en) <= 280),
  kondu timestamptz not null default now(),
  bitis timestamptz not null
);
alter table public.duyurular enable row level security;
revoke all on public.duyurular from anon, authenticated;
grant select on public.duyurular to anon, authenticated;
create policy "yayindaki duyuru okunur" on public.duyurular for select to anon, authenticated using (bitis > now());

create or replace function public.yonetici_mi() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.yoneticiler y where y.kisi = (select auth.uid()))
$$;

create or replace function public.yonetim_ozet() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare bugun date := (now() at time zone 'Europe/Istanbul')::date;
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  return (
    with k as (
      select u.id, (u.created_at at time zone 'Europe/Istanbul')::date as gun, u.email_confirmed_at is not null as onayli,
        coalesce(u.raw_app_meta_data->>'provider', 'email') as yol, upper(left(coalesce(u.raw_user_meta_data->>'ulke', ''), 2)) as ulke,
        greatest(u.last_sign_in_at, (select max(s.updated_at) from auth.sessions s where s.user_id = u.id), (select y.guncel from public.kayitlar y where y.kisi = u.id)) as son
      from auth.users u
    )
    select jsonb_build_object(
      'toplam', (select count(*) from k),
      'bugun', (select count(*) from k where gun = bugun),
      'hafta', (select count(*) from k where gun > bugun - 7),
      'aktif7', (select count(*) from k where son > now() - interval '7 days'),
      'aktif30', (select count(*) from k where son > now() - interval '30 days'),
      'onaysiz', (select count(*) from k where not onayli),
      'gunler', (select jsonb_agg(jsonb_build_object('gun', g::date, 'n', (select count(*) from k where k.gun = g::date)) order by g) from generate_series(bugun - 13, bugun, interval '1 day') g),
      'ulkeler', (select coalesce(jsonb_agg(jsonb_build_object('ad', x.ulke, 'n', x.n) order by x.n desc, x.ulke), '[]') from (select ulke, count(*) n from k group by ulke) x),
      'yollar', (select coalesce(jsonb_agg(jsonb_build_object('ad', x.yol, 'n', x.n) order by x.n desc), '[]') from (select yol, count(*) n from k group by yol) x),
      'duyuru', (select jsonb_build_object('tr', d.tr, 'en', d.en, 'bitis', d.bitis) from public.duyurular d where d.bitis > now() order by d.id desc limit 1)
    )
  );
end $$;

create or replace function public.yonetim_ara(aranan text default '', atla int default 0) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  return (
    with k as (
      select u.id, u.email, left(trim(concat_ws(' ', coalesce(u.raw_user_meta_data->>'ad', u.raw_user_meta_data->>'full_name'), u.raw_user_meta_data->>'soyad')), 90) as ad,
        upper(left(coalesce(u.raw_user_meta_data->>'ulke', ''), 2)) as ulke, coalesce(u.raw_app_meta_data->>'provider', 'email') as yol,
        u.created_at as kayit, u.last_sign_in_at as giris, u.email_confirmed_at is not null as onayli,
        exists (select 1 from public.yoneticiler y where y.kisi = u.id) as yonetici
      from auth.users u
    ), s as (select * from k where coalesce(aranan, '') = '' or position(lower(left(aranan, 100)) in lower(concat_ws(' ', k.email, k.ad))) > 0)
    select jsonb_build_object('toplam', (select count(*) from s),
      'liste', (select coalesce(jsonb_agg(to_jsonb(p) order by p.kayit desc, p.id), '[]') from (select * from s order by kayit desc, id limit 25 offset greatest(coalesce(atla, 0), 0)) p))
  );
end $$;

create or replace function public.yonetim_sil(hedef uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  if exists (select 1 from public.yoneticiler y where y.kisi = hedef) then raise exception 'yonetici silinemez' using errcode = '42501'; end if;
  delete from auth.users u where u.id = hedef;
end $$;

create or replace function public.yonetim_duyuru(yazi text, yazi_en text default '', gun int default 7) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  update public.duyurular set bitis = now() where bitis > now();
  if coalesce(trim(yazi), '') <> '' then
    insert into public.duyurular (tr, en, bitis) values (trim(yazi), trim(coalesce(yazi_en, '')), now() + make_interval(days => least(greatest(coalesce(gun, 7), 1), 60)));
  end if;
end $$;

revoke execute on function public.yonetici_mi(), public.yonetim_ozet(), public.yonetim_ara(text, int), public.yonetim_sil(uuid), public.yonetim_duyuru(text, text, int) from public, anon;
grant execute on function public.yonetici_mi(), public.yonetim_ozet(), public.yonetim_ara(text, int), public.yonetim_sil(uuid), public.yonetim_duyuru(text, text, int) to authenticated;

-- Yöneticiyi eklemek için (adresi yazıp ayrıca çalıştır):
-- insert into public.yoneticiler select id from auth.users where email = 'ADRES';
