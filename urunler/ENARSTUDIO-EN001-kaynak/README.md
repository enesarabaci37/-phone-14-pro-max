# EN-001 Valentine Hearts SVG Bundle · üretim kaynağı (müşteriye gönderilmez)
Ürün klasörü `../ENARSTUDIO-EN001/` iki bölümdür: `Etsy/` (dosyalar, PDF'ler, ilan görselleri, mağaza görselleri, yüklenecek ZIP, ilan metni) ve `Pinterest/` (pinler, profil/kapak, pin metinleri).
1. `python3 uret.py` → 12 tasarım × SVG/DXF/EPS/PDF/PNG → `Etsy/SVG` … `Etsy/PNG`
2. `python3 qc.py` → `kontrol/Quality-Control/EN001-QC-Raporu.md`
3. `node gorseller.js` → `Etsy/1-Kapak-Gorselleri/` (7 × 3000×2400 JPG)
4. `node belgeler.js` → `Etsy/` kullanım kılavuzu + ticari lisans PDF
5. `node pinterest.js` → `Pinterest/1-Pinler/` (6 × 1000×1500 JPG)
6. `python3 deneme.py` → `kontrol/Quality-Control/` deneme kesim sayfası
Müşteri ZIP'i (`Etsy/3-Etsy-Yuklenecek-Dosya/`) yalnızca SVG, DXF, EPS, PDF, PNG klasörlerini ve iki PDF'i içerir.
Kesim kuralları: EnarStudio Tasarım Standardı v1 (`urunler/EnarStudio-Tasarim-Standardi-v1.md`).
Fontlar (`font/`): Pacifico, Outfit, Great Vibes, Cormorant Garamond — hepsi SIL OFL 1.1.
