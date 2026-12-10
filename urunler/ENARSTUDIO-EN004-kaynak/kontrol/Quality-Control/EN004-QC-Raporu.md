# EN-004 Valentine Earring SVG Bundle - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-10 10:28  
Kapsam: 12 tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN004-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**

**Genel sonuc:** TUM KONTROLLER GECTI (408 kontrol)

## Ozet

| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |
|---|---|---|---|---|---|---|---|---|
| 01 | Classic Heart | 82 x 35.041 | 2 | 2 | 52 | 0.9976 | 0.0249 | GECTI |
| 02 | Open Heart | 82 x 35.041 | 2 | 4 | 84 | 0.9924 | 0.0255 | GECTI |
| 03 | Heart Teardrop | 70 x 47 | 2 | 4 | 74 | 0.9985 | 0.0248 | GECTI |
| 04 | Heart Dangle | 70 x 41.442 | 4 | 6 | 82 | 0.9960 | 0.0263 | GECTI |
| 05 | Confetti Heart | 86 x 36.813 | 2 | 8 | 127 | 0.9971 | 0.0273 | GECTI |
| 06 | Sunset Heart | 86 x 36.813 | 2 | 8 | 134 | 0.9977 | 0.0273 | GECTI |
| 07 | Love Letter | 78 x 28 | 2 | 12 | 160 | 0.9978 | 0.0252 | GECTI |
| 08 | Heart Lock | 74 x 41.201 | 2 | 4 | 114 | 0.9983 | 0.0256 | GECTI |
| 09 | Arrow Heart | 95.68 x 32.087 | 2 | 2 | 172 | 0.9949 | 0.0255 | GECTI |
| 10 | Scalloped Heart | 80.135 x 39.8 | 2 | 4 | 180 | 0.9977 | 0.0247 | GECTI |
| 11 | Daisy Heart | 76.398 x 37.199 | 2 | 4 | 150 | 0.9943 | 0.0248 | GECTI |
| 12 | Heart Hoop | 74 x 39.9 | 2 | 6 | 116 | 0.9958 | 0.0289 | GECTI |

## 01 Classic Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 2363 bayt |
| dxf: dosya var ve bos degil | GECTI | 30663 bayt |
| eps: dosya var ve bos degil | GECTI | 3161 bayt |
| pdf: dosya var ve bos degil | GECTI | 1787 bayt |
| png: dosya var ve bos degil | GECTI | 129158 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 82x35.041 mm, viewBox ayni | GECTI | 82mm x 35.041mm, viewBox 0 0 82 35.041 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 4 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 717.6 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.01 - 80.01,33.04 |
| pozitif detay >= 1.5 mm (gercek olcu) | UYARI | 2 sivri uc/ince bolge, en buyugu 0.020 mm2 (kalp ucu / ok ucu gibi sivri uc; normal kesilir) |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 4 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 78.01 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 82x35.041 mm | GECTI | 82.00 x 35.04 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=4, h=4, c=52 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 233 100 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=4, closepath=4, curveto=52 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1282) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %49.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9982, pdf (Ghostscript) 0.9976, eps (Ghostscript) 0.9976, png (3000 px) 0.9992, dxf (ezdxf) 0.9996 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 52, eps 52, pdf 52 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0249 mm |

## 02 Open Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 3674 bayt |
| dxf: dosya var ve bos degil | GECTI | 53320 bayt |
| eps: dosya var ve bos degil | GECTI | 4869 bayt |
| pdf: dosya var ve bos degil | GECTI | 2416 bayt |
| png: dosya var ve bos degil | GECTI | 166350 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 82x35.041 mm, viewBox ayni | GECTI | 82mm x 35.041mm, viewBox 0 0 82 35.041 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 4, dosyada 4 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 413.8 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.01 - 80.01,33.04 |
| pozitif detay >= 1.5 mm (gercek olcu) | UYARI | 2 sivri uc/ince bolge, en buyugu 0.020 mm2 (kalp ucu / ok ucu gibi sivri uc; normal kesilir) |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 78.01 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 82x35.041 mm | GECTI | 82.00 x 35.04 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=84 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 233 100 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=84 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1282) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %71.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9945, pdf (Ghostscript) 0.9924, eps (Ghostscript) 0.9924, png (3000 px) 0.9977, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 84, eps 84, pdf 84 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0255 mm |

## 03 Heart Teardrop

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 3311 bayt |
| dxf: dosya var ve bos degil | GECTI | 47115 bayt |
| eps: dosya var ve bos degil | GECTI | 4441 bayt |
| pdf: dosya var ve bos degil | GECTI | 2265 bayt |
| png: dosya var ve bos degil | GECTI | 210820 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 70x47 mm, viewBox ayni | GECTI | 70mm x 47mm, viewBox 0 0 70 47 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 4, dosyada 4 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 730.5 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.01 - 67.99,45.00 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 65.97 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 70x47 mm | GECTI | 70.00 x 47.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=74 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 199 134 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=74 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2014) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %55.5 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9986, pdf (Ghostscript) 0.9985, eps (Ghostscript) 0.9985, png (3000 px) 0.9986, dxf (ezdxf) 0.9994 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 74, eps 74, pdf 74 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0248 mm |

## 04 Heart Dangle

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 3741 bayt |
| dxf: dosya var ve bos degil | GECTI | 46563 bayt |
| eps: dosya var ve bos degil | GECTI | 4925 bayt |
| pdf: dosya var ve bos degil | GECTI | 2440 bayt |
| png: dosya var ve bos degil | GECTI | 184680 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 70x41.442 mm, viewBox ayni | GECTI | 70mm x 41.442mm, viewBox 0 0 70 41.442 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 10 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 6, dosyada 6 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 106.6 mm2 |
| tasarim tuval icinde | GECTI | 2.02,1.99 - 67.99,39.44 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 10 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 65.99 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 70x41.442 mm | GECTI | 70.00 x 41.44 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=10, h=10, c=82 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 199 118 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=10, closepath=10, curveto=82 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1776) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %58.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9969, pdf (Ghostscript) 0.9960, eps (Ghostscript) 0.9960, png (3000 px) 0.9987, dxf (ezdxf) 0.9993 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 82, eps 82, pdf 82 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 05 Confetti Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5509 bayt |
| dxf: dosya var ve bos degil | GECTI | 66133 bayt |
| eps: dosya var ve bos degil | GECTI | 7224 bayt |
| pdf: dosya var ve bos degil | GECTI | 3451 bayt |
| png: dosya var ve bos degil | GECTI | 160827 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 86x36.813 mm, viewBox ayni | GECTI | 86mm x 36.813mm, viewBox 0 0 86 36.813 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 10 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 8, dosyada 8 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 682.5 mm2 |
| tasarim tuval icinde | GECTI | 2.00,1.99 - 84.01,34.83 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 10 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 82.01 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 86x36.813 mm | GECTI | 86.00 x 36.81 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=10, h=10, c=127 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 244 105 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=10, closepath=10, curveto=127 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1284) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %56.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9978, pdf (Ghostscript) 0.9971, eps (Ghostscript) 0.9971, png (3000 px) 0.9986, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 127, eps 127, pdf 127 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0273 mm |

## 06 Sunset Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5842 bayt |
| dxf: dosya var ve bos degil | GECTI | 71648 bayt |
| eps: dosya var ve bos degil | GECTI | 7583 bayt |
| pdf: dosya var ve bos degil | GECTI | 3272 bayt |
| png: dosya var ve bos degil | GECTI | 138643 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 86x36.813 mm, viewBox ayni | GECTI | 86mm x 36.813mm, viewBox 0 0 86 36.813 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 10 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 8, dosyada 8 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 712.9 mm2 |
| tasarim tuval icinde | GECTI | 2.00,1.99 - 84.00,34.83 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 10 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 82.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 86x36.813 mm | GECTI | 86.00 x 36.81 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=10, h=10, c=134 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 244 105 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=10, closepath=10, curveto=134 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1284) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %54.8 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9984, pdf (Ghostscript) 0.9977, eps (Ghostscript) 0.9977, png (3000 px) 0.9990, dxf (ezdxf) 0.9993 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 134, eps 134, pdf 134 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0273 mm |

## 07 Love Letter

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 6392 bayt |
| dxf: dosya var ve bos degil | GECTI | 81310 bayt |
| eps: dosya var ve bos degil | GECTI | 9011 bayt |
| pdf: dosya var ve bos degil | GECTI | 3728 bayt |
| png: dosya var ve bos degil | GECTI | 132997 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 78x28 mm, viewBox ayni | GECTI | 78mm x 28mm, viewBox 0 0 78 28 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 14 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 12, dosyada 12 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 707.3 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.00 - 76.02,26.00 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 14 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 74.04 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 78x28 mm | GECTI | 78.00 x 28.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=14, h=14, c=160 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 222 80 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=14, closepath=14, curveto=160 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1077) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %35.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9989, pdf (Ghostscript) 0.9978, eps (Ghostscript) 0.9978, png (3000 px) 0.9991, dxf (ezdxf) 0.9994 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 160, eps 160, pdf 160 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0252 mm |

## 08 Heart Lock

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4919 bayt |
| dxf: dosya var ve bos degil | GECTI | 57873 bayt |
| eps: dosya var ve bos degil | GECTI | 6440 bayt |
| pdf: dosya var ve bos degil | GECTI | 2924 bayt |
| png: dosya var ve bos degil | GECTI | 180400 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 74x41.201 mm, viewBox ayni | GECTI | 74mm x 41.201mm, viewBox 0 0 74 41.201 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 4, dosyada 4 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 607.3 mm2 |
| tasarim tuval icinde | GECTI | 1.99,2.01 - 72.01,39.20 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 70.02 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 74x41.201 mm | GECTI | 74.00 x 41.20 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=114 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 210 117 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=114 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1670) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %60.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9986, pdf (Ghostscript) 0.9983, eps (Ghostscript) 0.9983, png (3000 px) 0.9985, dxf (ezdxf) 0.9993 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 114, eps 114, pdf 114 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0256 mm |

## 09 Arrow Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 7185 bayt |
| dxf: dosya var ve bos degil | GECTI | 70618 bayt |
| eps: dosya var ve bos degil | GECTI | 9405 bayt |
| pdf: dosya var ve bos degil | GECTI | 4337 bayt |
| png: dosya var ve bos degil | GECTI | 117661 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 95.68x32.087 mm, viewBox ayni | GECTI | 95.68mm x 32.087mm, viewBox 0 0 95.68 32.087 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 4 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 538.5 mm2 |
| tasarim tuval icinde | GECTI | 2.80,2.00 - 94.48,30.09 |
| pozitif detay >= 1.5 mm (gercek olcu) | UYARI | 3 sivri uc/ince bolge, en buyugu 0.042 mm2 (kalp ucu / ok ucu gibi sivri uc; normal kesilir) |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 4 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 91.69 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 95.68x32.087 mm | GECTI | 95.68 x 32.09 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=4, h=4, c=172 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 272 91 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=4, closepath=4, curveto=172 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1006) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %64.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9962, pdf (Ghostscript) 0.9949, eps (Ghostscript) 0.9949, png (3000 px) 0.9977, dxf (ezdxf) 0.9992 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 172, eps 172, pdf 172 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0255 mm |

## 10 Scalloped Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 7569 bayt |
| dxf: dosya var ve bos degil | GECTI | 80270 bayt |
| eps: dosya var ve bos degil | GECTI | 9879 bayt |
| pdf: dosya var ve bos degil | GECTI | 4371 bayt |
| png: dosya var ve bos degil | GECTI | 172477 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 80.135x39.8 mm, viewBox ayni | GECTI | 80.135mm x 39.8mm, viewBox 0 0 80.135 39.8 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 4, dosyada 4 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 804.2 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.00 - 78.14,37.80 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 76.13 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 80.135x39.8 mm | GECTI | 80.13 x 39.80 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=180 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 228 113 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=180 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1490) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %49.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9981, pdf (Ghostscript) 0.9977, eps (Ghostscript) 0.9977, png (3000 px) 0.9986, dxf (ezdxf) 0.9994 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 180, eps 180, pdf 180 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0247 mm |

## 11 Daisy Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 6353 bayt |
| dxf: dosya var ve bos degil | GECTI | 71190 bayt |
| eps: dosya var ve bos degil | GECTI | 8288 bayt |
| pdf: dosya var ve bos degil | GECTI | 3569 bayt |
| png: dosya var ve bos degil | GECTI | 171408 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 76.398x37.199 mm, viewBox ayni | GECTI | 76.398mm x 37.199mm, viewBox 0 0 76.398 37.199 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 4, dosyada 4 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 577.4 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.00 - 74.40,35.20 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 72.39 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 76.398x37.199 mm | GECTI | 76.40 x 37.20 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=150 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 217 106 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=150 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1461) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %59.2 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9956, pdf (Ghostscript) 0.9943, eps (Ghostscript) 0.9943, png (3000 px) 0.9970, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 150, eps 150, pdf 150 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0248 mm |

## 12 Heart Hoop

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4956 bayt |
| dxf: dosya var ve bos degil | GECTI | 70949 bayt |
| eps: dosya var ve bos degil | GECTI | 6619 bayt |
| pdf: dosya var ve bos degil | GECTI | 2999 bayt |
| png: dosya var ve bos degil | GECTI | 219809 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 74x39.9 mm, viewBox ayni | GECTI | 74mm x 39.9mm, viewBox 0 0 74 39.9 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 8 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 6, dosyada 6 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 547.1 mm2 |
| tasarim tuval icinde | GECTI | 2.02,2.02 - 72.01,37.89 |
| pozitif detay >= 1.5 mm (gercek olcu) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (gercek olcu) | GECTI | 0 dar kama/bosluk |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 8 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 69.99 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 74x39.9 mm | GECTI | 74.00 x 39.90 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=8, h=8, c=116 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 210 114 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=8, closepath=8, curveto=116 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1618) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %62.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9977, pdf (Ghostscript) 0.9958, eps (Ghostscript) 0.9958, png (3000 px) 0.9976, dxf (ezdxf) 0.9982 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 116, eps 116, pdf 116 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0289 mm |
