# Ürün standartları

## Ana desen verisi: tek doğruluk kaynağı

- Her ürünün tek bir ana veri dosyası vardır: `02_Desen_Verisi/<kod>_<Ad>.pattern.json`.
- Biçim adı `stitchanatolia.pattern` (sürüm 2). Okuma, yazma ve doğrulama kodu: [`stitchanatolia/js/pattern-io.js`](stitchanatolia/js/pattern-io.js).
- Her hücre için şu bilgiler saklanır:
  - x, y
  - tür: tam, yarım `/`, yarım `\` veya ¾
  - DMC kodu
  - renk değeri
  - sembol
  - dolu veya boş
- Kenar ilmekleri (backstitch) ve Fransız düğümleri ayrı listelerde tutulur.
- `grid` satırlarında her karakter bir hücredir: `.` boş, `0-9A-Za-z` palet sırasını gösterir. `kinds` satırları ilmek türünü verir.
- `checksum`: ızgara, tür, palet ve kumaş bilgisinin SHA-256 özetidir. Dosya elle bozulursa açılmaz.
- `expected`: ürün oluşturulurken **kilitlenen** ölçü, ilmek, boş hücre, renk ve renk başına sayılar. Her derlemede bunlarla karşılaştırılır.
- Ölçek değiştirme, yumuşatma ve ara değer üretme **yoktur**. Hiçbir çıktı ölçüyü elle yazmaz; hepsi ana veriden hesaplanır.
- DMC kodları ve renkleri doğrulanmış tablodan gelir ([`dmc.js`](stitchanatolia/js/dmc.js)); tahmin edilmez.
- Ana veriyi değiştirmenin tek yolu bilinçli güncellemedir. Bu durumda eski sürüm `10_Yedekler`'e taşınır, beklenen değerler yeniden kilitlenir ve insan onayları sıfırlanır.

## SA-001 Nazar: sabit referans

| Alan | Değer |
|---|---|
| Ölçü | 71 × 91 (asla 81 × 101 değil) |
| İlmek / boş | 2.607 / 3.854 |
| Renkler | DMC 347 (1.038) · 311 (497) · 938 (410) · 712 (276) · 729 (204) · 3809 (182) |

Kaynak: Crosstia PDF'indeki sembol konumlarından hücre hücre çıkarıldı. Sayılar, Crosstia renk anahtarıyla birebir aynı.

## Ürün kodu ve klasörler

- Kodlar: `SA-001`, `SA-002` … ve otomatik verilir.
- `SA-900`…`SA-999` aralığı **yalnızca deneme** ürünleri içindir. Bu ürünler asla Etsy'ye gönderilmez.
- Klasör adı `SA-###_Ad` biçimindedir. Alt klasörler:

```
01_Orijinal_Kaynak        kaynak dosyanın değiştirilmemiş kopyası
02_Desen_Verisi           ana veri + OXS, SVG, CSV, PNG (1 px ve 10 px)
03_PDF_Dosyalari          6 tür A4 + 3 tür US Letter
04_Mockuplar              4K render (kumaşlı/şeffaf), PSD mockup'lar, Gercek_Fotograf/
05_Etsy_Gorselleri        13 görsel, 2000×2000
06_Etsy_Listeleme         listing.json (yapılandırılmış) + listing.txt
07_Video                  tanıtım videosu (MP4, ~10 sn, sessiz)
08_Kalite_Kontrol         QC raporu, PDF önizlemeleri, kontakt sayfası
09_Musteri_Indirme_Paketi Etsy'ye yüklenecek 5 dijital dosya
10_Yedekler               değişen her dosyanın önceki hali (zaman damgalı)
```

- **Üzerine yazma yoktur:** içerik aynıysa dosyaya dokunulmaz, farklıysa eskisi `10_Yedekler/<zaman>/` altına taşınır.
- Aynı ana veri her zaman bayt bayt aynı PDF ve ZIP üretir.
- Yasak adlar: Untitled, Test, Final2, Kopya, Yeni Desen, İsimsiz.

## Müşteri paketi (5 dosya)

1. `<kod> <Ad> - Color Chart (A4).pdf`
2. `<kod> <Ad> - Black-White Chart (A4).pdf`
3. `<kod> <Ad> - Plain Chart (A4).pdf`: sade, sembollü şema; tablet şema okuyucuları için. "Pattern Keeper uyumlu" ifadesi gerçek testten sonra kullanılır.
4. `<kod> <Ad> - Extras (One Page, Quick Reference, OXS).zip`
5. `<kod> <Ad> - US Letter Charts.zip`

## PDF içeriği

- Kapak
- Desen bilgileri
- Bitmiş ölçü tablosu: 11–22 CT ve 25/28/32 CT (2 üstü)
- İplik kat sayısı
- Şema okuma rehberi
- Sembol ve DMC anahtarı (ilmek sayısı, çile)
- Gerekirse şema haritası
- Büyük baskı şema sayfaları. Her sayfada:
  - 10'luk kalın çizgiler
  - koordinat numaraları
  - merkez okları
  - mini harita
  - o sayfadaki renkler
- Teşekkür ve lisans sayfası

PDF'ler vektördür. Türkçe karakterli yazı tipi gömülüdür.
