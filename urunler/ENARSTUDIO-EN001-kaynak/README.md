# EN-001 üretim kaynağı (müşteriye gönderilmez)
- `geo.py` – geometri ve EnarStudio standart ölçüleri
- `yaz.py` – Bézier uydurma + SVG/DXF/EPS/PDF yazıcıları
- `uret.py` – `python3 uret.py A M S` → 01–05 klasörleri
- `png.js` – SVG → şeffaf PNG (Playwright/Chromium)
- `qc.py` – `python3 qc.py A M S` → 11-Quality-Control raporu
- `onizleme.js` – pilot önizleme ve örnek isimli uygulama görselleri
- `font/` – OFL lisanslı yazı tipleri (yalnızca üretim; teslimata girmez)
Gerekli: python3, shapely, fontTools, numpy, Pillow, svgpathtools, ezdxf, pypdf, ghostscript, node + playwright.
