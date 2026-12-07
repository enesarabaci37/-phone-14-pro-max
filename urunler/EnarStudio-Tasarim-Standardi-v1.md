# EnarStudio Tasarım Standardı v1 (tüm ürünler)

Bu standart; tüm EnarStudio kesim dosyaları ve ileride yapılacak çerçeve, düğün tabelası ve aile adı paketlerinin
aynı aileden görünmesi için **bağlayıcıdır**. Kesim kuralları (bölüm 5–6) tüm ürünler için geçerlidir. Bölüm 1–4 (split monogram ölçüleri) arşivdeki monogram pilotuna aittir: `arsiv/Monogram-Pilot-kaynak/geo.py`.

## 1. Tuval ve ölçek
| Parametre | Değer |
|---|---|
| Referans tuval | **100 × 72 mm** (her harf aynı tuval; SVG `viewBox="0 0 100 72"`, `width="100mm"`) |
| Büyük harf yüksekliği | **68 mm** (yuvarlak harflerde ~1,3 mm optik taşma serbest: S, O, C, G, Q) |
| Yatay hizalama | harf sınır kutusuna göre tuval ortası |
| Dikey hizalama | cap height'ın orta noktası = isim bandının merkezi (y = 36 mm) |

## 2. Tipografi
- Harf formu: **Playfair Display Bold (700)**, SIL Open Font License 1.1. Harfler eğriye çevrilmiştir; teslimatta font dosyası **yoktur** ve gerekmez.
- Örnek isim görsellerinde (yalnızca tanıtım): Great Vibes (OFL) ve Cormorant Garamond (OFL). Kesim dosyalarında isim yoktur.
- Kurumsal yazılar: Outfit 400/700 (OFL).

## 3. Split bandı (isim alanı)
| Parametre | Değer |
|---|---|
| Ray dış kenarı | merkezden ±10,0 mm (y = 26,0 ve 46,0 mm) |
| Ray kalınlığı | 1,8 mm, yuvarlak uç, x = 0,1–99,9 mm |
| Net bant yüksekliği | 16,4 mm |
| **Boş isim alanı** | **54 × 12,8 mm**, tuval ortasında (x 23–77, y 29,6–42,4). Hiçbir çizim bu alana girmez; en yakın çizime mesafe ≥ 1,8 mm |
| Harf kesimi | harf bant içinde çıkarılır, kesik uçlar raylarla 0,6 mm bindirilip birleştirilir |

## 4. Botanik dil (defne dalı)
- 180° dönel simetri: **sol dal üst rayın sol ucundan**, sağ dal alt rayın sağ ucundan kıvrılarak bandın içine yatay uzanır.
- Dal sapı 1,5 mm; 4 yan yaprak (2 üst, 2 alt, dönüşümlü) + 1 uç yaprak.
- Yaprak: iki ucu sivri badem form, boy 5,0–5,4 mm, en 2,3–2,5 mm, dala 42–50° açıyla; 1,5 mm yaprak sapıyla bağlanır; orta damar hafif kavisli (%5).
- Yeni ürünlerde aynı yaprak fonksiyonu (`yaprak()`) ve oranları kullanılır; yaprak ölçüsü ±%20 içinde ölçeklenebilir.

## 5. Kesilebilirlik kuralları (100 mm referans genişlikte)
| Kural | Değer | Uygulama |
|---|---|---|
| En ince pozitif detay | **≥ 1,2 mm** | tüm dış uçlar r = 0,65 mm yuvarlatılır (açma işlemi) |
| En dar negatif boşluk | **≥ 1,0 mm** | tüm iç köşeler r = 0,55 mm yuvarlatılır (kapama işlemi) |
| Küçük iç boşluk / ada | < 6 mm² olanlar bırakılmaz (doldurulur / atılır) | |
| Parça sayısı | harf başına 2 (havada parça yok) | |
| Kontur | yalnızca kapalı, kendini kesmeyen, çift olmayan konturlar | |
| Eğri | kübik Bézier, uydurma sapması ≤ 0,05 mm | |

Daha küçük ölçeklerde (ör. 50 mm) bu değerler yarıya iner; müşteri rehberinde minimum önerilen boyut belirtilecek.
**Fiziksel kesim testi yapılmadan kesilebilirlik garanti edilmez.**

## 6. Dosya kuralları
- Renk: tek renk siyah `#000000`, dolgu, kontur (stroke) yok, arka plan nesnesi yok, efekt/gölge/gradyan/filtre yok.
- SVG: tek bileşik `path`, `fill-rule="evenodd"`.
- DXF: R12 (AC1009), mm, yalnızca kapalı POLYLINE, katman `CUT`. R12 Bézier taşımadığı için aynı eğriler 0,01 mm hassasiyetle polyline'a çevrilir.
- EPS: EPSF-3.0, yalnızca `moveto/curveto/closepath/eofill`.
- PDF: 1.4, 100 × 72 mm sayfa, yalnızca vektör yol, font/görüntü yok.
- PNG: RGBA şeffaf, uzun kenar 3000 px (≈ 762 dpi @ 100 mm).
- Ad: `EN001-Botanical-Split-Monogram-{Harf}.{uzantı}`.

## 7. Renk (tanıtım görselleri)
Petrol `#1F5F61` · Siyah `#111111` · Gri `#8A8A8A` · Kırık beyaz `#F4F3F0` · Sıcak bej `#E9DFD0`.
