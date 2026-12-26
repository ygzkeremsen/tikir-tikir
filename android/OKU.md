# Tıkır Tıkır Android

- Ekranlar üst klasördeki web dosyalarından gelir. Web tarafında değişiklik yapınca uygulamayı yeniden derlemek yeterli.
- Dış kütüphane yok. Android Studio ile bu klasörü açıp çalıştırabilirsin.
- Derleme çıktısı: `C:\Users\<ad>\tikir-derleme\app\outputs`
  - `apk/debug/app-debug.apk`: deneme sürümü
  - `bundle/release/app-release.aab`: Google Play paketi (imzalanmadan yüklenemez)
- Her yeni Play sürümünde `app/build.gradle` içindeki `versionCode` artırılır.
- Giriş dönüş adresi `tikirtikir://giris`, Supabase Redirect URLs listesinde olmalı.
- İmza anahtarını kaybetme ve kimseyle paylaşma.
- Yayından önce lint denetimi çalıştırılmalı; ilk derlemede bu adım atlandı, araç bilgisayarda yoktu.
