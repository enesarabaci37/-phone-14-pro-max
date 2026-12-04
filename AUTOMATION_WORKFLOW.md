# Otomasyon iş akışı

## "Etsy mağazamız için 3 yeni ürün üret ve yükle" komutu nasıl işler

| # | Adım | Kim | Araç (MCP / CLI) |
|---|---|---|---|
| 1 | Yeni tasarımları listele (`inbox/`) | AI | `sa_inbox` / `sa inbox` |
| 2 | Tasarım yoksa veya 3'ten azsa durur ve tasarımcıdan ister. **Desen üretmez** (Etsy yasağı). | AI | — |
| 3 | Pazar araştırması: anahtar kelimeler, başlık açısı (Anadolu / kilim / Selçuklu teması). Başka satıcıyı kopyalamaz. | AI | web araması |
| 4 | Ürünü oluştur: kod SA-###, 10 klasör, ana veri kilitlenir, kaynak 01'e kopyalanır | AI | `sa_create_from_inbox` |
| 5 | Ana veri doğrulaması (sağlama toplamı, ölçü, sayılar) | sistem | `sa_build` |
| 6 | Dışa aktarımlar: OXS, SVG, CSV, PNG | sistem | 〃 |
| 7 | PDF'ler: 6 tür A4 + 3 tür US Letter | sistem | 〃 |
| 8 | 4K render: kumaşlı ve şeffaf (`--8k` ile 8K) | sistem | 〃 |
| 9 | 13 Etsy görseli (2000×2000, "dijital önizleme" etiketli) | sistem | 〃 |
| 10 | Lisanslı PSD mockup'lar (`mockup-library/`) | sistem | 〃 |
| 11 | Tanıtım videosu | sistem | 〃 |
| 12 | Listing: başlık, 13 etiket, açıklama, alt metin, fiyat önerisi, açıklamalar | sistem | 〃 |
| 13 | Müşteri paketi: 5 dosya | sistem | 〃 |
| 14 | Kalite kontrol + görsel kontrol sayfaları | sistem | 〃 |
| 15 | FAIL varsa: durur, raporu kullanıcıya özetler | AI | `sa_status` |
| 16 | Etsy taslağı (QC FAIL değilse): ilan, görseller, video, dosyalar | AI | `sa_etsy_draft` |
| 17 | Sonuç raporu: ürünler, QC, taslak bağlantıları, bekleyen onaylar | AI | `sa_dashboard` |
| 18 | **Tasarım onayı:** PDF ve görsellere bakıp onaylar | **İNSAN** | `sa approve --design` |
| 19 | **Gerçek numune fotoğrafı:** işlenmiş parçanın fotoğrafı | **İNSAN** | `sa approve --photo` |
| 20 | QC yeniden çalışır → PASS | sistem | `sa qc` |
| 21 | **Yayın izni ve bütçe** (`sa.config.json`) | **İNSAN** | — |
| 22 | Yayın (`--confirm`), bağlantı kayıt defterine yazılır | insan isteğiyle AI | `sa_etsy_publish` |

Adım 18–22 insan kararıdır. Bunun iki nedeni var: Etsy'nin Ekim 2026 kuralı ("bireysel insan yaratıcı katkısı olmadan toplu
otomatik ilan yasak", "gerçek sonuç fotoğrafı zorunlu") ve "yayın yetkisi yoksa taslak oluştur ve onay iste" ilkesi.

## Devam ettirme ve hata

- Her adım bitince `products/<ürün>/.build-state.json` dosyasına yazılır. Aynı komut tekrar çalışırsa biten adımlar atlanır.
- Ana veri değişirse (sağlama toplamı) tüm adımlar yeniden yapılır.
- Hatalar `sa status <kod>` çıktısında görünür, son 5 hata tarayıcı günlükleriyle birlikte verilir.
- `sa batch`: bir ürün hata verirse diğerleri sürer.
- Etsy yüklemesi yarıda kalırsa `sa etsy draft` kaldığı yerden sürer. Aynı ilan iki kez oluşturulmaz.

## Süreler (bu ortamda ölçüldü)

- Ürün başına tam derleme (video dahil): yaklaşık 30 sn
- QC: yaklaşık 9 sn
- 29 otomatik test: yaklaşık 35 sn
