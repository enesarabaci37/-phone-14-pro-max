# EN-003 Sports Mom SVG Bundle - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-08 11:19  
Kapsam: 12 tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN003-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**

**Genel sonuc:** TUM KONTROLLER GECTI (408 kontrol)

## Ozet

| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |
|---|---|---|---|---|---|---|---|---|
| 01 | Soccer Mom Script | 100 x 56.641 | 5 | 7 | 352 | 0.9934 | 0.026 | GECTI |
| 02 | Soccer Mom Badge | 100 x 99.756 | 11 | 11 | 359 | 0.9955 | 0.0308 | GECTI |
| 03 | Cheer Mom Script | 100 x 54.321 | 4 | 3 | 202 | 0.9962 | 0.0285 | GECTI |
| 04 | Cheer Mom Badge | 99.976 x 100 | 14 | 6 | 280 | 0.9936 | 0.0266 | GECTI |
| 05 | Softball Mom Script | 100 x 56.177 | 7 | 8 | 393 | 0.9933 | 0.0274 | GECTI |
| 06 | Softball Mom Badge | 99.976 x 100 | 15 | 9 | 435 | 0.9940 | 0.0257 | GECTI |
| 07 | Volleyball Mom Script | 100 x 61.865 | 4 | 23 | 404 | 0.9955 | 0.0286 | GECTI |
| 08 | Volleyball Mom Badge | 100 x 97.607 | 15 | 15 | 394 | 0.9953 | 0.0277 | GECTI |
| 09 | Basketball Mom Script | 100 x 50.317 | 12 | 9 | 353 | 0.9944 | 0.0257 | GECTI |
| 10 | Basketball Mom Badge | 100 x 97.119 | 22 | 11 | 350 | 0.9955 | 0.0276 | GECTI |
| 11 | Baseball Mom Script | 100 x 54.761 | 7 | 7 | 351 | 0.9966 | 0.0275 | GECTI |
| 12 | Baseball Mom Badge | 99.951 x 100 | 15 | 11 | 447 | 0.9969 | 0.0305 | GECTI |

## 01 Soccer Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 14898 bayt |
| dxf: dosya var ve bos degil | GECTI | 182654 bayt |
| eps: dosya var ve bos degil | GECTI | 19400 bayt |
| pdf: dosya var ve bos degil | GECTI | 7929 bayt |
| png: dosya var ve bos degil | GECTI | 245182 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x56.641 mm, viewBox ayni | GECTI | 100mm x 56.641mm, viewBox 0 0 100 56.641 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 12 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 7, dosyada 7 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 5 parca, en kucugu 219.8 mm2 |
| tasarim tuval icinde | GECTI | 2.04,2.06 - 98.00,54.62 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 7 dar kama/bosluk, en buyugu 1.344 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 12 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.96 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x56.641 mm | GECTI | 100.00 x 56.64 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=12, h=12, c=352 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 161 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=12, closepath=12, curveto=352 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1699) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %60.5 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9934, pdf (Ghostscript) 0.9937, eps (Ghostscript) 0.9937, png (3000 px) 0.9954, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 352, eps 352, pdf 352 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0260 mm |

## 02 Soccer Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 15254 bayt |
| dxf: dosya var ve bos degil | GECTI | 218611 bayt |
| eps: dosya var ve bos degil | GECTI | 20518 bayt |
| pdf: dosya var ve bos degil | GECTI | 8488 bayt |
| png: dosya var ve bos degil | GECTI | 390566 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x99.756 mm, viewBox ayni | GECTI | 100mm x 99.756mm, viewBox 0 0 100 99.756 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 22 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 11, dosyada 11 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 11 parca, en kucugu 26.7 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.03 - 98.01,97.74 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 16 sivri uc/ince bolge, en buyugu 4.306 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 10 dar kama/bosluk, en buyugu 0.378 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 22 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x99.756 mm | GECTI | 100.00 x 99.76 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=22, h=22, c=359 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 283 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=22, closepath=22, curveto=359 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2993) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %68.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9972, pdf (Ghostscript) 0.9959, eps (Ghostscript) 0.9959, png (3000 px) 0.9955, dxf (ezdxf) 0.9987 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 359, eps 359, pdf 359 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0308 mm |

## 03 Cheer Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8579 bayt |
| dxf: dosya var ve bos degil | GECTI | 125492 bayt |
| eps: dosya var ve bos degil | GECTI | 11289 bayt |
| pdf: dosya var ve bos degil | GECTI | 4824 bayt |
| png: dosya var ve bos degil | GECTI | 204911 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x54.321 mm, viewBox ayni | GECTI | 100mm x 54.321mm, viewBox 0 0 100 54.321 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 7 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 371.0 mm2 |
| tasarim tuval icinde | GECTI | 2.04,2.03 - 98.00,52.23 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 1 sivri uc/ince bolge, en buyugu 0.392 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 11 dar kama/bosluk, en buyugu 2.373 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 7 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.96 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x54.321 mm | GECTI | 100.00 x 54.32 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=7, h=7, c=202 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 154 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=7, closepath=7, curveto=202 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1630) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %58.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9966, pdf (Ghostscript) 0.9962, eps (Ghostscript) 0.9962, png (3000 px) 0.9972, dxf (ezdxf) 0.9992 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 202, eps 202, pdf 202 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0285 mm |

## 04 Cheer Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 12020 bayt |
| dxf: dosya var ve bos degil | GECTI | 178649 bayt |
| eps: dosya var ve bos degil | GECTI | 16147 bayt |
| pdf: dosya var ve bos degil | GECTI | 6808 bayt |
| png: dosya var ve bos degil | GECTI | 360252 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 99.976x100 mm, viewBox ayni | GECTI | 99.976mm x 100mm, viewBox 0 0 99.976 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 20 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 6, dosyada 6 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 14 parca, en kucugu 26.2 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.02 - 97.97,97.98 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 16 sivri uc/ince bolge, en buyugu 4.218 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 10 dar kama/bosluk, en buyugu 0.385 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 20 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.97 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 99.976x100 mm | GECTI | 99.98 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=20, h=20, c=280 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=20, closepath=20, curveto=280 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2999, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %67.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9936, pdf (Ghostscript) 0.9962, eps (Ghostscript) 0.9962, png (3000 px) 0.9964, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 280, eps 280, pdf 280 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0266 mm |

## 05 Softball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 16480 bayt |
| dxf: dosya var ve bos degil | GECTI | 220767 bayt |
| eps: dosya var ve bos degil | GECTI | 21823 bayt |
| pdf: dosya var ve bos degil | GECTI | 8891 bayt |
| png: dosya var ve bos degil | GECTI | 289850 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x56.177 mm, viewBox ayni | GECTI | 100mm x 56.177mm, viewBox 0 0 100 56.177 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 15 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 8, dosyada 8 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 7 parca, en kucugu 66.5 mm2 |
| tasarim tuval icinde | GECTI | 2.03,2.02 - 98.01,54.18 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 8 sivri uc/ince bolge, en buyugu 0.958 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 15 dar kama/bosluk, en buyugu 3.812 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 15 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.98 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x56.177 mm | GECTI | 100.00 x 56.18 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=15, h=15, c=393 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 160 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=15, closepath=15, curveto=393 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1685) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %50.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9933, pdf (Ghostscript) 0.9962, eps (Ghostscript) 0.9962, png (3000 px) 0.9966, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 393, eps 393, pdf 393 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0274 mm |

## 06 Softball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 18460 bayt |
| dxf: dosya var ve bos degil | GECTI | 245998 bayt |
| eps: dosya var ve bos degil | GECTI | 24733 bayt |
| pdf: dosya var ve bos degil | GECTI | 10104 bayt |
| png: dosya var ve bos degil | GECTI | 410777 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 99.976x100 mm, viewBox ayni | GECTI | 99.976mm x 100mm, viewBox 0 0 99.976 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 24 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 9, dosyada 9 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 26.2 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.02 - 97.97,97.98 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 26 sivri uc/ince bolge, en buyugu 4.218 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 11 dar kama/bosluk, en buyugu 1.444 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 24 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.97 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 99.976x100 mm | GECTI | 99.98 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=24, h=24, c=435 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=24, closepath=24, curveto=435 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2999, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %56.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9940, pdf (Ghostscript) 0.9964, eps (Ghostscript) 0.9964, png (3000 px) 0.9970, dxf (ezdxf) 0.9992 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 435, eps 435, pdf 435 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0257 mm |

## 07 Volleyball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 17100 bayt |
| dxf: dosya var ve bos degil | GECTI | 231954 bayt |
| eps: dosya var ve bos degil | GECTI | 23057 bayt |
| pdf: dosya var ve bos degil | GECTI | 9164 bayt |
| png: dosya var ve bos degil | GECTI | 311413 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x61.865 mm, viewBox ayni | GECTI | 100mm x 61.865mm, viewBox 0 0 100 61.865 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 27 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 23, dosyada 23 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 283.6 mm2 |
| tasarim tuval icinde | GECTI | 2.04,2.05 - 98.00,59.84 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 21 dar kama/bosluk, en buyugu 3.441 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 27 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.96 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x61.865 mm | GECTI | 100.00 x 61.86 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=27, h=27, c=404 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 176 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=27, closepath=27, curveto=404 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1856) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %60.4 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9960, pdf (Ghostscript) 0.9955, eps (Ghostscript) 0.9955, png (3000 px) 0.9969, dxf (ezdxf) 0.9986 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 404, eps 404, pdf 404 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0286 mm |

## 08 Volleyball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 16855 bayt |
| dxf: dosya var ve bos degil | GECTI | 257402 bayt |
| eps: dosya var ve bos degil | GECTI | 22696 bayt |
| pdf: dosya var ve bos degil | GECTI | 9282 bayt |
| png: dosya var ve bos degil | GECTI | 462139 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x97.607 mm, viewBox ayni | GECTI | 100mm x 97.607mm, viewBox 0 0 100 97.607 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 30 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 15, dosyada 15 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 24.7 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.02 - 98.00,95.61 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 18 sivri uc/ince bolge, en buyugu 4.278 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 18 dar kama/bosluk, en buyugu 1.576 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 30 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x97.607 mm | GECTI | 100.00 x 97.61 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=30, h=30, c=394 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 277 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=30, closepath=30, curveto=394 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2928) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %66.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9964, pdf (Ghostscript) 0.9953, eps (Ghostscript) 0.9953, png (3000 px) 0.9966, dxf (ezdxf) 0.9986 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 394, eps 394, pdf 394 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0277 mm |

## 09 Basketball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 14875 bayt |
| dxf: dosya var ve bos degil | GECTI | 205046 bayt |
| eps: dosya var ve bos degil | GECTI | 19862 bayt |
| pdf: dosya var ve bos degil | GECTI | 7995 bayt |
| png: dosya var ve bos degil | GECTI | 255138 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x50.317 mm, viewBox ayni | GECTI | 100mm x 50.317mm, viewBox 0 0 100 50.317 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 21 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 9, dosyada 9 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 12 parca, en kucugu 47.9 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.00 - 97.99,48.31 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 sivri uc/ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 18 dar kama/bosluk, en buyugu 3.101 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 21 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.99 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x50.317 mm | GECTI | 100.00 x 50.32 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=21, h=21, c=353 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 143 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=21, closepath=21, curveto=353 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1510) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %51.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9944, pdf (Ghostscript) 0.9953, eps (Ghostscript) 0.9953, png (3000 px) 0.9950, dxf (ezdxf) 0.9989 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 353, eps 353, pdf 353 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0257 mm |

## 10 Basketball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 15050 bayt |
| dxf: dosya var ve bos degil | GECTI | 229324 bayt |
| eps: dosya var ve bos degil | GECTI | 20297 bayt |
| pdf: dosya var ve bos degil | GECTI | 8292 bayt |
| png: dosya var ve bos degil | GECTI | 397526 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x97.119 mm, viewBox ayni | GECTI | 100mm x 97.119mm, viewBox 0 0 100 97.119 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 33 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 11, dosyada 11 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 22 parca, en kucugu 24.4 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.03 - 98.00,95.13 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 16 sivri uc/ince bolge, en buyugu 4.252 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 13 dar kama/bosluk, en buyugu 1.497 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 33 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.99 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x97.119 mm | GECTI | 100.00 x 97.12 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=33, h=33, c=350 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 276 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=33, closepath=33, curveto=350 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2914) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %56.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9964, pdf (Ghostscript) 0.9955, eps (Ghostscript) 0.9955, png (3000 px) 0.9969, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 350, eps 350, pdf 350 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0276 mm |

## 11 Baseball Mom Script

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 14804 bayt |
| dxf: dosya var ve bos degil | GECTI | 201349 bayt |
| eps: dosya var ve bos degil | GECTI | 19458 bayt |
| pdf: dosya var ve bos degil | GECTI | 8005 bayt |
| png: dosya var ve bos degil | GECTI | 268249 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x54.761 mm, viewBox ayni | GECTI | 100mm x 54.761mm, viewBox 0 0 100 54.761 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 14 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 7, dosyada 7 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 7 parca, en kucugu 69.5 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.02 - 97.99,52.75 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 8 sivri uc/ince bolge, en buyugu 0.903 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 10 dar kama/bosluk, en buyugu 3.708 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 14 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.98 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x54.761 mm | GECTI | 100.00 x 54.76 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=14, h=14, c=351 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 156 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=14, closepath=14, curveto=351 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1643) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %52.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9966, pdf (Ghostscript) 0.9972, eps (Ghostscript) 0.9972, png (3000 px) 0.9967, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 351, eps 351, pdf 351 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0275 mm |

## 12 Baseball Mom Badge

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 18977 bayt |
| dxf: dosya var ve bos degil | GECTI | 253062 bayt |
| eps: dosya var ve bos degil | GECTI | 25450 bayt |
| pdf: dosya var ve bos degil | GECTI | 10366 bayt |
| png: dosya var ve bos degil | GECTI | 414750 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 99.951x100 mm, viewBox ayni | GECTI | 99.951mm x 100mm, viewBox 0 0 99.951 100 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 26 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 11, dosyada 11 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 15 parca, en kucugu 26.2 mm2 |
| tasarim tuval icinde | GECTI | 1.97,2.00 - 97.94,97.98 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | UYARI | 26 sivri uc/ince bolge, en buyugu 4.215 mm2 (tasarim ozelligi: yildiz ucu, kama, ilmek; normal kesilir) |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | UYARI | 12 dar kama/bosluk, en buyugu 1.414 mm2 (tasarim ozelligi; ayiklarken dikkat) |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 26 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.97 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 99.951x100 mm | GECTI | 99.95 x 100.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=26, h=26, c=447 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 284 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=26, closepath=26, curveto=447 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (2999, 3000) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %55.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9982, pdf (Ghostscript) 0.9979, eps (Ghostscript) 0.9979, png (3000 px) 0.9969, dxf (ezdxf) 0.9991 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 447, eps 447, pdf 447 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0305 mm |
