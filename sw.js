const V='tikir-50',FILES=['./','index.html','style.css','katalog.js','fiyatlar.js','ulke-fiyat.js','ulkeler.js','hesap-ayar.js','hesap.js','mobil.js','gorsel.js','esitle.js','bildirim.js','zam.js','gizlilik.html','hesap-sil.html','logolar.js','ozet.js','deneme.js','figtree-latin.woff2','figtree-latin-ext.woff2','app.js','manifest.webmanifest','logo.png','apple-touch-icon.png','icon-maskable-512.png','icon-192.png','icon-512.png'];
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
// Sunucudan boş işaret gelir; gösterilecek metin cihazdaki plandan okunur (bildirim.js yazar).
self.addEventListener('push',e=>e.waitUntil((async()=>{
  const c=await caches.open('veri-tikir'),oku=k=>c.match(k).then(r=>r?r.json():[]).catch(()=>[]),n=Date.now();
  const L=await oku('/plan'),G=(await oku('/gosterildi')).filter(x=>x.at>n-1728e5),ad=x=>x.at+'|'+x.id+'|'+x.title+'|'+x.body;
  const S=L.filter(x=>x.at<=n+6e5&&x.at>n-432e5&&!G.some(g=>g.k===ad(x)));
  const goster=(b,o)=>self.registration.showNotification(b,{icon:'icon-192.png',badge:'icon-192.png',...o});
  if(!S.length)return goster('Tıkır Tıkır',{tag:'genel',body:'Ödemelerine göz atma zamanı.'});
  await c.put('/gosterildi',new Response(JSON.stringify([...G,...S.map(x=>({at:x.at,k:ad(x)}))])));
  if(S.length>4)return goster('Tıkır Tıkır',{tag:'toplu',body:S.map(x=>x.title).join(', ')});
  await Promise.all(S.map(x=>goster(x.title,{body:x.body,tag:ad(x),data:{id:x.id},actions:x.acts||[]})));
})()));
