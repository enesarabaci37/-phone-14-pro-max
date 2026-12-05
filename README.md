# Cihaz Ekran Folyo Kesim Dosyaları

Telefon, tablet ve araç ekranları için **1:1 ölçekli** vektör kesim dosyaları (EPS / PDF / SVG).

## Nasıl çalışır
1. Her cihaz `cihazlar/<cihaz>.json` içinde mm cinsinden tanımlanır (dış hat + kamera/sensör kesikleri).
2. `python3 araclar/uret.py` çalıştırılır → `cikti/<cihaz>/` altına dosyalar üretilir:
   - `*_kesim.eps`, `*_kesim.pdf`, `*_kesim.svg` → plotter'a gidecek dosya (sadece kesim çizgisi, **CutContour** spot rengi, 0.25 pt)
   - `*_onizleme.pdf` → ölçülü kontrol sayfası + 10×10 mm kalibrasyon karesi

## JSON formatı
```json
{
  "ad": "iPhone 14 Pro Max",
  "dis_hat": { "en": 74.6, "boy": 157.7, "kose_r": 10.5 },
  "kesikler": [
    { "ad": "Dynamic Island", "cx": 37.3, "cy": 6.6, "en": 21.9, "boy": 7.2, "kose_r": 3.6 }
  ]
}
```
- `cx`, `cy`: kesiğin **merkezinin** dış hattın sol-üst köşesine uzaklığı (mm)
- Daire: `en = boy = 2 × kose_r` — Hap şekli: `kose_r = boy / 2`

## Cihazlar
| Cihaz | Durum |
|---|---|
| iPhone 14 Pro Max | taslak – test kesimi ile doğrulanmalı |
