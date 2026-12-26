# Google ve e-posta girişini açma

Uygulama tarafı hazır. Gerçek hesaplar için bir giriş sunucusu gerekiyor; uygulama Supabase ile konuşacak şekilde yazıldı.
Hesapları sen açmalısın. Bitince `hesap-ayar.js` dosyasını doldurman yeterli.

## 1. Supabase (e-posta ve şifre girişi)
1. supabase.com üzerinde hesap ve yeni bir proje aç.
2. Authentication ayarlarında **Site URL** alanına uygulamanın adresini yaz. Denemek için `http://localhost:8791/` adresini de **Redirect URLs** listesine ekle.
3. **SQL Editor** içinde bunu çalıştır. "Hesabı sil" düğmesi bununla çalışır:

```sql
create or replace function public.hesabimi_sil() returns void
language sql security definer set search_path = '' as
$$ delete from auth.users where id = auth.uid(); $$;
revoke execute on function public.hesabimi_sil() from public, anon;
grant execute on function public.hesabimi_sil() to authenticated;
```

4. Proje ayarlarından proje adresini ve **publishable** anahtarı alıp `hesap-ayar.js` dosyasına yaz:

```js
const GIRIS = { url: 'https://PROJE.supabase.co', anahtar: 'sb_publishable_...', google: false };
```

`secret` ya da `service_role` anahtarını bu dosyaya asla yazma. Uygulamayı açan herkes dosyayı görebilir.

## 2. Google
1. Google Cloud Console'da bir **OAuth client ID** (Web application) oluştur.
2. **Authorized redirect URIs** alanına `https://PROJE.supabase.co/auth/v1/callback` ekle.
3. Client ID ve secret bilgisini Supabase'deki Google sağlayıcısına gir.
4. `hesap-ayar.js` içinde `google: true` yap.

Rehber: https://supabase.com/docs/guides/auth/social-login/auth-google

## Bilmen gerekenler
- Telefon numarası profil bilgisi olarak saklanır, SMS ile doğrulanmaz.
- Sunucuda profil bilgileri ve eşitlenen kayıtlar (`kayitlar` tablosu) durur. Her üye yalnızca kendi kaydına erişebilir.
- Aydınlatma metni `gizlilik.html`, hesap silme sayfası `hesap-sil.html` dosyasındadır.

## Yayın

- Canlı adres: https://tikirtikir.pages.dev (Cloudflare Pages, `tikirtikir` projesi).
- Güncelleme: `sw.js` içindeki sürüm numarasını artır, `yayin-hazirla.py` dosyasını çalıştır, oluşan `tikir-yayin.zip` dosyasını Cloudflare'de "Create deployment" ile yükle.
- Supabase, Authentication, URL Configuration: Site URL canlı adrestir. Redirect URLs listesinde canlı adres ve Android için `tikirtikir://giris` durmalı.
- Kayıtların eşitlendiği tablo `sunucu.sql` ile oluşturuldu; bir kez çalıştırmak yeterli.

## Yönetim paneli

- Adres: canlı sitede `/yonetim`. Uygulamadaki oturumla açılır, ayrı şifresi yoktur.
- Yetkiler `yonetim.sql` ile sunucuda kuruldu. Yönetici eklemek için dosyanın sonundaki satırı Supabase SQL Editor'de çalıştır.
- Panelde abonelik, maaş ve notlar gösterilmez. Android paketine girmez.

## Uygulama kapalıyken tarayıcı bildirimi

1. Supabase'de Edge Functions bölümünde `bildirim-gonder` adıyla işlev aç, içine `sunucu/bildirim-gonder.ts` dosyasını yapıştır, "Verify JWT" seçeneğini kapat.
2. SQL Editor'de `bildirim.sql` dosyasını bir kez çalıştır. Kendi projende son satırdaki adresi değiştir.
3. İmza anahtarını işlev ilk çalışmada kendisi üretir. `bildirim_anahtar` tablosunu kimseyle paylaşma.

- Sunucuda yalnızca tarayıcının bildirim adresi ve saatler durur. Bildirim yazısını `sw.js` cihazdaki plandan okur.
- Kurulum yapılmazsa bildirimler eskisi gibi yalnızca uygulama açıkken gelir.
- iPhone'da yalnızca Ana Ekrana eklenen uygulamada çalışır (iOS 16.4 ve üstü).

## Zam haberleri ve günlük yedek

- `zam.sql` ve `yedek.sql` dosyaları SQL Editor'de birer kez çalıştırılır.
- **Zam haberi:** Yönetim panelinden yazılır. Eşleştirme kullanıcının cihazında yapılır, kimde hangi abonelik olduğu sunucuya sorulmaz.
- **Yedek:** Her gece değişen kayıtların kopyası alınır, eski hâller 14 gün kalır. Geri döndürme komutu `yedek.sql` dosyasının sonunda.
- Yedekler aynı Supabase projesinde durur. Yanlış silme ve hatalara karşı korur; projenin tamamı kaybolursa kayıtlar ancak üyelerin kendi cihazlarındaki kopyalarından geri gelir.
