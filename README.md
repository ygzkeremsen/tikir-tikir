<p align="center"><img src="logo.png" width="120" alt="Tıkır Tıkır logosu"></p>

# Tıkır Tıkır

**Ödemelerin tıkırında, paran cebinde.**

Aboneliklerini tek yerden takip eden ücretsiz uygulama. Tüm özellikler herkese açık, ücretli sürüm yok.

**Canlı:** https://tikirtikir.pages.dev

## Neler var

- Hazır logolu abonelik kataloğu ve ülkeye göre plan fiyatları
- **Deneme Avcısı:** ücretsiz denemeler paralı olmadan haber verir
- **Zam haberi:** planının fiyatı değişince haber verir, tek dokunuşla günceller
- Kurtardığın para sayacı ve hedefler
- Maaş gününe göre ödeme görünümü ve yıl özeti
- Google ya da e-posta ile giriş, cihazlar arası eşitleme
- Uygulama kapalıyken hatırlatma, ana ekran widget'ı (Android ve iPhone uygulaması)
- İnternetsiz çalışma, Türkçe ve İngilizce, açık ve koyu tema

## Çalıştırma

Kurulum ve derleme adımı yok, kütüphane gerekmez. Python yeterli:

```
python -m http.server 8791 --bind 127.0.0.1
```

Sonra http://localhost:8791/ adresini aç. Windows'ta `Baslat.bat` aynı işi yapar.

## Yapı

| Yer | İçerik |
|---|---|
| `index.html`, `app.js`, `style.css` | Uygulamanın kendisi |
| `ozet.js`, `deneme.js`, `gorsel.js` | Özetler, Deneme Avcısı, fotoğraf denetimi |
| `hesap.js`, `esitle.js` | Giriş ve eşitleme (Supabase) |
| `katalog.js`, `fiyatlar.js`, `ulke-fiyat.js`, `logolar/` | Katalog, fiyatlar ve logolar |
| `yonetim.html`, `yonetim.js` | Yönetim paneli |
| `sunucu.sql`, `yonetim.sql`, `bildirim.sql`, `zam.sql`, `yedek.sql` | Veritabanı tabloları ve yetkiler |
| `bildirim.js`, `sunucu/bildirim-gonder.ts` | Uygulama kapalıyken bildirim |
| `android/` | Android uygulaması ([notlar](android/OKU.md)) |

Kendi sunucunu bağlamak ve yayınlamak için: [GIRIS-KURULUM.md](GIRIS-KURULUM.md)

## Haklar

© 2026 sensoftware (Yağız Kerem Şen). Tüm hakları saklıdır.

Marka adları ve logolar kendi sahiplerine aittir, yalnızca abonelikleri tanıtmak için kullanılır.
