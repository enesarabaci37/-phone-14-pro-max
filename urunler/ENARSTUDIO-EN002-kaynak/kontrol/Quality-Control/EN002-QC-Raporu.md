# EN-002 Kilim Motifs SVG Bundle - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-07 19:08  
Kapsam: 12 tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN002-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**

**Genel sonuc:** TUM KONTROLLER GECTI (408 kontrol)

## Ozet

| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |
|---|---|---|---|---|---|---|---|---|
| 01 | Evil Eye (Göz) | 100 x 100 | 6 | 1 | 109 | 0.9976 | 0.0252 | GECTI |
| 02 | Star (Yıldız) | 100 x 100 | 2 | 1 | 212 | 0.9986 | 0.025 | GECTI |
| 03 | Ram's Horn (Koçboynuzu) | 93.762 x 100 | 1 | 2 | 182 | 0.9964 | 0.0255 | GECTI |
| 04 | Hands on Hips (Elibelinde) | 94.885 x 100 | 2 | 2 | 96 | 0.9967 | 0.026 | GECTI |
| 05 | Tree of Life (Hayat Ağacı) | 73.228 x 100 | 1 | 0 | 263 | 0.9942 | 0.0252 | GECTI |
| 06 | Amulet (Muska) | 93.6 x 100 | 2 | 1 | 160 | 0.9981 | 0.0255 | GECTI |
| 07 | Water Path (Su Yolu) | 100 x 91.447 | 3 | 0 | 210 | 0.9958 | 0.0257 | GECTI |
| 08 | Burdock (Pıtrak) | 100 x 100 | 10 | 1 | 136 | 0.9977 | 0.0203 | GECTI |
| 09 | Fetter (Bukağı) | 100 x 66.286 | 2 | 0 | 128 | 0.9944 | 0.0256 | GECTI |
| 10 | Hair Band (Saç Bağı) | 100 x 82.545 | 1 | 2 | 117 | 0.9971 | 0.0252 | GECTI |
| 11 | Scorpion (Akrep) | 84.397 x 100 | 1 | 0 | 202 | 0.9951 | 0.0256 | GECTI |
| 12 | Medallion (Göbek) | 100 x 100 | 3 | 3 | 148 | 0.9961 | 0.0244 | GECTI |

## 01 Evil Eye (Göz)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4821 bayt |
| dxf: dosya var ve bos degil | GECTI | 66999 bayt |
| eps: dosya var ve bos degil | GECTI | 6533 bayt |
| pdf: dosya var ve bos degil | GECTI | 2759 bayt |
| png: dosya var ve bos degil | GECTI | 258754 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x100 mm, viewBox ayni | GECTI | 100mm x 100mm, viewBox 0 0 100 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 7 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 1, dosyada 1 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 6 parca, en kucugu 77.3 mm2 |
| tasarim tuval icinde | GECTI | 2.32,2.33 - 97.68,97.68 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 7 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.36 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x100 mm | GECTI | 100.00 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=7, h=7, c=109 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=7, closepath=7, curveto=109 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %80.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9978, pdf (Ghostscript) 0.9976, eps (Ghostscript) 0.9976, png (3000 px) 0.9978, dxf (ezdxf) 0.9993 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 109, eps 109, pdf 109 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0252 mm |

## 02 Star (Yıldız)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8955 bayt |
| dxf: dosya var ve bos degil | GECTI | 114371 bayt |
| eps: dosya var ve bos degil | GECTI | 11972 bayt |
| pdf: dosya var ve bos degil | GECTI | 4159 bayt |
| png: dosya var ve bos degil | GECTI | 239668 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x100 mm, viewBox ayni | GECTI | 100mm x 100mm, viewBox 0 0 100 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 1, dosyada 1 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 623.4 mm2 |
| tasarim tuval icinde | GECTI | 2.27,2.27 - 97.73,97.73 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.45 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x100 mm | GECTI | 100.00 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=212 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=212 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %75.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9986, pdf (Ghostscript) 0.9997, eps (Ghostscript) 0.9997, png (3000 px) 0.9987, dxf (ezdxf) 0.9999 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 212, eps 212, pdf 212 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0250 mm |

## 03 Ram's Horn (Koçboynuzu)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 7647 bayt |
| dxf: dosya var ve bos degil | GECTI | 101843 bayt |
| eps: dosya var ve bos degil | GECTI | 10344 bayt |
| pdf: dosya var ve bos degil | GECTI | 4516 bayt |
| png: dosya var ve bos degil | GECTI | 254400 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 93.762x100 mm, viewBox ayni | GECTI | 93.762mm x 100mm, viewBox 0 0 93.762 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 2774.5 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.27 - 91.79,97.73 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 89.81 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 93.762x100 mm | GECTI | 93.76 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=182 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 266 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=182 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2813, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %70.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9964, pdf (Ghostscript) 0.9976, eps (Ghostscript) 0.9976, png (3000 px) 0.9971, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 182, eps 182, pdf 182 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0255 mm |

## 04 Hands on Hips (Elibelinde)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4185 bayt |
| dxf: dosya var ve bos degil | GECTI | 63735 bayt |
| eps: dosya var ve bos degil | GECTI | 5693 bayt |
| pdf: dosya var ve bos degil | GECTI | 2854 bayt |
| png: dosya var ve bos degil | GECTI | 258649 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 94.885x100 mm, viewBox ayni | GECTI | 94.885mm x 100mm, viewBox 0 0 94.885 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 4 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 179.9 mm2 |
| tasarim tuval icinde | GECTI | 2.57,2.27 - 92.32,98.01 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 4 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 89.75 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 94.885x100 mm | GECTI | 94.88 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=4, h=4, c=96 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 269 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=4, closepath=4, curveto=96 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2847, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %69.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9967, pdf (Ghostscript) 0.9983, eps (Ghostscript) 0.9983, png (3000 px) 0.9988, dxf (ezdxf) 0.9996 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 96, eps 96, pdf 96 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0260 mm |

## 05 Tree of Life (Hayat Ağacı)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 11072 bayt |
| dxf: dosya var ve bos degil | GECTI | 128472 bayt |
| eps: dosya var ve bos degil | GECTI | 14550 bayt |
| pdf: dosya var ve bos degil | GECTI | 6121 bayt |
| png: dosya var ve bos degil | GECTI | 241381 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 73.228x100 mm, viewBox ayni | GECTI | 73.228mm x 100mm, viewBox 0 0 73.228 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 1 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 2227.2 mm2 |
| tasarim tuval icinde | GECTI | 2.27,2.27 - 70.96,97.73 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 1 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 68.68 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 73.228x100 mm | GECTI | 73.23 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=1, h=1, c=263 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 208 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=1, closepath=1, curveto=263 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2197, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %69.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9942, pdf (Ghostscript) 0.9965, eps (Ghostscript) 0.9965, png (3000 px) 0.9972, dxf (ezdxf) 0.9995 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 263, eps 263, pdf 263 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0252 mm |

## 06 Amulet (Muska)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 6696 bayt |
| dxf: dosya var ve bos degil | GECTI | 92427 bayt |
| eps: dosya var ve bos degil | GECTI | 9016 bayt |
| pdf: dosya var ve bos degil | GECTI | 3734 bayt |
| png: dosya var ve bos degil | GECTI | 246706 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 93.6x100 mm, viewBox ayni | GECTI | 93.6mm x 100mm, viewBox 0 0 93.6 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 1, dosyada 1 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 263.3 mm2 |
| tasarim tuval icinde | GECTI | 2.68,2.41 - 90.92,97.74 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 88.24 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 93.6x100 mm | GECTI | 93.60 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=160 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 266 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=160 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2808, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %72.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9981, pdf (Ghostscript) 0.9991, eps (Ghostscript) 0.9991, png (3000 px) 0.9981, dxf (ezdxf) 0.9997 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 160, eps 160, pdf 160 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0255 mm |

## 07 Water Path (Su Yolu)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8832 bayt |
| dxf: dosya var ve bos degil | GECTI | 123523 bayt |
| eps: dosya var ve bos degil | GECTI | 11709 bayt |
| pdf: dosya var ve bos degil | GECTI | 4513 bayt |
| png: dosya var ve bos degil | GECTI | 327285 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x91.447 mm, viewBox ayni | GECTI | 100mm x 91.447mm, viewBox 0 0 100 91.447 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 3 parca, en kucugu 997.4 mm2 |
| tasarim tuval icinde | GECTI | 2.27,2.30 - 97.73,89.15 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.46 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x91.447 mm | GECTI | 100.00 x 91.45 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=210 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 260 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=210 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2743) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %67.1 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9961, pdf (Ghostscript) 0.9958, eps (Ghostscript) 0.9958, png (3000 px) 0.9982, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 210, eps 210, pdf 210 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0257 mm |

## 08 Burdock (Pıtrak)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 6020 bayt |
| dxf: dosya var ve bos degil | GECTI | 87101 bayt |
| eps: dosya var ve bos degil | GECTI | 8092 bayt |
| pdf: dosya var ve bos degil | GECTI | 3047 bayt |
| png: dosya var ve bos degil | GECTI | 273984 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x100 mm, viewBox ayni | GECTI | 100mm x 100mm, viewBox 0 0 100 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 11 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 1, dosyada 1 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 10 parca, en kucugu 79.1 mm2 |
| tasarim tuval icinde | GECTI | 2.27,2.27 - 97.73,97.73 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 11 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.45 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x100 mm | GECTI | 100.00 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=11, h=11, c=136 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=11, closepath=11, curveto=136 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %78.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9977, pdf (Ghostscript) 0.9977, eps (Ghostscript) 0.9977, png (3000 px) 0.9979, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 136, eps 136, pdf 136 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0203 mm |

## 09 Fetter (Bukağı)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5488 bayt |
| dxf: dosya var ve bos degil | GECTI | 77540 bayt |
| eps: dosya var ve bos degil | GECTI | 7248 bayt |
| pdf: dosya var ve bos degil | GECTI | 3505 bayt |
| png: dosya var ve bos degil | GECTI | 205686 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x66.286 mm, viewBox ayni | GECTI | 100mm x 66.286mm, viewBox 0 0 100 66.286 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 2 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 843.0 mm2 |
| tasarim tuval icinde | GECTI | 2.27,2.26 - 97.73,64.02 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 2 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.46 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x66.286 mm | GECTI | 100.00 x 66.29 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=2, h=2, c=128 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 188 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=2, closepath=2, curveto=128 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1989) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %74.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9944, pdf (Ghostscript) 0.9959, eps (Ghostscript) 0.9959, png (3000 px) 0.9979, dxf (ezdxf) 0.9994 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 128, eps 128, pdf 128 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0256 mm |

## 10 Hair Band (Saç Bağı)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4940 bayt |
| dxf: dosya var ve bos degil | GECTI | 72899 bayt |
| eps: dosya var ve bos degil | GECTI | 6725 bayt |
| pdf: dosya var ve bos degil | GECTI | 3155 bayt |
| png: dosya var ve bos degil | GECTI | 221670 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x82.545 mm, viewBox ayni | GECTI | 100mm x 82.545mm, viewBox 0 0 100 82.545 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 2818.1 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.92 - 98.00,79.63 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.01 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x82.545 mm | GECTI | 100.00 x 82.55 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=117 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 234 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=117 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2476) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %65.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9974, pdf (Ghostscript) 0.9971, eps (Ghostscript) 0.9971, png (3000 px) 0.9998, dxf (ezdxf) 0.9999 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 117, eps 117, pdf 117 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0252 mm |

## 11 Scorpion (Akrep)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8521 bayt |
| dxf: dosya var ve bos degil | GECTI | 107621 bayt |
| eps: dosya var ve bos degil | GECTI | 11321 bayt |
| pdf: dosya var ve bos degil | GECTI | 4994 bayt |
| png: dosya var ve bos degil | GECTI | 259816 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 84.397x100 mm, viewBox ayni | GECTI | 84.397mm x 100mm, viewBox 0 0 84.397 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 1 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 2214.4 mm2 |
| tasarim tuval icinde | GECTI | 2.26,2.22 - 82.14,97.74 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 1 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 79.88 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 84.397x100 mm | GECTI | 84.40 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=1, h=1, c=202 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 240 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=1, closepath=1, curveto=202 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2532, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %73.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9951, pdf (Ghostscript) 0.9967, eps (Ghostscript) 0.9967, png (3000 px) 0.9978, dxf (ezdxf) 0.9993 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 202, eps 202, pdf 202 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0256 mm |

## 12 Medallion (Göbek)

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 6414 bayt |
| dxf: dosya var ve bos degil | GECTI | 99654 bayt |
| eps: dosya var ve bos degil | GECTI | 8617 bayt |
| pdf: dosya var ve bos degil | GECTI | 3424 bayt |
| png: dosya var ve bos degil | GECTI | 310683 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x100 mm, viewBox ayni | GECTI | 100mm x 100mm, viewBox 0 0 100 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 3 parca, en kucugu 287.9 mm2 |
| tasarim tuval icinde | GECTI | 2.27,2.27 - 97.73,97.73 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.45 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x100 mm | GECTI | 100.00 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=148 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=148 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %72.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9965, pdf (Ghostscript) 0.9995, eps (Ghostscript) 0.9995, png (3000 px) 0.9961, dxf (ezdxf) 0.9999 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 148, eps 148, pdf 148 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0244 mm |
