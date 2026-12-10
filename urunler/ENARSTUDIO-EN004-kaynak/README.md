# EN-004 Valentine Earring SVG Bundle · kaynak

12 kalp temalı küpe, her dosyada bir çift, GERÇEK ÖLÇÜ (mm). Takma deliği 2.0 mm, delik-kenar ≥ ~1.8 mm.
Kesim kuralı (gerçek ölçüde): pozitif ≥ 1.5 mm, negatif ≥ 1.0 mm. Font kullanılmaz, şekiller geometrik.

| Dosya | Görev |
|---|---|
| `tasarim.py` | 12 küpe geometrisi (shapely), tek geçiş yumuşatma (açma 0.75 / kapama 0.5), çift + ayna |
| `uret.py` | SVG/DXF/EPS/PDF/PNG + `referans/*.wkt` + `meta.json` (delik merkezleri mockup için) |
| `qc.py` | dosyaları bağımsız geri okuyan kalite kontrol → `kontrol/Quality-Control/` |
| `deneme.py` | 320x230 mm deneme kesim sayfası (12 çift) |
| `ortak.js`, `gorseller.js`, `pinterest.js` | ilan görselleri ve pinler (DİJİTAL mockup: deri dokusu, kanca, kart çizim) |
| `belgeler.js` | User Guide + Commercial License PDF |

Sıra: `python3 uret.py && python3 qc.py && python3 deneme.py && node gorseller.js && node pinterest.js && node belgeler.js`,
sonra müşteri ZIP'i ve `python3 ../teslim.py`.
Fontlar (yalnız görsellerde): Great Vibes, Outfit, Cormorant (OFL).
