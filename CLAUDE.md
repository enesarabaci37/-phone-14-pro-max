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

## Etsy ilan metni kuralları
- İlan Metni, Etsy "Standard list" formunun ekrandaki sırasıyla yazılır:
  1 Photo and video → 2 Item details (Category, Title, Digital files, Note to buyers, Description)
  → 3 Item options → 4 Attributes (Tags, Craft type, Occasion, Holiday) → 5 Price and inventory
  → 6 Shipping → 7 How it's made → 8 Legal and compliance → 9 Settings → 10 Save/Preview/Publish.
  Formda olmayan alan (ör. Materials) yazılmaz.
- Başlık: en fazla 140 karakter, en fazla 14 kelime, TAMAMI BÜYÜK HARF en fazla 3 kelime
  (SVG, DXF, EPS, PDF, PNG, XOXO hepsi sayılır; format listesi başlığa yazılmaz). teslim.py bunu kontrol eder.
- Etiket: 13 adet, her biri en fazla 20 karakter.
- Craft type SADECE Etsy listesindeki şu seçeneklerden seçilir (teslim.py CRAFT_LISTE ile kontrol eder):
  Card making & stationery, Dollhouses & miniatures, Engraving, Home improvement, Model making,
  Robotics, Scrapbooking, Woodworking & carpentry. Listede olmayan isim (ör. Jewelry) yazılmaz.

- Word metinlerinde birden fazla öğe (etiket, craft type, konu, pano...) VİRGÜLLE yan yana yazılmaz;
  her öğe ayrı satırda, numaralı yazılır (etiketlerde ek olarak tek satırlık kısa yol bulunabilir).
- Pinterest "Konular (Tagged topics)": TÜRKÇE, önem sırasına göre 10 aday, alt alta
  (kullanıcı 1'den başlar, çıkmayanı geçer).

## Diğer kalıcı kurallar
- Kullanıcının portre fotoğrafı asla commit edilmez/yüklenmez; e-posta adresi paylaşılmaz.
- Satış/arama rakamı uydurulmaz; fiziksel kesim testi veya gerçek fotoğraf iddia edilmez, mockup'lar "dijital" diye etiketlenir.
- Yalnızca OFL fontlar. Svastika benzeri dönel kanca motif yok.
- Etsy/Pinterest'te kullanıcının onayı olmadan hiçbir şey yayınlanmaz; yeni ürüne onaysız başlanmaz.
- Kullanıcıyla Türkçe, samimi konuşulur.
