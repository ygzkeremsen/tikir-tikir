/* Ülkeler: bayrak, para birimi, telefon kodu. Yalnızca plan fiyatları toplanmış ülkeler listelenir. */
const COUNTRIES = {
  TR: ['Türkiye', 'Türkiye', 'TRY', 90], DE: ['Almanya', 'Germany', 'EUR', 49], US: ['Amerika Birleşik Devletleri', 'United States', 'USD', 1], AU: ['Avustralya', 'Australia', 'AUD', 61], AT: ['Avusturya', 'Austria', 'EUR', 43], AZ: ['Azerbaycan', 'Azerbaijan', 'AZN', 994],
  BE: ['Belçika', 'Belgium', 'EUR', 32], GB: ['Birleşik Krallık', 'United Kingdom', 'GBP', 44], FR: ['Fransa', 'France', 'EUR', 33], NL: ['Hollanda', 'Netherlands', 'EUR', 31], IE: ['İrlanda', 'Ireland', 'EUR', 353], ES: ['İspanya', 'Spain', 'EUR', 34],
  SE: ['İsveç', 'Sweden', 'SEK', 46], CH: ['İsviçre', 'Switzerland', 'CHF', 41], IT: ['İtalya', 'Italy', 'EUR', 39], CA: ['Kanada', 'Canada', 'CAD', 1], PL: ['Polonya', 'Poland', 'PLN', 48]
};
const CURN = { TRY: ['Türk lirası', 'Turkish lira'], USD: ['ABD doları', 'US dollar'], EUR: ['Euro', 'Euro'], GBP: ['İngiliz sterlini', 'British pound'], CHF: ['İsviçre frangı', 'Swiss franc'], CAD: ['Kanada doları', 'Canadian dollar'], AUD: ['Avustralya doları', 'Australian dollar'], JPY: ['Japon yeni', 'Japanese yen'], AZN: ['Azerbaycan manatı', 'Azerbaijani manat'], SAR: ['Suudi riyali', 'Saudi riyal'], AED: ['BAE dirhemi', 'UAE dirham'], RUB: ['Rus rublesi', 'Russian ruble'], SEK: ['İsveç kronu', 'Swedish krona'], PLN: ['Polonya zlotisi', 'Polish zloty'] };
const cname = c => COUNTRIES[c][S.set.lang === 'en' ? 1 : 0], curName = c => `${CURN[c][S.set.lang === 'en' ? 1 : 0]} (${c})`;
const FLAGS = (() => { // 60×40
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, H = (...c) => c.map((f, i) => R(0, i * 40 / c.length, 60, 40 / c.length + .2, f)).join(''), V = (...c) => c.map((f, i) => R(i * 60 / c.length, 0, 60 / c.length + .2, 40, f)).join('');
  const star = (x, y, r, n, f, k = .4, a = -90) => `<path fill="${f}" d="M${Array.from({ length: n * 2 }, (_, i) => { const q = (a + i * 180 / n) * Math.PI / 180, z = i % 2 ? r * k : r; return (x + z * Math.cos(q)).toFixed(2) + ' ' + (y + z * Math.sin(q)).toFixed(2) }).join('L')}Z"/>`;
  const moon = (x, y, r, bg, f = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x + r * .25}" cy="${y}" r="${r * .8}" fill="${bg}"/>`;
  const jack = R(0, 0, 60, 40, '#012169') + '<path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l30 20M60 40L30 20M60 0L30 20M0 40l30-20" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="7.500"/>';
  return {
    TR: R(0, 0, 60, 40, '#e30a17') + moon(22, 20, 10, '#e30a17') + star(36.5, 20, 5, 5, '#fff', .38, 180), DE: H('#111', '#d00', '#ffce00'), FR: V('#0055a4', '#fff', '#ef4135'), IT: V('#009246', '#fff', '#ce2b37'), IE: V('#169b62', '#fff', '#ff883e'), BE: V('#111', '#fae042', '#ed2939'), NL: H('#ae1c28', '#fff', '#21468b'), AT: H('#ed2939', '#fff', '#ed2939'), PL: H('#fff', '#dc143c'),
    ES: R(0, 0, 60, 40, '#aa151b') + R(0, 10, 60, 20, '#f1bf00') + R(13, 15, 8, 10, '#aa151b') + R(15, 12.5, 4, 2.5, '#aa151b') + R(10.5, 15, 1.5, 10, '#c9ccd3') + R(22, 15, 1.5, 10, '#c9ccd3'), SE: R(0, 0, 60, 40, '#006aa7') + R(17, 0, 8, 40, '#fecc00') + R(0, 16, 60, 8, '#fecc00'), CH: R(0, 0, 60, 40, '#da291c') + R(26, 8, 8, 24, '#fff') + R(18, 16, 24, 8, '#fff'),
    AZ: H('#00b5e2', '#ef3340', '#509e2f') + moon(28, 20, 5.4, '#ef3340') + star(35, 20, 3.4, 8, '#fff', .5), GB: jack,
    US: H(...Array.from({ length: 13 }, (_, i) => i % 2 ? '#fff' : '#b22234')) + R(0, 0, 26, 21.6, '#3c3b6e') + Array.from({ length: 23 }, (_, i) => { const r = Math.floor(i / 9) * 2 + (i % 9 > 4 ? 1 : 0), c = i % 9 > 4 ? i % 9 - 5 : i % 9; return star(3 + c * 5 + (r % 2) * 2.5, 2.8 + r * 4, 1.6, 5, '#fff') }).join(''),
    AU: R(0, 0, 60, 40, '#012169') + `<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">${jack}</svg>` + star(15, 30, 5, 7, '#fff', .5) + [[45, 33, 3], [45, 7, 3], [38, 18, 3], [52, 15, 3], [48.5, 22, 1.7]].map(([x, y, r]) => star(x, y, r, 7, '#fff', .5)).join(''),
    CA: R(0, 0, 60, 40, '#d80621') + R(15, 0, 30, 40, '#fff') + '<path fill="#d80621" d="M30 6l3 5.500 3-1.500-1.500 7.500 4-4 1 2.500 4.500-.8-1.600 4.300 2.100 1.200-7 5.800.9 2.700-7.600-1 .3 6.300h-2.200l.3-6.300-7.600 1 .9-2.700-7-5.800 2.100-1.200-1.600-4.300 4.500.8 1-2.500 4 4L24 10l3 1.500z"/>'
  };
})();
const flag = (c, k = '') => `<svg class="flag ${k}" viewBox="0 0 60 40" aria-hidden="true">${FLAGS[c] || ''}</svg>`;
// Yalnızca Türkiye'de satılanlar; başka ülke seçilince katalogda gösterilmez.
const TR_ONLY = new Set(('TOD|Exxen|Gain|tabii|S Sport Plus|Tivibu GO|TV+|D-Smart GO|Digiturk|D-Smart|Filmbox+|fizy|Muud|BluTV Kids|Podbee|Turkcell lifebox|GameTek|Game+|Natro|Turhost|İsimtescil|Logo İşbaşı|Paraşüt|KolayBi|Hepsiburada Premium|Trendyol Plus|Getir|Yemeksepeti Club|Migros Money|n11|Çiçeksepeti|Tıkla Gelsin|Kahve Dünyası|Dergilik|Oksijen|Cumhuriyet|BirGün|Aposto|Fayn|Kunduz|Raunt|Morpa Kampüs|Okulistik|Tonguç|Doping Hafıza|MACFit|Mars Athletic|Hiwell|Turkcell|Vodafone|Türk Telekom|Superonline|TurkNet|Millenicom|Kablonet|Türk Telekom İnternet|Vodafone Net|D-Smart Net|Bimcell|Pttcell|Teknosacell|Netspeed|Tivibu|Pronet|LÖSEV|TEMA|Kızılay|Akut|BES|DASK|SGK/Bağ-Kur|Anadolu Sigorta|AgeSA|Fintables|İstanbulkart Mavi|Ankarakart|İzmirim Kart|Bursakart|Antalyakart|Eskart|Elkart|Samkart|Kentkart|HGS|MOOV|TikTak|YOYO|Martı|BinBin|Hop|Trugo|ZES|Eşarj').split('|'));
const inCountry = n => S.set.ctry === 'TR' || !TR_ONLY.has(n);
// Seçilen ülkenin planları, hep kullanıcının para biriminde: [plan, tutar, dönem, para birimi, kaynak, asıl para birimi (çevrildiyse)]
function plansOf(n) {
  const c = S.set.ctry, own = COUNTRIES[c][2], b = S.set.base, L = ((c === 'TR' ? PRICES : ULKE_FIYAT[c] || {})[n] || []).map(p => [p[0], zamFiyat(n, p, p[3] || own), p[2] || '', p[3] || own, p[4] || '']), same = L.filter(p => p[3] === b);
  return same.length ? same : L.map(p => [p[0], Math.round(conv(p[1], p[3]) * 100) / 100, p[2], b, p[4], p[3]]);
}
// Plan adları kayıtta Türkçe durur (eşleştirme bozulmasın), İngilizce ekranda çevrilerek gösterilir.
const PLAN_EN = { 'Reklamsız videolu': 'Ad-free video', 'Bireysel': 'Individual', 'Reklamlı': 'With ads', 'reklamlı': 'with ads', 'Reklamsız': 'Ad-free', 'reklamsız': 'ad-free', 'Standart': 'Standard', 'Temel': 'Basic', 'Aile': 'Family', 'Öğrenci': 'Student', 'Gelişmiş': 'Advanced', 'Eğlence': 'Entertainment', 'Spor': 'Sports', 'Sınırsız': 'Unlimited', 'Aylık': 'Monthly', 'Yıllık': 'Yearly', 'Özel': 'Private', 'Üye': 'Member', 'hesap': 'accounts', 'kişi': 'people', 'Kişisel': 'Personal' };
const PLAN_RE = new RegExp(`(?<!\\p{L})(${Object.keys(PLAN_EN).join('|')})(?!\\p{L})`, 'gu'), planAd = p => S.set.lang === 'en' ? String(p || '').replace(PLAN_RE, x => PLAN_EN[x]) : p;
function pickCountry(cur, done) { // bayraklı ülke listesi
  const d = document.createElement('dialog'); d.className = 'cpick'; const row = q => { const k = norm(q).trim(); return Object.keys(COUNTRIES).sort((a, b) => a === 'TR' ? -1 : b === 'TR' ? 1 : cname(a).localeCompare(cname(b), loc())).filter(c => !k || norm(COUNTRIES[c].join(' ') + ' ' + c).includes(k)).map(c => `<button type="button" class="li" data-c="${c}" aria-pressed="${c === cur}">${flag(c, 'l')}<b class="t">${cname(c)}</b><span class="mute">${COUNTRIES[c][2]}</span></button>`).join('') || `<p class="mute" style="padding:14px 0">${t('Bu ülkenin fiyatları henüz yok. Yaşadığın yere en yakın ülkeyi seçip para birimini değiştirebilirsin.', 'No prices for this country yet. Pick the closest one and change the currency.')}</p>` };
  d.innerHTML = `<div class="sh"><h2>${t('Ülkeni seç', 'Choose your country')}</h2><button type="button" class="close" aria-label="${t('Kapat', 'Close')}">${I.x}</button></div><div class="sb"><input type="search" placeholder="${t('Ülke ara', 'Search countries')}" aria-label="${t('Ülke ara', 'Search countries')}" autocomplete="off"><div class="clist">${row('')}</div></div>`;
  document.body.append(d); d.showModal(); d.onclose = () => d.remove(); $('input', d).oninput = e => $(".clist", d).innerHTML = row(e.target.value);
  d.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { d.close(); done(b.dataset.c) } else if (e.target === d || e.target.closest('.close')) d.close() };
}
// Kayıtta önerilen şehirler. Listede olmayan da yazılabilir.
const CITIES = {
  TR: 'Adana|Adıyaman|Afyonkarahisar|Ağrı|Aksaray|Amasya|Ankara|Antalya|Ardahan|Artvin|Aydın|Balıkesir|Bartın|Batman|Bayburt|Bilecik|Bingöl|Bitlis|Bolu|Burdur|Bursa|Çanakkale|Çankırı|Çorum|Denizli|Diyarbakır|Düzce|Edirne|Elazığ|Erzincan|Erzurum|Eskişehir|Gaziantep|Giresun|Gümüşhane|Hakkari|Hatay|Iğdır|Isparta|İstanbul|İzmir|Kahramanmaraş|Karabük|Karaman|Kars|Kastamonu|Kayseri|Kırıkkale|Kırklareli|Kırşehir|Kilis|Kocaeli|Konya|Kütahya|Malatya|Manisa|Mardin|Mersin|Muğla|Muş|Nevşehir|Niğde|Ordu|Osmaniye|Rize|Sakarya|Samsun|Siirt|Sinop|Sivas|Şanlıurfa|Şırnak|Tekirdağ|Tokat|Trabzon|Tunceli|Uşak|Van|Yalova|Yozgat|Zonguldak',
  DE: 'Berlin|Hamburg|München|Köln|Frankfurt am Main|Stuttgart|Düsseldorf|Leipzig|Dortmund|Essen|Bremen|Dresden|Hannover|Nürnberg|Duisburg|Mannheim',
  US: 'New York|Los Angeles|Chicago|Houston|Phoenix|Philadelphia|San Antonio|San Diego|Dallas|Austin|San Francisco|Seattle|Boston|Miami|Washington',
  AU: 'Sydney|Melbourne|Brisbane|Perth|Adelaide|Canberra|Gold Coast|Hobart|Darwin',
  AT: 'Wien|Graz|Linz|Salzburg|Innsbruck|Klagenfurt|Villach|Wels|St. Pölten|Bregenz',
  AZ: 'Bakı|Gəncə|Sumqayıt|Mingəçevir|Naxçıvan|Lənkəran|Şəki|Şirvan|Yevlax|Quba',
  BE: 'Bruxelles|Antwerpen|Gent|Charleroi|Liège|Brugge|Namur|Leuven|Mons|Mechelen',
  GB: 'London|Birmingham|Manchester|Leeds|Glasgow|Liverpool|Sheffield|Edinburgh|Bristol|Cardiff|Leicester|Belfast',
  FR: 'Paris|Marseille|Lyon|Toulouse|Nice|Nantes|Montpellier|Strasbourg|Bordeaux|Lille|Rennes|Grenoble',
  NL: 'Amsterdam|Rotterdam|Den Haag|Utrecht|Eindhoven|Groningen|Tilburg|Almere|Breda|Nijmegen',
  IE: 'Dublin|Cork|Limerick|Galway|Waterford|Drogheda|Dundalk|Kilkenny',
  ES: 'Madrid|Barcelona|Valencia|Sevilla|Zaragoza|Málaga|Murcia|Palma|Bilbao|Alicante|Granada',
  SE: 'Stockholm|Göteborg|Malmö|Uppsala|Västerås|Örebro|Linköping|Helsingborg|Norrköping|Umeå',
  CH: 'Zürich|Genève|Basel|Lausanne|Bern|Winterthur|Luzern|St. Gallen|Lugano|Biel',
  IT: 'Roma|Milano|Napoli|Torino|Palermo|Genova|Bologna|Firenze|Bari|Catania|Venezia|Verona',
  CA: 'Toronto|Montréal|Vancouver|Calgary|Edmonton|Ottawa|Winnipeg|Québec|Hamilton|Halifax',
  PL: 'Warszawa|Kraków|Łódź|Wrocław|Poznań|Gdańsk|Szczecin|Bydgoszcz|Lublin|Katowice'
};
const cityOpts = c => CITIES[c].split('|').map(x => `<option value="${x}">`).join('');
