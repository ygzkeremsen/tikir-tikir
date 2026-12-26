// Ekran görüntüleri için uydurma hesap. Sunucuya bağlanmaz, yalnızca deneme sürümünde çalışır.
HS = { cur: 't1', list: { t1: { id: 't1', kind: 'local', name: 'Deniz Yılmaz', email: 'deniz@ornek.test', phone: '', ctry: 'TR' } } }; KEY = keyOf('t1'); S = fresh(); AU.on = false; locked = false;
S.set.lang = DIL; S.set.theme = TEMA; demo(); S.subs.forEach(s => { s.sample = false }); S.goal = { name: DIL === 'en' ? 'Headphones' : 'Kulaklık', amt: 4000, cur: 'TRY', at: D.add(D.today(), -60) }; S.bank = 1840; localStorage.setItem('tikir.duyuru', 'x');
start(); view = EKRAN; render(1); scrollTo(0, 0); bildirimKur(); await new Promise(r => setTimeout(r, 1500));
let ozet = 'yok'; try { ozet = (await crypto.subtle.digest('SHA-256', new Uint8Array(1))).byteLength } catch (e) { ozet = String(e) }
return JSON.stringify({ ekran: view, kayit: S.subs.length, izin: YERLI && YERLI.izin(), sifreleme: ozet, guvenli: isSecureContext, yazi: document.fonts.check('16px Figtree'), resim: [...document.images].filter(i => i.complete && !i.naturalWidth).length, genislik: [innerWidth, document.documentElement.scrollWidth] });
