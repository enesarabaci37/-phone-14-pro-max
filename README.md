# StitchAnatolia

Kanaviçe desen editörü, mockup stüdyosu ve **otomatik ürün üretim + kalite kontrol + Etsy taslak** sistemi.

| Klasör / dosya | Ne işe yarar |
|---|---|
| [`stitchanatolia/`](stitchanatolia/README.md) | Editör ve mockup stüdyosu (tarayıcıda, internetsiz açılır: `index.html`) |
| [`tools/`](API_DOCUMENTATION.md) | Otomasyon: `sa` komut satırı, MCP sunucusu, kalite kontrol, Etsy istemcisi |
| `products/SA-###_Ad/` | Her ürünün 10 klasörü (ana veri, PDF, mockup, görseller, listing, video, QC, müşteri paketi, yedekler) |
| `PRODUCT_REGISTRY.json` | Ürün kayıt defteri (kodlar, durum, QC, onaylar, Etsy) |
| `inbox/` | Tasarımcının yeni desenleri (ürüne dönüşmeyi bekleyenler) |
| `mockup-library/` | Lisanslı PSD mockup'larınız (git'e girmez) |
| `sa.config.json` | Mağaza ayarları (gizli bilgi içermez) |
| `dashboard.html` | Yönetim paneli (`node tools/sa.js dashboard`) |

## Kurulum (Windows)

1. [Node.js LTS](https://nodejs.org) kurun.
2. Bu klasörde bir terminal açın:
   ```bat
   cd tools
   npm install
   ```
   Ek tarayıcı indirmesi gerekmez: sistemdeki **Microsoft Edge** (veya Chrome) görünmez modda kullanılır.
3. Deneme: `node sa.js list` ve `node sa.js build SA-001`

## Hızlı kullanım

```bat
node tools\sa.js create inbox\yeni-desen.stitchanatolia.json --keywords "kilim, turkish motif"
node tools\sa.js build SA-002
node tools\sa.js approve SA-002 --design --by "Ad Soyad"
node tools\sa.js etsy draft SA-002
```

Yapay zekâ ile kullanım (Claude Code): `claude mcp add stitchanatolia -- node tools/mcp-server.js`
ve ardından *"inbox'taki 3 tasarımı ürüne dönüştür, derle, QC'den geçir, Etsy taslağı oluştur"*.

Belgeler: [AUTOMATION_WORKFLOW](AUTOMATION_WORKFLOW.md) · [QUALITY_CONTROL](QUALITY_CONTROL.md) · [PRODUCT_STANDARDS](PRODUCT_STANDARDS.md) ·
[ETSY_PUBLISHING_RULES](ETSY_PUBLISHING_RULES.md) · [BRAND_GUIDELINES](BRAND_GUIDELINES.md) · [API_DOCUMENTATION](API_DOCUMENTATION.md) · [CHANGELOG](CHANGELOG.md)

> **Önemli (Etsy, Ekim 2026):** yapay zekâ ile üretilmiş nakış/kanaviçe desenleri yasak, ilanda desenle işlenmiş **gerçek** numunenin
> fotoğrafı gerekli ve insan katkısı olmadan toplu otomatik ilan oluşturmak yasak. Bu sistem bu yüzden desenleri tasarımcıdan alır,
> her ürünü yayından önce insan onayına sunar ve sahte "gerçek fotoğraf" üretmez. Ayrıntı: [ETSY_PUBLISHING_RULES.md](ETSY_PUBLISHING_RULES.md)
