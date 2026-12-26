# Tıkır Tıkır iPhone

- Ekranlar üst klasördeki web dosyalarından gelir. Swift tarafı pencereyi, bildirimleri, paylaşmayı ve widget'ı sağlar.
- En düşük sürüm iOS 17.5. Dış kütüphane yok.
- Xcode projesi `project.yml` dosyasından üretilir: `brew install xcodegen && xcodegen generate`
- Mac gerekmez: `ios` klasörü değişince GitHub Actions uygulamayı derler, benzetimde açar ve ekran görüntülerini alır.
- Google ile giriş düğmesi iPhone uygulamasında gizlidir (App Store 4.8 kuralı), nedeni `magaza/ios/form-cevaplari.md` dosyasında.
- Mağazaya çıkış adımları: `magaza/REHBER.md`
