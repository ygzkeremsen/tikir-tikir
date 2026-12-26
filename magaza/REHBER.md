# Mağaza yayın rehberi

## Android (Google Play)

Hazır olanlar: imzalı paket (`magaza/android/TikirTikir-1.0.0.aab`, yalnızca bu bilgisayarda), metinler, görseller, form cevapları.

1. https://play.google.com/console adresinde geliştirici hesabı aç. Bir kez 25 dolar ödenir, kimlik doğrulanır. Geliştirici adı: sensoftware
2. **Uygulama oluştur** de, `android/magaza-metni.md` içindeki metinleri ve görselleri gir.
3. **Uygulama içeriği** formlarını `android/form-cevaplari.md` ile doldur.
4. **Test, Kapalı test** bölümünde yeni sürüm oluştur, `.aab` dosyasını yükle. Play uygulama imzalamayı kabul et.
5. En az 12 kişinin Gmail adresini ekle, bağlantıyı gönder. Kişisel hesaplarda 12 kişinin 14 gün kesintisiz testte kalması gerekiyor.
6. 14 gün dolunca **Üretime erişim için başvur**.

Test başlamadan önce e-posta gönderimi (SMTP) bağlanmalı. Supabase'in kendi gönderimi saatte birkaç e-postayla sınırlı, 12 kişi aynı anda kayıt olursa onay e-postaları gitmez.

### İmza anahtarı

`android/tikirtikir-yukleme.jks` ve `android/keystore.properties` dosyaları bu uygulamayı güncelleyebilmenin anahtarı. GitHub'a yüklenmezler. İkisini bir USB belleğe de kopyala, kimseyle paylaşma.

### Sonraki sürümler

`android/app/build.gradle` içinde `versionCode` bir artırılır, `gradle bundleRelease` çalıştırılır, çıkan `.aab` yüklenir.

## iPhone (App Store)

Kod hazır, her değişiklikte GitHub'ın Mac'inde kendiliğinden derleniyor. Mac almana gerek yok. Yıllık 99 dolarlık Apple üyeliği olmadan mağazaya çıkmaz; karar verene kadar burada durabilir.

Karar verince:

1. https://developer.apple.com/programs adresinden üye ol.
2. Developer hesabında iki kimlik oluştur: `com.tikirtikir.app` ve `com.tikirtikir.app.widget`. İkisine de `group.com.tikirtikir.app` uygulama grubunu ekle.
3. App Store Connect'te uygulamayı oluştur, `ios/magaza-metni.md` ve `ios/form-cevaplari.md` ile doldur.
4. App Store Connect, Kullanıcılar ve Erişim, Entegrasyonlar bölümünden "Admin" yetkili bir API anahtarı al.
5. GitHub deposunda Settings, Secrets and variables, Actions bölümüne dört gizli değer ekle: `APPLE_TAKIM`, `APPLE_ANAHTAR_NO`, `APPLE_YAYINCI_NO`, `APPLE_ANAHTAR` (indirdiğin .p8 dosyasının içeriği). Bunları kimseye gönderme.
6. Actions, **iPhone mağazaya yükle**, Run workflow. Paket App Store Connect'e düşer.

6\. adımdaki yükleme, Apple hesabı olmadığı için henüz denenmedi.

## Görselleri yenilemek

`python magaza/kaynak/gorsel-uret.py <ham görüntü klasörü> android` (ya da `ios`). Ham iPhone görüntüleri GitHub Actions'taki **iPhone derleme** çalışmasından iner.
