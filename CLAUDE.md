# EnarStudio · Kalıcı çalışma kuralları

## Teslim ZIP düzeni (HER ÜRÜNDE ZORUNLU)
Her ürün kullanıcıya tek bir ZIP olarak verilir: `teslim/<NNN> <Ürün Adı>.zip`
(örn. `001 Valentine Hearts`, `002 Kilim Motif`). ZIP'in içinde SADECE şunlar olur:

```
<NNN> <Ürün Adı>/
  Etsy/
    Kapak Görselleri/        -> ilan görselleri, Etsy'ye yükleme sırasıyla "1 - ...", "2 - ..."
    Etsy Yüklenecek Dosya/   -> müşteriye gidecek tek ZIP (SVG/DXF/EPS/PDF/PNG + User Guide + License içinde)
    İlan Metni.docx          -> Etsy ilan formunun sırasıyla, adım adım
  Pinterest/
    Pinler/                  -> yayınlanma sırasıyla "Pin 1 - ...", "Pin 2 - ..."
    Pinterest Metni.docx     -> pin pin, aynı düzende
```

- Müşteri ZIP'inin içindekiler (SVG, DXF, PDF, lisans, kılavuz...) dışarıda AYRI klasör/dosya olarak TEKRARLANMAZ.
- Mağaza profil/kapak görselleri, QC raporları, kaynak dosyalar teslim ZIP'ine girmez.
- Metin dosyaları: başlıklar kalın, açıklamalar normal yazı, sade ve kafa karıştırmayan.
- Üretici: `python3 urunler/teslim.py` (ürün listesi ve metinler script içinde / ürün klasörlerinde).

## Diğer kalıcı kurallar
- Kullanıcının portre fotoğrafı asla commit edilmez/yüklenmez; e-posta adresi paylaşılmaz.
- Satış/arama rakamı uydurulmaz; fiziksel kesim testi veya gerçek fotoğraf iddia edilmez, mockup'lar "dijital" diye etiketlenir.
- Yalnızca OFL fontlar. Svastika benzeri dönel kanca motif yok.
- Etsy/Pinterest'te kullanıcının onayı olmadan hiçbir şey yayınlanmaz; yeni ürüne onaysız başlanmaz.
- Kullanıcıyla Türkçe, samimi konuşulur.
