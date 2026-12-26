-- Tıkır Tıkır: zam haberleri. yonetim.sql'den sonra bir kez çalıştırılır.
-- Liste herkese açıktır ve kişisel bilgi içermez; yalnızca yönetici yazabilir.
create table if not exists public.fiyat_haberleri (
  id integer generated always as identity primary key,
  ulke text not null check (ulke ~ '^[A-Z]{2}$'),
  hizmet text not null check (char_length(hizmet) between 1 and 60),
  plan text not null default '' check (char_length(plan) <= 40),
  donem text not null check (donem in ('month', 'year')),
  para text not null check (para ~ '^[A-Z]{3}$'),
  eski numeric(12, 2) not null check (eski > 0),
  yeni numeric(12, 2) not null check (yeni > 0 and yeni <> eski),
  gecerli date not null,
  kaynak text not null default '' check (kaynak = '' or (kaynak ~ '^https://' and char_length(kaynak) <= 300)),
  kondu timestamptz not null default now()
);
alter table public.fiyat_haberleri enable row level security;
revoke all on public.fiyat_haberleri from anon, authenticated;
grant select on public.fiyat_haberleri to anon, authenticated;
create policy "guncel zam haberi okunur" on public.fiyat_haberleri for select to anon, authenticated using (gecerli > current_date - 75);

create or replace function public.yonetim_zam(p_ulke text, p_hizmet text, p_plan text, p_donem text, p_para text, p_eski numeric, p_yeni numeric, p_gecerli date, p_kaynak text default '') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  insert into public.fiyat_haberleri (ulke, hizmet, plan, donem, para, eski, yeni, gecerli, kaynak)
  values (upper(p_ulke), trim(p_hizmet), trim(coalesce(p_plan, '')), p_donem, upper(p_para), p_eski, p_yeni, p_gecerli, trim(coalesce(p_kaynak, '')));
end $$;
create or replace function public.yonetim_zam_kaldir(p_id int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  delete from public.fiyat_haberleri z where z.id = p_id;
end $$;
revoke execute on function public.yonetim_zam(text, text, text, text, text, numeric, numeric, date, text), public.yonetim_zam_kaldir(int) from public, anon;
grant execute on function public.yonetim_zam(text, text, text, text, text, numeric, numeric, date, text), public.yonetim_zam_kaldir(int) to authenticated;
