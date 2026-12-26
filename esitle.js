/* Kayıtları hesapla eşitler. Uygulama kilidi açıksa sunucuya yalnızca şifreli hâli gider.
   surum: sunucudaki son hâlin numarası. Başka cihaz araya girdiyse üstüne yazılmaz, iki taraf birleştirilir. */
const ESY = { t: 0, busy: false, st: '' }, kirliK = id => 'tikir.es.' + id, KY = '/rest/v1/kayitlar';
const bulutMu = () => CLOUD && ME()?.kind === 'cloud' && !!ME().sess;
const kirli = a => a.surum == null || !!localStorage.getItem(kirliK(a.id));
function esitleSonra(ms = 2500) { clearTimeout(ESY.t); if (bulutMu()) ESY.t = setTimeout(esitle, ms) }
function kaydedildi() { const a = ME(); if (a?.kind === 'cloud' && KEY === keyOf(a.id)) { localStorage.setItem(kirliK(a.id), String(Date.now())); esitleSonra() } bildirimKur() }
async function buluttanAl(a) { // yeni cihaz: hesaba girmeden önce kayıtları indirir
  try { const r = (await api(KY + '?select=veri,surum', null, a.sess.access, 'GET'))[0]; if (r) { const o = JSON.parse(r.veri); if (o && typeof o === 'object') { localStorage.setItem(keyOf(a.id), r.veri); a.surum = r.surum; localStorage.removeItem(kirliK(a.id)) } } } catch { }
}
function birlestir(o) { // iki cihazda ayrı ayrı değişmiş kayıtlar: hiçbiri kaybolmaz, aynı kayıtta bu cihaz geçerli
  const r = clean(o); if (!S.subs.length && !S.goal && !S.methods.length) { S = r; return }
  const ek = (x, y) => { const v = new Set(x.map(z => z.id)); return [...x, ...y.filter(z => !v.has(z.id))] };
  S.subs = ek(S.subs, r.subs); S.methods = ek(S.methods, r.methods); S.goal ||= r.goal; S.bank = Math.max(S.bank, r.bank); S.used = Math.max(S.used, r.used); S.sent = { ...r.sent, ...S.sent };
}
async function esitle() {
  if (ESY.busy) return esitleSonra(); if (!bulutMu() || locked || AU.on || !navigator.onLine) return; const a = ME(), ayni = () => ME() === a && !locked; ESY.busy = true;
  try {
    await chain; const k = await token(), r = (await api(KY + '?select=veri,surum', null, k, 'GET'))[0]; if (!ayni()) return;
    if (r && r.surum !== a.surum) { // başka cihaz değiştirmiş
      if (dlg.open || $('main :focus')?.matches('input,select,textarea')) return esitleSonra(8000);
      let o = JSON.parse(r.veri); const eski = localStorage.getItem(KEY);
      if (o.enc) { const s = o.salt; let ok = null; if (lockKey && b64(lockSalt) === s) ok = await unseal(o, lockKey).then(JSON.parse).catch(() => null); if (!ayni()) return;
        if (!ok) { if (kirli(a) && S.subs.length) localStorage.setItem(KEY + '.yedek', eski); localStorage.setItem(KEY, r.veri); a.surum = r.surum; localStorage.removeItem(kirliK(a.id)); saveHS(); return lockScreen() } o = ok }
      if (kirli(a)) { birlestir(o); a.surum = r.surum; saveHS(); await save() } else { S = clean(o); a.surum = r.surum; saveHS(); await save(); localStorage.removeItem(kirliK(a.id)) }
      S.set.ctry = a.ctry; render();
    }
    if (kirli(a)) {
      const iz = localStorage.getItem(kirliK(a.id)), veri = localStorage.getItem(KEY); if (!veri) return;
      const y = a.surum == null ? await api(KY, { veri, surum: 1 }, k) : await api(`${KY}?surum=eq.${a.surum}`, { veri, surum: a.surum + 1, guncel: new Date().toISOString() }, k, 'PATCH');
      if (ME() !== a) return; if (!y[0]) { return esitleSonra(500) }
      a.surum = y[0].surum; saveHS(); if (localStorage.getItem(kirliK(a.id)) === iz) localStorage.removeItem(kirliK(a.id)); else esitleSonra();
    }
    ESY.st = 'ok';
  } catch (e) { ESY.st = 'err'; if (e?.status === 409) { localStorage.setItem(kirliK(a.id), String(Date.now())); a.surum = 0; esitleSonra(500) } } finally { ESY.busy = false; const g = $('#esy'); if (g) g.textContent = esyYazi() }
}
const esyYazi = () => ESY.st === 'ok' ? t('Kayıtların hesabınla eşitlendi.', 'Your records are synced with your account.') : ESY.st === 'err' ? t('Şu an eşitlenemedi. Kayıtların bu cihazda güvende, bağlantı gelince yeniden denenir.', 'Could not sync right now. Your records are safe on this device and will sync later.') : t('Kayıtların hesabınla eşitlenir.', 'Your records sync with your account.');
/* yöneticinin herkese gösterdiği kısa duyuru */
let DUY = null;
const duyuruHtml = () => DUY && localStorage.getItem('tikir.duyuru') !== String(DUY.id) ? `<div class="note" role="status" style="background:var(--soft);display:flex;gap:14px;align-items:center;justify-content:space-between;margin-bottom:20px"><span style="overflow-wrap:anywhere">${esc(t(DUY.tr, DUY.en || DUY.tr))}</span>${btn('duyuruKapat', t('Kapat', 'Dismiss'), '', 's')}</div>` : '';
async function duyuruAl() { if (!CLOUD || !navigator.onLine) return; try { const y = (await api('/rest/v1/duyurular?select=id,tr,en&order=id.desc&limit=1', null, null, 'GET'))[0] || null, e = duyuruHtml(); DUY = y; if (duyuruHtml() !== e && ME() && !locked && !AU.on && view === 'home' && !dlg.open) render() } catch { } }
setTimeout(duyuruAl, 1200); setInterval(() => { if (!document.hidden) duyuruAl() }, 1800000);
addEventListener('online', () => esitleSonra(1000));
document.addEventListener('visibilitychange', () => esitleSonra(document.hidden ? 0 : 600));
setInterval(() => { if (!document.hidden) esitleSonra(0) }, 180000);
