/* Yönetim paneli. Yetkiyi sunucu denetler (yonetim.sql); bu sayfa yalnızca gelen yanıtı gösterir.
   Aynı adresteki uygulamanın oturumunu kullanır, ayrı şifre yoktur. */
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const oku = () => { try { const o = JSON.parse(localStorage.getItem('tikir.hesap')), a = o.list[o.cur]; return a?.kind === 'cloud' && a.sess ? [o, a] : null } catch { return null } };
async function iste(yol, govde, jeton) {
  let r; try { r = await fetch(GIRIS.url + yol, { method: 'POST', headers: { apikey: GIRIS.anahtar, 'Content-Type': 'application/json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}) }, body: JSON.stringify(govde || {}), credentials: 'omit', referrerPolicy: 'no-referrer' }) } catch { throw { net: 1 } }
  const j = await r.json().catch(() => null); if (!r.ok) throw { status: r.status, code: j?.code }; return j;
}
const sirayla = f => navigator.locks ? navigator.locks.request('tikir.oturum', f) : f();
const jeton = () => sirayla(async () => { // uygulamayla aynı oturum: yenilenince uygulama da görsün
  const [o, a] = oku() || []; if (!a) throw { giris: 1 }; if (a.sess.exp > Date.now() + 6e4) return a.sess.access;
  const j = await iste('/auth/v1/token?grant_type=refresh_token', { refresh_token: a.sess.refresh }).catch(e => { throw e.net ? e : { giris: 1 } });
  a.sess = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }; localStorage.setItem('tikir.hesap', JSON.stringify(o)); return a.sess.access;
});
const rpc = async (ad, govde) => iste('/rest/v1/rpc/' + ad, govde, await jeton());
const sayi = n => Number(n).toLocaleString('tr'), tarih = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => d ? new Date(d).toLocaleDateString('tr', o) : 'yok';
const ulke = k => { if (!/^[A-Z]{2}$/.test(k)) return 'Belirtilmemiş'; try { return new Intl.DisplayNames('tr', { type: 'region' }).of(k) } catch { return k } }, yol = y => ({ google: 'Google', email: 'E-posta' })[y] || y;
const kapi = (b, m, d) => { $('#y').innerHTML = `<div class="kapi"><h1>${b}</h1><p class="mute">${m}</p>${d}</div>` };
const hata = e => { if (e?.giris || e?.status === 401) return kapi('Önce giriş yap', 'Yönetim paneli, uygulamadaki hesabınla açılır.', '<a class="btn pri" href="./">Uygulamaya git</a>'); if (e?.status === 403) return kapi('Bu sayfa sana açık değil', 'Bu hesabın yönetici yetkisi yok.', '<a class="btn" href="./">Uygulamaya dön</a>'); const h = $('#hata'), m = e?.net ? 'Sunucuya ulaşılamadı. İnternetini kontrol edip yeniden dene.' : 'Bir şey ters gitti. Yeniden dene.'; if (h) { h.textContent = m; h.scrollIntoView({ block: 'nearest' }) } else kapi('Panel açılamadı', m, '<button class="btn pri" data-y="yenile">Yeniden dene</button>') };
const dagilim = (l, f) => { const m = Math.max(1, ...l.map(x => x.n)); return `<ul class="ydl">${l.map(x => `<li><span>${esc(f(x.ad))}</span><b class="num">${sayi(x.n)}</b><i style="width:${x.n / m * 100}%"></i></li>`).join('') || '<li class="mute">Henüz kullanıcı yok.</li>'}</ul>` };

let Z = []; // yayındaki zam haberleri
const zamListe = async () => { const r = await fetch(GIRIS.url + '/rest/v1/fiyat_haberleri?select=*&order=id.desc&limit=50', { headers: { apikey: GIRIS.anahtar }, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => null); Z = r?.ok ? await r.json() : [] };
const zamPlan = () => { const f = $('#zf'), P = (f.ulke.value === 'TR' ? PRICES : ULKE_FIYAT[f.ulke.value] || {}); return [P, P[f.hizmet.value.trim()] || []] };
function zamForm() { // hizmet ve plan, uygulamadaki fiyat listesinden seçilir ki eşleşsin
  const f = $('#zf'), planlar = () => { const [P, L] = zamPlan(); $('#zh').innerHTML = Object.keys(P).sort((a, b) => a.localeCompare(b, 'tr')).map(h => `<option value="${esc(h)}">`).join(''); f.plan.innerHTML = L.map((p, i) => `<option value="${i}">${esc(p[0])}, ${p[2] === 'year' ? 'yıllık' : 'aylık'} ${sayi(p[1])} ${esc(p[3] || ulkePara(f.ulke.value))}</option>`).join('') || '<option value="">Önce hizmet seç</option>' };
  f.ulke.onchange = f.hizmet.oninput = planlar; planlar();
}
const ulkePara = c => ({ TR: 'TRY', US: 'USD', GB: 'GBP', AZ: 'AZN', CH: 'CHF', CA: 'CAD', AU: 'AUD', SE: 'SEK', PL: 'PLN' })[c] || 'EUR';
let U = { q: '', liste: [], toplam: 0 }, no = 0;
function ciz(o) {
  const m = Math.max(1, ...o.gunler.map(g => g.n)), kisa = { day: 'numeric', month: 'short' }, d = o.duyuru;
  $('#y').innerHTML = `<header class="yb"><div><img src="logo.png" alt=""><h1>Yönetim</h1><a href="./">Uygulamaya dön</a><button class="btn s" data-y="yenile">Yenile</button></div></header><main class="ym">
<p id="hata" class="red" role="alert"></p>
<section><h2>Genel durum</h2><dl class="kp">${[['Toplam üye', o.toplam], ['Bugün katılan', o.bugun], ['Son 7 günde katılan', o.hafta], ['Son 7 günde aktif', o.aktif7], ['Son 30 günde aktif', o.aktif30], ['E-postası onaysız', o.onaysiz]].map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${sayi(v)}</dd></div>`).join('')}</dl></section>
<section><h2>Son 14 günde yeni üyeler</h2><div class="gr" role="img" aria-label="${o.gunler.map(g => `${tarih(g.gun, kisa)}: ${g.n}`).join(', ')}">${o.gunler.map(g => `<div title="${tarih(g.gun, kisa)}: ${g.n} yeni üye">${g.n || ''}<i style="height:${g.n / m * 82}%"></i></div>`).join('')}</div><div class="gx"><span>${tarih(o.gunler[0].gun, kisa)}</span><span>Bugün</span></div></section>
<div class="iki"><section><h2>Ülkeler</h2>${dagilim(o.ulkeler, ulke)}</section><section><h2>Giriş yöntemi</h2>${dagilim(o.yollar, yol)}</section></div>
<section><h2>Duyuru</h2>${d ? `<div class="say" style="margin-bottom:16px;max-width:620px"><p>${esc(d.tr)}</p>${d.en ? `<p class="mute sm">${esc(d.en)}</p>` : ''}<p class="mute sm">${tarih(d.bitis)} tarihine kadar yayında</p><button class="btn s warn" data-y="kaldir" style="margin-top:8px">Duyuruyu kaldır</button></div>` : ''}
<form class="dy" id="df"><label class="l">Mesaj<textarea name="tr" maxlength="280" required placeholder="Uygulamanın ana sayfasında herkese görünür."></textarea></label><label class="l">İngilizcesi (istersen)<input name="en" maxlength="280"></label><div class="al"><label class="l">Kaç gün kalsın<input name="gun" type="number" min="1" max="60" value="7" required></label><button class="btn pri">${d ? 'Bununla değiştir' : 'Duyuruyu yayınla'}</button></div></form></section>
<section><h2>Zam haberi</h2><p class="mute sm" style="margin-bottom:12px;max-width:62ch">Bu planı kullanan herkes ana sayfasında haberi görür ve fiyatını tek dokunuşla günceller. Kimde olduğu sana görünmez.</p>${Z.length ? `<ul class="zl" style="max-width:620px;margin-bottom:18px">${Z.map(z => `<li><div><b>${esc(z.hizmet)}</b> ${esc(z.plan)}<br><span class="mute sm">${esc(ulke(z.ulke))}, ${z.donem === 'year' ? 'yıllık' : 'aylık'}: ${esc(z.eski)} yerine ${esc(z.yeni)} ${esc(z.para)}. ${tarih(z.gecerli)}</span></div><button class="btn s warn" data-y="zamSil" data-id="${+z.id}" aria-label="${esc(z.hizmet)} haberini kaldır">Kaldır</button></li>`).join('')}</ul>` : ''}
<form class="dy" id="zf"><div class="uc"><label class="l">Ülke<select name="ulke">${Object.keys({ TR: 1, ...ULKE_FIYAT }).map(c => `<option value="${c}">${esc(ulke(c))}</option>`).join('')}</select></label><label class="l">Hizmet<input name="hizmet" list="zh" required maxlength="60" autocomplete="off"><datalist id="zh"></datalist></label><label class="l">Plan<select name="plan"></select></label></div><div class="uc"><label class="l">Yeni fiyat<input name="yeni" inputmode="decimal" required></label><label class="l">Geçerli olduğu gün<input name="gecerli" type="date" required></label></div><label class="l">Kaynak bağlantısı (istersen)<input name="kaynak" type="url" pattern="https://.*" maxlength="300" placeholder="https://"></label><p class="mute sm" id="zo"></p><div class="al"><button class="btn pri">Haberi yayınla</button></div></form></section>
<section><h2>Üyeler</h2><input type="search" id="ara" placeholder="Ad ya da e-posta ara" aria-label="Üye ara" maxlength="100" value="${esc(U.q)}"><div id="ku" aria-live="polite"></div></section></main>`; uyeler(); zamForm();
}
function uyeler() {
  const k = $('#ku'); if (!k) return; k.innerHTML = `<p class="mute sm" style="margin-top:12px">${sayi(U.toplam)} üye</p><ul class="ku">${U.liste.map(u => `<li><div><b>${esc(u.ad || 'Adsız')}</b>${u.yonetici ? ' <span class="mute sm">yönetici</span>' : ''}<br>${esc(u.email)}<br><span class="mute sm">${esc(ulke(u.ulke))}, ${esc(yol(u.yol))}. Katıldı: ${tarih(u.kayit)}. Son giriş: ${tarih(u.giris)}.${u.onayli ? '' : ' E-postası onaysız.'}</span></div>${u.yonetici ? '' : `<button class="btn s warn" data-y="sil" data-id="${esc(u.id)}" aria-label="${esc(u.email)} hesabını sil">Sil</button>`}</li>`).join('')}</ul>${U.liste.length < U.toplam ? '<button class="btn" data-y="dahasi" style="margin-top:14px">Daha fazla göster</button>' : ''}`;
}
async function ara(q, ek) { const n = ++no, r = await rpc('yonetim_ara', { aranan: q, atla: ek ? U.liste.length : 0 }); if (n !== no) return; U = { q, toplam: r.toplam, liste: ek ? [...U.liste, ...r.liste] : r.liste }; uyeler() }
async function yukle() { try { const [o] = await Promise.all([rpc('yonetim_ozet'), ara(U.q), zamListe()]); ciz(o) } catch (e) { hata(e) } }
const Y = {
  yenile: yukle, zamSil: async b => { await rpc('yonetim_zam_kaldir', { p_id: +b.dataset.id }); await yukle() }, dahasi: () => ara(U.q, 1), kaldir: async () => { await rpc('yonetim_duyuru', { yazi: '' }); await yukle() }, vazgec: () => $('#sil').close(),
  sil: b => { const u = U.liste.find(x => x.id === b.dataset.id), s = $('#sil'); s.innerHTML = `<form><h2 id="silb">Hesabı sil</h2><p><b>${esc(u.email)}</b> hesabı ve bütün kayıtları kalıcı olarak silinecek. Geri alınamaz.</p><label class="l">Onaylamak için e-posta adresini yaz<input name="m" autocomplete="off" autocapitalize="none" spellcheck="false"></label><p id="she" class="red" role="alert"></p><div class="al"><button type="button" class="btn" data-y="vazgec">Vazgeç</button><button class="btn warn" disabled>Hesabı sil</button></div></form>`; s.showModal();
    const f = s.querySelector('form'), d = f.querySelector('.warn'); f.m.oninput = () => d.disabled = f.m.value.trim().toLowerCase() !== u.email.toLowerCase();
    f.onsubmit = async e => { e.preventDefault(); if (d.disabled) return; d.disabled = true; try { await rpc('yonetim_sil', { hedef: u.id }); s.close(); await yukle() } catch (x) { if (x.giris) { s.close(); return hata(x) } $('#she').textContent = 'Silinemedi. Yeniden dene.'; d.disabled = false } } }
};
document.addEventListener('click', async e => { const b = e.target.closest('[data-y]'); if (!b) return; b.disabled = true; try { await Y[b.dataset.y](b) } catch (x) { hata(x) } b.disabled = false });
document.addEventListener('submit', async e => { if (e.target.id === 'zf') {
  e.preventDefault(); const f = e.target, [, L] = zamPlan(), p = L[+f.plan.value], h = f.yeni.value.trim(), y = +(h.includes(',') ? h.replace(/\./g, '').replace(',', '.') : h), o = $('#zo'), b = f.querySelector('.pri');
  if (!p || f.plan.value === '') return o.textContent = 'Hizmeti listeden seç.'; if (!(y > 0) || Math.abs(y - p[1]) < .01) return o.textContent = 'Yeni fiyat, eskisinden farklı bir tutar olmalı.';
  b.disabled = true; try { await rpc('yonetim_zam', { p_ulke: f.ulke.value, p_hizmet: f.hizmet.value.trim(), p_plan: p[0], p_donem: p[2] || 'month', p_para: p[3] || ulkePara(f.ulke.value), p_eski: p[1], p_yeni: y, p_gecerli: f.gecerli.value, p_kaynak: f.kaynak.value.trim() }); await yukle() } catch (x) { hata(x) } b.disabled = false; return;
}
if (e.target.id !== 'df') return; e.preventDefault(); const f = e.target, b = f.querySelector('.pri'); b.disabled = true; try { await rpc('yonetim_duyuru', { yazi: f.tr.value, yazi_en: f.en.value, gun: +f.gun.value }); await yukle() } catch (x) { hata(x) } b.disabled = false });
let at; document.addEventListener('input', e => { if (e.target.id === 'ara') { clearTimeout(at); at = setTimeout(() => ara(e.target.value.trim()).catch(hata), 300) } });
yukle();
