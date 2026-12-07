# ENARSTUDIO-EN002-kaynak · Kilim Motifs SVG Bundle (kaynak ve üretim)

12 Anadolu kilim sembolü, tek renk kesim dosyası. Teslim klasörü: `../ENARSTUDIO-EN002/`.

## Dosyalar
| Dosya | Görev |
|---|---|
| `tasarim.py` | 12 motifin geometrisi (shapely) + kesim kuralları (yumuşatma, temizlik, 96 mm ölçek) |
| `yaz.py` | SVG / EPS / PDF / DXF yazıcıları (Bézier uydurma) |
| `uret.py` | Tüm formatları üretir, `referans/meta.json` yazar |
| `png.js` | 3000 px şeffaf PNG (Playwright) |
| `qc.py` | Dosyaları bağımsız geri okuyan kalite kontrol → `kontrol/Quality-Control/EN002-QC-Raporu.md` |
| `deneme.py` | 500x380 mm deneme kesim sayfası → `kontrol/Quality-Control/` |
| `anlam.json` | Sembollerin geleneksel anlamları (İngilizce) |
| `gorseller.js` | 7 Etsy ilan görseli (3000x2400) |
| `pinterest.js` | 6 Pinterest pini (1000x1500) |
| `belgeler.js` | User Guide ve Commercial License PDF |
| `font/` | Outfit, Cormorant (OFL). `*-ext.woff2` = Türkçe karakterler için latin-ext alt kümeleri |

## Sıra
```
python3 uret.py && node png.js && python3 qc.py && python3 deneme.py
node gorseller.js && node pinterest.js && node belgeler.js
```

## Notlar
- Yalnızca dijital QC yapıldı; fiziksel deneme kesimi yapılmadı.
- Mockup görselleri dijitaldir. Sembol anlamları geleneksel yorumlardır, bölgeye göre değişir.
- Tüm motifler ayna simetriktir; dönel kanca (svastika benzeri) biçim kullanılmadı.
