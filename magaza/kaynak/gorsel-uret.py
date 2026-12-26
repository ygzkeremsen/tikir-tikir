"""Mağaza görsellerini üretir. Kullanım: python gorsel-uret.py <ham görüntü klasörü> <android|ios>
Ham dosya adları: tr-light-home.png, en-light-radar.png gibi. Chrome gerekir."""
import sys, subprocess, tempfile, shutil
from pathlib import Path
from PIL import Image
KOK = Path(__file__).resolve().parents[2]; ham = Path(sys.argv[1]).resolve(); tur = sys.argv[2]
W, H = (1080, 1920) if tur == 'android' else (1320, 2868)
CHROME = next(p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe') if Path(p).exists())
LACI, NANE, SARI, YESIL = ('#062b4d', '#fff'), ('#8ee8bb', '#06223c'), ('#ffc21a', '#1c1600'), ('#0a7346', '#fff')
KARE = [('light-home', LACI, 'Hangi ödeme sırada, bir bakışta', 'See what is due next, at a glance'),
        ('light-trials', SARI, 'Denemeler ücrete dönmeden iptal et', 'Cancel trials before they charge you'),
        ('light-radar', NANE, 'Bırakırsan yılda ne kalacağını gör', 'See what a year without it saves'),
        ('light-goal', YESIL, 'İptal ettikçe hedefin dolsun', 'Every cancellation fills your goal'),
        ('light-list', NANE, 'Tüm aboneliklerin tek listede', 'All your subscriptions in one list'),
        ('light-cal', SARI, 'Hangi gün ne çekilecek, takvimde', 'Every charge on your calendar'),
        ('dark-home', LACI, 'Koyu temada da tıkır tıkır', 'Looks just as good in the dark')]
font = f"@font-face{{font-family:F;src:url('{(KOK/'figtree-latin-ext.woff2').as_uri()}');font-weight:300 900;unicode-range:U+0100-02AF,U+20A0-20C0}}@font-face{{font-family:F;src:url('{(KOK/'figtree-latin.woff2').as_uri()}');font-weight:300 900}}"
def cek(html, w, h, cikti):
    g = Path(tempfile.mkdtemp()); (g/'s.html').write_text('<!DOCTYPE html><meta charset="utf-8"><style>' + font + '*{margin:0;box-sizing:border-box}body{width:%dpx;height:%dpx;overflow:hidden;font-family:F}' % (w, h) + html, encoding='utf-8')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files', f'--user-data-dir={g/"p"}', f'--window-size={w},{h}', '--virtual-time-budget=2500', f'--screenshot={g/"o.png"}', (g/'s.html').as_uri()], check=True, capture_output=True, timeout=60)
    cikti.parent.mkdir(parents=True, exist_ok=True); Image.open(g/'o.png').convert('RGB').crop((0, 0, w, h)).save(cikti, optimize=True); shutil.rmtree(g, ignore_errors=True)
def kareler():
    for d in ('tr', 'en'):
        for i, (ad, (zemin, yazi), tr, en) in enumerate(KARE, 1):
            f = ham/f'{d}-{ad}.png'
            if not f.exists(): print('eksik', f.name); continue
            iw = round(W * .83); yield (f"body{{background:{zemin};color:{yazi}}}h1{{font-size:{round(W*.083)}px;line-height:1.08;letter-spacing:-.03em;font-weight:800;padding:{round(H*.045)}px {round(W*.085)}px 0;height:{round(H*.185)}px;text-wrap:balance}}img{{display:block;width:{iw}px;margin:0 auto;border-radius:{round(W*.065)}px;border:{round(W*.012)}px solid #0b0f14;box-shadow:0 {round(W*.02)}px {round(W*.06)}px #0005}}</style><h1>{tr if d == 'tr' else en}</h1><img src=\"{f.as_uri()}\">", W, H, KOK/'magaza'/tur/d/f'{i}.png')
def isler():
    yield from kareler()
    if tur == 'android':
        for d, s in (('tr', 'Ödemelerin tıkırında, paran cebinde'), ('en', 'Payments on track, cash in hand')):
            yield (f"body{{background:#062b4d;color:#fff;position:relative}}svg{{position:absolute;inset:0}}img{{position:absolute;left:70px;top:102px;width:296px}}div{{position:absolute;left:404px;top:142px}}h1{{font-size:104px;font-weight:800;letter-spacing:-.045em;line-height:1}}p{{font-size:34px;font-weight:500;white-space:nowrap;margin-top:18px;color:#8ee8bb}}</style><svg width=1024 height=500 fill=none stroke=#0d4470 stroke-width=16 stroke-linejoin=round><path d='M-20 440H400L470 350H700L770 440H1060'/></svg><img src=\"{(KOK/'icon-512.png').as_uri()}\"><div><h1>Tıkır Tıkır</h1><p>{s}</p></div>", 1024, 500, KOK/'magaza/android'/d/'ozellik-gorseli.png')
        Image.open(KOK/'icon-maskable-512.png').convert('RGBA').save(KOK/'magaza/android/simge-512.png')
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as h: list(h.map(lambda x: cek(*x), isler()))
print('tamam')
