const V='tikir-45',FILES=['./','index.html','style.css','katalog.js','fiyatlar.js','ulke-fiyat.js','ulkeler.js','hesap-ayar.js','hesap.js','mobil.js','gorsel.js','esitle.js','gizlilik.html','hesap-sil.html','logolar.js','ozet.js','deneme.js','figtree-latin.woff2','figtree-latin-ext.woff2','app.js','manifest.webmanifest','logo.png','apple-touch-icon.png','icon-maskable-512.png','icon-192.png','icon-512.png'];
// Barındırma .html adreslerini yönlendirebilir; tarayıcı yönlendirilmiş yanıtı sayfa olarak kabul etmez, temiz kopyası verilir.
const temiz=r=>r.redirected?new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers}):r;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw Error(f);return c.put(f,temiz(r))})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tikir-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Önce ağ, çevrimdışıysa önbellek: güncelleme hemen görünür, internet yokken de açılır.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(temiz).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(u.pathname,c)))}return r})
    .catch(()=>caches.match(u.pathname).then(r=>r||caches.match('index.html'))));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const act=e.action||'open',id=(e.notification.data||{}).id||'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{
    if(w.length){w[0].postMessage({act,id});return w[0].focus()}
    return self.clients.openWindow('./?act='+encodeURIComponent(act)+'&id='+encodeURIComponent(id));
  }));
});
