# PIXEL BEAT JUMP — BiBLoX Arcade

%100 özgün telifsiz 8-bit ritim platform oyunu, çevrimdışı kurulabilir PWA ve **Stripe Checkout** entegrasyonu.

## Canlı Web & PWA
- **URL (Cloudflare Workers):** `https://pixel-beat-jump.jumpbeatarcade.workers.dev/`
- **Family Link Dostu Kurulum:** Android Chrome'da **⋮ → Uygulamayı yükle / Ana ekrana ekle** (veya üst bardaki **📲 TELEFONA EKLE** butonu) ile APK iznine takılmadan tam ekran uygulama olarak kurulur.

## Stripe Ödeme & Vergi (Live Mode Geçiş Rehberi)
Oyun şu anda bağlı olan **BiBLoX sandbox** (`acct_1Uld1lQofIADABma`) test hesabındaki 8 gerçek Stripe Payment Link ile çalışır (test kartı: `4242 4242 4242 4242`).

Gerçek para (Live Mode) tahsilatına geçmek için:
1. **Stripe Dashboard → Tax Settings:** Şirket merkez adresinizi (`head_office`) ve vergi kayıtlarınızı (Tax Registrations) tanımlayın (`https://docs.stripe.com/tax/set-up`). *Stripe Tax, ilgili ülke/eyalet için vergi kaydı eklenmeden vergi tahsil etmez.*
2. **Live Mode Ürün & Ödeme Linkleri:** Stripe Dashboard'da Live Mode'a geçip `txcd_10201000` (Video Games - downloaded) vergi kodu ve `automatic_tax` açık olacak şekilde canlı Payment Link oluşturun ve `tracks.js` içindeki `stripePaymentLink` alanlarını güncelleyin.
3. **Opsiyonel Sunucu Doğrulaması (`server/server.js`):** İleri düzey güvenlik (webhook + sunucu taraflı oturum doğrulaması) için `server/` klasörünü Render/Cloud Run/Railway üzerine deploy edip `.env` dosyasına `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ENABLE_AUTOMATIC_TAX=true` ekleyin.
