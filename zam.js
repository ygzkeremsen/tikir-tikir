/* Zam haberleri. Yönetici bir fiyat değişikliğini yazar (zam.sql), herkes aynı listeyi indirir.
   Kimde hangi abonelik olduğu sunucuya sorulmaz: eşleştirme burada, cihazda yapılır. */
const ZK = 'tikir.zam', zamOku = () => { try { return JSON.parse(localStorage.getItem(ZK)) || [] } catch { return [] } };
let ZAM = zamOku();
const zamTemiz = L => (Array.isArray(L) ? L : []).filter(z => Number.isInteger(z.id) && isDay(z.gecerli) && +z.eski > 0 && +z.yeni > 0 && CURS.includes(z.para) && ['month', 'year'].includes(z.donem)).map(z => ({ id: z.id, ulke: String(z.ulke), hizmet: String(z.hizmet).slice(0, 60), plan: String(z.plan || '').slice(0, 40), donem: z.donem, para: z.para, eski: +z.eski, yeni: +z.yeni, gecerli: z.gecerli, kaynak: /^https:\/\/[^\s"'<>]+$/.test(z.kaynak || '') ? z.kaynak : '' }));
async function zamAl() {
  if (!CLOUD || !navigator.onLine || !ME() || locked) return;
  try {
    const y = zamTemiz(await api('/rest/v1/fiyat_haberleri?select=id,ulke,hizmet,plan,donem,para,eski,yeni,gecerli,kaynak&order=id.desc&limit=200&ulke=eq.' + S.set.ctry, null, null, 'GET')), e = JSON.stringify(ZAM), j = JSON.stringify(y);
    if (j === e) return; ZAM = y; localStorage.setItem(ZK, j); bildirimKur(); if (!locked && !AU.on && ['home', 'radar'].includes(view) && !dlg.open) render();
  } catch { }
}
/* Aynı hizmet, dönem ve para birimi; tutar eski fiyatla aynı ya da plan adı tutuyor ve hâlâ yeni fiyatın gerisinde. */
const zamUyar = (z, s) => s.status === 'active' && !s.sample && z.ulke === S.set.ctry && s.name === z.hizmet && s.n === 1 && s.u === z.donem && s.cur === z.para && Math.abs(birim(s) - z.yeni) > .01 && !(s.promoEnd && s.promoEnd >= D.today()) && (Math.abs(birim(s) - z.eski) < .01 || !!z.plan && s.plan === z.plan && Math.min(z.eski, z.yeni) <= birim(s) && birim(s) <= Math.max(z.eski, z.yeni));
const zamYok = (z, s) => S.sent[`zam|${z.id}|${s.id}`], zamOn = (z, s) => S.sent[`zamO|${z.id}|${s.id}`];
const zamBul = s => ZAM.find(z => zamUyar(z, s) && !zamYok(z, s));
function zamUyari(s) { // ana ekrandaki uyarı satırı
  const z = zamBul(s); if (!z) return null; const n = D.today(), ileri = z.gecerli > n, art = z.yeni > z.eski, p = z.plan ? ` ${planAd(z.plan)}` : '', e = money(z.eski, z.para), y = money(z.yeni, z.para);
  if (ileri) return zamOn(z, s) ? null : { s, w: 1, m: t(`${art ? 'Zam geliyor' : 'Fiyat düşüyor'}:${p} ${fmt(z.gecerli)} günü ${e} yerine ${y} olacak.`, `${art ? 'Price increase coming' : 'Price is dropping'}:${p} goes from ${e} to ${y} on ${fmt(z.gecerli)}.`), b: [['zamTamam', t('Anladım', 'Got it')]] };
  return { s, w: 1, m: t(`${art ? 'Zam geldi' : 'Fiyat düştü'}:${p} ${e} yerine ${y} oldu. Senin fiyatın da değişti mi?`, `${art ? 'Price went up' : 'Price dropped'}:${p} from ${e} to ${y}. Did yours change too?`), b: [['zamKabul', t('Evet, güncelle', 'Yes, update')], ['zamDegil', t('Hayır, aynı', 'No, same')]] };
}
function zamListe() { // Radar bölümü
  const L = ZAM.filter(z => z.ulke === S.set.ctry && active().some(s => !s.sample && s.name === z.hizmet)).sort((a, b) => a.gecerli < b.gecerli ? 1 : -1).slice(0, 8); if (!L.length) return '';
  return `<div class="sec"><h2>${t('Zam haberleri', 'Price news')}</h2>${L.map(z => `<div class="li">${mono(active().find(s => s.name === z.hizmet))}<span class="t"><b>${esc(z.hizmet)}</b><span class="sm mute">${esc(z.plan ? planAd(z.plan) + ', ' : '')}${full(z.gecerli)}${z.kaynak ? ` <a href="${esc(z.kaynak)}" target="_blank" rel="noopener noreferrer">${t('Kaynak', 'Source')}</a>` : ''}</span></span><span class="p num">${money(z.yeni, z.para)}<span class="sm mute"><s>${money(z.eski, z.para)}</s></span></span></div>`).join('')}</div>`;
}
/* Katalog dosyası henüz güncellenmediyse yeni kayıt ekleyen de güncel fiyatı görsün. */
const zamFiyat = (n, p, para) => { const z = ZAM.find(z => z.ulke === S.set.ctry && z.hizmet === n && z.gecerli <= D.today() && z.plan === p[0] && z.para === para && z.donem === (p[2] || 'month') && Math.abs(z.eski - p[1]) < .01); return z ? z.yeni : p[1] };
const ZAM_A = {
  zamKabul: (e, s) => { const z = zamBul(s); if (z) change(() => raise(s, kr(z.yeni * s.adet), z.gecerli < s.since ? D.today() : z.gecerli), t(`${s.name}: ${money(z.eski, z.para)} yerine ${money(z.yeni, z.para)}.`, `${s.name}: ${money(z.eski, z.para)} is now ${money(z.yeni, z.para)}.`)) },
  zamDegil: (e, s) => { const z = zamBul(s); if (z) change(() => { S.sent[`zam|${z.id}|${s.id}`] = D.today() }, t('Tamam, fiyatın aynı kaldı.', 'OK, your price stays the same.')) },
  zamTamam: (e, s) => { const z = zamBul(s); if (z) change(() => { S.sent[`zamO|${z.id}|${s.id}`] = D.today() }) }
};
setTimeout(zamAl, 1600); setInterval(() => { if (!document.hidden) zamAl() }, 3600000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(zamAl, 1000) });
