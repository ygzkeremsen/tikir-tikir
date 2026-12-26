/* Uygulama kapalıyken gelen tarayıcı bildirimleri.
   Sunucuya yalnızca bu tarayıcının bildirim adresi ve haber verilecek saatler gider. Metin cihazda (Cache) durur;
   saat gelince sunucu boş bir işaret yollar, sw.js metni buradan okuyup gösterir. */
const PUSH = { on: false, dene: 0, son: '', key: null }, PDEPO = 'veri-tikir', PSURE = 432e5;
const pushVar = () => !YERLI && 'PushManager' in window && 'serviceWorker' in navigator && 'Notification' in window && bulutMu();
const pushKayit = async () => (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
async function planYaz(L) { // saati yeni geçmiş ama henüz işareti gelmemiş olanlar korunur
  const c = await caches.open(PDEPO), e = await c.match('/plan').then(r => r?.json()).catch(() => null) || [], n = Date.now();
  await c.put('/plan', new Response(JSON.stringify([...e.filter(x => x.at <= n && x.at > n - PSURE), ...L])));
}
async function pushAbone() {
  const r = await navigator.serviceWorker.ready, k = PUSH.key ||= await api('/rest/v1/rpc/bildirim_anahtari', {}, await token()); if (typeof k !== 'string' || k.length < 80) throw Error('anahtar');
  const e = await r.pushManager.getSubscription(); if (e) { if (b64u(new Uint8Array(e.options.applicationServerKey || [])) === k) return e; await e.unsubscribe() }
  return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) });
}
let pushSira = Promise.resolve();
const pushGuncelle = L => pushSira = pushSira.then(async () => {
  if (!pushVar() || locked || Notification.permission !== 'granted') { PUSH.on = false; return }
  try {
    await planYaz(L); if (!PUSH.on && Date.now() < PUSH.dene) return;
    const a = await pushAbone(), z = [...new Set(L.map(x => new Date(x.at).toISOString()))], iz = a.endpoint + z.join();
    if (iz !== PUSH.son) { await api('/rest/v1/rpc/bildirim_kaydet', { p_adres: a.endpoint, p_zaman: z }, await token()); PUSH.son = iz }
    if (!PUSH.on) { PUSH.on = true; if (view === 'settings' && !dlg.open && !locked) render() }
  } catch { PUSH.on = false; PUSH.key = null; PUSH.son = ''; PUSH.dene = Date.now() + 6e5 } // sunucu hazır değilse uygulama açıkken gelen eski yol sürer
});
async function pushKapat() { // çıkışta bu cihazda ne bildirim ne widget kalır
  PUSH.on = false; clearTimeout(bpT); if (YERLI) { YERLI.planla('[]'); YERLI.widget('{}'); return }
  try { await caches.delete(PDEPO); const a = await pushKayit(); if (a) { if (bulutMu()) await api('/rest/v1/rpc/bildirim_kapat', { p_adres: a.endpoint }, await token()).catch(() => { }); await a.unsubscribe() } } catch { }
}
