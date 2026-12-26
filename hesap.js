/* Kayıt, giriş ve hesap. İki yol var:
   bulut: GIRIS doluysa Supabase Auth (e-posta + şifre, Google).
   cihaz: GIRIS boşsa hesap yalnızca bu tarayıcıda durur, şifre kayıtları AES-256 ile kilitler. */
const HKEY = 'tikir.hesap', CLOUD = !!(GIRIS.url && GIRIS.anahtar);
let HS = (() => { try { const o = JSON.parse(localStorage.getItem(HKEY)); return o && o.list ? o : { cur: null, list: {} } } catch { return { cur: null, list: {} } } })();
const saveHS = () => localStorage.setItem(HKEY, JSON.stringify(HS)), ME = () => HS.list[HS.cur] || null, keyOf = id => 'tikir.v1.' + id;
const okMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length < 200;
const okPhone = (c, v) => { const d = v.replace(/\D/g, '').replace(/^0+/, ''); return c === 'TR' ? /^5\d{9}$/.test(d) : /^\d{6,12}$/.test(d) }, fullPhone = (c, v) => '+' + COUNTRIES[c][3] + v.replace(/\D/g, '').replace(/^0+/, '');

/* ───────── oturum anahtarı: şifre saklanmaz, dışa aktarılamayan anahtar tarayıcıda durur ───────── */
const idb = (mode, f) => new Promise((ok, no) => { const r = indexedDB.open('tikir', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => no(r.error); r.onsuccess = () => { const x = r.result.transaction('k', mode), q = f(x.objectStore('k')); x.oncomplete = () => { r.result.close(); ok(q.result) }; x.onerror = () => no(x.error) } });
const keyPut = (id, k) => idb('readwrite', s => s.put(k, id)).catch(() => { }), keyGet = id => idb('readonly', s => s.get(id)).catch(() => null), keyDel = id => idb('readwrite', s => s.delete(id)).catch(() => { });

/* ───────── sunucu ───────── */
async function api(path, body, token, method = 'POST') {
  let r; try { r = await fetch(GIRIS.url + path, { method, headers: { apikey: GIRIS.anahtar, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(path.startsWith('/rest/v1/kayitlar') && method !== 'GET' ? { Prefer: 'return=representation' } : {}) }, body: body && JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' }) } catch { throw { code: 'net' } }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw { code: j.error_code || j.error || '', status: r.status }; return j;
}
const HERE = () => YERLI ? 'tikirtikir://giris' : location.origin + location.pathname, b64u = b => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pkce(flow) { const v = b64u(crypto.getRandomValues(new Uint8Array(48))); localStorage.setItem('tikir.pkce', JSON.stringify({ v, flow, prof: flow === 'up' ? AU.prof : null })); return { code_challenge: b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))), code_challenge_method: 's256' } }
const sessOf = j => ({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 });
const token = () => navigator.locks ? navigator.locks.request('tikir.oturum', tokenAl) : tokenAl();
async function tokenAl() { // süresi dolduysa oturumu yeniler; başka sekme yenilediyse onunkini alır
  const a = ME(); if (a.sess.exp > Date.now() + 6e4) return a.sess.access;
  try { const y = JSON.parse(localStorage.getItem(HKEY)).list[a.id].sess; if (y.exp > Date.now() + 6e4) { a.sess = y; return y.access } if (y.exp > a.sess.exp) a.sess = y } catch { }
  const j = await api('/auth/v1/token?grant_type=refresh_token', { refresh_token: a.sess.refresh }); a.sess = sessOf(j); saveHS(); return a.sess.access;
}
const errText = e => ({
  net: t('Sunucuya ulaşılamadı. İnternetini kontrol edip yeniden dene.', 'Could not reach the server. Check your connection and try again.'), invalid_credentials: t('E-posta ya da şifre yanlış.', 'Wrong email or password.'), invalid_grant: t('E-posta ya da şifre yanlış.', 'Wrong email or password.'), email_not_confirmed: t('Önce e-postana gelen doğrulama bağlantısına dokun.', 'Confirm your email with the link we sent first.'),
  user_already_exists: t('Bu e-postayla bir hesap var. Giriş yapmayı dene.', 'An account with this email exists. Try signing in.'), email_exists: t('Bu e-postayla bir hesap var. Giriş yapmayı dene.', 'An account with this email exists. Try signing in.'), weak_password: t('Bu şifre çok zayıf. Daha uzun bir şifre seç.', 'That password is too weak. Choose a longer one.'), same_password: t('Yeni şifre eskisinden farklı olmalı.', 'The new password must be different.'),
  over_email_send_rate_limit: t('Kısa sürede çok e-posta istendi. Biraz sonra yeniden dene.', 'Too many emails requested. Try again later.'), over_request_rate_limit: t('Çok fazla deneme yapıldı. Biraz bekle.', 'Too many attempts. Wait a little.')
})[e?.code] || t('Bir şey ters gitti. Yeniden dene.', 'Something went wrong. Try again.');

/* ───────── hesaba girme ───────── */
function enter(a, isNewAcct) { // S ve kilit hazırken çağrılır
  HS.list[a.id] = a; HS.cur = a.id; saveHS(); KEY = keyOf(a.id); locked = false; AU.on = false; $('#app').innerHTML = '';
  if (isNewAcct) { S.set.ctry = a.ctry; S.set.base = a.cur; save(); localStorage.removeItem('tikir.v1'); rates() } view = 'home'; start();
}
async function openCloud(a) { // buluttaki hesabın bu cihazdaki kayıtlarını açar
  a.surum ??= HS.list[a.id]?.surum; if (!localStorage.getItem(keyOf(a.id))) { a.surum = undefined; await buluttanAl(a) }
  const raw = localStorage.getItem(keyOf(a.id)); if (!raw) return enter(a, true);
  const o = JSON.parse(raw); HS.list[a.id] = a; HS.cur = a.id; saveHS(); KEY = keyOf(a.id); AU.on = false; if (o.enc) return lockScreen(); S = clean(o); S.set.ctry = a.ctry; enter(a);
}
async function gotSession(j, prof) {
  const u = j.user || await api('/auth/v1/user', null, j.access_token, 'GET'), m = u.user_metadata || {}, old = HS.list[u.id] || {};
  const a = { id: u.id, kind: 'cloud', email: u.email || '', provider: u.app_metadata?.provider || 'email', name: str(m.ad || m.full_name || m.name || prof?.ad || old.name || '', 90), last: str(m.soyad || prof?.soyad || '', 40), hit: ['bey', 'hanim', 'ad'].includes(m.hitap || prof?.hitap) ? m.hitap || prof.hitap : '', city: str(m.sehir ?? prof?.sehir ?? '', 60), phone: str(m.tel || prof?.tel || '', 20), ctry: m.ulke || prof?.ulke, cur: m.para || prof?.para, sess: sessOf(j) };
  if (!COUNTRIES[a.ctry] || !a.phone) { AU.acct = a; return authScreen('profile') } // Google telefon ve ülke vermez
  if (!CURS.includes(a.cur)) a.cur = COUNTRIES[a.ctry][2]; if (!m.ulke) await api('/auth/v1/user', { data: { ad: a.name, soyad: a.last, hitap: a.hit, sehir: a.city, tel: a.phone, ulke: a.ctry, para: a.cur } }, j.access_token, 'PUT').catch(() => { });
  return openCloud(a);
}
async function social(p) {
  if (!CLOUD || !GIRIS[p]) return AU.say(t('Google ile giriş henüz bağlanmadı. Şimdilik e-postanla devam et.', 'Google sign-in is not connected yet. Use your email for now.'));
  const c = await pkce('social'); location.href = `${GIRIS.url}/auth/v1/authorize?${new URLSearchParams({ provider: p, redirect_to: HERE(), ...c })}`;
}
async function comeBack() { // Google ya da e-posta bağlantısından dönüş
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), code = q.get('code'), bad = q.get('error') || h.get('error'); if (!CLOUD || !(code || bad)) return false;
  history.replaceState(null, '', location.pathname); let p = null; try { p = JSON.parse(localStorage.getItem('tikir.pkce')) } catch { } localStorage.removeItem('tikir.pkce');
  if (bad) { authScreen('in'); AU.say(q.get('error') === 'access_denied' && !h.get('error_code') ? t('Giriş yarıda kaldı.', 'Sign-in was cancelled.') : t('Bağlantının süresi dolmuş olabilir. Yeniden dene.', 'The link may have expired. Try again.')); return true }
  if (!p) { authScreen('in'); AU.say(t('E-postan doğrulandı. Şimdi giriş yapabilirsin.', 'Your email is confirmed. You can sign in now.'), 1); return true }
  try { const j = await api('/auth/v1/token?grant_type=pkce', { auth_code: code, code_verifier: p.v }); if (p.flow === 'reset') { AU.rec = j; authScreen('newpw') } else await gotSession(j, p.prof) } catch (e) { authScreen('in'); AU.say(errText(e)) } return true;
}
async function signOut() {
  const a = ME(); await chain; await Promise.race([pushKapat(), new Promise(r => setTimeout(r, 3000))]); if (bulutMu() && !locked) await Promise.race([esitle(), new Promise(r => setTimeout(r, 4000))]); if (a?.kind === 'cloud') await token().then(k => api('/auth/v1/logout?scope=local', null, k)).catch(() => { }); if (a) { await keyDel(a.id); delete a.sess } HS.cur = null; saveHS(); location.reload();
}

/* ───────── ekran ───────── */
const AU = { on: false, mode: 'up', ctry: '', cur: '', say: (m, ok) => { const e = $('#aerr'); if (e) { e.textContent = m; e.classList.toggle('ok', !!ok); if (m) e.scrollIntoView({ block: 'nearest' }) } } };
const PLOGO = {
  google: '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M45.100 24.500c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10.100 10.100 0 01-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34a853" d="M24 46c5.900 0 10.900-2 14.600-5.300l-7.100-5.500c-2 1.300-4.500 2.100-7.500 2.100-5.700 0-10.600-3.900-12.300-9.100H4.300v5.700A22 22 0 0024 46z"/><path fill="#fbbc05" d="M11.700 28.200a13.200 13.200 0 010-8.400v-5.700H4.300a22 22 0 000 19.800z"/><path fill="#ea4335" d="M24 10.700c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 004.300 14.100l7.400 5.700c1.700-5.200 6.600-9.100 12.300-9.100z"/></svg>'
};
const pwField = (n, l, ac, hint = '') => `<label class="l">${l}<span class="pw"><input type="password" name="${n}" autocomplete="${ac}" maxlength="72"><button type="button" data-h="eye" aria-pressed="false">${t('Göster', 'Show')}</button></span>${hint ? `<span class="sm mute" id="pwh">${hint}</span>` : ''}</label>`;
const nameFields = (full = '') => { const p = full.trim().split(/\s+/), last = p.length > 1 ? p.pop() : ''; return `<label class="l">${t('Ad', 'First name')}<input name="ad" autocomplete="given-name" maxlength="40" value="${esc(p.join(' '))}"></label><label class="l">${t('Soyad', 'Last name')}<input name="soyad" autocomplete="family-name" maxlength="40" value="${esc(last)}"></label>` };
const HITS = () => [['bey', t('Erkek', 'Male')], ['hanim', t('Kadın', 'Female')], ['ad', t('Belirtmek istemiyorum', 'Prefer not to say')]];
const hitField = (v = '') => `<fieldset class="l w hit"><legend>${t('Cinsiyet', 'Gender')}</legend>${HITS().map(([k, l]) => `<label><input type="radio" name="hitap" value="${k}" ${k === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>`;
const cityField = (c, v = '', k = '') => `<label class="l ${k}">${t('Şehir', 'City')}<input name="sehir" list="sehirler" autocomplete="address-level2" maxlength="60" value="${esc(v)}"><datalist id="sehirler">${cityOpts(c)}</datalist></label>`;
const telField = (c, v = '') => `<label class="l w">${t('Cep telefonu', 'Mobile number')}<span class="tel"><span id="dial">${flag(c)}+${COUNTRIES[c][3]}</span><input name="tel" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20" value="${esc(v)}" placeholder="${c === 'TR' ? '5XX XXX XX XX' : ''}"></span></label>`;
const accOf = p => ({ name: p.ad, last: p.soyad, hit: p.hitap, city: p.sehir, phone: p.tel, ctry: p.ulke, cur: p.para });
const firstOf = a => { const n = (a.name || '').trim(), l = (a.last || '').trim(); if (l && n.endsWith(l)) return n.slice(0, -l.length).trim() || n; const p = n.split(/\s+/); return p.length > 1 ? p.slice(0, -1).join(' ') : n }, lastOf = a => a.last || (a.name || '').trim().split(/\s+/).slice(1).pop() || '';
const hello = () => { const a = ME(); if (!a?.name) return t('Hoş geldin', 'Welcome'); const f = firstOf(a), l = lastOf(a) || f; return t(`Hoş geldin, ${f}${a.hit === 'bey' ? ' Bey' : a.hit === 'hanim' ? ' Hanım' : ''}`, `Welcome, ${a.hit === 'bey' ? 'Mr ' + l : a.hit === 'hanim' ? 'Ms ' + l : f}`) };
const hiLine = () => `<div class="hi"><img src="logo.png" alt=""><p>${esc(hello())}</p></div>`;
const askInfo = () => { const a = ME(); return a && (!a.hit || !a.city) ? `<div class="alert"><span>${t('Cinsiyetini ve yaşadığın şehri ekle.', 'Add your gender and city.')}</span>${btn('profEdit', t('Bilgilerimi tamamla', 'Complete my details'), '', 's')}</div>` : '' };
const placeFields = () => `<div class="l"><span id="cl">${t('Ülke', 'Country')}</span><button type="button" class="cbtn" data-h="ctry" aria-labelledby="cl cv">${flag(AU.ctry)}<b id="cv">${cname(AU.ctry)}</b>${I.right}</button></div>${cityField(AU.ctry)}${telField(AU.ctry)}<label class="l w">${t('Para birimi', 'Currency')}<select name="cur">${CURS.map(c => opt(c, curName(c), AU.cur)).join('')}</select></label>`;
async function confirmed(by) { // onay bağlantısı hangi cihazda açılırsa açılsın, bu ekran kendisi devam eder
  const w = AU.wait; if (!w || w.busy || !AU.on || AU.mode !== 'mail') return; w.busy = true;
  try { const j = await api('/auth/v1/token?grant_type=password', { email: w.mail, password: w.pw }); if (AU.wait !== w) return; waitFor(); localStorage.removeItem('tikir.pkce'); await gotSession(j) }
  catch (e) { if (AU.wait === w && e?.code !== 'email_not_confirmed' && e?.code !== 'net') clearInterval(AU.tm); if (by) AU.say(e?.code === 'email_not_confirmed' ? t('Henüz onaylanmamış. Postadaki bağlantıya dokunup yeniden dene.', 'Not confirmed yet. Tap the link in the email and try again.') : errText(e)) } finally { w.busy = false }
}
function waitFor(mail, pw) { clearInterval(AU.tm); AU.wait = mail ? { mail, pw } : null; if (!mail) return; AU.mail = mail; const end = Date.now() + 9e5; AU.tm = setInterval(() => { if (Date.now() > end) return clearInterval(AU.tm); if (!document.hidden) confirmed() }, 15000); authScreen('mail') }
document.addEventListener('visibilitychange', () => { if (!document.hidden) confirmed() });
function authScreen(mode, mail = '') {
  if (mode && mode !== 'mail') { clearInterval(AU.tm); AU.wait = null }
  AU.on = true; locked = true; if (dlg.open) dlg.close(); AU.mode = mode || (Object.keys(HS.list).length ? 'in' : 'up'); if (!AU.ctry) { const g = (navigator.language || '').split('-')[1]; AU.ctry = COUNTRIES[g] ? g : 'TR'; AU.cur = COUNTRIES[AU.ctry][2] }
  document.documentElement.lang = S.set.lang; const m = AU.mode, dev = Object.values(HS.list).filter(a => a.kind === 'local'); mail ||= m === 'in' && dev.length === 1 && !CLOUD ? dev[0].email : '';
  const soc = YERLI?.ios ? (GIRIS.google && AU.mode === 'in' ? `<p class="note">${t('Google ile üye olduysan “Şifremi unuttum” ile bir şifre belirleyip girebilirsin.', 'If you signed up with Google, use “Forgot password” to set a password and sign in.')}</p>` : '') : !GIRIS.google ? '' : `<div class="soc"><button type="button" class="btn" data-h="google">${PLOGO.google}${t('Google ile devam et', 'Continue with Google')}</button></div><p class="or"><span>${t('ya da e-postanla', 'or with your email')}</span></p>`;
  const mailF = `<label class="l w">${t('E-posta', 'Email')}<input name="mail" type="email" autocomplete="email" maxlength="200" value="${esc(mail)}"></label>`, keep = CLOUD ? '' : `<label class="c w"><input type="checkbox" name="keep" checked>${t('Bu cihazda oturumum açık kalsın', 'Keep me signed in on this device')}</label>`, go = l => `<button class="btn pri w">${l}</button>`;
  const F = {
    up: [t('Hesabını oluştur', 'Create your account'), t('Ülkeni seç, abonelik fiyatlarını yaşadığın yerin parasıyla gör.', 'Pick your country and see subscription prices in your own currency.'), soc + `<form id="af" novalidate>${hitField()}${nameFields()}${mailF}${placeFields()}<div class="w">${pwField('pw', t('Şifre', 'Password'), 'new-password', t('En az 8 karakter', 'At least 8 characters'))}</div>${keep}${go(t('Kayıt ol', 'Sign up'))}</form>${CLOUD ? '' : `<p class="sm mute">${t('Hesabın şimdilik yalnızca bu cihazda durur. Şifreni unutursan kayıtların geri açılamaz.', 'For now your account lives only on this device. If you forget the password, your records cannot be recovered.')}</p>`}`],
    in: [t('Tekrar hoş geldin', 'Welcome back'), t('Kaldığın yerden devam et.', 'Pick up where you left off.'), soc + `<form id="af" novalidate>${mailF}<div class="w">${pwField('pw', t('Şifre', 'Password'), 'current-password')}</div>${keep}${go(t('Giriş yap', 'Sign in'))}</form><button type="button" class="link" data-h="forgot">${t('Şifremi unuttum', 'I forgot my password')}</button>`],
    forgot: [t('Şifreni yenile', 'Reset your password'), CLOUD ? t('E-postana bir bağlantı gönderelim.', 'We will email you a link.') : t('Hesabın yalnızca bu cihazda ve kayıtların şifrenle kilitli. Şifren hiçbir yerde saklanmadığı için yenilenemez. Yedeğin varsa yeni hesap açıp oradan yükleyebilirsin.', 'Your account is only on this device and locked with your password, which is stored nowhere, so it cannot be reset. If you have a backup, create a new account and restore it.'), (CLOUD ? `<form id="af" novalidate>${mailF}${go(t('Bağlantı gönder', 'Send link'))}</form>` : '') + `<button type="button" class="link" data-h="in">${t('Girişe dön', 'Back to sign in')}</button>`],
    mail: [t('E-postanı kontrol et', 'Check your email'), AU.wait ? t(`${AU.mail} adresine onay bağlantısı gönderdik. Bağlantıya dokun, sonra buraya dön. Telefonunda dokunduğunda sayfa açılmasa bile onay geçerli olur.`, `We sent a confirmation link to ${AU.mail}. Tap it, then come back here. Even if the page does not load on your phone, the confirmation counts.`) : t(`${AU.mail || ''} adresine bir bağlantı gönderdik. Bağlantıyı bu cihazda açarsan devam edersin.`, `We sent a link to ${AU.mail || ''}. Open it on this device to continue.`), (AU.wait ? `<div class="row" style="margin-bottom:14px"><button type="button" class="btn pri" data-h="okd">${t('Onayladım, devam et', 'I confirmed, continue')}</button><button type="button" class="btn" data-h="again">${t('Yeniden gönder', 'Send again')}</button></div>` : '') + `<button type="button" class="link" data-h="in">${t('Girişe dön', 'Back to sign in')}</button>`],
    newpw: [t('Yeni şifreni belirle', 'Choose a new password'), '', `<form id="af" novalidate><div class="w">${pwField('pw', t('Yeni şifre', 'New password'), 'new-password', t('En az 8 karakter', 'At least 8 characters'))}</div>${go(t('Şifreyi kaydet', 'Save password'))}</form>`],
    profile: [t('Son bir adım', 'One last step'), t('Fiyatları ülkene göre göstermemiz için bunlar gerekiyor.', 'We need these to show prices for your country.'), `<form id="af" novalidate>${hitField()}${nameFields(AU.acct?.name)}${placeFields()}${go(t('Başla', 'Start'))}</form>`]
  }[m];
  const prev = Object.keys(COUNTRIES);
  $('#app').innerHTML = `<div class="auth"><aside><div class="lg"><img src="logo.png" alt="">Tıkır Tıkır</div><h2>${t('Ödemelerin tıkırında,<br>paran cebinde.', 'Bills on track,<br>money in your pocket.')}</h2><div class="fl">${prev.map(c => flag(c)).join('')}</div><svg class="mt" viewBox="0 0 600 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-20 110H150L220 40H400L460 100H640" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>${[[70, 110], [270, 40], [370, 40], [530, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="${i === 1 ? '#ffc21a' : '#1fa968'}" stroke="#fff" stroke-width="6"/>`).join('')}</svg></aside>
<section><div class="top"><button type="button" class="link" data-h="lang">${S.set.lang === 'en' ? 'Türkçe' : 'English'}</button></div><div class="box">${['up', 'in'].includes(m) ? `<div class="seg">${[['up', t('Kayıt ol', 'Sign up')], ['in', t('Giriş yap', 'Sign in')]].map(([k, l]) => `<button type="button" data-h="${k}" aria-pressed="${m === k}">${l}</button>`).join('')}</div>` : ''}<h1>${F[0]}</h1>${F[1] ? `<p class="mute">${esc(F[1])}</p>` : ''}<p id="aerr" role="alert"></p>${F[2]}</div></section></div>`;
}
const AH = {
  up: () => authScreen('up'), in: () => authScreen('in'), forgot: () => authScreen('forgot', $('#af')?.mail?.value || ''), google: () => social('google'), okd: () => confirmed(1), again: async b => { b.disabled = true; try { await api('/auth/v1/resend?redirect_to=' + encodeURIComponent(HERE()), { type: 'signup', email: AU.mail, ...await pkce('up') }); AU.say(t('Yeni bağlantı gönderildi.', 'A new link is on its way.'), 1) } catch (e) { AU.say(errText(e)) } finally { b.disabled = false } },
  lang: () => { S.set.lang = S.set.lang === 'en' ? 'tr' : 'en'; authScreen(AU.mode) },
  eye: b => { const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? t('Gizle', 'Hide') : t('Göster', 'Show'); b.setAttribute('aria-pressed', on) },
  ctry: () => pickCountry(AU.ctry, c => { AU.ctry = c; AU.cur = COUNTRIES[c][2]; const f = $('#af'); $('.cbtn .flag').outerHTML = flag(c); $('#cv').textContent = cname(c); $('#dial').innerHTML = `${flag(c)}+${COUNTRIES[c][3]}`; f.tel.placeholder = c === 'TR' ? '5XX XXX XX XX' : ''; f.cur.value = AU.cur; f.sehir.value = ''; $('#sehirler').innerHTML = cityOpts(c); $('.cbtn').focus() })
};
async function authSubmit(f) {
  const v = n => String(f.elements[n]?.value || '').trim(), pw = f.elements.pw?.value || '', mail = v('mail').toLowerCase(), m = AU.mode, bad = (n, x) => { AU.say(x); f.elements[n].focus(); f.elements[n].setAttribute('aria-invalid', 'true') };
  $$('[aria-invalid]', f).forEach(e => e.removeAttribute('aria-invalid')); AU.say('');
  if (f.elements.hitap && !v('hitap')) { AU.say(t('Cinsiyetini seç ya da belirtmek istemediğini işaretle.', 'Choose your gender, or “Prefer not to say”.')); return f.elements.hitap[0].focus() }
  if (f.elements.ad && !v('ad')) return bad('ad', t('Adını yaz.', 'Enter your first name.')); if (f.elements.soyad && !v('soyad')) return bad('soyad', t('Soyadını yaz.', 'Enter your last name.')); if (f.elements.mail && !okMail(mail)) return bad('mail', t('E-posta adresini kontrol et.', 'Check your email address.')); if (f.elements.sehir && v('sehir').length < 2) return bad('sehir', t('Şehrini yaz.', 'Enter your city.')); if (f.elements.tel && !okPhone(AU.ctry, v('tel'))) return bad('tel', AU.ctry === 'TR' ? t('Cep numaran 5 ile başlayan 10 hane olmalı.', 'The number must be 10 digits starting with 5.') : t('Telefon numaranı kontrol et.', 'Check your phone number.'));
  if (f.elements.pw && (m === 'in' ? !pw : pw.length < 8)) return bad('pw', m === 'in' ? t('Şifreni yaz.', 'Enter your password.') : t('Şifre en az 8 karakter olmalı.', 'The password needs at least 8 characters.'));
  if (f.elements.cur) { AU.cur = v('cur'); AU.prof = { ad: `${v('ad')} ${v('soyad')}`, soyad: v('soyad'), hitap: v('hitap'), sehir: v('sehir'), tel: fullPhone(AU.ctry, v('tel')), ulke: AU.ctry, para: AU.cur } }
  const b = $('.btn.pri', f); b.disabled = true;
  try {
    if (m === 'profile') { const a = AU.acct, p = AU.prof; await api('/auth/v1/user', { data: p }, a.sess.access, 'PUT'); Object.assign(a, accOf(p)); return await openCloud(a) }
    if (m === 'newpw') { await api('/auth/v1/user', { password: pw }, AU.rec.access_token, 'PUT'); return await gotSession(AU.rec) }
    if (m === 'forgot') { await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(HERE()), { email: mail, ...await pkce('reset') }); AU.mail = mail; AU.wait = null; return authScreen('mail') }
    if (CLOUD && m === 'up') { const j = await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(HERE()), { email: mail, password: pw, data: AU.prof, ...await pkce('up') }); if (j.access_token) return await gotSession(j, AU.prof); if ((j.user || j).identities?.length === 0) throw { code: 'user_already_exists' }; return waitFor(mail, pw) }
    if (CLOUD) return await gotSession(await api('/auth/v1/token?grant_type=password', { email: mail, password: pw }));
    const have = Object.values(HS.list).find(a => a.kind === 'local' && a.email === mail), keep = f.elements.keep.checked;
    if (m === 'up') {
      if (have) return bad('mail', t('Bu e-postayla bu cihazda bir hesap var. Giriş yapmayı dene.', 'This device already has an account with this email. Try signing in.'));
      const p = AU.prof, id = uid(), salt = crypto.getRandomValues(new Uint8Array(16)); lockKey = await derive(pw, salt); lockSalt = salt; if (keep) await keyPut(id, lockKey);
      return enter({ id, kind: 'local', provider: 'email', email: mail, ...accOf(p), keep }, true);
    }
    const no = () => bad('pw', t('E-posta ya da şifre yanlış.', 'Wrong email or password.')), raw = have && localStorage.getItem(keyOf(have.id)); if (!raw) return no();
    const o = JSON.parse(raw), salt = ub64(o.salt), k = await derive(pw, salt); let d; try { d = JSON.parse(await unseal(o, k)) } catch { return no() }
    lockKey = k; lockSalt = salt; S = clean(d); have.keep = keep; if (keep) await keyPut(have.id, k); else await keyDel(have.id); enter(have);
  } catch (e) { if (CLOUD && m === 'in' && e?.code === 'email_not_confirmed') return waitFor(mail, pw); AU.say(errText(e)) } finally { b.disabled = false }
}
document.addEventListener('click', e => { const b = AU.on && e.target.closest('[data-h]'); if (b) AH[b.dataset.h](b) });
document.addEventListener('submit', e => { if (e.target.id === 'af') { e.preventDefault(); authSubmit(e.target) } });
document.addEventListener('change', e => { if (e.target.name === 'cur' && e.target.form?.id === 'af') AU.cur = e.target.value });
addEventListener('storage', e => { if (e.key !== HKEY) return; let o; try { o = JSON.parse(e.newValue) } catch { } if ((o?.cur || null) !== HS.cur) location.reload(); else if (o) HS = o }); // başka sekmede çıkış yapıldıysa

/* ───────── açılış ve ayarlar ───────── */
async function boot() {
  if (await comeBack()) return; const a = ME();
  if (a) KEY = keyOf(a.id); const raw = localStorage.getItem(KEY); let o = null; try { o = JSON.parse(raw) } catch { localStorage.setItem(KEY + '.bozuk', raw) }
  if (a?.kind === 'local') {
    const k = a.keep && o?.enc && await keyGet(a.id); if (k) try { S = clean(JSON.parse(await unseal(o, k))); lockKey = k; lockSalt = ub64(o.salt); return start() } catch { }
    HS.cur = null; KEY = 'tikir.v1'; return authScreen('in', a.email);
  }
  if (o?.enc) return lockScreen(); S = clean(o); start();
  if (a) token().catch(e => { if ([400, 401, 403].includes(e.status)) signOut() });
}
const acctCard = () => { const a = ME(); if (!a) return ''; return `<h2>${t('Hesabın', 'Your account')}</h2><div class="acc"><span class="av">${esc([...(a.name || a.email || '?')][0].toLocaleUpperCase('tr'))}</span><div class="t"><b>${esc(a.name)}</b><span class="sm mute">${esc(a.email)}<br>${esc(a.phone)}${a.city ? `<br>${esc(a.city)}, ${cname(S.set.ctry)}` : ''}</span></div></div><div class="row" style="margin-bottom:12px">${btn('profEdit', t('Bilgilerimi düzenle', 'Edit my details'))}</div><button class="cbtn" data-a="ctry" aria-label="${t('Ülkeyi değiştir', 'Change country')}">${flag(S.set.ctry)}<b>${cname(S.set.ctry)}</b><span class="mute sm">${t('değiştir', 'change')}</span></button><p class="mute sm" style="margin:10px 0 12px">${t('Plan fiyatları bu ülkeye göre gelir. Eklediğin kayıtların tutarı değişmez.', 'Plan prices follow this country. Amounts you already saved do not change.')} ${a.kind === 'local' ? t('Hesabın yalnızca bu cihazda, başka cihazdan giremezsin.', 'Your account is only on this device and cannot be used elsewhere.') : `<span id="esy">${esyYazi()}</span>`}</p><div class="row">${a.provider === 'email' ? btn('pwNew', t('Şifre değiştir', 'Change password')) : ''}${btn('signOut', t('Çıkış yap', 'Sign out'))}${btn('acctDel', t('Hesabı sil', 'Delete account'), '', 'warn')}</div><div class="sec"></div>` };
const HA = {
  signOut, ctry: () => pickCountry(S.set.ctry, c => { const a = ME(); change(() => { S.set.ctry = c; setBase(COUNTRIES[c][2]) }); a.ctry = c; a.city = ''; a.cur = S.set.base; saveHS(); render(); rates(); toast(t(`Fiyatlar artık ${cname(c)} için.`, `Prices are now for ${cname(c)}.`)); if (a.kind === 'cloud') token().then(k => api('/auth/v1/user', { data: { ulke: c, sehir: '', para: a.cur } }, k, 'PUT')).catch(() => { }) }),
  profEdit: () => { const a = ME(), c = S.set.ctry, d = '+' + COUNTRIES[c][3]; sheet(t('Bilgilerim', 'My details'), `<form id="ef" class="pform" novalidate>${hitField(a.hit)}${nameFields(a.last ? `${firstOf(a)} ${a.last}` : a.name)}${telField(c, a.phone?.startsWith(d) ? a.phone.slice(d.length) : '')}${cityField(c, a.city || '', 'w')}<p id="err" class="w" role="alert"></p><div class="foot w"><button class="btn pri grow">${t('Kaydet', 'Save')}</button></div></form>`); $('#ef').onsubmit = async e => {
    e.preventDefault(); e.stopPropagation(); const f = e.target, v = n => String(f.elements[n].value || '').trim(), er = m => { $('#err').textContent = m };
    if (!v('ad') || !v('soyad')) return er(t('Adını ve soyadını yaz.', 'Enter your first and last name.')); if (!v('hitap')) return er(t('Cinsiyetini seç ya da belirtmek istemediğini işaretle.', 'Choose your gender, or “Prefer not to say”.')); if (!okPhone(c, v('tel'))) return er(t('Telefon numaranı kontrol et.', 'Check your phone number.')); if (v('sehir').length < 2) return er(t('Şehrini yaz.', 'Enter your city.'));
    const p = { ad: `${v('ad')} ${v('soyad')}`, soyad: v('soyad'), hitap: v('hitap'), sehir: v('sehir'), tel: fullPhone(c, v('tel')) }, b = $('.btn.pri', f); b.disabled = true;
    try { if (a.kind === 'cloud') await api('/auth/v1/user', { data: p }, await token(), 'PUT'); Object.assign(a, { name: p.ad, last: p.soyad, hit: p.hitap, city: p.sehir, phone: p.tel }); saveHS(); close(); render(); toast(t('Bilgilerin kaydedildi.', 'Details saved.')) } catch (x) { er(errText(x)) } finally { b.disabled = false }
  } },
  pwNew: () => { sheet(t('Şifre değiştir', 'Change password'), `<form id="pf" novalidate>${ME().kind === 'local' ? pwField('old', t('Şimdiki şifre', 'Current password'), 'current-password') : ''}${pwField('pw', t('Yeni şifre', 'New password'), 'new-password', t('En az 8 karakter', 'At least 8 characters'))}<p id="err" role="alert"></p><div class="foot"><button class="btn pri grow">${t('Kaydet', 'Save')}</button></div></form>`); $$('[data-h=eye]', dlg).forEach(b => b.onclick = () => AH.eye(b)); $('#pf').onsubmit = async e => {
    e.preventDefault(); const f = e.target, a = ME(), er = m => $('#err').textContent = m; if (f.pw.value.length < 8) return er(t('Şifre en az 8 karakter olmalı.', 'The password needs at least 8 characters.')); $('.btn.pri', f).disabled = true;
    try {
      if (a.kind === 'cloud') await api('/auth/v1/user', { password: f.pw.value }, await token(), 'PUT');
      else { await chain; try { await unseal(JSON.parse(localStorage.getItem(KEY)), await derive(f.old.value, lockSalt)) } catch { return er(t('Şimdiki şifre yanlış.', 'The current password is wrong.')) } const s = crypto.getRandomValues(new Uint8Array(16)); lockKey = await derive(f.pw.value, s); lockSalt = s; await save(); if (a.keep) await keyPut(a.id, lockKey) }
      close(); toast(t('Şifren değişti.', 'Password changed.'));
    } catch (x) { er(errText(x)) } finally { if ($('.btn.pri', f)) $('.btn.pri', f).disabled = false }
  } },
  acctDel: () => sheet(t('Hesabın silinsin mi?', 'Delete your account?'), `<p>${t('Hesabın ve tüm kayıtların sunucudan ve bu cihazdan kalıcı olarak silinir. Bu işlem geri alınamaz.', 'Your account and all records are permanently deleted from the server and this device. This cannot be undone.')}</p><p id="err" role="alert"></p><div class="foot">${btn('acctDelYes', t('Kalıcı olarak sil', 'Delete permanently'), '', 'warn grow')}${btn('close', t('Vazgeç', 'Keep it'), '', 'grow')}</div>`),
  acctDelYes: async () => { const a = ME(); if (a.kind === 'cloud') try { await api('/rest/v1/rpc/hesabimi_sil', {}, await token()) } catch (e) { return $('#err').textContent = errText(e) } await chain; clearTimeout(ESY.t); await pushKapat(); for (const x of [keyOf(a.id), keyOf(a.id) + '.yedek', kirliK(a.id)]) localStorage.removeItem(x); await keyDel(a.id); delete HS.list[a.id]; HS.cur = null; saveHS(); location.reload() }
};
