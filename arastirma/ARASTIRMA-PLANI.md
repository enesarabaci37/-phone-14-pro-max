# EnarStudio · Araştırma ve ürün planı yöntemi (v1, 10 Aralık 2026)

Amaç: bir kere kapsamlı araştırma → 10 ürünlük plan → 5 günde yayın (günde 2 Etsy + 2 pin) → 30 gün sonra sonuçlara bakış → yeni tur.

## Mevcut durum
- Yayında: EN-001 Valentine Hearts, EN-002 Kilim Motifs, EN-003 Sports Mom. Hazır ama yüklenmedi: EN-004 Valentine Earrings.
- eRank Basic, mağaza eRank'e bağlı. Anahtar kelime kotası 100/gün; Yapay Zeka Listeleme Yardımcısı 10/gün.
- **eRank bağlayıcısı Claude'a eklendi ve çalışıyor (10 Aralık).** Claude araştırmayı doğrudan yapıyor: Trend Buzz (kota yemiyor), toplu/tekil kelime, related, top listings (hepsi ortak 100/gün; toplu 20 kelime = 1), mağaza araması 200/gün, kayıtlı liste 25. Kota her gün 00:00 ET sıfırlanır.
- Son büyük araştırma: `erank-arastirma-2026-12-10-mcp.md` (12 aylık takvim, rakipler, 10 ürünlük plan).
- Eski araştırmalar: `erank-2026-12-08.md` (31 kelime), `erank-urun-turleri-2026-12-10.md` (ürün türleri).

## eRank araçları ve ne için kullanacağız
| Menü | Araç | Kullanım |
|---|---|---|
| Trendler | **Aylık Trendler** | Her ayın en çok aranan Etsy aramaları. **Yakında kaldırılacak**: geriye dönük bütün ayları hemen kaydet → 12 aylık sezon takvimi |
| Trendler | **Trend Buzz** | Kategori + zaman dilimi (dün/hafta/ay) seçilerek yükselen aramalar. Kategoriler: Craft Supplies & Tools, Paper & Party Supplies, Jewelry, Home & Living, Art & Collectibles |
| Anahtar Kelime | **Anahtar Kelime Aracı** | Arama, tıklama, CTR, rekabet, trend, ülke, benzer kelimeler, Top Listings fiyatları |
| Anahtar Kelime | **Toplu Anahtar Kelime Aracı** | Etiket adaylarını toplu ölçmek (başlık + 13 etiket seçimi) |
| Anahtar Kelime | **Anahtar Kelime Listeleri** | Ürün başına kelime listesi kaydetmek |
| Anahtar Kelime | **Sıralama Denetleyicisi** | Yayından sonra ilanlarımızın etiketlerde kaçıncı sırada çıktığı |
| Rakip | **Etsy'de En Çok Satanlar** | Kategoriye göre en çok satan mağazalar → dijital/SVG mağazalarını bul |
| Rakip | **Mağaza Bilgileri** | Rakip mağazanın ilanları, fiyatları, etiketleri |
| Rakip | **Rakip Satışları** | Seçilen rakiplerin günlük satış trendi: neyin, ne zaman sattığı |
| Rakip | **Kategori Raporu** | Kategori içinde öne çıkan kelimeler |
| Listeleme | Listelemeler, Liste Denetimi, Sağlık Kontrolü | Kendi ilanlarımızın eksikleri (tek kelimelik etiket, eksik görsel) |
| Listeleme | **İlanları Karşılaştır** | Bizim ilan ↔ en iyi rakip ilan (başlık, etiket, görsel sayısı) |
| Listeleme | **Değişiklikler** | Rakip ilanlarda başlık/etiket/fiyat değişikliklerini izlemek |
| Mağaza | Etsy'de görüldü, Etiket Raporu | Yayından sonra hangi etiketlerden görüntülenme geldiği |
| Mağaza | Trafik İstatistikleri | Google Analytics bağlanırsa |

## eRank dışı kaynaklar (ücretsiz)
- **Etsy arama çubuğu önerileri**: gerçek alıcı aramaları; uzun kuyruk etiket bulmak için.
- **Rakip ilanlardaki yorum sayısı ve "Bestseller" rozeti**: satış göstergesi (kesin satış rakamı değildir).
- **Pinterest Trends (trends.pinterest.com, ABD)**: Pinterest'te yükselen aramalar ve sezon zirveleri; pin zamanlaması için.
- **Google Trends**: sezonun ne zaman başladığını teyit.
- **Kendi Etsy Stats verimiz**: 30 gün sonra görüntülenme / favori / satış.

## Araştırma akışı (her tur)
1. **Gün 1 (kota harcamayan araçlar)**: Aylık Trendler geçmişi, Trend Buzz (5 kategori × ay/hafta), Etsy'de En Çok Satanlar, Kategori Raporu, rakip mağaza seçimi (5-10 dijital SVG mağazası) → Rakip Satışları'na ekleme.
2. **Gün 2 (kota)**: 50 tohum kelime Anahtar Kelime Aracı'nda.
3. **Gün 3 (kota)**: en iyi 15 aday için uzun kuyruk + Toplu Anahtar Kelime Aracı'nda etiket adayları.
4. **Analiz (Claude)**: 12 aylık sezon takvimi + 10 ürün (6 mevsimsel, 4 her zaman satan) + her ürünün başlık ve 13 etiketi araştırmadan.

## Ürün seçme kuralları
- Aylık arama ≥ 100 ve Arama/Rekabet oranı yüksek; zirveye en az 6-8 hafta kala yayında.
- Marka/karakter/takım adı yok. Font yalnız OFL. Svastika benzeri motif yok.
- Başlık ≤140 karakter, ≤14 kelime, en çok 3 BÜYÜK HARF kelime. 13 etiket, her biri ≤20 karakter; etiketler araştırmada sayısal araması olan kelimelerden.
