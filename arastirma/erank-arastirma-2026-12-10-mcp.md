# EnarStudio · Büyük eRank araştırması (10 Aralık 2026, eRank bağlayıcısı ile)

Kaynak: eRank (Basic plan), Claude'a bağlı eRank aracı. Bütün arama sayıları eRank'in **tahmini aylık ortalama Etsy araması**, "rekabet" = o kelimede çıkan ilan sayısı. Satış rakamları eRank **tahminidir**, kesin değildir.
Ham veri: `erank-ham/` (Trend Buzz 12 ay + 30 gün, related kelimeler, `bulk-ozet-2026-12-10.tsv`, `plan-10-urun.json`).

## 1. 12 aylık sezon takvimi (Trend Buzz, tüm Etsy ABD)
| Ay | Öne çıkan aramalar | Bizim için anlamı |
|---|---|---|
| Aralık | gift, christmas, last minute gifts, personalized ornaments | Ocak/Şubat ürünleri ŞİMDİ yayında olmalı |
| Ocak | valentines day gift (143k), valentine, galentines gifts, valentine shirt, svg | Sevgililer günü zirvesi, Mardi Gras, 100 Days |
| Şubat | svg (#12), valentine downloads, heart svg, tshirt, stickers | Son dakika Valentine, St Patrick başlar |
| Mart | png (#15), easter, easter shirt, mama shirt | Paskalya |
| Nisan | mothers day, graduation, png, digital planner | Anneler günü, mezuniyet |
| Mayıs | fathers day, graduation, teacher gift, png, svg | Babalar günü, öğretmen hediyesi |
| Haziran | 4th of july png/shirt, svg bundle, monogram | Bağımsızlık günü, monogram |
| Temmuz | back to school png/shirt, halloween png, monogram, svg bundle | Okula dönüş |
| Ağustos | halloween, monogram, digital products, svg bundle | Halloween hazırlığı |
| Eylül | halloween png, christmas ornament, svg bundle (21.6k), thanksgiving | Yılbaşı hazırlığı başlar |
| Ekim | christmas png, halloween png, monogram svg, advent calendar | |
| Kasım | christmas png, laser cut files (21.8k), monogram, svg bundle, book box svg laser | Lazer dosyaların zirvesi |

Her ay: "digital products" ve "png" ilk 20'de. **monogram** ve **svg bundle** yılın yarısında listede.

## 2. Ana bulgular
1. **Monogram en güçlü evergreen alan.** monogram svg 4.823 arama / 57k rakip; **monogram svg bundle 2.226 / 14.8k / KD41** (rekabete göre en iyi oran). Top listelerde yeni açılmış ilanlar (46xxxxxxxx) ilk 20'de → yeni ilan sıralanabiliyor. Fiyat çoğunlukla $2-4, en iyi satan premium $12.
2. **ThePlanOrbit modeli** (ABD, 16 ilan, tahmini 2.922 satış, Kasım'da ~232): az ama premium ilan. Split Monogram Bundle $12 (~292 tahmini satış / 199 gün), Book Box ve Easel Stand Backs $9.99. → "Çok ucuz çok ilan" yerine "az, kaliteli, $6-12" bize daha uygun.
3. **ArtWhisk** (454 ilan, hepsi $2, 1.460 satış): en çok satanları lazer kazıma coaster şablonları. Coaster talebi var ama $2 fiyatla yarışmayız.
4. **Sezonluk fırsatlar (şimdi yayınlanmalı):**
   - Mardi Gras (Fat Tuesday 9 Şubat 2027): mardi gras png 903 / 12.8k, svg 429 / 4.6k / KD52, **clipart 298 / 3.4k** (Ara-Şub her ay ~1.200), shirt 1.536 (Ocak 12.750).
   - 100 Days of School: "100 days of school" 1.688 (Aralık 8.650 zirve), png 835 / 10k / KD54, svg 417 / 6.5k / KD60.
   - Öğretmen/hemşire Valentine PNG: teacher valentine 288, **teacher valentine png 228 / 6.3k / KD72**, nurse valentine png 220, classroom valentine 203 (Oca-Şub ~1.200/ay).
   - Valentine monogram 127 ort. ama Ocak'ta 1.510.
5. **Lazer dosyaları** ($4-10, daha yüksek fiyat kabul ediliyor): bookmark svg 798 / 8.7k, gift card holder svg 520 / 12k, coaster svg 342, **book box svg laser 964 / sadece 719 rakip / KD1** (ama aramaların çoğu Kasım'da). Valentines laser cut files top listelerinde: küpe, kapı süsü, raf süsü, gift card holder, bookmark.
6. **Paskalya** (easter png 2.112, Oca-Mar) ve **Anneler Günü** (png 1.522, svg 1.199, Mar-Nis) sonraki tur için.
7. Çok aranıyor ama dev rekabet: valentine shirt (5.088 / 315k), book lover gift (6.938 / 537k), svg bundle (9.641 / 497k), laser cut files (9.182 / 392k). Etiket olarak kullanılır, ana hedef olmaz.
8. **Kaçınılacak:** marka/karakter kelimeleri (svg bundle related listesi harry, ghostface, grinch, bad bunny dolu). Svastika benzeri dönel motif yok.

## 3. EN-004 Valentine Earrings düzeltmesi
Eski etiketlerin 10'u eRank'te <20 arama veya bilinmiyor çıktı (valentine earring, heart earring svg, faux leather earring, leather earring svg, earring template, laser earring file, wood earring svg, cricut earrings...).
- **Yeni başlık:** Valentine Earring SVG Bundle, Valentines Day Earrings, Heart Earring Files, Galentines Gift Idea (13 kelime, 1 büyük harf)
- **Yeni 13 etiket:** valentines day svg, valentine svg, valentine earrings, earring svg, earring svg files, valentine svg files, galentines gift, acrylic earring svg, heart svg, valentine png, heart earring, laser cut files, svg bundle

## 4. 10 ürünlük plan (onay bekliyor)
Sıralama sezona göre: en erken zirve yapan önce. Başlıklar ≤140 karakter / ≤14 kelime / ≤3 büyük harf kelime, etiketler 13 × ≤20 karakter (script ile kontrol edildi, `erank-ham/plan-10-urun.json`).

| Gün | Kod | Ürün | Fiyat | Neden |
|---|---|---|---|---|
| 1 | EN-005 | Mardi Gras SVG + PNG Bundle (maske, fleur de lis, taç, boncuk, yazılar) | $5.99 | Ara-Şub zirve, clipart/svg rekabeti düşük |
| 1 | EN-006 | 100 Days of School SVG + PNG Bundle | $4.99 | Aralık zirvesi, Şubat'a kadar sürer |
| 2 | EN-007 | Teacher Valentine PNG Bundle (sublimation / tişört) | $4.99 | teacher valentine png KD72, 6.3k rakip |
| 2 | EN-008 | Nurse Valentine PNG Bundle | $4.99 | nurse valentine png 220, nurse png 1.666 |
| 3 | EN-009 | Split + Circle Monogram SVG Bundle (A-Z, aile adı çerçeveleri) | $9.99 | monogram svg bundle 2.226 / KD41, evergreen |
| 3 | EN-010 | Valentine Heart Split Monogram SVG | $4.99 | valentine monogram Ocak 1.510 |
| 4 | EN-011 | Bookmark SVG Bundle (lazer + Cricut, Valentine/bookish) | $5.99 | bookmark svg 798 / 8.7k |
| 4 | EN-012 | Gift Card Holder SVG Bundle (düz, katlamasız lazer/kağıt) | $5.99 | gift card holder svg 520, $6-8 satıyor |
| 5 | EN-013 | Love Quotes Coaster Engraving SVG Bundle | $4.99 | coaster svg 342, ArtWhisk kanıtı |
| 5 | EN-014 | Easter PNG + SVG Bundle | $4.99 | easter png 2.112, Ocak'ta başlıyor |

Book box (KD1) ikinci tura bırakıldı: arama Kasım'da yoğun ve fiziksel kesim testi yapamadığımız için oturma riski var.

### Başlık ve etiketler
- **EN-005** Mardi Gras SVG Bundle, Mardi Gras Clipart PNG, Mardi Gras Shirt, Fleur de Lis
  mardi gras svg, mardi gras png, mardi gras clipart, mardi gras shirt, mardi gras bundle, fleur de lis svg, mardi gras mask svg, fat tuesday svg, king cake svg, carnival svg, mardi gras cricut, louisiana svg, nola svg
- **EN-006** 100 Days of School SVG Bundle, 100th Day of School PNG, Teacher Shirt
  100 days of school, 100 days school svg, 100 days school png, 100th day of school, teacher shirt svg, 100 days shirt, 100th day shirt, school svg, teacher png, teacher svg, kids shirt svg, svg bundle, png bundle
- **EN-007** Teacher Valentine PNG Bundle, Classroom Valentine Shirt Design, Valentines Day Teacher Sublimation Download
  teacher valentine, teacher valentines, classroom valentine, valentine png, valentines day png, teacher png, valentine shirt, kids valentine png, school valentine png, teacher shirt png, sublimation png, teacher gift, png bundle
- **EN-008** Nurse Valentine PNG, Valentines Day Nurse Shirt Design, Nurse Life Sublimation, Nurse Gift Download
  nurse valentine png, nurse valentine, nurse png, nurse svg, valentine png, valentines day png, funny valentine png, nurse life png, nurse gift, valentine shirt, sublimation png, nurse png bundle, png bundle
- **EN-009** Split Monogram SVG Bundle, Circle Monogram Alphabet, Family Name Letters, Wedding Monogram Cut Files
  monogram svg, monogram svg bundle, split monogram svg, circle monogram svg, family name svg, wedding monogram, monogram letters svg, split alphabet svg, personalized svg, laser svg files, cricut monogram svg, monogram font, last name sign svg
- **EN-010** Valentine Monogram SVG, Heart Split Monogram, Valentines Day Letters, Galentines Gift Cut Files
  valentine monogram, heart svg, valentines day svg, valentine svg, split monogram svg, monogram svg, heart monogram svg, galentines gift, valentine svg files, valentine png, heart split monogram, monogram svg bundle, valentine shirt
- **EN-011** Bookmark SVG Bundle, Laser Cut Bookmark Files, Valentine Bookmark, Bookish Gift for Book Lovers
  bookmark svg, bookmark svg bundle, valentine bookmark, bookish svg, reading svg, book lover gift, laser cut files, laser cut svg, laser bookmark, cricut bookmark, heart bookmark, glowforge files, layered svg
- **EN-012** Gift Card Holder SVG Bundle, Valentine Gift Card Holder, Laser Cut Money Holder Files
  gift card holder svg, gift card holder, money holder svg, card holder svg, gift card svg, money card svg, laser cut files, laser cut svg, valentine laser cut, glowforge files, teacher gift, valentine gift, gift card box
- **EN-013** Coaster SVG Bundle, Laser Engraving Coaster Designs, Valentine Love Quotes, Round Coaster Cut Files
  coaster svg, coaster svg bundle, round coaster svg, wood coaster svg, laser engrave svg, laser cut files, laser cut svg, glowforge files, valentine svg, valentines day svg, love svg, coaster design, heart svg
- **EN-014** Easter PNG Bundle, Easter Bunny Sublimation Design, Kids Easter Shirt, Happy Easter Clipart
  easter png, easter svg, easter bunny svg, easter sublimation, easter shirt png, kids easter png, easter clipart, happy easter png, easter tumbler png, bunny png, spring png, sublimation png, png bundle

Not: bazı uzun kuyruk etiketler (<20 arama) bilerek var; ilanı daha dar aramalarda da gösterir. Yayından sonra eRank Etiket Raporu ile zayıf olanlar değiştirilir.

### Pinterest zamanlaması
Her ürünün yayın günü 1 pin, ertesi günler 1'er pin daha (ürün başına 3-5 pin). Sezon ürünleri (Mardi Gras, Valentine) ilk pinlenir; monogram ve lazer ürünleri sezonsuz olduğu için pinleri haftalara yayılır.

## 5. Sonraki tur (Ocak ortası)
- 30 gün sonra Etsy Stats + eRank Etiket Raporu ile bu 10 ürünün etiketleri gözden geçirilir.
- Aday 2. tur: St Patrick's PNG, Mother's Day SVG/PNG, Graduation SVG, Teacher Appreciation, Book Box laser, Easel stand backs, Black History Month.
- eRank yükseltmesine şimdilik gerek yok: Basic kotası (100 kelime/gün) bu araştırmaya yetti (~40 kullanıldı).
