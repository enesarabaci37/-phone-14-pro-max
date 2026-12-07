# EN-002 Valentine Hearts SVG Bundle - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-07 17:32  
Kapsam: 12 tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN002-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**

**Genel sonuc:** TUM KONTROLLER GECTI (408 kontrol)

## Ozet

| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |
|---|---|---|---|---|---|---|---|---|
| 01 | Striped Heart | 100 x 90.77 | 4 | 0 | 97 | 0.9983 | 0.0252 | GECTI |
| 02 | Wave Heart | 100 x 90.77 | 1 | 7 | 175 | 0.9920 | 0.0289 | GECTI |
| 03 | Nested Hearts | 100 x 90.77 | 4 | 3 | 197 | 0.9929 | 0.0341 | GECTI |
| 04 | Linked Hearts | 100 x 74.614 | 2 | 0 | 117 | 0.9962 | 0.0283 | GECTI |
| 05 | Arrow Heart | 100 x 81.036 | 3 | 0 | 109 | 0.9966 | 0.0253 | GECTI |
| 06 | Love | 100 x 50.098 | 2 | 3 | 136 | 0.9946 | 0.0258 | GECTI |
| 07 | XOXO | 100 x 26.498 | 4 | 2 | 126 | 0.9933 | 0.0276 | GECTI |
| 08 | Be Mine | 100 x 41.051 | 5 | 2 | 195 | 0.9955 | 0.025 | GECTI |
| 09 | You & Me | 100 x 31.234 | 3 | 5 | 211 | 0.9911 | 0.0275 | GECTI |
| 10 | Love Letter | 100 x 70.286 | 1 | 4 | 127 | 0.9939 | 0.0248 | GECTI |
| 11 | Heartbeat | 100 x 46.998 | 1 | 1 | 122 | 0.9919 | 0.0252 | GECTI |
| 12 | Three Hearts | 100 x 81.951 | 3 | 0 | 95 | 0.9988 | 0.0286 | GECTI |

## 01 Striped Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4313 bayt |
| dxf: dosya var ve bos degil | GECTI | 64140 bayt |
| eps: dosya var ve bos degil | GECTI | 5686 bayt |
| pdf: dosya var ve bos degil | GECTI | 2689 bayt |
| png: dosya var ve bos degil | GECTI | 217778 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x90.77 mm, viewBox ayni | GECTI | 100mm x 90.77mm, viewBox 0 0 100 90.77 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 4 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 125.3 mm2 |
| tasarim tuval icinde | GECTI | 2.02,2.00 - 97.99,86.68 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 4 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.98 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x90.77 mm | GECTI | 100.00 x 90.77 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=4, h=4, c=97 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 258 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=4, closepath=4, curveto=97 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2723) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %49.2 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9994, pdf (Ghostscript) 0.9993, eps (Ghostscript) 0.9993, png (3000 px) 0.9983, dxf (ezdxf) 0.9998 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 97, eps 97, pdf 97 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0252 mm |

## 02 Wave Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 7512 bayt |
| dxf: dosya var ve bos degil | GECTI | 128489 bayt |
| eps: dosya var ve bos degil | GECTI | 10103 bayt |
| pdf: dosya var ve bos degil | GECTI | 4640 bayt |
| png: dosya var ve bos degil | GECTI | 366750 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x90.77 mm, viewBox ayni | GECTI | 100mm x 90.77mm, viewBox 0 0 100 90.77 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 8 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 7, dosyada 7 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 1976.0 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.01 - 98.02,86.69 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 8 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x90.77 mm | GECTI | 100.00 x 90.77 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=8, h=8, c=175 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 258 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=8, closepath=8, curveto=175 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2723) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %78.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9957, pdf (Ghostscript) 0.9920, eps (Ghostscript) 0.9920, png (3000 px) 0.9966, dxf (ezdxf) 0.9982 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 175, eps 175, pdf 175 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0289 mm |

## 03 Nested Hearts

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8431 bayt |
| dxf: dosya var ve bos degil | GECTI | 162839 bayt |
| eps: dosya var ve bos degil | GECTI | 11364 bayt |
| pdf: dosya var ve bos degil | GECTI | 5163 bayt |
| png: dosya var ve bos degil | GECTI | 454122 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x90.77 mm, viewBox ayni | GECTI | 100mm x 90.77mm, viewBox 0 0 100 90.77 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 7 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 263.5 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.01 - 98.02,86.69 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 7 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x90.77 mm | GECTI | 100.00 x 90.77 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=7, h=7, c=197 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 258 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=7, closepath=7, curveto=197 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2723) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %68.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9952, pdf (Ghostscript) 0.9929, eps (Ghostscript) 0.9929, png (3000 px) 0.9967, dxf (ezdxf) 0.9982 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 197, eps 197, pdf 197 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0341 mm |

## 04 Linked Hearts

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5051 bayt |
| dxf: dosya var ve bos degil | GECTI | 80956 bayt |
| eps: dosya var ve bos degil | GECTI | 6754 bayt |
| pdf: dosya var ve bos degil | GECTI | 3340 bayt |
| png: dosya var ve bos degil | GECTI | 259291 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x74.614 mm, viewBox ayni | GECTI | 100mm x 74.614mm, viewBox 0 0 100 74.614 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 2 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 668.3 mm2 |
| tasarim tuval icinde | GECTI | 2.00,1.99 - 98.01,72.62 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 2 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.01 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x74.614 mm | GECTI | 100.00 x 74.61 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=2, h=2, c=117 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 212 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=2, closepath=2, curveto=117 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2238) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %81.9 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9965, pdf (Ghostscript) 0.9962, eps (Ghostscript) 0.9962, png (3000 px) 0.9965, dxf (ezdxf) 0.9985 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 117, eps 117, pdf 117 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0283 mm |

## 05 Arrow Heart

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4682 bayt |
| dxf: dosya var ve bos degil | GECTI | 68670 bayt |
| eps: dosya var ve bos degil | GECTI | 6304 bayt |
| pdf: dosya var ve bos degil | GECTI | 3155 bayt |
| png: dosya var ve bos degil | GECTI | 257933 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x81.036 mm, viewBox ayni | GECTI | 100mm x 81.036mm, viewBox 0 0 100 81.036 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 3 parca, en kucugu 455.5 mm2 |
| tasarim tuval icinde | GECTI | 2.71,2.02 - 97.31,78.42 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 94.60 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x81.036 mm | GECTI | 100.00 x 81.04 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=109 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 230 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=109 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2431) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %62.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9975, pdf (Ghostscript) 0.9966, eps (Ghostscript) 0.9966, png (3000 px) 0.9986, dxf (ezdxf) 0.9994 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 109, eps 109, pdf 109 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0253 mm |

## 06 Love

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5849 bayt |
| dxf: dosya var ve bos degil | GECTI | 79465 bayt |
| eps: dosya var ve bos degil | GECTI | 7611 bayt |
| pdf: dosya var ve bos degil | GECTI | 3682 bayt |
| png: dosya var ve bos degil | GECTI | 182352 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x50.098 mm, viewBox ayni | GECTI | 100mm x 50.098mm, viewBox 0 0 100 50.098 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 5 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 3, dosyada 3 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 2 parca, en kucugu 105.5 mm2 |
| tasarim tuval icinde | GECTI | 1.99,2.00 - 97.99,48.11 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 5 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x50.098 mm | GECTI | 100.00 x 50.10 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=5, h=5, c=136 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 143 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=5, closepath=5, curveto=136 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1503) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %70.7 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9946, pdf (Ghostscript) 0.9951, eps (Ghostscript) 0.9951, png (3000 px) 0.9972, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 136, eps 136, pdf 136 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0258 mm |

## 07 XOXO

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5254 bayt |
| dxf: dosya var ve bos degil | GECTI | 68997 bayt |
| eps: dosya var ve bos degil | GECTI | 6986 bayt |
| pdf: dosya var ve bos degil | GECTI | 3150 bayt |
| png: dosya var ve bos degil | GECTI | 124049 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x26.498 mm, viewBox ayni | GECTI | 100mm x 26.498mm, viewBox 0 0 100 26.498 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 6 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 4 parca, en kucugu 218.5 mm2 |
| tasarim tuval icinde | GECTI | 2.59,2.00 - 98.00,24.50 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 6 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.41 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x26.498 mm | GECTI | 100.00 x 26.50 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=6, h=6, c=126 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 76 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=6, closepath=6, curveto=126 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 795) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %63.2 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9939, pdf (Ghostscript) 0.9933, eps (Ghostscript) 0.9933, png (3000 px) 0.9972, dxf (ezdxf) 0.9988 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 126, eps 126, pdf 126 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0276 mm |

## 08 Be Mine

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8281 bayt |
| dxf: dosya var ve bos degil | GECTI | 100311 bayt |
| eps: dosya var ve bos degil | GECTI | 10752 bayt |
| pdf: dosya var ve bos degil | GECTI | 4863 bayt |
| png: dosya var ve bos degil | GECTI | 165974 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x41.051 mm, viewBox ayni | GECTI | 100mm x 41.051mm, viewBox 0 0 100 41.051 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 7 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 2, dosyada 2 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 5 parca, en kucugu 17.2 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.00 - 98.02,38.26 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 7 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.01 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x41.051 mm | GECTI | 100.00 x 41.05 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=7, h=7, c=195 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 117 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=7, closepath=7, curveto=195 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1232) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %78.6 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9958, pdf (Ghostscript) 0.9972, eps (Ghostscript) 0.9972, png (3000 px) 0.9955, dxf (ezdxf) 0.9981 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 195, eps 195, pdf 195 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0250 mm |

## 09 You & Me

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 8986 bayt |
| dxf: dosya var ve bos degil | GECTI | 100693 bayt |
| eps: dosya var ve bos degil | GECTI | 11558 bayt |
| pdf: dosya var ve bos degil | GECTI | 5183 bayt |
| png: dosya var ve bos degil | GECTI | 140000 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x31.234 mm, viewBox ayni | GECTI | 100mm x 31.234mm, viewBox 0 0 100 31.234 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 8 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 5, dosyada 5 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 3 parca, en kucugu 143.8 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.00 - 98.00,29.24 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 8 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x31.234 mm | GECTI | 100.00 x 31.23 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=8, h=8, c=211 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 89 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=8, closepath=8, curveto=211 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 937) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %77.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9912, pdf (Ghostscript) 0.9911, eps (Ghostscript) 0.9911, png (3000 px) 0.9947, dxf (ezdxf) 0.9980 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 211, eps 211, pdf 211 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0275 mm |

## 10 Love Letter

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5222 bayt |
| dxf: dosya var ve bos degil | GECTI | 90576 bayt |
| eps: dosya var ve bos degil | GECTI | 7268 bayt |
| pdf: dosya var ve bos degil | GECTI | 3273 bayt |
| png: dosya var ve bos degil | GECTI | 203877 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x70.286 mm, viewBox ayni | GECTI | 100mm x 70.286mm, viewBox 0 0 100 70.286 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 5 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 4, dosyada 4 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 2145.2 mm2 |
| tasarim tuval icinde | GECTI | 1.98,1.98 - 98.02,68.31 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 5 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.05 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x70.286 mm | GECTI | 100.00 x 70.29 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=5, h=5, c=127 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 200 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=5, closepath=5, curveto=127 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2109) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %69.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9949, pdf (Ghostscript) 0.9939, eps (Ghostscript) 0.9939, png (3000 px) 0.9970, dxf (ezdxf) 0.9994 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 127, eps 127, pdf 127 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0248 mm |

## 11 Heartbeat

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 5253 bayt |
| dxf: dosya var ve bos degil | GECTI | 71163 bayt |
| eps: dosya var ve bos degil | GECTI | 6834 bayt |
| pdf: dosya var ve bos degil | GECTI | 3300 bayt |
| png: dosya var ve bos degil | GECTI | 164026 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x46.998 mm, viewBox ayni | GECTI | 100mm x 46.998mm, viewBox 0 0 100 46.998 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 2 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 1, dosyada 1 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 1 parca, en kucugu 792.7 mm2 |
| tasarim tuval icinde | GECTI | 2.00,2.00 - 97.99,44.98 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 2 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 96.00 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x46.998 mm | GECTI | 100.00 x 47.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=2, h=2, c=122 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 134 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=2, closepath=2, curveto=122 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 1410) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %83.0 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9920, pdf (Ghostscript) 0.9919, eps (Ghostscript) 0.9919, png (3000 px) 0.9942, dxf (ezdxf) 0.9982 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 122, eps 122, pdf 122 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0252 mm |

## 12 Three Hearts

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | GECTI | 4178 bayt |
| dxf: dosya var ve bos degil | GECTI | 61758 bayt |
| eps: dosya var ve bos degil | GECTI | 5652 bayt |
| pdf: dosya var ve bos degil | GECTI | 2864 bayt |
| png: dosya var ve bos degil | GECTI | 239957 bayt |
| svg: XML gecerli, kok <svg> | GECTI |  |
| svg: fiziksel olcu 100x81.951 mm, viewBox ayni | GECTI | 100mm x 81.951mm, viewBox 0 0 100 81.951 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | GECTI |  |
| ic bosluklar (counter) korunmus | GECTI | tasarimda 0, dosyada 0 |
| parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2) | GECTI | 3 parca, en kucugu 302.7 mm2 |
| tasarim tuval icinde | GECTI | 2.01,2.00 - 97.99,78.81 |
| pozitif detay >= 1.2 mm (uzun kenar 100 mm) | GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (uzun kenar 100 mm) | GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu dogru | GECTI | genislik 95.98 mm |
| pdf: pypdf ile acildi, 1 sayfa | GECTI |  |
| pdf: sayfa 100x81.951 mm | GECTI | 100.00 x 81.95 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | GECTI | m=3, h=3, c=95 |
| eps: EPSF-3.0 baslik ve BoundingBox | GECTI | %%BoundingBox: 0 0 284 233 |
| eps: raster/font/dis dosya yok | GECTI | temiz |
| eps: her alt yol kapali | GECTI | moveto=3, closepath=3, curveto=95 |
| png: RGBA, uzun kenar 3000 px, oran dogru | GECTI | RGBA (3000, 2459) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | GECTI | tamamen seffaf piksel orani %65.3 |
| png: tek renk siyah | GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama) | GECTI | svg (Chromium) 0.9989, pdf (Ghostscript) 0.9991, eps (Ghostscript) 0.9991, png (3000 px) 0.9988, dxf (ezdxf) 0.9995 |
| svg/eps/pdf ayni Bezier sayisi | GECTI | svg 95, eps 95, pdf 95 |
| Bezier uydurma sapmasi <= 0.05 mm | GECTI | 0.0286 mm |
