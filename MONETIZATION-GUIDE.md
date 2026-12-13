# Şirketsiz Para Kazanma Kurulum Rehberi (AdSense + Lemon Squeezy)

**PIXEL BEAT JUMP** (`https://pixel-beat-jump.jumpbeatarcade.workers.dev/`) artık hem **Google AdSense (H5 Games Ads)** hem de **Lemon Squeezy (Bireysel Satış — KDV ve faturayı onlar keser!)** + **Cloudflare Worker Anti-Cheat Ödeme Doğrulaması** ile %100 hazır!

---

## 1. Google AdSense / H5 Games Ads (Bireysel Reklam Geliri)
Gerekli tüm yasal sayfalar (`about.html`, `privacy.html`, `terms.html`, `ads.txt`) eklendi ve footer'a bağlandı.

1. [Google AdSense](https://www.google.com/adsense/) üzerinden **Bireysel (Individual)** hesapla `https://pixel-beat-jump.jumpbeatarcade.workers.dev/` adresini ekle.
2. Onay geldiğinde sana verilen **`ca-pub-XXXXXXXXXXXXXXXX`** kodunu:
   - `tracks.js` en üstündeki `adsenseClientId: 'ca-pub-XXXXXXXXXXXXXXXX'` satırına yaz,
   - `ads.txt` dosyasındaki satırın başındaki `#` işaretini kaldırıp kendi `pub-...` numaranı yaz,
   - `git push` yap → banner ve ödüllü reklamlar (`+1 MP3`, `+350 Puan`) otomatik gerçek Google reklamlarına döner!

---

## 2. Lemon Squeezy (Şirketsiz Bireysel Ürün Satışı — KDV & Fatura Onlarda!)
1. [Lemon Squeezy](https://www.lemonsqueezy.com/) üzerinde **Bireysel (Individual)** mağaza başvurusu yap.
2. Mağazan onaylanınca 14 ürünümüzden istediğini (ör. VIP Pass ₺349,90, Sınırsız DJ Pass ₺79,90, Cyber Neon ₺59,90, Altın Kraliyet ₺99,90, Neon Tokyo ₺79,90, Mega Güçlendirici ₺39,90, Reklamsız ₺49,90) oluştur:
   - Her ürünün **Confirmation / Redirect URL** alanına şunu yaz:
     `https://pixel-beat-jump.jumpbeatarcade.workers.dev/?paid=<urun-id>&provider=lemonsqueezy&order_id=[order_id]`
     *(Örn. VIP Pass için: `https://pixel-beat-jump.jumpbeatarcade.workers.dev/?paid=vip-pass&provider=lemonsqueezy&order_id=[order_id]`)*
3. Oluşan Lemon Squeezy checkout linklerini `tracks.js` en üstündeki `LEMON_SQUEEZY_LINKS` tablosuna yapıştır ve `git push` yap — oyun otomatik olarak Stripe test linkleri yerine **gerçek Lemon Squeezy** ödemesine geçer!

---

## 3. Anti-Cheat Sunucu Doğrulamasını Açma (Cloudflare Worker Secrets)
Kimsenin URL'ye elle `?paid=vip-pass&order_id=sahte` yazıp hile yapamaması için Cloudflare Worker API'si (`/api/verify-session` ve `/api/webhook/lemonsqueezy`) zaten hazır ve aktif!

1. **Cloudflare Dashboard → Build → Compute → Workers & Pages → `pixel-beat-jump` → Settings → Variables and Secrets → + Add → Secret**:
   - `LEMON_SQUEEZY_API_KEY` = Lemon Squeezy API anahtarın
   - `LEMON_SQUEEZY_WEBHOOK_SECRET` = Lemon Squeezy webhook imzalama gizli anahtarın
2. Bu gizli anahtar eklendiği saniye `/api/verify-session` gerçek doğrulama moduna geçer ve sadece gerçekten ödenmiş siparişlerin ürünlerini açar!
