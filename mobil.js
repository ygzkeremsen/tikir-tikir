/* Telefon uygulamasıyla köprü. Tarayıcıda YERLI boştur, her şey eskisi gibi çalışır. */
const YERLI = window.TikirAndroid || window.TikirIOS || null;
const IOS_SAFARI = !YERLI && /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone;
const iosIpucu = () => IOS_SAFARI ? `<p class="note" style="margin-bottom:20px">${t('iPhone’una uygulama gibi eklemek için Safari’de Paylaş düğmesine, sonra Ana Ekrana Ekle’ye dokun.', 'To add this to your iPhone like an app, tap Share in Safari, then Add to Home Screen.')}</p>` : '';
const yerliDosya = (f, msg) => new Promise(ok => { const r = new FileReader(); r.onload = () => { YERLI.paylas(f.name, f.type || 'application/octet-stream', String(r.result).split(',')[1] || '', msg || ''); ok(true) }; r.readAsDataURL(f) });

/* Önümüzdeki 60 günün bildirimleri telefona kurulur, uygulama kapalıyken de gelir. */
function bildirimPlani() {
  if (!ME() || locked) return []; const n = D.today(), L = [], son = D.add(n, 60), gizli = !!lockKey;
  const OD = [{ action: 'paid', title: t('Ödendi', 'Paid') }, { action: 'snooze', title: t('Yarın hatırlat', 'Remind tomorrow') }], IP = [{ action: 'cancel', title: t('İptal ettim', 'I cancelled') }];
  const ekle = (d, id, title, body, acts) => { const at = new Date(`${d}T${pad(S.set.hour)}:00:00`).getTime(); if (at > Date.now() && d <= son) L.push({ at, id: id || '', title: gizli ? 'Tıkır Tıkır' : title, body: gizli ? t('Yaklaşan bir ödemen var.', 'You have a payment coming up.') : body, ...(acts && !gizli && !YERLI ? { acts } : {}) }) };
  const kala = r => r === 0 ? t('Bugün', 'Today') : r === 1 ? t('Yarın', 'Tomorrow') : t(`${r} gün sonra`, `In ${r} days`);
  for (const s of active()) {
    if (s.trial && !s.keep) {
      const g = safeDay(s); ekle(D.add(g, -1), s.id, t(`${s.name}: iptal için yarın son güvenli gün`, `${s.name}: tomorrow is the last safe day to cancel`), t(`Deneme ${full(due(s))} günü bitiyor.`, `The trial ends on ${full(due(s))}.`), IP);
      ekle(g, s.id, t(`${s.name}: bugün iptal et`, `${s.name}: cancel today`), t(`Deneme ${full(due(s))} günü bitiyor.`, `The trial ends on ${full(due(s))}.`), IP);
    } else for (const o of occs(n, D.add(son, 31), [s])) for (const r of s.remind) ekle(D.add(o.d, -r), s.id, s.name, `${kala(r)}: ${money(base(s), s.cur)}`, o.d === due(s) ? OD : null);
    if (s.snooze) ekle(s.snooze, s.id, s.name, `${full(due(s))}: ${money(base(s), s.cur)}`, OD);
    for (const [f, k, m] of [['promoEnd', 3, t('Kampanya fiyatı bitiyor', 'Promo price is ending')], ['commitEnd', 14, t('Taahhüt bitiyor', 'Contract is ending')], ['cbEnd', 3, t('Cashback bitiyor', 'Cashback is ending')]]) if (s[f]) ekle(D.add(s[f], -k), s.id, s.name, `${m}: ${full(s[f])}`);
  }
  for (const z of ZAM) if (z.gecerli > n) for (const s of active()) if (zamUyar(z, s)) ekle(z.gecerli, s.id, z.yeni > z.eski ? t(`${s.name} zamlandı`, `${s.name} price went up`) : t(`${s.name} ucuzladı`, `${s.name} got cheaper`), t(`${money(z.eski, z.para)} yerine ${money(z.yeni, z.para)}`, `${money(z.eski, z.para)} is now ${money(z.yeni, z.para)}`));
  for (const s of S.subs) if (s.status === 'paused' && s.resumeOn) ekle(s.resumeOn, s.id, s.name, t('Ara verme süresi doldu', 'Pause is over'));
  return L.sort((a, b) => a.at - b.at).slice(0, 100);
}
let bpT; function bildirimKur() { clearTimeout(bpT); bpT = setTimeout(() => { if (locked || !ME()) return; if (YERLI) { YERLI.planla(JSON.stringify(bildirimPlani())); YERLI.widget(JSON.stringify(widgetVeri())) } else pushGuncelle(bildirimPlani()) }, 800) }
/* Ana ekran widget'ı: yaklaşan ödemeler tarihleriyle gider, "bugün/yarın" yazısını telefon her gün yeniden hesaplar. */
function widgetVeri() {
  const n = D.today(), o = { dil: S.set.lang === 'en' ? 'en' : 'tr' }; if (lockKey) return { ...o, gizli: true };
  return { ...o, toplam: money0(total()), liste: occs(n, D.add(n, 62)).slice(0, 40).map(x => ({ ad: x.s.name, gun: x.d, tutar: money(amtAt(x.s, x.d), x.s.cur) })) };
}
window.yerliIzin = () => { if (!locked && !dlg.open) render(); bildirimKur() };
window.yerliAc = id => { if (!locked && okId(id) && find(id)) A.open(null, find(id)) };
window.yerliGeri = () => { // telefonun geri tuşu: önce açık pencere, sonra ana ekran, sonra çıkış
  const d = $$('dialog[open]').pop(); if (d) { d.close(); return true }
  if (AU.on) { if (['up', 'in'].includes(AU.mode)) return false; authScreen('in'); return true }
  if (!locked && view !== 'home') { view = 'home'; render(1); return true } return false;
};
