# Etsy yayın kuralları

Son kontrol: **2026-12-04**. Sayısal sınırlar kodda tek yerde tutulur: [`tools/lib/etsy-rules.js`](tools/lib/etsy-rules.js).
"Doğrulandı" = bu tarihte resmi Etsy kaynağında görüldü. Etsy kuralları değişir: yayından önce kaynakları tekrar okuyun.

## 1. Yapay zekâ ve desenler: Etsy politikası, 22 Ekim 2026

| Kural | Sistemdeki karşılığı |
|---|---|
| **Yapay zekâ ile üretilmiş nakış/kanaviçe desenleri yasak** | Desen tasarımcıdan gelir (`inbox/`). Ana veride `meta.origin = ai` olan ürün QC'de **FAIL** alır. Yapay zekâ yalnızca dönüştürme, PDF, görsel, metin ve kontrol işlerini yapar. |
| **İlanda, desenle yapılmış gerçek sonucun fotoğrafı gerekir**; simülasyon yeterli değil | `04_Mockuplar/Gercek_Fotograf/` klasöründe fotoğraf yoksa yayın engellenir. Fotoğraf varsa Etsy'ye ilk sırada yüklenir. **Sahte fotoğraf üretilmez.** |
| **Bireysel insan yaratıcı katkısı olmadan toplu otomatik ürün veya ilan oluşturma yasak** | Her ürün için insan tasarım onayı (`sa approve --design`) gerekir. Onay o anki ana veriye (sağlama toplamına) bağlıdır. Yayın komutu ayrıca `--confirm` ister. |
| Yapay zekâ kullanımı açıklanmalı | `products.listing.aiUsed` / `aiDisclosure` açıklamaya eklenir. Görsellerin dijital simülasyon olduğu her açıklamada ve görselde yazar. |

Kaynaklar:
- [Valueaddedresource: Etsy bans AI patterns](https://www.valueaddedresource.net/etsy-bans-ai-patterns/)
- [Digital Commerce 360: Etsy AI policy (26.10.2026)](https://www.digitalcommerce360.com/2026/10/26/etsy-ai-policy/)
- [Etsy Seller Handbook](https://www.etsy.com/seller-handbook/article/1522733284810)

## 2. İlan sınırları

| Konu | Değer | Durum |
|---|---|---|
| Fotoğraf | En fazla 20. Kısa kenarı ≥ 2000 px önerilir; 1:1 veya 4:3 kırpılır. | Doğrulandı. Bayt sınırı doğrulanmadı. |
| Video | 1 adet, 5–15 sn (bazı kaynaklar 3 sn alt sınır der; güvenli taraf 5 sn), en fazla 100 MB, ses çalmaz | Doğrulandı |
| Başlık | En fazla 140 karakter | Doğrulandı |
| Etiket | En fazla 13 etiket, her biri en fazla 20 karakter | Doğrulandı |
| Dijital dosya | İlan başına en fazla **5 dosya**, dosya başına en fazla **20 MB** | Doğrulandı ([Etsy Yardım](https://help.etsy.com/hc/en-us/articles/115015628347-How-to-Add-Files-to-a-Digital-Listing)) |
| İlan ücreti | 0,20 $ | **Doğrulanmadı**: Etsy Fees sayfasından kontrol edin |

Kaynaklar:
- [Etsy: fotoğraf ipuçları](https://help.etsy.com/hc/articles/115015663347)
- Etsy Yardım Merkezi: "How to Add a Listing Video" (help.etsy.com'da bu başlıkla arayın)

## 3. Yasak veya doğrulanmamış iddialar

QC şu ifadeleri listing metninde bulursa **FAIL** verir:

- "Hand stitched" / "el işlemesi" (görseller simülasyon olduğu için)
- "Human-made" / "No AI used" / "yapay zekâ kullanılmadı" (doğrulanmadıkça)
- "Photo of the finished/stitched piece" (gerçek fotoğraf yoksa)
- Doğrulanmamış satış iddiaları (bestseller, #1)
- Dijital üründe kargo ifadesi
- "Pattern Keeper uyumlu" (gerçek cihaz testi yapılıp `sa.config.json → pkTested: true` olmadan)

## 4. API (Open API v3)

Yalnızca **resmi API** kullanılır: tarayıcı otomasyonu, CAPTCHA veya güvenlik aşma yoktur.

- `x-api-key: keystring:shared_secret`: 9 Şubat 2026'dan beri zorunlu ([Request Standards](https://developer.etsy.com/documentation/essentials/requests))
- OAuth 2.0 + PKCE ([Authentication](https://developer.etsy.com/documentation/essentials/authentication)). Belirteç `.secrets/etsy-token.json` dosyasında durur ve git'e girmez.
- `createDraftListing` zorunlu alanları: quantity, title, description, price, who_made, when_made ([Listings Tutorial](https://developer.etsy.com/documentation/tutorials/listings))
- `when_made` ve `taxonomy_id` değerlerini mağaza sahibi `sa.config.json` içinde seçer. Sistem bunları tahmin etmez.

## 5. Yayın kapıları (hepsi gerekli)

1. QC sonucu **PASS**: kritik hata yok, tüm gözden geçirme maddeleri insan onayıyla kapanmış.
2. Tasarım insan onayı, güncel ana veri için verilmiş olmalı.
3. Gerçek numune fotoğrafı eklenmiş olmalı.
4. `sa.config.json → etsy.allowPublish: true`: yalnızca mağaza sahibi açar.
5. Aylık bütçe (`etsy.budgetUsd`) yeterli olmalı.
6. Komutta `--confirm` verilmiş olmalı.
7. İlan zaten yayındaysa ikinci kez yayımlanmaz. Taslak oluşturma da tekrar edilebilir: aynı ürün için ikinci ilan açılmaz.
