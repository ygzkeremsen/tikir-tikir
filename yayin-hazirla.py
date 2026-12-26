"""Yalnızca yayına gidecek dosyaları tikir-yayin.zip içinde toplar."""
import zipfile, pathlib
K = pathlib.Path(__file__).parent
D = ['*.js', '*.css', '*.woff2', '*.png', 'manifest.webmanifest', 'index.html', 'gizlilik.html', 'hesap-sil.html', 'yonetim.html', 'logolar/*.webp', 'logolar/*.png', 'logolar/*.svg']
B = """/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: frame-ancestors 'none'
/yonetim
  X-Robots-Tag: noindex
/sw.js
  Cache-Control: no-cache
"""
with zipfile.ZipFile(K / 'tikir-yayin.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted({f for d in D for f in K.glob(d)}): z.write(f, f.relative_to(K).as_posix())
    z.writestr('_headers', B)
    print(len(z.namelist()), 'dosya')
