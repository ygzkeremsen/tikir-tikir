# App Store form cevapları

## Uygulama gizliliği

"Veri topluyor musunuz": **Evet**. Hepsi **kullanıcıyla ilişkili**, hiçbiri **takip için kullanılmıyor**, amaç hep **Uygulama işlevi**. Aynı liste uygulamanın içinde de var: `ios/Uygulama/PrivacyInfo.xcprivacy`.

| Apple'daki tür | Neden |
| --- | --- |
| Ad, E-posta, Telefon numarası | Hesap |
| Diğer finansal bilgiler | Abonelik tutarları, yazılırsa maaş ve bakiye |
| Fotoğraflar veya videolar | Kayda eklenen görsel |
| Diğer kullanıcı içeriği | Notlar ve kayıtlar |
| Kullanıcı kimliği | Hesap |
| Diğer veriler | Ülke, şehir, hitap |

## Yaş derecelendirmesi

Tüm içerik sorularına **Yok / Hayır**. Sınırsız web erişimi, kullanıcılar arası mesajlaşma, reklam ve kumar: **Hayır**.

## Şifreleme

Projede "muaf olmayan şifreleme yok" yazılı, soru gelmez. Uygulama yalnızca iPhone'un kendi şifrelemesini kullanır.

## Uygulama inceleme bilgileri

- Giriş gerekli: **Evet**. Bu iş için ayrı bir deneme hesabı aç ve içine birkaç kayıt ekle.
- Not olarak yaz:

```
Tıkır Tıkır is a subscription tracker. All screens are bundled in the app and work offline. Native features: local notifications, a Home Screen widget, the share sheet and the camera for receipts. Receipts are read on the device. There are no purchases, ads or bank connections. Account deletion: Settings > Delete account.
```

## Reddedilme ihtimali olan iki konu

1. **4.8, giriş yöntemleri:** Google ile giriş sunan uygulamalardan Apple ile giriş gibi eşdeğer bir seçenek de isteniyor. Apple girişi istemediğin için iPhone uygulamasında Google düğmesi gizlendi, yalnızca e-postayla giriliyor. Google ile üye olanlar "Şifremi unuttum" ile şifre belirleyip girer.
2. **4.2, yetersiz işlev:** Apple, web sitesini saran uygulamaları reddedebiliyor. Dosyaların uygulamanın içinde olması, widget ve bildirimler bu riski azaltır ama sıfırlamaz.
