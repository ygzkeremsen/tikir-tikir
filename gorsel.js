/* Kayıt fotoğrafı denetimi: uygunsuz (+18) görsel kabul edilmez. Görsel cihazdan çıkmaz; yalnızca denetim
   dosyaları (sürümü ve özeti sabit, yaklaşık 6 MB) ilk fotoğrafta bir kez indirilir. */
const GOZ = { p: null, yol: 'https://cdn.jsdelivr.net/npm/nsfwjs@4.2.1/dist/', d: [
  ['cjs/models/mobilenet_v2/model.min.js', 'sha384-SDNCNeYT2W5Zmp1ErBnoIg1ZPnnU10prWvyrBBQ2UurkZNvKLHLPJfszwz9SHgr2'],
  ['cjs/models/mobilenet_v2/group1-shard1of1.min.js', 'sha384-wD1nPXVWFMmz83BpZ7oJs+RbcZu7B7IdM4sltSMKGXZWqopN+y62ohchPC2Logj8'],
  ['browser/nsfwjs.min.js', 'sha384-X0bAq0XJRwVKAYLtjgRmKfk0w1/l9A1KDqj5PkR5UUk60UzcUv05usH2uyL5oaJq']] };
const gozAc = () => GOZ.p ||= Promise.all(GOZ.d.map(([f, h]) => lib(GOZ.yol + f, h))).then(() => nsfwjs.load('MobileNetV2')).catch(e => { GOZ.p = null; throw e });
const puan = l => Object.fromEntries(l.map(x => [x.className, x.probability]));
const uygunsuz = p => p.Porn + p.Hentai >= .5 || p.Sexy >= .8 || p.Porn + p.Hentai + p.Sexy >= .85;
async function gorselUygun(b) { // hem kaydedilecek kare hem görselin tamamı bakılır
  const m = await gozAc(), z = Math.min(b.width, b.height), kare = (...k) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 224; x.fillStyle = '#fff'; x.fillRect(0, 0, 224, 224); x.imageSmoothingQuality = 'high'; x.drawImage(b, ...k, 0, 0, 224, 224); return c };
  for (const c of [kare((b.width - z) / 2, (b.height - z) / 2, z, z), ...(b.width === b.height ? [] : [kare(0, 0, b.width, b.height)])]) if (uygunsuz(puan(await m.classify(c)))) return false; return true;
}
