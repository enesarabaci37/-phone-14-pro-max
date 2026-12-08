# EN-003 Sports Mom SVG Bundle - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-08 09:12  
Kapsam: 12 tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN003-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**

**Genel sonuc:** TUM KONTROLLER GECTI (408 kontrol)

## Ozet

| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |
|---|---|---|---|---|---|---|---|---|
| 01 | Soccer Mom Script | 100 x 51.313 | 9 | 5 | 415 | 0.9950 | 0.0267 | GECTI |
| 02 | Soccer Mom Badge | 100 x 89.34 | 17 | 15 | 567 | 0.9931 | 0.026 | GECTI |
| 03 | Cheer Mom Script | 100 x 53.254 | 9 | 2 | 348 | 0.9959 | 0.0256 | GECTI |
| 04 | Cheer Mom Badge | 100 x 89.208 | 20 | 10 | 547 | 0.9971 | 0.0266 | GECTI |
| 05 | Softball Mom Script | 100 x 55.209 | 13 | 3 | 586 | 0.9949 | 0.026 | GECTI |
| 06 | Softball Mom Badge | 100 x 88.594 | 19 | 12 | 733 | 0.9926 | 0.0265 | GECTI |
| 07 | Volleyball Mom Script | 100 x 54.883 | 13 | 3 | 523 | 0.9938 | 0.0263 | GECTI |
| 08 | Volleyball Mom Badge | 100 x 87.196 | 23 | 10 | 573 | 0.9934 | 0.0263 | GECTI |
| 09 | Basketball Mom Script | 100 x 49.589 | 15 | 2 | 516 | 0.9929 | 0.0259 | GECTI |
| 10 | Basketball Mom Badge | 100 x 87.117 | 28 | 10 | 607 | 0.9957 | 0.0262 | GECTI |
| 11 | Baseball Mom Script | 100 x 53.415 | 13 | 5 | 593 | 0.9949 | 0.0256 | GECTI |
| 12 | Baseball Mom Badge | 100 x 88.477 | 19 | 12 | 745 | 0.9932 | 0.0264 | GECTI |

## 01 Soccer Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 17340 bayt |
| dxf: dosya var ve bos degil | GECTI | 202050 bayt |
| eps: dosya var ve bos degil | GECTI | 22586 bayt |
| pdf: dosya var ve bos degil | GECTI | 9111 bayt |
| png: dosya var ve bos degil | GECTI | 255875 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x51.313 mm, viewBox ayni | GECTI | 100mm x 51.313mm, viewBox 0 0 100 51.313 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 14 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 5, dosyada 5 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 9 parca, en kucugu 123.5 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.01 - 98.02,49.31 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 14 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x51.313 mm | GECTI | 100.00 x 51.31 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=14, h=14, c=415 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 146 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=14, closepath=14, curveto=415 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1539) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %54.8 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9950, pdf (Ghostscript) 0.9970, eps (Ghostscript) 0.9970, png (3000 px) 0.9952, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 415, eps 415, pdf 415 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0267 mm |

## 02 Soccer Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 23929 bayt |
| dxf: dosya var ve bos degil | GECTI | 260564 bayt |
| eps: dosya var ve bos degil | GECTI | 31940 bayt |
| pdf: dosya var ve bos degil | GECTI | 11961 bayt |
| png: dosya var ve bos degil | GECTI | 339432 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x89.34 mm, viewBox ayni | GECTI | 100mm x 89.34mm, viewBox 0 0 100 89.34 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 32 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 15, dosyada 15 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 17 parca, en kucugu 9.1 mm2 |
| tasarim tuval icinde | GECTI | 2.96,2.02 - 97.05,87.34 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 32 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.09 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x89.34 mm | GECTI | 100.00 x 89.34 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=32, h=32, c=567 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 254 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=32, closepath=32, curveto=567 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2680) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %71.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9931, pdf (Ghostscript) 0.9932, eps (Ghostscript) 0.9932, png (3000 px) 0.9977, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 567, eps 567, pdf 567 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0260 mm |

## 03 Cheer Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 14586 bayt |
| dxf: dosya var ve bos degil | GECTI | 168270 bayt |
| eps: dosya var ve bos degil | GECTI | 18929 bayt |
| pdf: dosya var ve bos degil | GECTI | 7744 bayt |
| png: dosya var ve bos degil | GECTI | 224600 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x53.254 mm, viewBox ayni | GECTI | 100mm x 53.254mm, viewBox 0 0 100 53.254 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 11 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 9 parca, en kucugu 7.3 mm2 |
| tasarim tuval icinde | GECTI | 1.98,1.98 - 98.02,50.99 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 11 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.04 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x53.254 mm | GECTI | 100.00 x 53.25 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=11, h=11, c=348 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 151 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=11, closepath=11, curveto=348 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1598) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %56.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9960, pdf (Ghostscript) 0.9986, eps (Ghostscript) 0.9986, png (3000 px) 0.9959, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 348, eps 348, pdf 348 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0256 mm |

## 04 Cheer Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 23022 bayt |
| dxf: dosya var ve bos degil | GECTI | 250813 bayt |
| eps: dosya var ve bos degil | GECTI | 30636 bayt |
| pdf: dosya var ve bos degil | GECTI | 11401 bayt |
| png: dosya var ve bos degil | GECTI | 312268 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x89.208 mm, viewBox ayni | GECTI | 100mm x 89.208mm, viewBox 0 0 100 89.208 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 30 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 10, dosyada 10 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 20 parca, en kucugu 9.1 mm2 |
| tasarim tuval icinde | GECTI | 2.96,2.00 - 97.05,87.22 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 30 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.09 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x89.208 mm | GECTI | 100.00 x 89.21 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=30, h=30, c=547 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 253 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=30, closepath=30, curveto=547 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2676) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %72.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9971, pdf (Ghostscript) 0.9972, eps (Ghostscript) 0.9972, png (3000 px) 0.9971, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 547, eps 547, pdf 547 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0266 mm |

## 05 Softball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 24464 bayt |
| dxf: dosya var ve bos degil | GECTI | 252655 bayt |
| eps: dosya var ve bos degil | GECTI | 31804 bayt |
| pdf: dosya var ve bos degil | GECTI | 12595 bayt |
| png: dosya var ve bos degil | GECTI | 272264 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x55.209 mm, viewBox ayni | GECTI | 100mm x 55.209mm, viewBox 0 0 100 55.209 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 16 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 13 parca, en kucugu 4.3 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.02 - 98.02,53.20 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 16 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.04 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x55.209 mm | GECTI | 100.00 x 55.21 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=16, h=16, c=586 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 157 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=16, closepath=16, curveto=586 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1656) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %55.8 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9949, pdf (Ghostscript) 0.9975, eps (Ghostscript) 0.9975, png (3000 px) 0.9951, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 586, eps 586, pdf 586 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0260 mm |

## 06 Softball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 30797 bayt |
| dxf: dosya var ve bos degil | GECTI | 316863 bayt |
| eps: dosya var ve bos degil | GECTI | 41093 bayt |
| pdf: dosya var ve bos degil | GECTI | 15461 bayt |
| png: dosya var ve bos degil | GECTI | 363358 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x88.594 mm, viewBox ayni | GECTI | 100mm x 88.594mm, viewBox 0 0 100 88.594 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 31 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 12, dosyada 12 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 19 parca, en kucugu 9.1 mm2 |
| tasarim tuval icinde | GECTI | 2.96,2.02 - 97.04,86.60 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 31 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.08 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x88.594 mm | GECTI | 100.00 x 88.59 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=31, h=31, c=733 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 252 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=31, closepath=31, curveto=733 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2658) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %66.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9927, pdf (Ghostscript) 0.9926, eps (Ghostscript) 0.9926, png (3000 px) 0.9976, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 733, eps 733, pdf 733 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0265 mm |

## 07 Volleyball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 21805 bayt |
| dxf: dosya var ve bos degil | GECTI | 238914 bayt |
| eps: dosya var ve bos degil | GECTI | 28344 bayt |
| pdf: dosya var ve bos degil | GECTI | 11353 bayt |
| png: dosya var ve bos degil | GECTI | 272940 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x54.883 mm, viewBox ayni | GECTI | 100mm x 54.883mm, viewBox 0 0 100 54.883 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 16 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 13 parca, en kucugu 13.3 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.02 - 98.02,52.89 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 16 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x54.883 mm | GECTI | 100.00 x 54.88 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=16, h=16, c=523 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 156 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=16, closepath=16, curveto=523 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1646) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %53.1 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9938, pdf (Ghostscript) 0.9959, eps (Ghostscript) 0.9959, png (3000 px) 0.9950, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 523, eps 523, pdf 523 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 08 Volleyball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 24166 bayt |
| dxf: dosya var ve bos degil | GECTI | 265433 bayt |
| eps: dosya var ve bos degil | GECTI | 32225 bayt |
| pdf: dosya var ve bos degil | GECTI | 12131 bayt |
| png: dosya var ve bos degil | GECTI | 337489 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x87.196 mm, viewBox ayni | GECTI | 100mm x 87.196mm, viewBox 0 0 100 87.196 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 33 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 10, dosyada 10 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 23 parca, en kucugu 9.1 mm2 |
| tasarim tuval icinde | GECTI | 2.96,2.00 - 97.05,85.20 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 33 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.09 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x87.196 mm | GECTI | 100.00 x 87.20 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=33, h=33, c=573 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 248 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=33, closepath=33, curveto=573 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2616) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %66.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9935, pdf (Ghostscript) 0.9934, eps (Ghostscript) 0.9934, png (3000 px) 0.9976, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 573, eps 573, pdf 573 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0263 mm |

## 09 Basketball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 21566 bayt |
| dxf: dosya var ve bos degil | GECTI | 230354 bayt |
| eps: dosya var ve bos degil | GECTI | 27913 bayt |
| pdf: dosya var ve bos degil | GECTI | 11046 bayt |
| png: dosya var ve bos degil | GECTI | 242797 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x49.589 mm, viewBox ayni | GECTI | 100mm x 49.589mm, viewBox 0 0 100 49.589 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 17 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 22.6 mm2 |
| tasarim tuval icinde | GECTI | 1.99,2.02 - 98.01,47.53 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 17 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.02 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x49.589 mm | GECTI | 100.00 x 49.59 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=17, h=17, c=516 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 141 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=17, closepath=17, curveto=516 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1488) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %52.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9929, pdf (Ghostscript) 0.9955, eps (Ghostscript) 0.9955, png (3000 px) 0.9960, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 516, eps 516, pdf 516 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0259 mm |

## 10 Basketball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 25601 bayt |
| dxf: dosya var ve bos degil | GECTI | 278067 bayt |
| eps: dosya var ve bos degil | GECTI | 34258 bayt |
| pdf: dosya var ve bos degil | GECTI | 12624 bayt |
| png: dosya var ve bos degil | GECTI | 327694 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x87.117 mm, viewBox ayni | GECTI | 100mm x 87.117mm, viewBox 0 0 100 87.117 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 38 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 10, dosyada 10 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 28 parca, en kucugu 9.1 mm2 |
| tasarim tuval icinde | GECTI | 2.96,2.01 - 97.05,85.13 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 38 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.09 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x87.117 mm | GECTI | 100.00 x 87.12 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=38, h=38, c=607 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 247 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=38, closepath=38, curveto=607 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2614) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %66.8 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9961, pdf (Ghostscript) 0.9957, eps (Ghostscript) 0.9957, png (3000 px) 0.9959, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 607, eps 607, pdf 607 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0262 mm |

## 11 Baseball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 24786 bayt |
| dxf: dosya var ve bos degil | GECTI | 253055 bayt |
| eps: dosya var ve bos degil | GECTI | 32009 bayt |
| pdf: dosya var ve bos degil | GECTI | 12827 bayt |
| png: dosya var ve bos degil | GECTI | 272195 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x53.415 mm, viewBox ayni | GECTI | 100mm x 53.415mm, viewBox 0 0 100 53.415 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 18 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 5, dosyada 5 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 13 parca, en kucugu 4.2 mm2 |
| tasarim tuval icinde | GECTI | 1.98,2.03 - 98.02,51.40 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 18 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x53.415 mm | GECTI | 100.00 x 53.42 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=18, h=18, c=593 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 152 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=18, closepath=18, curveto=593 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1602) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %55.8 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9949, pdf (Ghostscript) 0.9971, eps (Ghostscript) 0.9971, png (3000 px) 0.9950, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 593, eps 593, pdf 593 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0256 mm |

## 12 Baseball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 31343 bayt |
| dxf: dosya var ve bos degil | GECTI | 320032 bayt |
| eps: dosya var ve bos degil | GECTI | 41739 bayt |
| pdf: dosya var ve bos degil | GECTI | 15709 bayt |
| png: dosya var ve bos degil | GECTI | 363882 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x88.477 mm, viewBox ayni | GECTI | 100mm x 88.477mm, viewBox 0 0 100 88.477 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 31 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 12, dosyada 12 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 19 parca, en kucugu 9.1 mm2 |
| tasarim tuval icinde | GECTI | 2.96,2.04 - 97.04,86.48 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 31 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.08 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x88.477 mm | GECTI | 100.00 x 88.48 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=31, h=31, c=745 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 251 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=31, closepath=31, curveto=745 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2654) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %66.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9932, pdf (Ghostscript) 0.9947, eps (Ghostscript) 0.9947, png (3000 px) 0.9975, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 745, eps 745, pdf 745 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0264 mm |
