# EN-003 Sports Mom SVG Bundle - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-08 10:24  
Kapsam: 12 tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN003-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**

**Genel sonuc:** TUM KONTROLLER GECTI (408 kontrol)

## Ozet

| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |
|---|---|---|---|---|---|---|---|---|
| 01 | Soccer Mom Script | 100 x 56.655 | 5 | 7 | 415 | 0.9968 | 0.027 | GECTI |
| 02 | Soccer Mom Badge | 100 x 99.766 | 11 | 11 | 601 | 0.9959 | 0.0266 | GECTI |
| 03 | Cheer Mom Script | 100 x 54.341 | 4 | 3 | 317 | 0.9947 | 0.0257 | GECTI |
| 04 | Cheer Mom Badge | 99.965 x 100 | 14 | 6 | 534 | 0.9973 | 0.0262 | GECTI |
| 05 | Softball Mom Script | 100 x 56.16 | 7 | 12 | 580 | 0.9966 | 0.0271 | GECTI |
| 06 | Softball Mom Badge | 99.972 x 100 | 15 | 9 | 625 | 0.9976 | 0.0263 | GECTI |
| 07 | Volleyball Mom Script | 100 x 61.869 | 4 | 21 | 589 | 0.9954 | 0.0272 | GECTI |
| 08 | Volleyball Mom Badge | 100 x 97.622 | 15 | 15 | 636 | 0.9942 | 0.0266 | GECTI |
| 09 | Basketball Mom Script | 100 x 50.32 | 12 | 10 | 577 | 0.9949 | 0.0263 | GECTI |
| 10 | Basketball Mom Badge | 100 x 97.12 | 22 | 11 | 628 | 0.9968 | 0.0263 | GECTI |
| 11 | Baseball Mom Script | 100 x 54.755 | 7 | 8 | 548 | 0.9968 | 0.0263 | GECTI |
| 12 | Baseball Mom Badge | 99.942 x 100 | 15 | 11 | 655 | 0.9948 | 0.026 | GECTI |

## 01 Soccer Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 17414 bayt |
| dxf: dosya var ve bos degil | GECTI | 197670 bayt |
| eps: dosya var ve bos degil | GECTI | 22554 bayt |
| pdf: dosya var ve bos degil | GECTI | 8959 bayt |
| png: dosya var ve bos degil | GECTI | 247854 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x56.655 mm, viewBox ayni | GECTI | 100mm x 56.655mm, viewBox 0 0 100 56.655 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 12 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 7, dosyada 7 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 5 parca, en kucugu 220.4 mm2 |
| tasarim tuval icinde | GECTI | 1.97,1.98 - 98.02,54.63 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 12 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x56.655 mm | GECTI | 100.00 x 56.66 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=12, h=12, c=415 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 161 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=12, closepath=12, curveto=415 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1700) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %60.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9971, pdf (Ghostscript) 0.9976, eps (Ghostscript) 0.9976, png (3000 px) 0.9968, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 415, eps 415, pdf 415 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0270 mm |

## 02 Soccer Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 25221 bayt |
| dxf: dosya var ve bos degil | GECTI | 271952 bayt |
| eps: dosya var ve bos degil | GECTI | 33538 bayt |
| pdf: dosya var ve bos degil | GECTI | 12796 bayt |
| png: dosya var ve bos degil | GECTI | 373800 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x99.766 mm, viewBox ayni | GECTI | 100mm x 99.766mm, viewBox 0 0 100 99.766 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 22 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 11, dosyada 11 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 11 parca, en kucugu 27.2 mm2 |
| tasarim tuval icinde | GECTI | 2.65,2.01 - 97.35,97.79 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 22 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.71 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x99.766 mm | GECTI | 100.00 x 99.77 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=22, h=22, c=601 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 283 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=22, closepath=22, curveto=601 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2993) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %68.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9975, pdf (Ghostscript) 0.9959, eps (Ghostscript) 0.9959, png (3000 px) 0.9977, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 601, eps 601, pdf 601 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0266 mm |

## 03 Cheer Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 13270 bayt |
| dxf: dosya var ve bos degil | GECTI | 154879 bayt |
| eps: dosya var ve bos degil | GECTI | 17126 bayt |
| pdf: dosya var ve bos degil | GECTI | 6770 bayt |
| png: dosya var ve bos degil | GECTI | 207735 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x54.341 mm, viewBox ayni | GECTI | 100mm x 54.341mm, viewBox 0 0 100 54.341 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 7 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 371.6 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.01 - 98.02,51.87 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 7 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x54.341 mm | GECTI | 100.00 x 54.34 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=7, h=7, c=317 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 155 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=7, closepath=7, curveto=317 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1630) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %58.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9947, pdf (Ghostscript) 0.9963, eps (Ghostscript) 0.9963, png (3000 px) 0.9978, dxf (ezdxf) 0.9992 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 317, eps 317, pdf 317 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0257 mm |

## 04 Cheer Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 22258 bayt |
| dxf: dosya var ve bos degil | GECTI | 237438 bayt |
| eps: dosya var ve bos degil | GECTI | 29863 bayt |
| pdf: dosya var ve bos degil | GECTI | 11562 bayt |
| png: dosya var ve bos degil | GECTI | 340722 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 99.965x100 mm, viewBox ayni | GECTI | 99.965mm x 100mm, viewBox 0 0 99.965 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 20 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 6, dosyada 6 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 14 parca, en kucugu 27.2 mm2 |
| tasarim tuval icinde | GECTI | 2.65,1.99 - 97.32,98.02 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 20 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.67 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 99.965x100 mm | GECTI | 99.96 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=20, h=20, c=534 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=20, closepath=20, curveto=534 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2999, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %68.1 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9980, pdf (Ghostscript) 0.9973, eps (Ghostscript) 0.9973, png (3000 px) 0.9982, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 534, eps 534, pdf 534 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0262 mm |

## 05 Softball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 24214 bayt |
| dxf: dosya var ve bos degil | GECTI | 258856 bayt |
| eps: dosya var ve bos degil | GECTI | 31728 bayt |
| pdf: dosya var ve bos degil | GECTI | 12271 bayt |
| png: dosya var ve bos degil | GECTI | 283653 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x56.16 mm, viewBox ayni | GECTI | 100mm x 56.16mm, viewBox 0 0 100 56.16 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 19 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 12, dosyada 12 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 7 parca, en kucugu 61.8 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.00 - 98.03,54.15 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 19 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x56.16 mm | GECTI | 100.00 x 56.16 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=19, h=19, c=580 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 160 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=19, closepath=19, curveto=580 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1685) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %50.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9969, pdf (Ghostscript) 0.9971, eps (Ghostscript) 0.9971, png (3000 px) 0.9966, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 580, eps 580, pdf 580 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0271 mm |

## 06 Softball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 26040 bayt |
| dxf: dosya var ve bos degil | GECTI | 285895 bayt |
| eps: dosya var ve bos degil | GECTI | 34869 bayt |
| pdf: dosya var ve bos degil | GECTI | 13546 bayt |
| png: dosya var ve bos degil | GECTI | 385971 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 99.972x100 mm, viewBox ayni | GECTI | 99.972mm x 100mm, viewBox 0 0 99.972 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 24 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 9, dosyada 9 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 27.2 mm2 |
| tasarim tuval icinde | GECTI | 2.65,2.12 - 97.33,98.03 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 24 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.68 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 99.972x100 mm | GECTI | 99.97 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=24, h=24, c=625 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=24, closepath=24, curveto=625 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2999, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %56.8 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9976, pdf (Ghostscript) 0.9976, eps (Ghostscript) 0.9976, png (3000 px) 0.9976, dxf (ezdxf) 0.9992 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 625, eps 625, pdf 625 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 07 Volleyball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 24603 bayt |
| dxf: dosya var ve bos degil | GECTI | 270127 bayt |
| eps: dosya var ve bos degil | GECTI | 32663 bayt |
| pdf: dosya var ve bos degil | GECTI | 12574 bayt |
| png: dosya var ve bos degil | GECTI | 305661 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x61.869 mm, viewBox ayni | GECTI | 100mm x 61.869mm, viewBox 0 0 100 61.869 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 25 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 21, dosyada 21 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 292.8 mm2 |
| tasarim tuval icinde | GECTI | 1.97,2.00 - 98.02,59.85 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 25 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x61.869 mm | GECTI | 100.00 x 61.87 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=25, h=25, c=589 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 176 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=25, closepath=25, curveto=589 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1856) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %59.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9960, pdf (Ghostscript) 0.9954, eps (Ghostscript) 0.9954, png (3000 px) 0.9964, dxf (ezdxf) 0.9986 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 589, eps 589, pdf 589 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0272 mm |

## 08 Volleyball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 26712 bayt |
| dxf: dosya var ve bos degil | GECTI | 308838 bayt |
| eps: dosya var ve bos degil | GECTI | 35652 bayt |
| pdf: dosya var ve bos degil | GECTI | 13775 bayt |
| png: dosya var ve bos degil | GECTI | 437734 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x97.622 mm, viewBox ayni | GECTI | 100mm x 97.622mm, viewBox 0 0 100 97.622 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 30 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 15, dosyada 15 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 25.8 mm2 |
| tasarim tuval icinde | GECTI | 2.23,2.13 - 97.82,95.64 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 30 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.59 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x97.622 mm | GECTI | 100.00 x 97.62 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=30, h=30, c=636 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 277 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=30, closepath=30, curveto=636 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2929) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %66.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9963, pdf (Ghostscript) 0.9942, eps (Ghostscript) 0.9942, png (3000 px) 0.9954, dxf (ezdxf) 0.9986 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 636, eps 636, pdf 636 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0266 mm |

## 09 Basketball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 24019 bayt |
| dxf: dosya var ve bos degil | GECTI | 256255 bayt |
| eps: dosya var ve bos degil | GECTI | 31503 bayt |
| pdf: dosya var ve bos degil | GECTI | 12147 bayt |
| png: dosya var ve bos degil | GECTI | 252860 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x50.32 mm, viewBox ayni | GECTI | 100mm x 50.32mm, viewBox 0 0 100 50.32 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 22 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 10, dosyada 10 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 12 parca, en kucugu 47.7 mm2 |
| tasarim tuval icinde | GECTI | 1.99,1.99 - 98.03,48.25 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 22 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.04 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x50.32 mm | GECTI | 100.00 x 50.32 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=22, h=22, c=577 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 143 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=22, closepath=22, curveto=577 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1510) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %51.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9953, pdf (Ghostscript) 0.9963, eps (Ghostscript) 0.9963, png (3000 px) 0.9949, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 577, eps 577, pdf 577 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 10 Basketball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 26423 bayt |
| dxf: dosya var ve bos degil | GECTI | 299310 bayt |
| eps: dosya var ve bos degil | GECTI | 35301 bayt |
| pdf: dosya var ve bos degil | GECTI | 13378 bayt |
| png: dosya var ve bos degil | GECTI | 382687 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x97.12 mm, viewBox ayni | GECTI | 100mm x 97.12mm, viewBox 0 0 100 97.12 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 33 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 11, dosyada 11 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 22 parca, en kucugu 25.5 mm2 |
| tasarim tuval icinde | GECTI | 2.18,2.07 - 97.83,95.14 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 33 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.64 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x97.12 mm | GECTI | 100.00 x 97.12 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=33, h=33, c=628 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 276 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=33, closepath=33, curveto=628 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2914) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %57.2 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9975, pdf (Ghostscript) 0.9968, eps (Ghostscript) 0.9968, png (3000 px) 0.9980, dxf (ezdxf) 0.9992 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 628, eps 628, pdf 628 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 11 Baseball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 22820 bayt |
| dxf: dosya var ve bos degil | GECTI | 242005 bayt |
| eps: dosya var ve bos degil | GECTI | 29746 bayt |
| pdf: dosya var ve bos degil | GECTI | 11562 bayt |
| png: dosya var ve bos degil | GECTI | 264876 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x54.755 mm, viewBox ayni | GECTI | 100mm x 54.755mm, viewBox 0 0 100 54.755 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 15 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 8, dosyada 8 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 7 parca, en kucugu 64.7 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.00 - 98.03,52.74 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 15 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x54.755 mm | GECTI | 100.00 x 54.75 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=15, h=15, c=548 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 156 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=15, closepath=15, curveto=548 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1643) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %52.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9972, pdf (Ghostscript) 0.9979, eps (Ghostscript) 0.9979, png (3000 px) 0.9968, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 548, eps 548, pdf 548 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 12 Baseball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 27277 bayt |
| dxf: dosya var ve bos degil | GECTI | 295203 bayt |
| eps: dosya var ve bos degil | GECTI | 36595 bayt |
| pdf: dosya var ve bos degil | GECTI | 14211 bayt |
| png: dosya var ve bos degil | GECTI | 389806 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 99.942x100 mm, viewBox ayni | GECTI | 99.942mm x 100mm, viewBox 0 0 99.942 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 26 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 11, dosyada 11 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 27.2 mm2 |
| tasarim tuval icinde | GECTI | 2.65,2.08 - 97.30,98.02 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 26 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.65 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 99.942x100 mm | GECTI | 99.94 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=26, h=26, c=655 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=26, closepath=26, curveto=655 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2998, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %56.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9948, pdf (Ghostscript) 0.9960, eps (Ghostscript) 0.9960, png (3000 px) 0.9983, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 655, eps 655, pdf 655 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0260 mm |
