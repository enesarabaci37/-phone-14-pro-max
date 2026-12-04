# Oturum özeti: yeni oturum buradan devam etsin

Son güncelleme: 2026-12-04. Dal: `claude/dreamy-sagan-irawqh`. Önce `CLAUDE.md` dosyasını oku; kurallar orada.

## Kullanıcı ve amaç
- Kullanıcı Türkçe konuşuyor, "kanka" diye hitap ediyor. Mağazası: **StitchAnatolia**, Etsy'de dijital kanaviçe deseni satıyor.
- Amacı: "Etsy mağazamız için 3 yeni ürün üret ve yükle" dendiğinde sistem işi baştan sona kendisi yapsın.
- Gereksiz soru sevmiyor. Ama kritik eksikler, güvenlik konuları ve zorunlu onaylar ona gizlenmeden söylenmeli.

## Şu ana kadar yapılanlar (hepsi dalda)
1. **Editör ve mockup stüdyosu:** `stitchanatolia/index.html`, internetsiz çalışır. PSD mockup desteği var.
2. **Etsy Paketi:** 13 tanıtım görseli (2000×2000), video, 6 türde alıcı PDF'i, listing metni.
3. **Ana desen verisi:** `stitchanatolia/js/pattern-io.js`, biçimi `stitchanatolia.pattern` v2. SHA-256 sağlama toplamı tutar; OXS, SVG, CSV ve PNG dışa aktarır.
4. **SA-001 Nazar sabit referans:** 71×91, 2.607 ilmek, 3.854 boş hücre, 6 renk (DMC 347, 311, 938, 712, 729, 3809).
   - Crosstia PDF'inden hücre hücre çıkarıldı.
   - Asla 81×101 olamaz; testler ve QC bunu korur.
5. **`tools/` paketi** (Node; Windows'ta Edge ile görünmez tarayıcı):
   - `sa` komut satırı: `list`, `status`, `create`, `inbox`, `build`, `batch`, `qc`, `approve`, `export`, `dashboard`, `etsy …`
   - `mcp-server.js` (13 araç)
   - Derleme hattı yarıda kalırsa kaldığı yerden sürer. Dosyaların üzerine yazılmaz; eski sürüm `10_Yedekler`'e taşınır.
   - Zorunlu kalite kontrol: PDF'ler pdf.js ile geri okunur ve hücre hücre karşılaştırılır. Sonuç PASS, REVIEW REQUIRED veya FAIL; rapor JSON ve MD olarak yazılır.
   - Etsy API v3 istemcisi: OAuth PKCE ile bağlanır, varsayılan olarak yalnızca taslak oluşturur, aynı ürün için ikinci ilan açmaz. Yayın kapılarla korunur.
   - `npm test` ile 29 otomatik test çalışır; negatif testler dahil hepsi geçiyor.
6. **Ürünler:**
   - **SA-001 Nazar:** QC sonucu REVIEW REQUIRED. Kritik hata 0, PASS 42. Bekleyenler: tasarım onayı, gerçek numune fotoğrafı, görsel ve telif onayı.
   - **SA-900 Kilim Yıldızı Deneme:** deneme ürünü, yayımlanmaz.
7. **Belgeler:** README, CLAUDE.md/AGENTS.md, BRAND_GUIDELINES, PRODUCT_STANDARDS, QUALITY_CONTROL, AUTOMATION_WORKFLOW, ETSY_PUBLISHING_RULES, API_DOCUMENTATION, CHANGELOG.

## Önemli: Etsy'nin Ekim 2026 kuralı
- Yapay zekâ ile üretilmiş nakış ve kanaviçe desenleri yasak. Desenler tasarımcıdan (`inbox/`) gelir; yapay zekâ desen üretmez.
- İlanda, desenle işlenmiş **gerçek** numunenin fotoğrafı gerekli. Sahte fotoğraf üretilmez. Fotoğraf yoksa ürün taslakta kalır.
- İnsan katkısı olmadan toplu otomatik ilan oluşturmak yasak. Bu yüzden her üründe insan onayı (`sa approve`) gerekir.

## Etsy bağlantısı: son durum
- Bulut oturumundan Etsy'ye ulaşılamadı.
  - Kullanıcı Etsy API anahtarını güvenli formla vermek istemedi.
  - Hesapta Etsy eklentisi veya bağlayıcısı yok.
  - Chrome eklentisi yalnızca bilgisayardaki oturumlara bağlanıyor.
- Kullanıcının Chrome'unda Claude eklentisi açık ve Etsy'ye giriş yapılmış durumda. Bu yüzden iş bu bilgisayardaki (yerel) oturumda yapılacak.

## Yeni (yerel) oturumda yapılacaklar
1. Depo yoksa klonla, `claude/dreamy-sagan-irawqh` dalına geç. Sonra:
   `cd tools && npm install && node sa.js build SA-001`
   Bilgisayarda Node.js LTS kurulu olmalı. QC'de kritik FAIL olmamalı; REVIEW normal.
2. Claude in Chrome ile kullanıcının açık Etsy sekmesinde SA-001 için **yalnızca TASLAK** bir dijital ilan oluştur. **Publish'e basma.**
   - Metin: `products/SA-001_Nazar/06_Etsy_Listeleme/SA-001_Nazar_listing.json` (başlık, 13 etiket, açıklama, fiyat önerisi)
   - Görseller: `products/SA-001_Nazar/05_Etsy_Gorselleri/` (sırayla)
   - Video: `products/SA-001_Nazar/07_Video/`
   - Dijital dosyalar: `products/SA-001_Nazar/09_Musteri_Indirme_Paketi/` (5 dosya)
   - Kategori ve "When did you make it" alanlarını kullanıcıya sorarak seç.
   - "Hand stitched", "Human made / No AI" ve "Pattern Keeper uyumlu" ifadelerini kullanma.
   - CAPTCHA veya güvenlik kontrolü çıkarsa dur ve kullanıcıya bırak.
3. Taslak bağlantısını `PRODUCT_REGISTRY.json` dosyasındaki ürünün `etsy` alanına yaz, sonra kullanıcıya rapor et.

## Yapılmayanlar / açık işler
- Fotogerçekçi render motorunun yenilenmesi (şu an mevcut motorla 4K/8K ve şeffaf çıktı var).
- Editör eklemeleri: katmanlar, TR/EN arayüz, sürüm geçmişi, kullanılmayan renk temizleme, sembol çakışması önleme.
- Kullanıcının Freepik PSD'leriyle mockup testi: `mockup-library/library.json` henüz yok.
- Pattern Keeper uyumluluğu test edilmedi; bu yüzden listing'de iddia edilmiyor.
- Etsy ilan ücreti (0,20 $) doğrulanmadı.
- `sa.config.json` içinde `etsy.whenMade` ve `etsy.taxonomyId` boş. API yolu için gerekli, tarayıcı yolu için değil.
