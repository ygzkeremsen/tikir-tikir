/* Deneme Avcısı: ücretsiz denemenin ücrete dönmeden iptal edilebileceği son güvenli günü izler. app.js'ten önce yüklenir. */
// Apple, denemenin bitişinden en az 24 saat önce iptal ister; bitiş saati de bilinmediği için iki gün pay bırakılır.
const safeDay = s => D.add(due(s), -2);
const hunting = () => active().filter(s => s.trial && !s.keep).sort((a, b) => due(a) < due(b) ? -1 : 1);
function trap(s) { // k: güvenli güne, e: bitişe kalan gün
  const n = D.today(), g = safeDay(s), end = due(s), k = D.diff(n, g), e = D.diff(n, end), st = e < 0 ? 'over' : k > 2 ? 'ok' : k > 0 ? 'soon' : k === 0 ? 'now' : 'risk';
  return { g, end, k, e, st };
}
const longDay = d => fmt(d, { day: 'numeric', month: 'long', weekday: 'long' });
const trapMsg = s => { const x = trap(s), m = money(s.amount, s.cur); return {
  ok: t(`${longDay(x.g)} gününe kadar iptal et, yoksa ${m} çekilir.`, `Cancel by ${longDay(x.g)} or ${m} is charged.`),
  soon: t(`İptal için ${x.k === 1 ? 'yarın son güvenli gün' : `${x.k} gün kaldı`}, sonra ${m} çekilir.`, `${x.k} ${x.k === 1 ? 'day' : 'days'} left to cancel safely, then ${m}.`),
  now: t(`Bugün son güvenli gün. İptal etmezsen ${fmt(x.end, { day: 'numeric', month: 'long' })} günü ${m} çekilir.`, `Today is the last safe day. ${m} is charged on ${fmt(x.end, { day: 'numeric', month: 'long' })}.`),
  risk: t(`Güvenli gün geçti ama deneme ${x.e === 0 ? 'bugün' : when(x.end).toLocaleLowerCase('tr')} bitiyor. Hemen iptal etmeyi dene.`, `The safe day has passed, but the trial ends ${when(x.end).toLowerCase()}. Try to cancel now.`),
  over: t(`Deneme ${full(x.end)} günü bitti. ${m} çekildi mi?`, `The trial ended on ${full(x.end)}. Were you charged ${m}?`) }[x.st] };
function trialAlert(s) {
  const x = trap(s); if (x.k > 5) return null;
  return { s, w: x.k <= 0 ? 0 : 1, red: x.k <= 0, m: trapMsg(s), b: x.st === 'over' ? [['paid', t('Çekildi', 'Charged')], ['cancel', t('İptal etmiştim', 'I had cancelled')]] : [['cancelPage', t('İptal sayfası', 'Cancel page')], ['cancel', t('İptal ettim', 'I cancelled')]] };
}
function trapCard(s) {
  const x = trap(s), id = `data-id="${s.id}"`, n = D.today(); let st = s.since; if (st > n || st < D.add(x.end, -92)) st = n < D.add(x.end, -7) ? n : D.add(x.end, -7);
  const T = Math.max(1, D.diff(st, x.end)), at = d => Math.max(0, Math.min(100, D.diff(st, d) / T * 100)), big = { ok: t(`${x.k} gün`, `${x.k} days`), soon: t(`${x.k} gün`, `${x.k} ${x.k === 1 ? 'day' : 'days'}`), now: t('Bugün', 'Today'), risk: t('Hemen', 'Now'), over: t('Bitti', 'Over') }[x.st];
  return `<article class="trap ${x.st}"><div class="th">${mono(s, 'l')}<div class="t"><b>${esc(s.name)}</b><span class="sm mute">${t('sonra', 'then')} ${money(s.amount, s.cur)}, ${cyc(s)}</span></div><div class="tk num">${big}</div></div>
<div class="tl" role="img" aria-label="${esc(trapMsg(s))}"><i class="sf" style="width:${at(x.g)}%"></i><i class="rk" style="left:${at(x.g)}%"></i><i class="dn" style="width:${at(n)}%"></i><i class="me" style="left:${at(n)}%"></i></div><div class="tn sm"><span>${fmt(st)} ${t('başladı', 'start')}</span><span><b>${fmt(x.g)}</b> ${t('son güvenli gün', 'last safe day')}</span><span>${fmt(x.end)} ${t('ücret', 'charge')}</span></div>
<p>${trapMsg(s)}</p><div class="row">${btn('cancelPage', t('İptal sayfasını aç', 'Open cancel page'), id, 'pri s')}${btn('cancel', t('İptal ettim', 'I cancelled'), id, 's')}${x.st === 'over' ? btn('paid', t('Ücret çekildi', 'I was charged'), id, 's') : btn('icsT', t('Takvime ekle', 'Add to calendar'), id, 's') + btn('keepT', t('Devam edeceğim', 'I will keep it'), id, 's')}</div></article>`;
}
function trialView() {
  const L = hunting(), K = active().filter(s => s.trial && s.keep), C = S.subs.filter(s => s.caught).sort((a, b) => a.caught < b.caught ? 1 : -1), P = active().filter(s => s.slip), y = sum(L, s => monthly(s) * 12), f = L[0], x = f && trap(f);
  const H = f ? [t(`${esc(f.name)} için son güvenli gün`, `Last safe day for ${esc(f.name)}`), x.st === 'over' ? t('Geçti', 'Passed') : x.k < 0 ? t(x.k === -1 ? 'Dün geçti' : 'Geçti', 'Passed') : x.k === 0 ? t('Bugün', 'Today') : fmt(x.g, { day: 'numeric', month: 'long' }), t(`Hepsi ücrete dönerse yılda ${money0(y)} gider.`, `If all of them convert, that is ${money0(y)} a year.`)] : [t('Şu an peşinde olduğum deneme yok', 'No trials to watch right now'), t('Rahatsın', 'All clear'), t('Ücretsiz deneme başlatınca ekle, unutmana izin vermem.', 'Add a free trial when you start one and I will not let you forget.')];
  return head(t('Deneme Avcısı', 'Trial Hunter'), btn('trialAdd', I.plus + t('Deneme ekle', 'Add a trial'), '', 'pri')) + `<div class="save${f && x.k <= 0 ? ' no pay' : ''}"><div><p>${H[0]}</p><div class="big num">${H[1]}</div><p>${H[2]}</p></div></div>${P.map(s => `<div class="alert"><span><b>${esc(s.name)}</b> ${t(`denemesi bitti, ${fmt(s.slip, { day: 'numeric', month: 'long' })} günü ${money(s.amount, s.cur)} ödemesi başladı.`, `trial ended and ${money(s.amount, s.cur)} started on ${fmt(s.slip, { day: 'numeric', month: 'long' })}.`)}</span><span class="row">${btn('keepT', t('Devam edeceğim', 'I will keep it'), `data-id="${s.id}"`, 's')}${btn('cancel', t('İptal ettim', 'I cancelled'), `data-id="${s.id}"`, 's')}</span></div>`).join('')}
${L.length ? `<div class="traps">${L.map(trapCard).join('')}</div>` : ''}<div class="two" style="margin-top:20px"><section><h2>${t('Av defteri', 'Caught in time')}</h2>${C.length ? `<p>${t(`<b>${C.length}</b> denemeyi zamanında yakaladın, yılda <b class="num">${money0(sum(C, s => monthly(s) * 12))}</b> cebinde.`, `You caught <b>${C.length}</b> in time and keep <b class="num">${money0(sum(C, s => monthly(s) * 12))}</b> a year.`)}</p>${C.slice(0, 12).map(s => item(s, t(`${fmt(s.caught, { day: 'numeric', month: 'long' })} günü iptal ettin`, `Cancelled on ${fmt(s.caught, { day: 'numeric', month: 'long' })}`), money0(monthly(s) * 12), t('yılda', 'a year'))).join('')}` : `<p class="mute">${t('Bir denemeyi ücrete dönmeden iptal edince burada görünür.', 'Trials you cancel before they charge show up here.')}</p>`}${K.length ? `<div class="sec"><h2>${t('Bilerek devam ettiklerin', 'Keeping on purpose')}</h2>${K.map(s => item(s, t(`${full(due(s))} günü ücretli olacak`, `Becomes paid on ${full(due(s))}`), money(s.amount, s.cur))).join('')}</div>` : ''}</section>
<section><h2>${t('Tuzağa düşmemek için', 'Avoid the trap')}</h2><ul class="tips"><li>${t('<b>Neden iki gün önce?</b> Apple, denemeyi bitişinden en az 24 saat önce iptal etmeni ister. Bitiş saatini bilemediğim için bir gün daha pay bırakıyorum.', '<b>Why two days early?</b> Apple asks you to cancel at least 24 hours before the end. The exact hour is unknown, so I add one more day.')}</li><li>${t('<b>Uygulamayı silmek iptal etmez.</b> Aboneliği mağazadan ya da hizmetin sitesinden kapatman gerekir.', '<b>Deleting the app does not cancel.</b> End it in the store or on the service’s site.')}</li><li>${t('<b>Erişim hemen kapanabilir.</b> Bazı hizmetler iptal edince denemeyi o an bitirir, iptal ekranındaki tarihe bak.', '<b>Access may stop at once.</b> Some services end the trial when you cancel, so check the date on the cancel screen.')}</li></ul></section></div>`;
}
const trialBox = () => `<div class="note tb" id="tb" hidden><b class="sm">${t('Bugün başladıysa süresi', 'If it starts today, length')}</b><div class="chips wrap">${[3, 7, 14, 30, 60, 90].map(d => `<button type="button" class="chip" data-a="trDay" data-v="${d}">${t(`${d} gün`, `${d} days`)}</button>`).join('')}</div><p id="tw"></p></div>`;
function trialFx(f) { // formdaki canlı özet
  const on = f.trial.checked; $('#tb').hidden = !on; if (!on) return; const e = f.next.value, n = D.today(), a = kr(parseNum(f.amount.value) * (parseInt(f.adet.value) || 1));
  $$('[data-a=trDay]', f).forEach(b => b.setAttribute('aria-pressed', D.add(n, +b.dataset.v) === e)); if (!isDay(e)) return $('#tw').textContent = t('Denemenin bittiği günü “Sonraki ödeme” alanına yaz.', 'Set the day the trial ends as the next payment.');
  const g = D.add(e, -2), m = a > 0 ? money(a, f.cur.value) : t('ücret', 'the fee');
  $('#tw').innerHTML = g < n ? t(`Deneme <b>${full(e)}</b> günü bitiyor, güvenli iptal günü geçmiş. Vazgeçeceksen hemen iptal et.`, `The trial ends on <b>${full(e)}</b> and the safe day has passed. Cancel now if you do not want it.`) : t(`Son güvenli iptal günü <b>${longDay(g)}</b>. ${fmt(e, { day: 'numeric', month: 'long' })} günü ${m} çekilir.`, `Last safe day to cancel is <b>${longDay(g)}</b>. On ${fmt(e, { day: 'numeric', month: 'long' })}, ${m} is charged.`);
}
const trd = o => ui.tr ? { anchor: D.add(D.today(), 7), ...o, trial: true } : o;
const TA = {
  trialAdd: () => { ui.cat2 = ''; ui.tr = true; addSheet(); $('#sheetTitle').textContent = t('Hangi denemeyi başlattın?', 'Which trial did you start?') },
  trDay: e => { $('#ef').next.value = D.add(D.today(), +e.dataset.v); fx() },
  keepT: (e, s) => change(() => { if (s.trial) s.keep = true; s.slip = null }, t(`${s.name} için bir daha uyarmam.`, `No more trial alerts for ${s.name}.`)),
  icsT: (e, s) => out('tikir-iptal-' + norm(s.name).replace(/[^a-z0-9]+/g, '-') + '.ics', ics([s], 1), 'text/calendar')
};
