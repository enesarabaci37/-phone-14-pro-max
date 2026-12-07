# EN-001 · Rakip Araştırması (Aşama 1)

Tarih: 2026-12-07 · Yöntem: Etsy pazar/listeleme sayfaları ve kesim rehberleri üzerinde web araması.

> **Sınırlar:** Etsy'nin satış adedi veya arama hacmi verilerine erişimim yok. Aşağıdaki rakamlar,
> arama sonuçlarında görünen **anlık** yorum sayıları ve fiyatlardır, satış verisi değildir.
> "En çok satan" iddiası yapılmamıştır.

## Bulgular

| Konu | Gözlem | Kaynak |
|---|---|---|
| Pazar yoğunluğu | "split monogram alphabet SVG" için çok sayıda A–Z paket var; en çok yorumlu ilanlarda ~9,3 bin ve ~12,5 bin yorum görünüyor (anlık görüntü, mağaza geneli olabilir). | [Alphabet Split Monogram Svg Bundle](https://www.etsy.com/market/alphabet_split_monogram_svg_bundle), [Split Monogram Alphabet Svg](https://www.etsy.com/market/split_monogram_alphabet_svg) |
| Fiyat | Alfabe paketleri indirimde çoğunlukla ~1–4 $; örnek: 12,00 $ → 3,60 $; 182 tasarımlık set 3 $. Çiçekli/botanik setlerde ~0,75–8,20 $. | aynı sayfalar, [listing 1172270970](https://www.etsy.com/listing/1172270970/26-monogram-letters-svg-bundle-split), [listing 1186720012](https://www.etsy.com/listing/1186720012/split-monogram-alphabet-svg-split-letter) |
| Formatlar | Standart: SVG, PNG, DXF, EPS, PDF (bazen JPG). Cricut/Silhouette/Glowforge uyumu vurgulanıyor. | aynı ilanlar |
| Botanik/çiçek alt nişi | Gül temalı A–Z setleri (SVG/DXF/EPS/PNG), 28 SVG + 28 PNG botanik set, aile adı ve düğün paketleri. | [listing 1262713385](https://www.etsy.com/listing/1262713385/floral-split-monogram-svg-initial-svg), [listing 1718403896](https://www.etsy.com/listing/1718403896/rose-flower-split-monogram-svg-bundle), [listing 4299654746](https://www.etsy.com/listing/4299654746/floral-split-monogram-letters-svg-bundle) |
| Müşteri sorunları | Split monograma özel şikâyet bulunamadı. Genel kesim sorunları: parçalar "Attach" edilmeyince matta dağılıyor; "Weld" tasarımı bozabiliyor; katman Cut yerine Draw/Print kalıyor; PNG'de beyaz arka plan. | [Kelly Lollar Designs](https://kellylollardesigns.com/blogs/news/cricut-knockout-designs), [Apex Emb Designs](https://apexembdesigns.com/blog/cricut-not-cutting-correctly) |
| Etsy dosya limiti | Dijital ilan başına 5 dosya, dosya başına 20 MB; ZIP kabul ediliyor. 2026'ya özel bir değişiklik teyit edilemedi. | [Etsy Help](https://help.etsy.com/hc/en-us/articles/115015628347-How-to-Add-Files-to-a-Digital-Listing), [Etsy Community](https://community.etsy.com/t5/Technical-Issues/Digital-File-Size-Uploads/m-p/140953043) |

## Çıkarımlar → EN-001 farklılaşması

1. **Fiyatla değil kaliteyle ayrışmak:** pazar 1–4 $ bandında doygun. EnarStudio ölçülebilir teknik kaliteyi (QC raporu, minimum detay ölçüleri) ve tutarlı aileyi öne çıkarmalı.
2. **Tek parça yarımlar:** her harf yalnızca 2 parçadan oluşuyor (üst yarım + ray + dal / alt yarım + ray + dal). Havada kalan parça yok, bu da "parçalar dağıldı / hizalanmadı" sorununu azaltır.
3. **Tek bileşik yol:** SVG tek `path`; Cricut'ta tek katman olarak gelir, Attach/Weld gerektirmez.
4. **Şeffaf PNG, siyah tek renk, Cut'a hazır**: bilinen PNG ve katman sorunlarını önler.
5. Rakiplerin görselleri veya çizimleri kopyalanmadı. Harf formu açık lisanslı (OFL) bir yazı tipinden türetildi, botanik dal ve çerçeve EnarStudio için sıfırdan parametrik olarak çizildi.
