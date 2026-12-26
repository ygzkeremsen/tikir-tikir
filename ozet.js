/* Para sayacı, hedef, "bu parayla ne alırdın" ve özet hikâyesi. app.js'ten önce yüklenir, onun yardımcılarını çağrıldığında kullanır. */
const THINGS_AT = '2026-12-26';
// k: çizim, n: ad [tr, en], p: TL fiyatı. Fiyatlar Apple Türkiye, Nike, Cimri, Akakçe, Teknosa, MediaMarkt ve fiyat rehberlerinden.
const THINGS = [ // ucuzdan pahalıya, c: hedef grubu (boşsa teknoloji)
  { k: 'lah', n: ['lahmacun', 'lahmacun'], p: 162 },
  { k: 'latte', n: ['latte', 'latte'], p: 235 },
  { k: 'film', n: ['sinema bileti', 'cinema ticket'], p: 355 },
  { k: 'cad', n: ['Quechua kamp çadırı', 'Quechua tent'], p: 3990, c: 'hobi' },
  { k: 'insta', n: ['Instax Mini 12', 'Instax Mini 12'], p: 5699, c: 'hobi' },
  { k: 'nike', n: ['Nike Air Force 1', 'Nike Air Force 1'], p: 6599, c: 'stil' },
  { k: 'ray', n: ['Ray-Ban Wayfarer', 'Ray-Ban Wayfarer'], p: 7578, c: 'stil' },
  { k: 'valiz', n: ['Samsonite kabin boy valiz', 'Samsonite cabin suitcase'], p: 7999, c: 'gez' },
  { k: 'balon', n: ['Kapadokya balon turu', 'Cappadocia balloon ride'], p: 8907, c: 'gez' },
  { k: 'buds', n: ['AirPods 4', 'AirPods 4'], p: 8999 },
  { k: 'kindle', n: ['Kindle Paperwhite', 'Kindle Paperwhite'], p: 13999, c: 'hobi' },
  { k: 'fry', n: ['Philips Airfryer XXL', 'Philips Airfryer XXL'], p: 14546, c: 'ev' },
  { k: 'budsp', n: ['AirPods Pro 3', 'AirPods Pro 3'], p: 15499 },
  { k: 'watch', n: ['Apple Watch SE 3', 'Apple Watch SE 3'], p: 16999 },
  { k: 'gitar', n: ['Yamaha elektro akustik gitar', 'Yamaha electro-acoustic guitar'], p: 23785, c: 'hobi' },
  { k: 'bisi', n: ['Bianchi şehir bisikleti', 'Bianchi city bike'], p: 25750, c: 'hobi' },
  { k: 'esp', n: ['DeLonghi espresso makinesi', 'DeLonghi espresso machine'], p: 26649, c: 'ev' },
  { k: 'wrap', n: ['Dyson Airwrap', 'Dyson Airwrap'], p: 28989, c: 'stil' },
  { k: 'sw2', n: ['Nintendo Switch 2', 'Nintendo Switch 2'], p: 29178 },
  { k: 'pad', n: ['iPad', 'iPad'], p: 31999 },
  { k: 'dys', n: ['Dyson V15 süpürge', 'Dyson V15 vacuum'], p: 37999, c: 'ev' },
  { k: 'robo', n: ['Roborock robot süpürge', 'Roborock robot vacuum'], p: 42499, c: 'ev' },
  { k: 'ps5', n: ['PlayStation 5', 'PlayStation 5'], p: 49249 },
  { k: 'neo', n: ['MacBook Neo', 'MacBook Neo'], p: 49999 },
  { k: 'ph17e', n: ['iPhone 17e', 'iPhone 17e'], p: 72999 },
  { k: 'air', n: ['MacBook Air', 'MacBook Air'], p: 89999 },
  { k: 'ph17', n: ['iPhone 17', 'iPhone 17'], p: 99999 },
  { k: 'ph18', n: ['iPhone 18 Pro', 'iPhone 18 Pro'], p: 137999 }
];
const tn = x => x.n[S.set.lang === 'en' ? 1 : 0], tp = x => conv(x.p, 'TRY');
const pct = v => t('%' + v, v + '%');

/* ───────── çizimler (120×120) ───────── */
const ART = (() => {
  const R = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`, C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`, P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const lens = (x, y, r = 7) => C(x, y, r, '#15181f') + C(x, y, r * .58, '#2f3b57') + C(x - r * .25, y - r * .25, r * .2, '#cfe0ff');
  const phone = (a, b, cam) => R(32, 6, 56, 108, 13, a) + R(35, 9, 50, 102, 10.5, b) + cam;
  const lap = (a, b, s) => R(21, 24, 78, 56, 6, '#1a1d24') + R(25, 28, 70, 48, 3, s) + P('M25 68L58 38 95 72V73a3 3 0 01-3 3H28a3 3 0 01-3-3z', '#ffffff30') + P('M9 82h102v4a7 7 0 01-7 7H16a7 7 0 01-7-7z', a) + P('M48 82h24a4 4 0 01-4 4H52a4 4 0 01-4-4z', b);
  const buds = tip => R(24, 60, 72, 46, 20, '#f7f8fa') + P('M24 76h72', 'none', 'stroke="#c5cad4" stroke-width="2"') + C(60, 86, 2.5, '#3ec46d') + [[44, 1], [76, -1]].map(([x, d]) => `<g transform="translate(${x} 0) scale(${d} 1)">${R(-1, 26, 9, 30, 4.5, '#fff')}${P('M-12 22a13 13 0 0121-8c4 4 3 16-3 19-8 4-17-2-18-11z', '#fff')}${tip ? P('M-12 17a8 8 0 00-4 9c1 5 6 6 7 5z', '#c5cad4') : P('M-9 17l5 9', 'none', 'stroke="#30343d" stroke-width="3" stroke-linecap="round"')}</g>`).join('');
  return {
    ph18: phone('#8d3b45', '#a94a55', R(35, 12, 50, 33, 11, '#8d3b45') + lens(48, 21) + lens(48, 36) + lens(63, 28.5) + C(77, 20, 3, '#fff3d6')),
    ph17: phone('#9aa9d8', '#b9c5ec', R(38, 13, 20, 39, 10, '#a5b3e0') + lens(48, 23) + lens(48, 42) + C(66, 23, 3, '#fff3d6')),
    ph17e: phone('#d9dce3', '#f4f5f8', lens(49, 24, 9) + C(66, 24, 3, '#ffe7b0')),
    air: lap('#c9d3e2', '#98a5ba', '#3f7cf0'), neo: lap('#f2c94c', '#c99a1c', '#ef7d57'),
    pad: R(20, 10, 80, 100, 10, '#1a1d24') + R(26, 16, 68, 88, 4, '#f7b2a5') + C(74, 44, 14, '#ffe08a') + P('M26 84c14-16 26-14 36-4s22 6 32-6v26a4 4 0 01-4 4H30a4 4 0 01-4-4z', '#3f7cf0') + P('M26 92c16-10 30-4 42 0s18 2 26-3v11a4 4 0 01-4 4H30a4 4 0 01-4-4z', '#173a8f'),
    watch: P('M42 34l4-28h28l4 28zM42 86l4 28h28l4-28z', '#ef7d57') + R(33, 28, 54, 64, 17, '#30343d') + R(87, 50, 4, 14, 2, '#565c69') + R(38, 33, 44, 54, 12, '#0c0e13') + ['#ff5a6e', '#9be15d', '#4fd3f2'].map((c, i) => C(60, 60, 18 - i * 6, 'none', `stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(18 - i * 6) * (5 - i * .7)} 200" transform="rotate(-90 60 60)"`)).join(''),
    buds: buds(0), budsp: buds(1),
    sw2: R(4, 32, 112, 56, 12, '#23262e') + R(27, 36, 66, 48, 3, '#4fd3f2') + P('M27 70l16-14 12 9 16-18 22 20v14a3 3 0 01-3 3H30a3 3 0 01-3-3z', '#1f9d62') + C(78, 47, 6, '#ffe08a') + P('M16 32h8v56h-8A12 12 0 014 76V44a12 12 0 0112-12z', '#4aa7ff') + P('M104 32h-8v56h8a12 12 0 0012-12V44a12 12 0 00-12-12z', '#ff6257') + C(14, 48, 5, '#23262e') + C(106, 70, 5, '#23262e') + [[14, 66], [14, 76], [9, 71], [19, 71], [106, 43], [106, 53], [101, 48], [111, 48]].map(([x, y]) => C(x, y, 2.2, '#23262e')).join(''),
    ps5: P('M42 12h30l-2 92H46z', '#14161c') + P('M44 8C30 8 27 20 27 34l3 62c0 8 5 14 16 14-5-30-6-62-2-102z', '#fff') + P('M72 8c14 0 17 12 17 26l-3 62c0 8-5 14-16 14 5-30 6-62 2-102z', '#e6e9ef') + P('M45 20c-1 26 0 50 3 74M71 20c1 26 0 50-3 74', 'none', 'stroke="#4f8dff" stroke-width="2.5" stroke-linecap="round"') + R(56, 30, 3, 34, 1.5, '#3a3f4b'),
    latte: P('M52 26c-6-7 6-10 0-18M68 26c-6-7 6-10 0-18', 'none', 'stroke="#c5cad4" stroke-width="4" stroke-linecap="round"') + P('M30 40h60l-7 68a6 6 0 01-6 5H43a6 6 0 01-6-5z', '#fff') + P('M32 60h56l-3 30H35z', '#b5713a') + R(25, 32, 70, 11, 5, '#e6e9ef') + P('M60 85c-13-8-9-18-3-16 2 .600 3 3 3 3s1-2.400 3-3c6-2 10 8-3 16z', '#fff'),
    film: `<g transform="rotate(-14 60 60)">${P('M10 38h100v14a8 8 0 000 16v14H10V68a8 8 0 000-16z', '#ffc21a')}${P('M80 40v42', 'none', 'stroke="#8a6200" stroke-width="2.5" stroke-dasharray="4 5"')}${P('M36 48l22 12-22 12z', '#5c4100')}${R(88, 50, 12, 4, 2, '#8a6200')}${R(88, 60, 12, 4, 2, '#8a6200')}</g>`,
    lah: C(60, 60, 50, '#e3a55c') + C(60, 60, 43, '#c9502f') + [[44, 42], [70, 38], [82, 58], [38, 64], [58, 60], [72, 78], [48, 82]].map(([x, y], i) => C(x, y, 4 + i % 3, '#a63a20')).join('') + [[54, 48], [78, 48], [64, 72], [40, 54], [54, 88], [86, 70], [34, 76]].map(([x, y], i) => P(`M${x} ${y}q4-6 9-2q-3 6-9 2z`, i % 2 ? '#4c9a3d' : '#7cc15f')).join('') + P('M84 92a14 14 0 0122-16z', '#ffe45c', 'stroke="#d9b400" stroke-width="2"'),
    cad: P('M60 22L8 100h104z', '#ef7d57') + P('M60 22L30 100h60z', '#ffb48f') + P('M60 48L42 100h36z', '#30343d') + P('M60 48v52', 'none', 'stroke="#ffe08a" stroke-width="2.5"') + P('M60 22l-6-10M60 22l6-10M8 100l-4 6M112 100l4 6', 'none', 'stroke="#8a93a5" stroke-width="3.5" stroke-linecap="round"') + C(98, 24, 9, '#ffe08a'),
    insta: R(44, 6, 32, 34, 3, '#fff') + R(48, 10, 24, 22, 1, '#7ea6ff') + R(14, 34, 92, 72, 20, '#a9d6f5') + C(62, 74, 25, '#fff') + C(62, 74, 18, '#30343d') + lens(62, 74, 12) + R(24, 44, 20, 11, 4, '#fff3d6') + R(82, 44, 13, 11, 4, '#30343d') + C(94, 68, 4.5, '#fff'),
    nike: P('M12 50c10 6 20 4 26-8l8-10 44 32c8 5 20 6 22 20v6H10c-4-14-2-28 2-40z', '#fff', 'stroke="#d3d8e2" stroke-width="2"') + P('M8 88h105c1 10-2 14-10 14H18c-8 0-10-6-10-14z', '#e6e9ef') + P('M10 95h102', 'none', 'stroke="#c5cad4" stroke-width="2"') + P('M24 62c-2 16 18 14 60 0-32 5-50 9-46-4-6 0-12 2-14 4z', '#0a4be0') + P('M52 40l-7 8M61 46l-7 8M70 53l-7 7', 'none', 'stroke="#aeb6c4" stroke-width="3.5" stroke-linecap="round"'),
    ray: P('M8 44h104l-3 8H11z', '#1a1d24') + P('M10 44h44c2 24-6 38-22 38S8 66 10 44zM66 44h44c2 22-6 38-22 38S64 68 66 44z', '#1a1d24') + P('M16 50h33c0 16-6 26-17 26S15 66 16 50zM71 50h33c1 16-5 26-16 26S71 66 71 50z', '#2f6b57') + P('M22 54l10 0-8 14zM77 54h10l-8 14z', '#ffffff40') + P('M10 46L4 36M110 46l6-10', 'none', 'stroke="#1a1d24" stroke-width="5" stroke-linecap="round"') + C(14, 47, 1.8, '#dfe4ee') + C(106, 47, 1.8, '#dfe4ee'),
    valiz: P('M46 34V10h28v24', 'none', 'stroke="#8a93a5" stroke-width="5" stroke-linejoin="round"') + R(24, 30, 72, 74, 11, '#1f9d8f') + P('M40 38v58M53 38v58M67 38v58M80 38v58', 'none', 'stroke="#157a6f" stroke-width="4" stroke-linecap="round"') + R(50, 30, 20, 7, 3, '#ffe08a') + C(36, 108, 6, '#30343d') + C(84, 108, 6, '#30343d'),
    balon: P('M60 6c26 0 40 18 40 38 0 20-18 32-28 44H48C38 76 20 64 20 44 20 24 34 6 60 6z', '#ff6257') + P('M60 6c14 0 20 18 20 38 0 18-8 32-12 44H52C48 76 40 62 40 44 40 24 46 6 60 6z', '#ffc21a') + P('M60 6c5 0 8 18 8 38 0 18-3 32-5 44h-6c-2-12-5-26-5-44 0-20 3-38 8-38z', '#ff6257') + P('M49 88l3 12M71 88l-3 12', 'none', 'stroke="#8a6200" stroke-width="2.5"') + R(49, 99, 22, 14, 4, '#a8703a') + P('M49 105h22', 'none', 'stroke="#8a5628" stroke-width="2"'),
    kindle: R(24, 8, 72, 104, 9, '#23262e') + R(31, 15, 58, 82, 2, '#f1eee4') + R(38, 24, 32, 5, 2, '#4a4d55') + [36, 44, 52, 60, 68, 76, 84].map((y, i) => R(38, y, i === 3 || i === 6 ? 26 : 44, 3, 1.5, '#a9a698')).join('') + R(52, 102, 16, 3, 1.5, '#565c69'),
    fry: R(22, 12, 76, 98, 20, '#23262e') + R(30, 20, 60, 22, 9, '#3a3f4b') + C(60, 31, 6, '#4fd3f2') + R(26, 50, 68, 48, 9, '#30343d') + P('M34 58h52v14H34z', '#ffb648') + [[38, 54], [47, 60], [56, 53], [65, 60], [74, 54]].map(([x, y]) => R(x, y, 6, 18, 2, '#ffe08a')).join('') + R(26, 70, 68, 28, 9, '#454b59') + R(48, 78, 24, 24, 6, '#8a93a5'),
    gitar: `<g transform="rotate(32 60 60)">${R(55, 0, 10, 62, 2, '#6b4426')}${R(52, -8, 16, 16, 3, '#4a2d17')}${P('M60 50c14 0 19 6 18 14-1 6 8 8 8 24 0 17-11 26-26 26s-26-9-26-26c0-16 9-18 8-24-1-8 4-14 18-14z', '#e3a55c', 'stroke="#a8703a" stroke-width="3"')}${C(60, 74, 9, '#4a2d17')}${R(49, 95, 22, 5, 2, '#4a2d17')}${P('M57 4v92M60 4v92M63 4v92', 'none', 'stroke="#fff6e0" stroke-width=".9"')}</g>`,
    bisi: C(28, 78, 21, 'none', 'stroke="#8a93a5" stroke-width="5"') + C(92, 78, 21, 'none', 'stroke="#8a93a5" stroke-width="5"') + P('M28 78l16-34h36L56 78zM44 44l12 34M80 44l12 34', 'none', 'stroke="#5fc9b8" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"') + P('M80 44l-4-14h13M44 44l-3-9', 'none', 'stroke="#565c69" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"') + R(31, 29, 20, 7, 3.5, '#6b4426') + C(56, 78, 6, '#565c69') + C(28, 78, 4, '#565c69') + C(92, 78, 4, '#565c69'),
    esp: R(18, 12, 84, 34, 9, '#30343d') + R(18, 12, 26, 96, 9, '#3a3f4b') + R(18, 96, 84, 14, 6, '#23262e') + C(58, 29, 6, '#4fd3f2') + C(76, 29, 4, '#dfe4ee') + C(90, 29, 4, '#dfe4ee') + R(62, 46, 18, 10, 3, '#8a93a5') + P('M68 56v18M74 56v18', 'none', 'stroke="#7a4a22" stroke-width="2.5"') + P('M56 72h30v10c0 9-5 14-15 14s-15-5-15-14z', '#fff') + P('M86 76c9-1 9 11-1 11', 'none', 'stroke="#fff" stroke-width="4"') + R(24, 54, 14, 26, 4, '#7ea6ff'),
    wrap: `<g transform="rotate(28 60 60)">${R(47, 50, 26, 62, 11, '#8d5bb5')}${R(47, 50, 26, 10, 3, '#d98a5b')}${C(60, 70, 4, '#fff')}${R(56, 80, 8, 16, 4, '#5e3a80')}${R(49, 2, 22, 48, 8, '#c9b8dc')}${P('M55 8v36M60 8v36M65 8v36', 'none', 'stroke="#8d5bb5" stroke-width="2" stroke-linecap="round"')}</g>` + P('M14 30c10-8 14 8 24 0M10 44c8-6 12 6 20 0', 'none', 'stroke="#7ea6ff" stroke-width="4" stroke-linecap="round"'),
    dys: `<g transform="rotate(24 60 60)">${R(56, 34, 8, 62, 3, '#d9a03a')}${R(46, 2, 28, 34, 9, '#8a93a5')}${R(50, 8, 20, 20, 5, '#d9a03a')}${P('M74 8c16 0 18 24 2 26', 'none', 'stroke="#565c69" stroke-width="6" stroke-linecap="round"')}${C(60, 5, 6, '#8d5bb5')}</g>` + P('M22 92h44l6 16H14z', '#565c69') + R(12, 104, 62, 7, 3, '#30343d') + P('M4 111l10-6', 'none', 'stroke="#5fd49a" stroke-width="3" stroke-linecap="round"'),
    robo: P('M10 74h100c0 18-20 28-50 28S10 92 10 74z', '#c5cad4') + `<ellipse cx="60" cy="68" rx="50" ry="28" fill="#fff" stroke="#d3d8e2" stroke-width="2"/><ellipse cx="60" cy="66" rx="40" ry="20" fill="#f1f3f7"/>` + P('M44 50h32v11c0 5-32 5-32 0z', '#454b59') + `<ellipse cx="60" cy="50" rx="16" ry="6" fill="#30343d"/><ellipse cx="60" cy="49" rx="7" ry="2.5" fill="#ff6257"/>` + C(50, 76, 3, '#0a4be0') + C(60, 78, 3, '#5fd49a') + C(70, 76, 3, '#0a4be0') + P('M14 92l-8 10M12 88L2 92', 'none', 'stroke="#8a93a5" stroke-width="3" stroke-linecap="round"'),
    box: R(20, 48, 80, 62, 7, '#4f8dff') + R(14, 34, 92, 20, 6, '#7ea6ff') + R(52, 34, 16, 76, 0, '#ffc21a') + P('M60 34C40 34 34 12 46 10s14 14 14 24zM60 34c20 0 26-22 14-24S60 24 60 34z', 'none', 'stroke="#ffc21a" stroke-width="7" stroke-linejoin="round"')
  };
})();
const artIn = k => ART[k] || ART.box;
const SPAN = { buds: [12, 106], budsp: [12, 106], sw2: [32, 88], film: [28, 92], air: [24, 93], neo: [24, 93] }; // çizimin dolu bölümü
let artN = 0;
const art = (k, z = 96, f = 1, c = '') => { // f < 1 ise çizim alttan yukarı o kadar dolar, kalanı silik görünür
  if (f >= 1) return `<svg class="art ${c}" width="${z}" height="${z}" viewBox="0 0 120 120" aria-hidden="true">${artIn(k)}</svg>`;
  const id = 'ac' + ++artN, [y0, y1] = SPAN[k] || [8, 112], y = y1 - (y1 - y0) * Math.max(0, f);
  return `<svg class="art ${c}" width="${z}" height="${z}" viewBox="0 0 120 120" aria-hidden="true"><g class="gho">${artIn(k)}</g><clipPath id="${id}"><rect class="fil" x="0" y="${y}" width="120" height="${120 - y}"/></clipPath><g clip-path="url(#${id})">${artIn(k)}</g><path d="M2 ${y}H118" stroke="var(--amber)" stroke-width="3" stroke-linecap="round" class="lvl"/></svg>`;
};

/* ───────── hesap ───────── */
const NOSUB = ['home', 'fin']; // kira, aidat, sigorta abonelik sayılmaz
const isSub = s => !NOSUB.includes(s.cat);
function spentIn(from, to) { // kayıtlı ödemeler + kayıt eklenmeden önceki dönem için başlangıç tarihine göre tahmin
  const o = [];
  for (const s of S.subs.filter(isSub)) {
    for (const p of s.payments) if (p.d >= from && p.d <= to) o.push({ s, d: p.d, a: conv(p.amt * mine(s), p.cur) });
    if (s.trial || s.tri) continue; const first = s.payments[0]?.d || '9999-12-31';
    for (let i = s.k - 1, g = 0; g < 800; i--, g++) { const d = occ(s, i); if (d < from || d < s.since) break; if (d < first && d <= to && !(s.endedOn && d > s.endedOn)) o.push({ s, d, a: conv(priceAt(s, d) * mine(s), s.cur), est: 1 }) }
  }
  return o;
}
function savedBy(s, from = '0000-01-01', to = D.today()) { // iptalden sonra çekilmeyen ödemeler
  if (s.status !== 'cancelled' || !s.endedOn) return { a: 0, n: 0 };
  let n = 0; for (let i = s.k, g = 0; g < 4000; i++, g++) { const d = occ(s, i); if (d > to) break; if (d >= s.endedOn && d >= from) n++ }
  return { n, a: n * conv(s.amount * mine(s), s.cur) };
}
const bankIt = s => { const x = savedBy(s).a; if (x > 0 && !s.sample) S.bank += conv(x, S.set.base, 'TRY') }; // silinen ya da yeniden açılan kaydın tasarrufu kaybolmaz
const gone = () => S.subs.filter(s => s.status === 'cancelled' && s.endedOn);
const savedAll = () => conv(S.bank, 'TRY') + sum(gone(), s => savedBy(s).a);
const pace = () => sum(gone(), monthly);
const goalAmt = () => conv(S.goal.amt, S.goal.cur);
const goalHas = () => Math.max(0, savedAll() - conv(S.used, 'TRY'));
const cleanGoal = g => g && typeof g === 'object' && num(g.amt, .01, 1e9, 0) ? { n: str(g.n, 60) || '?', amt: num(g.amt, .01, 1e9, 1), cur: CURS.includes(g.cur) ? g.cur : 'TRY', k: Object.hasOwn(ART, g.k) ? g.k : 'box' } : null;

/* tutarın karşılığı */
const buys = m => [...THINGS].reverse().filter(x => tp(x) <= m).map(x => ({ x, n: Math.floor(m / tp(x)) }));
const almost = m => THINGS.find(x => tp(x) > m);
const nOf = (n, x) => t(`${n} ${tn(x)}`, `${n} ${tn(x)}${n > 1 && x.p < 1000 && x.k !== 'lah' ? 's' : ''}`);
const nB = (n, x) => n === 1 ? t('bir ' + tn(x), '1 ' + tn(x)) : nOf(n, x);
const eq = m => { const b = buys(m)[0]; return b ? { x: b.x, n: b.n, s: nOf(b.n, b.x) } : { x: THINGS[0], n: m / tp(THINGS[0]), s: t(`lahmacunun ${pct(Math.round(m / tp(THINGS[0]) * 100))}’i kadar`, `${Math.round(m / tp(THINGS[0]) * 100)}% of a lahmacun`) } };

/* ───────── sayaç ve hedef ekranı ───────── */
function goalCard(big) {
  const g = S.goal; if (!g) return big ? `<h2>${t('Hedefin', 'Your goal')}</h2><p class="mute">${t('Ne almak istediğini seç. Bıraktığın her abonelik hedefi biraz daha doldurur.', 'Pick something you want. Every subscription you drop fills it a little more.')}</p><div class="gg">${['budsp', 'balon', 'dys'].map(k => { const x = THINGS.find(z => z.k === k); return `<button class="gi" data-a="goalSet" data-v="${k}">${art(k, 84)}<b>${tn(x)}</b><span class="num mute">${money0(tp(x))}</span></button>` }).join('')}</div>${btn('goalForm', t('Başka bir hedef yaz', 'Set a different goal'))}` : '';
  const A = goalAmt(), h = goalHas(), f = Math.min(1, h / A), P = pace(), left = A - h, mo = P > 0 ? Math.ceil(left / P) : 0, pc = f >= 1 ? 100 : Math.min(99, Math.floor(f * 100));
  const line = f >= 1 ? t('Hedefine ulaştın. Bu para aboneliklerden geri geldi.', 'You made it. This money came back from subscriptions.') : P > 0 ? (mo > 240 ? t('Bu hızla uzun sürer. Bir abonelik daha bırakmak süreyi kısaltır.', 'It will take long at this pace. Dropping one more shortens it.') : t(`Bu hızla ${fmt(D.addM(D.today(), mo), { month: 'long', year: 'numeric' })} gibi dolar.`, `At this pace you get there around ${fmt(D.addM(D.today(), mo), { month: 'long', year: 'numeric' })}.`)) : t('Bir aboneliği iptal ettiğinde dolmaya başlar.', 'It starts filling when you cancel a subscription.');
  if (!big) return `<div class="sec"><button class="gmini" data-a="go" data-v="goal">${art(g.k, 72, f)}<span class="t"><b>${esc(g.n)}</b><span class="meter"><i style="width:${f * 100}%"></i></span><span class="sm mute num">${money0(Math.min(h, A))} / ${money0(A)}</span></span></button></div>`;
  return `<h2>${t('Hedefin', 'Your goal')}: ${esc(g.n)}</h2><div class="gw"><span class="gt">${art(g.k, 170, f)}</span><div><div class="gp num">${pct(pc)}</div><p class="num"><b>${money0(Math.min(h, A))}</b> / ${money0(A)}</p><p class="mute">${line}</p></div></div><div class="row">${f >= 1 ? btn('goalDone', t('Aldım, yeni hedef koy', 'Bought it, set a new goal'), '', 'pri') : btn('go', t('Neyi bıraksam?', 'What could I drop?'), 'data-v="radar"', 'pri')}${btn('goalForm', t('Hedefi değiştir', 'Change goal'))}</div>`;
}
const periods = () => { const n = D.today(), y = n.slice(0, 4); return { m: { from: D.first(n), to: D.last(n) }, y: { from: y + '-01-01', to: y + '-12-31' } } };
function goneMoney() { // bu dönem giden + dönem bitmeden çekilecek
  const k = ui.per || 'm', n = D.today(); if (k === 'p') { const L = paying().filter(isSub).map(s => ({ s, a: monthly(s) * 12 })); return { L, T: sum(L, x => x.a), left: 0, est: 0 } }
  const { from, to } = periods()[k], P = spentIn(from, to), N = occs(from, to, paying().filter(isSub)), m = new Map(); for (const x of [...P, ...N]) m.set(x.s, (m.get(x.s) || 0) + x.a);
  return { L: [...m].map(([s, a]) => ({ s, a })), T: sum(P, x => x.a) + sum(N, x => x.a), left: sum(N, x => x.a), est: P.some(x => x.est) };
}
function goalView() {
  if (!S.subs.length && !S.bank) return head(t('Sayaç ve hedef', 'Savings and goal')) + empty();
  const sv = savedAll(), G = gone().sort((a, b) => savedBy(b).a - savedBy(a).a), P = pace(), g = goneMoney(), k = ui.per || 'm', nx = G.map(s => [occs(D.today(), D.add(D.today(), 400), [s])[0]?.d, s]).filter(x => x[0]).sort((a, b) => a[0] < b[0] ? -1 : 1)[0];
  const B = buys(g.T), top = B[0], al = almost(g.T), L = g.L.sort((a, b) => b.a - a.a), sm = B.filter(b => b !== top).filter((b, i, z) => b.x.p < 1000 || i < 3).slice(0, 6);
  const lead = { m: t('Bu ay aboneliklere giden', 'Subscriptions this month'), y: t('Bu yıl aboneliklere giden', 'Subscriptions this year'), p: t('Bugünkü kayıtlarla 12 ayda gidecek', 'Next 12 months at today’s prices') }[k];
  return head(t('Sayaç ve hedef', 'Savings and goal'), btn('recap', t('Bu ayın özeti', 'This month'), 'data-v="m"', 's') + btn('recap', t(`${recapYear()} özetim`, `My ${recapYear()}`), 'data-v="y"', 'pri s')) + `<div class="save"><div><p>${t('İptal ettiklerinden cebinde kalan', 'Kept by cancelling')}</p><div class="big num" data-n="${sv}">${money0(sv)}</div><p>${P > 0 ? t(`Her yıl ${money0(P * 12)} daha cebinde kalıyor.`, `Another ${money0(P * 12)} stays with you every year.`) + (nx ? ' ' + t(`Sıradaki tasarruf: ${fmt(nx[0], { day: 'numeric', month: 'long' })}, ${esc(nx[1].name)}.`, `Next saving: ${fmt(nx[0], { day: 'numeric', month: 'long' })}, ${esc(nx[1].name)}.`) : '') : t('Bir aboneliği “İptal ettim” diye işaretle, çekilmeyen her ödeme burada birikir.', 'Mark a subscription as cancelled and every payment that is not taken adds up here.')}</p></div><div class="ms">${G.slice(0, 8).map(s => mono(s)).join('')}</div></div>
<div class="two"><section>${goalCard(1)}</section><section><h2>${t('Sayaca katkılar', 'What adds up')}</h2>${G.map(s => { const x = savedBy(s); return item(s, x.n ? t(`${x.n} ödeme çekilmedi`, `${x.n} ${x.n === 1 ? "payment" : "payments"} not taken`) : t(`İlk tasarruf ${fmt(due(s), { day: 'numeric', month: 'long' })}`, `First saving ${fmt(due(s), { day: 'numeric', month: 'long' })}`), money0(x.a)) }).join('') || `<p class="mute">${t('Henüz iptal ettiğin abonelik yok.', 'No cancelled subscriptions yet.')}</p>`}${S.bank > 0 ? `<p class="mute sm" style="margin-top:10px">${t(`Listeden çıkanlardan ${money0(conv(S.bank, 'TRY'))}`, `${money0(conv(S.bank, 'TRY'))} from records no longer listed`)}</p>` : ''}</section></div>
<div class="sec"><div class="secH"><h2>${t('Bu parayla ne alırdın?', 'What could that buy?')}</h2>${seg('per', k, [['m', t('Bu ay', 'This month')], ['y', t('Bu yıl', 'This year')], ['p', t('12 ayda', '12 months')]])}</div>
${g.T > 0 ? `<div class="buy"><div class="stage">${top ? Array.from({ length: Math.min(top.n, top.x.p < 1000 ? 6 : 3) }, (_, i) => art(top.x.k, top.n === 1 ? 210 : top.x.p < 1000 && top.n > 3 ? 92 : 128, 1, 'pp" style="--i:' + i)).join('') : art('lah', 190, g.T / tp(THINGS[0]))}</div><div><p>${lead}</p><div class="big num" data-n="${g.T}">${money0(g.T)}</div><p class="lead">${top ? t(`Bu parayla <b>${nB(top.n, top.x)}</b> alırdın.`, `That buys <b>${nOf(top.n, top.x)}</b>.`) : t(`Bir ${eq(g.T).s}.`, eq(g.T).s + '.')}</p><p class="mute sm">${[g.left > 0 ? t(`${money0(g.left)} henüz çekilmedi.`, `${money0(g.left)} is still to be charged.`) : '', g.est ? t('Kayıt öncesi ödemeler başlangıç tarihine göre tahmini.', 'Payments before you added the record are estimated.') : '', S.subs.some(s => !isSub(s)) ? t('Kira, aidat ve sigorta dahil değil.', 'Rent, dues and insurance are not included.') : ''].filter(Boolean).join(' ')}</p></div></div>
<div class="gg">${al ? `<button class="gi" data-a="goalSet" data-v="${al.k}">${art(al.k, 84, g.T / tp(al))}<b>${tn(al)}</b><span class="mute sm">${t(`${pct(Math.floor(g.T / tp(al) * 100))} kadarı`, `${Math.floor(g.T / tp(al) * 100)}% of it`)}</span></button>` : ''}${sm.map(b => `<${b.x.p < 1000 ? 'div class="gi"' : `button class="gi" data-a="goalSet" data-v="${b.x.k}"`}>${art(b.x.k, 84)}<b>${nOf(b.n, b.x)}</b><span class="mute sm num">${money0(tp(b.x))}${b.n > 1 ? t(' tanesi', ' each') : ''}</span></${b.x.p < 1000 ? 'div' : 'button'}>`).join('')}</div><p class="mute sm">${t(`Bir ürüne dokunursan hedefin olur. Fiyatlar ${full(THINGS_AT)} tarihli${S.set.ctry === 'TR' ? '' : ' Türkiye fiyatlarının çevrilmişi'}, mağazaya göre değişir.`, `Tap a product to make it your goal. ${S.set.ctry === 'TR' ? 'Prices' : 'Turkish prices converted,'} as of ${full(THINGS_AT)}; they vary by store.`)}</p>
<h3 style="margin:22px 0 4px">${t('Hangisine ne kadar gitti?', 'Where did it go?')}</h3>${L.slice(0, 6).map(x => { const e = eq(x.a); return `<button class="li" data-a="open" data-id="${x.s.id}">${mono(x.s)}<span class="t"><b>${esc(x.s.name)}, <span class="num">${money0(x.a)}</span></b><span class="sm mute">${e.s}</span></span>${art(e.x.k, 46, Math.min(1, e.n))}</button>` }).join('')}` : `<p class="mute">${t('Bu dönem için ödeme yok.', 'No payments in this period.')}</p>`}</div>`;
}
function countUp(root = document, force) {
  if (!force && calm()) return;
  root.querySelectorAll('[data-n]').forEach(e => { const v = +e.dataset.n, t0 = performance.now(), D0 = 1100; if (!(v > 0)) return; const end = e.textContent; const f = n => { if (!e.isConnected) return; const k = Math.min(1, (n - t0) / D0); e.textContent = k < 1 ? money0(v * (1 - (1 - k) ** 3)) : end; if (k < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) });
}
function goalForm() {
  const g = S.goal; sheet(t('Hedefini seç', 'Pick your goal'), `<div class="seg gcat">${[['', t('Hepsi', 'All')], ['tek', t('Teknoloji', 'Tech')], ['ev', t('Ev', 'Home')], ['stil', t('Stil ve bakım', 'Style')], ['hobi', t('Hobi ve spor', 'Hobby')], ['gez', t('Gezi', 'Travel')]].map(([k, l]) => `<button type="button" data-gc="${k}" aria-pressed="${!k}">${l}</button>`).join('')}</div><div class="gg">${THINGS.filter(x => x.p > 1000).map(x => `<button class="gi" data-a="goalSet" data-c="${x.c || 'tek'}" data-v="${x.k}">${art(x.k, 84)}<b>${tn(x)}</b><span class="num mute">${money0(tp(x))}</span></button>`).join('')}</div><form id="gf"><h3 style="margin:20px 0 10px">${t('Ya da kendin yaz', 'Or write your own')}</h3><div class="row" style="margin-bottom:12px">${[t('Tatil', 'Holiday'), t('Uçak bileti', 'Flight ticket'), t('Konser', 'Concert'), t('Mobilya', 'Furniture'), t('Ehliyet kursu', 'Driving lessons'), t('Hediye', 'Gift'), t('Acil durum parası', 'Emergency fund')].map(n => `<button type="button" class="btn s" data-gn="${n}">${n}</button>`).join('')}</div><div class="f"><label class="l">${t('Ne almak istiyorsun?', 'What do you want?')}<input name="n" maxlength="60" placeholder="${t('Kulaklık', 'Headphones')}" value="${esc(g?.n || '')}"></label><label class="l">${t('Tutar', 'Amount')} (${S.set.base})<input name="a" inputmode="decimal" placeholder="4000" value="${g ? String(Math.round(goalAmt())) : ''}"></label></div><p class="red sm" id="ge" role="alert"></p><div class="foot">${g ? btn('goalDel', t('Hedefi kaldır', 'Remove goal'), 'type="button"', 'warn') : ''}<button class="btn pri grow">${t('Kaydet', 'Save')}</button></div></form>`);
  $$('[data-gc]', dlg).forEach(b => b.onclick = () => { $$('[data-gc]', dlg).forEach(z => z.setAttribute('aria-pressed', z === b)); $$('.gg .gi', dlg).forEach(z => z.hidden = !!b.dataset.gc && z.dataset.c !== b.dataset.gc) });
  $$('[data-gn]', dlg).forEach(b => b.onclick = () => { const f = $('#gf').elements; f.n.value = b.dataset.gn; f.a.value = ''; f.a.focus() });
  $('#gf').onsubmit = e => { e.preventDefault(); e.stopPropagation(); const f = e.target.elements, a = parseNum(f.a.value), n = f.n.value.trim(); if (!n || !(a > 0)) { $('#ge').textContent = t('Bir ad ve sıfırdan büyük bir tutar yaz.', 'Enter a name and an amount above zero.'); return } const k = THINGS.find(x => norm(tn(x)) === norm(n))?.k || (g && g.n === n ? g.k : /kulakl|headphone|earbud/i.test(n) ? 'budsp' : /telefon|phone/i.test(n) ? 'ph17' : /laptop|bilgisayar|computer/i.test(n) ? 'air' : /tablet/i.test(n) ? 'pad' : /saat|watch/i.test(n) ? 'watch' : /konsol|console/i.test(n) ? 'ps5' : /tatil|uçak|gezi|valiz|holiday|flight|trip|travel/i.test(n) ? 'valiz' : /konser|concert|bilet|ticket/i.test(n) ? 'film' : /airwrap/i.test(n) ? 'wrap' : /robot/i.test(n) ? 'robo' : /dyson|süpürge|vacuum/i.test(n) ? 'dys' : /bisiklet|bike/i.test(n) ? 'bisi' : /gitar|guitar/i.test(n) ? 'gitar' : /ayakkab|sneaker|shoe/i.test(n) ? 'nike' : /gözlük|sunglass/i.test(n) ? 'ray' : /çadır|kamp|tent|camp/i.test(n) ? 'cad' : /kahve|coffee|espresso/i.test(n) ? 'esp' : /airfry|fritöz/i.test(n) ? 'fry' : /kamera|camera/i.test(n) ? 'insta' : 'box'); close(); change(() => { S.goal = cleanGoal({ n, amt: a, cur: S.set.base, k }) }, t('Hedef kaydedildi.', 'Goal saved.')) };
}
const OA = {
  per: e => { ui.per = e.dataset.v; render(); countUp($('main .buy') || document.createElement('i')) }, goalForm,
  goalSet: e => { const x = THINGS.find(z => z.k === e.dataset.v); close(); change(() => { S.goal = { n: tn(x), amt: x.p, cur: 'TRY', k: x.k } }, t(`Hedefin: ${tn(x)}.`, `Your goal: ${tn(x)}.`)) },
  goalDel: () => { close(); change(() => { S.goal = null }, t('Hedef kaldırıldı.', 'Goal removed.')) },
  goalDone: () => { change(() => { S.used += conv(S.goal.amt, S.goal.cur, 'TRY'); S.goal = null }, t('Güle güle kullan. Sıradaki hedefini seç.', 'Enjoy it. Pick your next goal.')) },
  recap: e => recap(e.dataset.v), rcNext: () => rcGo(1), rcPrev: () => rcGo(-1), rcX: () => rc.close(), rcP: () => rcPause(), rcShare: () => rcShare(), rcAgain: () => { rcI = 0; rcDraw() }
};

/* ───────── özet hikâyesi ───────── */
const recapYear = () => { const [y, m] = D.p(D.today()); return m === 1 ? y - 1 : y }; // ocakta geçen yılın özeti gösterilir
const recapMonth = () => { const n = D.today(); return D.first(+n.slice(8) <= 5 ? D.addM(D.first(n), -1) : n) };
const SAY = { // kategori: [cümle, ardından gelen, karakter, sahne]; {t} = Bu sene / Bu ay, {n} = kaç hizmet, {a} = tutar
  video: ['{t} dizi ve film denizinde kayboldun', 'Bir bölüm daha derken {a} ile {n} platformda yelken açtın.', 'Kumanda Kaptanı', 'sea', 'You got lost in a sea of shows', 'One more episode took {a} across {n} services.', 'Remote Captain'],
  music: ['{t} kulaklıkların hiç susmadı', 'Hayatının fon müziğine {a} verdin.', 'Ritim Bağımlısı', 'eq', 'Your headphones never went quiet', 'The soundtrack of your life cost {a}.', 'Rhythm Addict'],
  ai: ['{t} robotlarla kafa kafaya verdin', 'Her sorunun bir cevabı vardı, cevapların faturası {a}.', 'Yapay Zekâ Kâşifi', 'orbit', 'You put your heads together with robots', 'Every question had an answer. The bill was {a}.', 'AI Explorer'],
  cloud: ['{t} anıların bulutların üstünde yaşadı', 'Silmeye kıyamadıkların {a} tuttu.', 'Bulut Bekçisi', 'sky', 'Your memories lived above the clouds', 'Everything you could not delete cost {a}.', 'Cloud Keeper'],
  game: ['{t} “bir el daha” dedin, sabah oldu', 'Bu maceranın bileti {a} tuttu.', 'Son Boss', 'arcade', 'You said “one more round” until sunrise', 'The adventure cost {a}.', 'Final Boss'],
  soft: ['{t} ekranın küçük bir atölyeye döndü', 'Alet çantana {a} koydun.', 'Dijital Zanaatkâr', 'road', 'Your screen turned into a workshop', 'You put {a} into your toolbox.', 'Digital Maker'],
  vpn: ['{t} internette iz bırakmadan gezdin', 'Görünmezlik pelerinin {a} tuttu.', 'Gölge Gezgin', 'orbit', 'You roamed the web without a trace', 'Your invisibility cloak cost {a}.', 'Shadow Walker'],
  shop: ['{t} kapı zili hep sana çaldı', 'Kargo ve kampanya üyeliklerine {a} gitti.', 'Sepet Ustası', 'road', 'The doorbell was always for you', 'Shopping memberships took {a}.', 'Cart Master'],
  read: ['{t} sayfaların arasında kayboldun', 'Hikâyelere ve haberlere {a} verdin.', 'Kitap Kurdu', 'sky', 'You got lost between the pages', 'Stories and news cost {a}.', 'Bookworm'],
  edu: ['{t} en çok kendine yatırım yaptın', 'Öğrenmeye {a} ayırdın.', 'Meraklı Öğrenci', 'sky', 'You invested in yourself', 'You set aside {a} to learn.', 'Curious Student'],
  fit: ['{t} kalbinin temposu hiç düşmedi', 'Sağlığına {a} ayırdın.', 'Tempo Avcısı', 'pulse', 'Your heart kept its pace', 'You spent {a} on your health.', 'Pace Hunter'],
  social: ['{t} akışta sörf yaptın', 'Kaydırdıkça {a} aktı gitti.', 'Akış Sörfçüsü', 'sea', 'You surfed the feed', '{a} slipped by as you scrolled.', 'Feed Surfer'],
  tel: ['{t} bağlantın hiç kopmadı', 'Hatta kalmak {a} tuttu.', 'Bağlantı Merkezi', 'orbit', 'You never lost the connection', 'Staying online cost {a}.', 'Connection Hub'],
  move: ['{t} şehri karış karış gezdin', 'Yollara {a} verdin.', 'Hat Kâşifi', 'road', 'You explored every corner of the city', 'Getting around cost {a}.', 'Line Explorer'],
  other: ['{t} kendi yolunu çizdin', 'Aboneliklerin {a} tuttu.', 'Özgür Ruh', 'road', 'You went your own way', 'Your subscriptions cost {a}.', 'Free Spirit']
};
function recapData(kind) {
  const y = recapYear(), mo = recapMonth(), from = kind === 'y' ? y + '-01-01' : mo, end = kind === 'y' ? y + '-12-31' : D.last(mo), to = end < D.today() ? end : D.today();
  let P = spentIn(from, to), proj = false; if (!P.length) { proj = true; P = paying().filter(isSub).map(s => ({ s, d: to, a: monthly(s) * (kind === 'y' ? 12 : 1) })) }
  const grp = f => { const m = new Map(); P.forEach(x => m.set(f(x), (m.get(f(x)) || 0) + x.a)); return [...m].sort((a, b) => b[1] - a[1]) };
  const T = sum(P, x => x.a), subs = grp(x => x.s), cats = grp(x => x.s.cat), W = subs.filter(([s]) => ['rare', 'never'].includes(s.usage)), waste = sum(W, x => x[1]);
  const hk = S.subs.filter(isSub).map(s => { const H = s.history, c = H.map((h, i) => i && !h.p && h.d >= from && h.d <= to && h.amt > H[i - 1].amt ? [h.d, conv((h.amt - H[i - 1].amt) * mine(s), s.cur)] : null).filter(Boolean); return [s, sum(c, ([d, v]) => v * P.filter(x => x.s === s && x.d >= d).length), c.length] }).filter(x => x[2]);
  const off = S.subs.filter(s => s.status === 'cancelled' && s.endedOn && s.endedOn >= from && s.endedOn <= to), saved = sum(gone(), s => savedBy(s, from, to).a), c0 = cats[0]?.[0] || 'other', n = subs.length;
  const E = S.set.lang === 'en', say = SAY[c0] || SAY.other, inC = subs.filter(([s]) => s.cat === c0);
  const ch = waste / T > .35 ? [t('Cömert Destekçi', 'Generous Patron'), t('Kullanmadığın hizmetlere bile sahip çıkıyorsun.', 'You support services you do not even use.')] : off.length >= 3 ? [t('Makas Ustası', 'Scissor Master'), t(`${off.length} aboneliği gözünü kırpmadan kestin.`, `You cut ${off.length} subscriptions without blinking.`)] : cats[0] && cats[0][1] / T >= .4 || n < 4 ? [E ? say[6] : say[2], t(`Paranın ${pct(Math.round((cats[0]?.[1] || 0) / T * 100))} kadarı ${catName(c0).toLocaleLowerCase('tr')} için gitti.`, `${Math.round((cats[0]?.[1] || 0) / T * 100)}% went on ${catName(c0).toLowerCase()}.`)] : n >= 10 ? [t('Koleksiyoncu', 'Collector'), t(`${n} hizmeti aynı anda çeviriyorsun.`, `You juggle ${n} services at once.`)] : [t('Denge Ustası', 'Balance Master'), t(`${cats.length} farklı alana dengeli dağıttın.`, `You spread it evenly across ${cats.length} areas.`)];
  const tt = kind === 'y' ? t('Bu sene', 'This year') : t('Bu ay', 'This month'), fill = x => x.replace('{t}', tt).replace('{n}', inC.length).replace('{a}', `<b class="num">${money0(cats[0]?.[1] || 0)}</b>`);
  return { kind, y, from, to, P, proj, T, subs, cats, W, waste, hk, up: sum(hk, x => x[1]), off, saved, inC, ch, scene: say[3], say: [fill(E ? say[4] : say[0]), fill(E ? say[5] : say[1])], est: P.some(x => x.est), label: kind === 'y' ? String(y) : fmt(mo, { month: 'long' }), days: Math.max(1, D.diff(from, to) + 1), n };
}
const wave = (y, a, c, d) => `<svg class="wv" style="--d:${d}s;bottom:${y}%" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${a}${Array.from({ length: 6 }, (_, i) => `q50-${a} 100 0t100 0`).join('')}V200H0z" fill="${c}"/></svg>`;
const SCENE = { // kullanıcının kendi hizmetleri sahnenin oyuncularıdır
  sea: L => `<div class="sun">${ART.film ? `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#ffc21a"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="60" cy="26" r="13" fill="#0b4470" transform="rotate(${a} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="7" fill="#0b4470"/></svg>` : ''}</div>${wave(16, 26, '#1f7a8c', 9)}${L.map((s, i) => `<span class="boat" style="--i:${i};left:${[16, 58, 36, 76][i]}%;bottom:${[37, 38][i]}%">${mono(s, 'l')}</span>`).slice(0, 2).join('')}${wave(2, 26, '#4fc3a1', 7)}${L.slice(2, 4).map((s, i) => `<span class="boat" style="--i:${i + 2};left:${[36, 80][i]}%;bottom:${[21, 22][i]}%">${mono(s, 'l')}</span>`).join('')}${wave(-14, 26, '#dbe6ff', 5)}`,
  eq: L => `<div class="eq">${Array.from({ length: 13 }, (_, i) => `<i style="--i:${i};--h:${[40, 65, 90, 55, 78, 100, 62, 85, 48, 95, 70, 52, 36][i]}%"></i>`).join('')}</div>${L.map((s, i) => `<span class="note2" style="--i:${i};left:${[14, 62, 38, 80][i]}%">${mono(s, 'l')}</span>`).join('')}`,
  orbit: L => `<div class="orb"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="92" fill="none" stroke="#ffffff40" stroke-width="1.5"/><circle r="58" fill="none" stroke="#ffffff66" stroke-width="1.5"/><circle r="24" fill="#ffc21a"/><path d="M-9-3v6M9-3v6M-8 10q8 6 16 0" stroke="#011d37" stroke-width="4" stroke-linecap="round" fill="none"/></svg>${L.map((s, i) => `<span class="sat" style="--i:${i};--r:${i % 2 ? 29 : 46};--t:${i % 2 ? 9 : 15}s">${mono(s, 'l')}</span>`).join('')}</div>`,
  sky: L => [[4, 62, 1.1, 13], [52, 78, .8, 17], [30, 30, 1.3, 11], [66, 8, 1, 15], [-6, 4, .9, 19]].map(([x, y, z, d]) => `<svg class="cl" style="left:${x}%;bottom:${y}%;--z:${z};--d:${d}s" viewBox="0 0 160 80" aria-hidden="true"><path d="M30 76a24 24 0 01-2-48A34 34 0 0192 18a28 28 0 0140 24 17 17 0 01-2 34z" fill="#fff"/></svg>`).join('') + L.map((s, i) => `<span class="boat" style="--i:${i};left:${[20, 62, 40, 78][i]}%;bottom:${[66, 52, 28, 14][i]}%">${mono(s, 'l')}</span>`).join(''),
  arcade: L => `<div class="arc">${Array.from({ length: 12 }, (_, i) => { const s = L[i % 5]; return s && i < 8 && i % 2 === 0 ? mono(s) : `<svg viewBox="0 0 11 8" aria-hidden="true"><path fill="${i % 3 ? '#9be15d' : '#ffc21a'}" d="M2 0h1v1H2zM8 0h1v1H8zM3 1h1v1H3zM7 1h1v1H7zM2 2h7v1H2zM1 3h2v1H1zM4 3h3v1H4zM8 3h2v1H8zM0 4h11v1H0zM0 5h1v2H0zM2 5h7v1H2zM10 5h1v2h-1zM2 6h1v1H2zM8 6h1v1H8zM3 7h2v1H3zM6 7h2v1H6z"/></svg>` }).join('')}</div><i class="shot"></i><svg class="ship" viewBox="0 0 13 8" aria-hidden="true"><path fill="#fff" d="M6 0h1v2h1v2h4v1h1v3H0V5h1V4h4V2h1z"/></svg>`,
  pulse: L => `<svg class="ecg" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 110h90l16-34 18 60 24-120 26 150 20-56h50l14-28 16 28h126" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg>${L.map((s, i) => `<span class="beat" style="--i:${i};left:${[24, 66, 44, 82][i]}%;bottom:${[10, 16, 72, 66][i]}%">${mono(s, 'l')}</span>`).join('')}`,
  road: L => `<svg class="rd" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-10 250H110L200 160H290L410 40" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/></svg>${L.map((s, i) => `<span class="stop" style="--i:${i};left:${[14, 39, 63, 87][i]}%;bottom:${[16, 32, 46, 71][i]}%">${mono(s, 'l')}</span>`).join('')}`
};
function scenes(R) {
  const a = money0, Y = R.kind === 'y', b = buys(R.T)[0], al = almost(R.T), top = R.subs[0], E = [];
  const add = (c, top, art = '', o = {}) => E.push({ c, top, art, ...o }), H = (h, p = '') => `<h2>${h}</h2>${p ? `<p>${p}</p>` : ''}`;
  add('blue', H(Y ? t(`${R.y} tıkır tıkır geçti`, `Your ${R.y}, stop by stop`) : t(`${R.label} ayın tıkır tıkır geçti`, `Your ${R.label}, stop by stop`), t('Aboneliklerinle geçen yolculuğa bakalım.', 'Here is the trip your subscriptions took.')), SCENE.road(R.subs.slice(0, 4).map(x => x[0])));
  add('amber', `<p>${R.proj ? t('Bu tempoyla aboneliklere gidecek para', 'What subscriptions will take at this pace') : Y ? t('Bu sene aboneliklere giden para', 'Subscriptions took') : t('Bu ay aboneliklere giden para', 'Subscriptions took')}</p><div class="hg num" data-n="${R.T}">${a(R.T)}</div><p>${R.proj ? t(`${R.n} hizmete`, `Across ${R.n} services`) : t(`${R.n} hizmete ${R.P.length} ödeme yaptın. Günde ${money(R.T / R.days)} eder.`, `${R.P.length} payments to ${R.n} services. That is ${money(R.T / R.days)} a day.`)}</p>${R.est ? `<p class="fine">${t('Bir kısmı başlangıç tarihlerine göre tahmini.', 'Part of this is estimated from start dates.')}</p>` : ''}`, `<div class="rain">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i};left:${(i * 37) % 92 + 2}%"></i>`).join('')}</div>`);
  add(R.scene === 'arcade' || R.scene === 'orbit' ? 'navy' : R.scene === 'pulse' ? 'red' : 'blue', H(...R.say), SCENE[R.scene](R.inC.slice(0, 4).map(x => x[0])), { long: 1, sc: R.scene });
  if (top) add('navy', `<p>${t('En büyük pay', 'The biggest share')}</p><h2>${esc(top[0].name)}</h2><p>${t(`Toplamın ${pct(Math.round(top[1] / R.T * 100))} kadarı, <b class="num">${a(top[1])}</b>.`, `${Math.round(top[1] / R.T * 100)}% of the total, <b class="num">${a(top[1])}</b>.`)}</p>`, `<div class="pod">${[1, 0, 2].map(i => R.subs[i] ? `<div class="pl p${i}" style="--i:${2 - i}">${mono(R.subs[i][0], 'l')}<span class="num">${i + 1}</span></div>` : '').join('')}</div>`);
  if (b || al) add('blue', b ? H(t(`Bu parayla ${nB(b.n, b.x)} alırdın`, `That could have been ${nOf(b.n, b.x)}`), al && b.x.p > 1000 ? t(`${tn(al)} için de yolun ${pct(Math.floor(R.T / tp(al) * 100))} kadarını yürümüştün.`, `And ${Math.floor(R.T / tp(al) * 100)}% of the way to ${tn(al)}.`) : '') : H(t(`Bu para, bir ${tn(al)} fiyatının ${pct(Math.floor(R.T / tp(al) * 100))} kadarı`, `That is ${Math.floor(R.T / tp(al) * 100)}% of a ${tn(al)}`)), `<div class="show">${b ? Array.from({ length: Math.min(b.n, 6) }, (_, i) => art(b.x.k, b.n === 1 ? 250 : b.n < 4 ? 150 : 110, 1, 'pp" style="--i:' + i)).join('') : art(al.k, 240, R.T / tp(al))}</div>`);
  if (R.waste > 0) add('red', H(t(`${a(R.waste)} boşa gitti`, `${a(R.waste)} went to waste`), t(`${esc(R.W.slice(0, 3).map(x => x[0].name).join(', '))}: parasını ödedin ama pek kullanmadın.`, `${esc(R.W.slice(0, 3).map(x => x[0].name).join(', '))}: paid for, barely used.`)), `<div class="dust">${R.W.slice(0, 4).map(([s], i) => `<span style="--i:${i}">${mono(s, 'l')}</span>`).join('')}</div>`);
  if (R.hk.length && R.up > 0) add('amber', H(t(`Zamlar cebinden ${a(R.up)} fazla aldı`, `Price rises took ${a(R.up)} extra`), t(`${esc(R.hk.map(x => x[0].name).slice(0, 3).join(', '))} zamlandı.`, `${esc(R.hk.map(x => x[0].name).slice(0, 3).join(', '))} went up.`)), `<div class="stairs">${[26, 44, 66, 94].map((h, i) => `<i style="--i:${i};--h:${h}%">${i === 3 ? mono(R.hk[0][0], 'l') : ''}</i>`).join('')}</div>`);
  if (R.saved > 0 || R.off.length) add('green', H(R.saved > 0 ? t(`${a(R.saved)} cebinde kaldı`, `You kept ${a(R.saved)}`) : t(`${R.off.length} aboneliği bıraktın`, `You dropped ${R.off.length}`), S.goal ? t(`${esc(S.goal.n)} hedefinin ${pct(Math.min(100, Math.floor(goalHas() / goalAmt() * 100)))} kadarı doldu.`, `${esc(S.goal.n)} is ${Math.min(100, Math.floor(goalHas() / goalAmt() * 100))}% funded.`) : t('Bıraktığın abonelikler sana çalışıyor.', 'The ones you dropped now work for you.')), `<div class="show">${S.goal ? art(S.goal.k, 240, Math.min(1, goalHas() / goalAmt())) : R.off.concat(gone().filter(s => !R.off.includes(s))).slice(0, 4).map((s, i) => `<span class="cut" style="--i:${i}">${mono(s, 'l')}</span>`).join('')}</div>`);
  add('navy', `<p>${t('Abonelik karakterin', 'Your subscription character')}</p><h2 class="xl">${R.ch[0]}</h2><p>${R.ch[1]}</p>`, `<div class="face"><svg viewBox="0 0 200 200" aria-hidden="true"><g class="spin">${Array.from({ length: 12 }, (_, i) => `<path d="M100 4l9 22h-18z" fill="#ffc21a" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="66" fill="#12804f"/><g class="eye"><circle cx="78" cy="90" r="10" fill="#fff"/><circle cx="122" cy="90" r="10" fill="#fff"/><circle cx="80" cy="92" r="4.500" fill="#011d37"/><circle cx="124" cy="92" r="4.500" fill="#011d37"/></g><path d="M72 118q28 28 56 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg></div>`);
  add('blue', `${H(Y ? t(`${R.y} özetim`, `My ${R.y}`) : t(`${R.label} özetim`, `My ${R.label}`))}<ul class="sumr"><li><span>${t('Karakterim', 'Character')}</span><b>${R.ch[0]}</b></li><li><span>${t('Giden para', 'Spent')}</span><b class="num" id="rcT">${a(R.T)}</b></li><li><span>${t('En çok', 'Top')}</span><b>${esc(top?.[0].name || '')}</b></li><li><span>${t('Karşılığı', 'Worth')}</span><b>${b ? nOf(b.n, b.x) : ''}</b></li></ul><label class="c"><input type="checkbox" id="rcH" checked> ${t('Paylaşırken tutarı gizle', 'Hide the amount when sharing')}</label><div class="row">${btn('rcShare', t('Görsel olarak paylaş', 'Share as image'), '', 'pri')}${btn('rcAgain', t('Baştan izle', 'Watch again'))}</div>`, '', { end: 1 });
  return E;
}
let rc, rcS = [], rcI = 0, rcR, rcMv = null; // rcMv: kullanıcı hareketi elle açtıysa true
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function recap(kind) {
  rcR = recapData(kind); if (!(rcR.T > 0)) return toast(t('Özet için önce bir abonelik ekle.', 'Add a subscription first.'));
  if (!rc) {
    rc = document.createElement('dialog'); rc.id = 'recap'; rc.setAttribute('aria-label', t('Özet', 'Recap')); document.body.append(rc);
    rc.addEventListener('animationend', e => { if (e.target.classList.contains('go')) rcGo(1) });
    rc.addEventListener('keydown', e => { if (e.target.matches('input')) return; if (e.key === 'ArrowRight') rcGo(1); if (e.key === 'ArrowLeft') rcGo(-1); if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); rcPause() } });
    rc.addEventListener('close', () => { rc.innerHTML = '' }); rc.addEventListener('click', e => { if (e.target === rc) rc.close() });
  }
  rcS = scenes(rcR); rcI = 0; if (!rc.open) rc.showModal(); rcDraw();
}
function rcGo(d) { const n = rcI + d; if (n < 0 || n >= rcS.length) return; rcI = n; rcDraw() }
function rcPause(f) { if (f === undefined && calm() && !rcMv) { rcMv = true; return rcDraw() } const p = rc.classList.toggle('ps', f) || (calm() && !rcMv), b = $('.rp', rc); if (b) { b.innerHTML = p ? '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>' : '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>'; b.setAttribute('aria-label', p ? t('Oynat', 'Play') : t('Duraklat', 'Pause')) } }
function rcDraw() {
  const s = rcS[rcI], still = calm() && !rcMv;
  rc.className = 'c-' + s.c + (still ? '' : ' mv'); rc.innerHTML = `<div class="rbar">${rcS.map((x, i) => `<i class="${i < rcI ? 'dn' : ''}"><b class="${i === rcI && !still && !s.end ? 'go' : ''}" style="--t:${s.long ? 10 : 7}s"></b></i>`).join('')}</div><div class="rtop"><span>Tıkır Tıkır</span><span class="row">${s.end ? '' : '<button class="rp" data-a="rcP"></button>'}<button data-a="rcX" aria-label="${t('Kapat', 'Close')}">${I.x}</button></span></div>${s.end ? '' : `<div class="rtx" aria-live="polite">${s.top}</div><div class="rar">${s.art}</div>`}${s.end ? `<div class="rtx rend">${s.top}</div>` : ''}${still && !rcI ? btn('rcP', t('Hareketli izle', 'Play with motion'), '', 'pri mvb') : ''}<button class="tz l" data-a="rcPrev" aria-label="${t('Önceki', 'Previous')}" ${rcI ? '' : 'hidden'}>${I.left}</button><button class="tz r" data-a="rcNext" aria-label="${t('Sonraki', 'Next')}" ${s.end ? 'hidden' : ''}>${I.right}</button>`;
  rcPause(false); if (!still) countUp(rc, 1); if (s.end) $('.tz.l', rc).classList.add('nar');
}
async function rcImage(hide) { // 1080×1920 paylaşım görseli
  const R = rcR, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1920; const F = (w, z) => `${w} ${z}px Figtree, system-ui, sans-serif`;
  await Promise.all([800, 600].map(w => document.fonts.load(F(w, 60), 'İğşı₺A'))).catch(() => { });
  const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u });
  const T = (s, X, y, w, z, col, max = 920) => { x.fillStyle = col; do x.font = F(w, z); while (x.measureText(s).width > max && (z -= 2) > 20); x.fillText(s, X, y) };
  x.fillStyle = '#062b4d'; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = '#fff'; x.lineWidth = 26; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-20, 1010); x.lineTo(330, 1010); x.lineTo(510, 830); x.lineTo(790, 830); x.lineTo(1100, 520); x.stroke();
  T(R.kind === 'y' ? t(`${R.y} özetim`, `My ${R.y}`) : t(`${R.label} özetim`, `My ${R.label}`), 80, 190, 600, 56, '#c9dbe8'); T(R.ch[0], 80, 320, 800, 118, '#fff');
  T(R.say[0].replace(/<[^>]+>/g, ''), 80, 405, 600, 48, '#c9dbe8');
  const L = R.subs.slice(0, 3).map(z => z[0]), pos = [[190, 1010], [650, 830], [930, 690]];
  for (const [i, s] of L.entries()) { const [X, Y] = pos[i], r = 92, im = logo(s) && await load(logo(s)); x.save(); x.beginPath(); x.arc(X, Y, r + 16, 0, 7); x.fillStyle = i ? '#fff' : '#ffc21a'; x.fill(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.clip(); x.fillStyle = s.color; x.fillRect(X - r, Y - r, 2 * r, 2 * r); if (im) x.drawImage(im, X - r, Y - r, 2 * r, 2 * r); else { x.fillStyle = '#fff'; x.font = F(800, 90); x.textAlign = 'center'; x.fillText([...s.name][0].toLocaleUpperCase('tr'), X, Y + 32) } x.restore() }
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, 1200, 960, 520, 56); x.fill();
  const b = buys(R.T)[0]; const im = await load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 120 120">${artIn(b ? b.x.k : 'lah')}</svg>`)); x.fillStyle = '#dcefe5'; x.beginPath(); x.roundRect(620, 1240, 360, 440, 40); x.fill(); if (im) x.drawImage(im, 650, 1310, 300, 300);
  T(t('En çok', 'Top service'), 120, 1300, 600, 38, '#5a606b', 460); T(L[0]?.name || '', 120, 1362, 800, 60, '#101216', 460);
  T(hide ? t('Ödeme sayısı', 'Payments') : t('Giden para', 'Spent'), 120, 1450, 600, 38, '#5a606b', 460); T(hide ? String(R.P.length) : money0(R.T), 120, 1512, 800, 60, '#101216', 460);
  if (!hide) { T(t('Bu parayla alırdım', 'Could have bought'), 120, 1600, 600, 38, '#5a606b', 460); T(b ? nOf(b.n, b.x) : '…', 120, 1662, 800, 60, '#101216', 460) } else { T(t('En sevdiğim tür', 'Favourite category'), 120, 1600, 600, 38, '#5a606b', 460); T(catName(R.cats[0][0]), 120, 1662, 800, 60, '#101216', 460) }
  T('Tıkır Tıkır', 80, 1820, 800, 52, '#fff', 420); x.textAlign = 'right'; T(ADRES.slice(8), 1000, 1820, 600, 40, '#c9dbe8', 480); x.textAlign = 'left';
  return new Promise(r => c.toBlob(r, 'image/png'));
}
async function rcShare() { try { await out(`tikir-ozet-${rcR.label.toLocaleLowerCase('en')}.png`, await rcImage($('#rcH').checked), 'image/png', t(`Abonelik özetim hazır. Seninkini gör, ücretsiz: ${ADRES}`, `My subscription recap is ready. See yours for free: ${ADRES}`)) } catch (e) { console.error(e); toast(t('Görsel hazırlanamadı.', 'Could not create the image.')) } }
