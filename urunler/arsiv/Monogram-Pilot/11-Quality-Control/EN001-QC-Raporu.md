# EN-001 Pilot - Otomatik Kalite Kontrol Raporu

Tarih: 2026-12-07 16:22  
Kapsam: pilot harfler A, M, S (SVG, DXF, EPS, PDF, PNG)  
Arac: `ENARSTUDIO-EN001-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)

> Bu rapor yalnizca dijital kontrolleri kapsar. **Fiziksel kesim testi yapilmadi.** Kesilebilirlik, gercek bicak/malzeme ile deneme kesimi yapilmadan garanti edilmez.

**Genel sonuc:** TUM KONTROLLER GECTI

## Harf A

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | ✅ GECTI | 9099 bayt |
| dxf: dosya var ve bos degil | ✅ GECTI | 114255 bayt |
| eps: dosya var ve bos degil | ✅ GECTI | 12344 bayt |
| pdf: dosya var ve bos degil | ✅ GECTI | 5285 bayt |
| png: dosya var ve bos degil | ✅ GECTI | 201818 bayt |
| svg: XML gecerli, kok <svg> | ✅ GECTI |  |
| svg: fiziksel olcu 100x72 mm ve viewBox | ✅ GECTI | 100mm x 72mm, viewBox 0 0 100 72 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | ✅ GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | ✅ GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | ✅ GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | ✅ GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | ✅ GECTI |  |
| ic bosluklar (counter) korunmus | ✅ GECTI | beklenen 1, bulunan 1 |
| parca sayisi: 2 (ust yarim + alt yarim, havada parca yok) | ✅ GECTI | 2 parca, alanlar 608 mm2, 810 mm2 |
| tasarim tuval icinde (100x72 mm) | ✅ GECTI | 0.10,1.82 - 99.90,69.97 |
| isim alani bos (54 x 12.8 mm, tum harflerde ayni konum) | ✅ GECTI | kesisim 0.000 mm2, en yakin cizime mesafe 1.80 mm |
| standart raylar ayni konumda (y=26.2-27.6 / 44.4-45.8 mm) | ✅ GECTI |  |
| pozitif detay >= 1.2 mm (100 mm referans genislikte) | ✅ GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (100 mm referans genislikte) | ✅ GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | ✅ GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | ✅ GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | ✅ GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu 100x72 | ✅ GECTI | genislik 99.79 mm |
| pdf: pypdf ile acildi, 1 sayfa | ✅ GECTI |  |
| pdf: sayfa 100x72 mm | ✅ GECTI | 100.00 x 72.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | ✅ GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | ✅ GECTI | m=3, h=3, c=225 |
| eps: EPSF-3.0 baslik ve BoundingBox | ✅ GECTI |  |
| eps: raster/font/dis dosya yok | ✅ GECTI | temiz |
| eps: her alt yol kapali | ✅ GECTI | moveto=3, closepath=3, curveto=225 |
| png: RGBA, uzun kenar 3000 px, oran 100:72 | ✅ GECTI | RGBA (3000, 2160) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | ✅ GECTI | tamamen seffaf piksel orani %80.2 |
| png: tek renk siyah | ✅ GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 10 px/mm) | ✅ GECTI | svg (Chromium) 0.9962, pdf (Ghostscript) 0.9851, eps (Ghostscript) 0.9851, png (3000 px) 0.9962, dxf (ezdxf) 0.9987 |
| svg/eps/pdf ayni Bezier sayisi | ✅ GECTI | svg 225, eps 225, pdf 225 |
| Bezier uydurma sapmasi <= 0.05 mm | ✅ GECTI | 0.0256 mm |

**Olcumler**

- Bezier segmenti (SVG/EPS/PDF): 225 | DXF vertex: 2602
- Parca: 2, ic bosluk: 1, sinir kutusu (mm): [0.1, 1.82, 99.9, 69.97]
- Harf yuksekligi: 68.15 mm, en kalin govde: 16.02 mm, harf murekkep alani: 901.3 mm2
- Isim alanina en yakin cizim: 1.8 mm
- Format IoU: {'svg (Chromium)': 0.9962, 'pdf (Ghostscript)': 0.9851, 'eps (Ghostscript)': 0.9851, 'png (3000 px)': 0.9962, 'dxf (ezdxf)': 0.9987}
- Bezier sapmasi (Hausdorff): 0.0256 mm
- QC gorseli: `qc-gorseller/QC-A.png` (kirmizi: <1.2 mm pozitif, mavi: <1.0 mm negatif, petrol: isim alani)

## Harf M

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | ✅ GECTI | 11611 bayt |
| dxf: dosya var ve bos degil | ✅ GECTI | 146513 bayt |
| eps: dosya var ve bos degil | ✅ GECTI | 15859 bayt |
| pdf: dosya var ve bos degil | ✅ GECTI | 6433 bayt |
| png: dosya var ve bos degil | ✅ GECTI | 220000 bayt |
| svg: XML gecerli, kok <svg> | ✅ GECTI |  |
| svg: fiziksel olcu 100x72 mm ve viewBox | ✅ GECTI | 100mm x 72mm, viewBox 0 0 100 72 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | ✅ GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | ✅ GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | ✅ GECTI | 4 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | ✅ GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | ✅ GECTI |  |
| ic bosluklar (counter) korunmus | ✅ GECTI | beklenen 2, bulunan 2 |
| parca sayisi: 2 (ust yarim + alt yarim, havada parca yok) | ✅ GECTI | 2 parca, alanlar 1142 mm2, 1036 mm2 |
| tasarim tuval icinde (100x72 mm) | ✅ GECTI | 0.10,2.00 - 99.90,70.10 |
| isim alani bos (54 x 12.8 mm, tum harflerde ayni konum) | ✅ GECTI | kesisim 0.000 mm2, en yakin cizime mesafe 1.80 mm |
| standart raylar ayni konumda (y=26.2-27.6 / 44.4-45.8 mm) | ✅ GECTI |  |
| pozitif detay >= 1.2 mm (100 mm referans genislikte) | ✅ GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (100 mm referans genislikte) | ✅ GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | ✅ GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | ✅ GECTI | 4 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | ✅ GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu 100x72 | ✅ GECTI | genislik 99.79 mm |
| pdf: pypdf ile acildi, 1 sayfa | ✅ GECTI |  |
| pdf: sayfa 100x72 mm | ✅ GECTI | 100.00 x 72.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | ✅ GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | ✅ GECTI | m=4, h=4, c=290 |
| eps: EPSF-3.0 baslik ve BoundingBox | ✅ GECTI |  |
| eps: raster/font/dis dosya yok | ✅ GECTI | temiz |
| eps: her alt yol kapali | ✅ GECTI | moveto=4, closepath=4, curveto=290 |
| png: RGBA, uzun kenar 3000 px, oran 100:72 | ✅ GECTI | RGBA (3000, 2160) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | ✅ GECTI | tamamen seffaf piksel orani %69.6 |
| png: tek renk siyah | ✅ GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 10 px/mm) | ✅ GECTI | svg (Chromium) 0.9947, pdf (Ghostscript) 0.9870, eps (Ghostscript) 0.9870, png (3000 px) 0.9946, dxf (ezdxf) 0.9990 |
| svg/eps/pdf ayni Bezier sayisi | ✅ GECTI | svg 290, eps 290, pdf 290 |
| Bezier uydurma sapmasi <= 0.05 mm | ✅ GECTI | 0.0255 mm |

**Olcumler**

- Bezier segmenti (SVG/EPS/PDF): 290 | DXF vertex: 3337
- Parca: 2, ic bosluk: 2, sinir kutusu (mm): [0.1, 2.0, 99.9, 70.1]
- Harf yuksekligi: 68.1 mm, en kalin govde: 15.63 mm, harf murekkep alani: 1653.9 mm2
- Isim alanina en yakin cizim: 1.8 mm
- Format IoU: {'svg (Chromium)': 0.9947, 'pdf (Ghostscript)': 0.987, 'eps (Ghostscript)': 0.987, 'png (3000 px)': 0.9946, 'dxf (ezdxf)': 0.999}
- Bezier sapmasi (Hausdorff): 0.0255 mm
- QC gorseli: `qc-gorseller/QC-M.png` (kirmizi: <1.2 mm pozitif, mavi: <1.0 mm negatif, petrol: isim alani)

## Harf S

| Kontrol | Sonuc | Detay |
|---|---|---|
| svg: dosya var ve bos degil | ✅ GECTI | 8597 bayt |
| dxf: dosya var ve bos degil | ✅ GECTI | 116326 bayt |
| eps: dosya var ve bos degil | ✅ GECTI | 11803 bayt |
| pdf: dosya var ve bos degil | ✅ GECTI | 5053 bayt |
| png: dosya var ve bos degil | ✅ GECTI | 212524 bayt |
| svg: XML gecerli, kok <svg> | ✅ GECTI |  |
| svg: fiziksel olcu 100x72 mm ve viewBox | ✅ GECTI | 100mm x 72mm, viewBox 0 0 100 72 |
| svg: raster/metin/efekt/gradyan/stil/dis baglanti yok | ✅ GECTI | yasak oge: yok |
| svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok | ✅ GECTI | 1 path, fill=#000000 |
| svg: tum konturlar kapali (acik kontur yok) | ✅ GECTI | 3 alt yol, acik: 0 |
| svg: kendi kendini kesme / cift kesim / ust uste cizgi yok | ✅ GECTI | temiz |
| svg: geometri gecerli (shapely is_valid) | ✅ GECTI |  |
| ic bosluklar (counter) korunmus | ✅ GECTI | beklenen 1, bulunan 1 |
| parca sayisi: 2 (ust yarim + alt yarim, havada parca yok) | ✅ GECTI | 2 parca, alanlar 727 mm2, 768 mm2 |
| tasarim tuval icinde (100x72 mm) | ✅ GECTI | 0.10,0.76 - 99.90,71.35 |
| isim alani bos (54 x 12.8 mm, tum harflerde ayni konum) | ✅ GECTI | kesisim 0.000 mm2, en yakin cizime mesafe 1.80 mm |
| standart raylar ayni konumda (y=26.2-27.6 / 44.4-45.8 mm) | ✅ GECTI |  |
| pozitif detay >= 1.2 mm (100 mm referans genislikte) | ✅ GECTI | 0 ince bolge |
| negatif bosluk >= 1.0 mm (100 mm referans genislikte) | ✅ GECTI | 0 dar bolge |
| dxf: ezdxf ile acildi, denetim hatasi yok | ✅ GECTI | surum AC1009, uyari 0 |
| dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT | ✅ GECTI | 3 kontur, tipler ['POLYLINE'] |
| dxf: kendi kendini kesme / cift kesim yok | ✅ GECTI | temiz |
| dxf: birim mm ($INSUNITS=4), olcu 100x72 | ✅ GECTI | genislik 99.80 mm |
| pdf: pypdf ile acildi, 1 sayfa | ✅ GECTI |  |
| pdf: sayfa 100x72 mm | ✅ GECTI | 100.00 x 72.00 mm |
| pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol) | ✅ GECTI | kaynaklar: yok |
| pdf: her alt yol kapali (m sayisi = h sayisi) | ✅ GECTI | m=3, h=3, c=214 |
| eps: EPSF-3.0 baslik ve BoundingBox | ✅ GECTI |  |
| eps: raster/font/dis dosya yok | ✅ GECTI | temiz |
| eps: her alt yol kapali | ✅ GECTI | moveto=3, closepath=3, curveto=214 |
| png: RGBA, uzun kenar 3000 px, oran 100:72 | ✅ GECTI | RGBA (3000, 2160) |
| png: arka plan seffaf (koseler alpha=0, beyaz zemin yok) | ✅ GECTI | tamamen seffaf piksel orani %79.1 |
| png: tek renk siyah | ✅ GECTI | opak piksellerde en yuksek RGB 0 |
| 5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 10 px/mm) | ✅ GECTI | svg (Chromium) 0.9956, pdf (Ghostscript) 0.9843, eps (Ghostscript) 0.9843, png (3000 px) 0.9959, dxf (ezdxf) 0.9986 |
| svg/eps/pdf ayni Bezier sayisi | ✅ GECTI | svg 214, eps 214, pdf 214 |
| Bezier uydurma sapmasi <= 0.05 mm | ✅ GECTI | 0.0259 mm |

**Olcumler**

- Bezier segmenti (SVG/EPS/PDF): 214 | DXF vertex: 2647
- Parca: 2, ic bosluk: 1, sinir kutusu (mm): [0.1, 0.76, 99.9, 71.35]
- Harf yuksekligi: 70.59 mm, en kalin govde: 15.21 mm, harf murekkep alani: 976.7 mm2
- Isim alanina en yakin cizim: 1.8 mm
- Format IoU: {'svg (Chromium)': 0.9956, 'pdf (Ghostscript)': 0.9843, 'eps (Ghostscript)': 0.9843, 'png (3000 px)': 0.9959, 'dxf (ezdxf)': 0.9986}
- Bezier sapmasi (Hausdorff): 0.0259 mm
- QC gorseli: `qc-gorseller/QC-S.png` (kirmizi: <1.2 mm pozitif, mavi: <1.0 mm negatif, petrol: isim alani)

## Harfler arasi tutarlilik

| Harf | Yukseklik (mm) | Sinir kutusu | Murekkep alani (mm2) | En kalin govde (mm) | Isim alani |
|---|---|---|---|---|---|
| A | 68.15 | [0.1, 1.82, 99.9, 69.97] | 901.3 | 16.02 | GECTI |
| M | 68.1 | [0.1, 2.0, 99.9, 70.1] | 1653.9 | 15.63 | GECTI |
| S | 70.59 | [0.1, 0.76, 99.9, 71.35] | 976.7 | 15.21 | GECTI |

Not: S harfindeki ~1.3 mm fazla yukseklik, yuvarlak harflerin optik tasmasidir (overshoot); tasarim geregidir.

