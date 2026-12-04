# StitchAnatolia: devir notu (4 Aralık 2026)

Yeni oturumda ilk mesaj:
> "claude/bold-davinci-hmsgkm dalını çek, DEVAM_STITCHANATOLIA.md dosyasını oku, StitchAnatolia'ya oradan devam edelim."

## Kullanıcı ve çalışma şekli
- Taşköprü, Kastamonu. Türkçe, samimi ("kanka"). Teknik bilgisi az, bazen Etsy ile Pinterest'i karıştırır: sade anlat.
- Tüm işi Claude yapar (tasarım, PDF, görsel, video, metin, takvim); kullanıcı sadece yükler.
- Talimatlar **sohbette, adım adım, alan alan** verilir (kopyalanacak metinler kod bloğunda). Kullanıcı ekran görüntüsü atar, Claude kontrol eder.
- Dosyalar zip + `SendUserFile` ile gönderilir. Metinler **.txt (UTF-8 BOM + CRLF)**.
- Kullanıcı **müşteri şikâyeti/kötü yorum riskinden çok çekiniyor**: her şey kontrol edilmiş ve doğru olmalı.
- Doku/stil kararı: mevcut düz çarpı (X) görünümü kalıyor. Gerçekçi doku ve dolgu nakış dokusu İSTENMEDİ.

## Mağaza: stitchanatolia.etsy.com — 18 ilan yayında + 3 hazır (B partisi)
Türk kilim motifli kanaviçe PDF desenleri. Hepsinde video var. "With an AI generator" beyanı açık.

| SKU | Ürün | Fiyat | Etsy linki (listing/…) | Klasör |
|---|---|---|---|---|
| SA-001 | Nazar Madalyonu 71×91 | 5.50 | 4620592042 | 1_Nazar_Madalyonu |
| SA-002 | Hayat Ağacı 61×85 | 5.50 | 4620899497 | 2_Hayat_Agaci |
| SA-003 | Elibelinde 57×89 | 5.50 | 4620910440 | 3_Elibelinde |
| SA-004 | Bereket 71×71 | 5.50 | 4620908999 | 4_Bereket |
| SA-005 | Mini Nazar Seti 53×53 | 3.50 | 4620912155 | 5_Mini_Nazar_Seti |
| SA-BUNDLE-01 | 5'li Kilim Koleksiyonu (45 s.) | 15.50 | 4621264557 | 6_Kilim_Koleksiyonu_Paket |
| SA-006 | Göz Seti 75×53 | 4.50 | 4622089877 | 7_Goz_Seti |
| SA-007 | Kurt Ağzı 61×87 | 5.50 | 4622103012 | 8_Kurt_Agzi |
| SA-008 | Yıldız 69×69 | 5.50 | 4622099525 | 9_Yildiz |
| SA-009 | Noel Süsü Seti 63×47 | 3.50 | 4622778027 | 10_Noel_Susleri |
| SA-010 | Noel Ağacı 61×85 | 5.50 | 4622790172 | 11_Noel_Agaci |
| SA-011 | Kuş 61×85 | 5.50 | 4623765870 | 12_Kus |
| SA-012 | Pıtrak 71×71 | 5.50 | 4623767490 | 13_Pitrak |
| SA-BUNDLE-02 | Noel Paketi (27 s.) | 9.50 | 4629966611 | 14_Noel_Paketi |
| SA-BUNDLE-03 | Nazar Paketi (25 s.) | 8.50 | 4629987266 | 15_Nazar_Paketi |
| SA-013 | Koçboynuzu 61×85 | 5.50 | 4631561005 | 16_Kocboynuzu |
| SA-014 | Kilim Ayraç Seti 69×71 | 3.50 | 4631569400 | 17_Ayrac_Seti |
| SA-015 | Kilim Bardak Altlığı Seti 63×63 | 4.50 | 4631570848 | 18_Altlik_Seti |
| SA-016 | İznik Çini 71×71 (4 renk) | 5.50 | **HAZIR, yüklenmedi** | 19_Iznik_Cini |
| SA-017 | Lale (Osmanlı lalesi, kemer+vazo) 61×85 | 5.50 | **HAZIR, yüklenmedi** | 20_Lale |
| SA-018 | İstanbul Kedileri 75×61 (11 renk, öne bakan gözlü kediler) | 5.50 | **HAZIR, yüklenmedi** | 21_Istanbul_Kedileri |

- **4 Aralık: 18 ilanın başlık, açıklama ve etiketleri Etsy'de elle yenilendi.** Yeni stil: kısa başlık (ürün ne ise başta), 13 etiket ≤20 karakter ve ürünler arasında aynen tekrar yok, açıklamada 14ct satırının üstünde "• 11 count Aida" satırı, Colors satırı sonunda " – 1 skein of each", kapanışta mağazadaki 2–3 ilgili ürüne yönlendirme. **listings*.py dosyalarını eski ürünler için ÇALIŞTIRMA** (URUN_BILGILERI.txt'leri eski metinlerle yeniden yazar).
- Dosyalar: `StitchAnatolia_TUM_DOSYALAR/1_URUNLER/<klasör>/` (PDF, Etsy/ görseller+video, Pinterest/ pinler, URUN_BILGILERI.txt). SA-013..015 zip'i 3 Aralık'ta gönderildi.
- Shop section'lar: Kilim Patterns, Evil Eye, Christmas, Bundles. Öne çıkanlar (Noel dönemi): Noel Paketi, Noel Ağacı, 5'li Paket, Nazar → Ocak'ta Noel ürünleri yerine Mini Nazar + Hayat Ağacı.
- Yükleme yöntemi: benzer ilanı ⚙️ → Copy, sonra URUN_BILGILERI.txt'deki **ETSY AYARLARI** bloğuna göre alanlar. Holiday kopyadan gelir, kontrol ettir (Mother's Day "Holiday" altında).
- Ödeme: banka TR …9394 Verified, aylık; fatura kartı VISA …4852 varsayılan, auto-billing ayın 1'i. Custom requests kapalı. Cyber Specials %25 (23 Kas–1 Ara) bitti.

## Pinterest
- Panolar: Turkish Kilim Cross Stitch Patterns · Evil Eye Cross Stitch · Boho Cross Stitch Ideas · Anatolian Symbols & Meanings · Christmas Cross Stitch.
- Kurallar: başlık ≤100; "Yapay zeka ile değiştirildi" AÇIK; ✏️ kaleme basma; videolarda **Kapak görselini düzenle → kaydırıcı en sona**; saat seçenekleri 30 dk ve PM (21:00 = 09:00 PM, 22:30 = 10:30 PM). "Etiketlenen konular" Türkçe (Kanaviçe, Noel Temalı Kanaviçe, Kilim, Duvar Kilimi, Nakış...).
- **Haftalık zamanlama sistemi:** `stitchanatolia_kaynak/pin_week.py` PLAN listesini güncelle → çalıştır → `PIN_HAFTASI_<hafta>/` klasörünü zip'le gönder; kullanıcı 14 pini tarih/saatli zamanlar. Gerekirse pin pin sohbette ver (kullanıcı öyle daha rahat ediyor).
- ✅ 1–7 Aralık 14 pin zamanlandı (Noel öncelikli + Motifler Part 2).
- ✅ **12 Aralık'a kadar zamanlandı.** Boş slotlar: 10 Ara 22:30 ve 12 Ara 22:30 (B partisi pinleri için uygun).
- **Veri (3 Aralık):** "What Turkish Kilim Motifs Mean" 201 görüntülenme / 12 tıklama → açık ara en iyi. **Anlam/bilgi kartı pinleri çalışıyor**, daha fazla üret (Part 2 = `pin_meanings_2`). Ürün pinleri 10–37.
- Göz Seti videosu kapaksız atıldı (boş krem küçük resim) → yeniden kapaklı at.

## Sıradaki işler
1. ✅ SA-013..015 Etsy'de yayında (4 Aralık).
2. ~~8–14 Aralık pin planı~~ ✅ 12 Aralık'a kadar yapıldı; sıradaki plan 13 Aralık'tan itibaren: Noel Paketi + Nazar Paketi pinleri, SA-013..015 pinleri, Göz Seti videosu (kapaklı), yeni bir "motif anlamları" bilgi pini, Noel önceliği.
3. **5 Aralık hatırlatması** (zamanlanmış görev): Etsy Marketing → Sales and discounts → Abandoned cart, Favorited item, Thank you teklifleri %15.
4. ✅ B partisi 1. tur (SA-016..018) 4 Aralık'ta üretildi, zip gönderildi; yüklemeyi masaüstü oturumu yapacak → linkleri tabloya ve URUN_BILGILERI.txt "Link:" satırına yaz. Yeni shop section: **Turkish Art**. Pinler: 10 Ara 22:30 kediler_a, 12 Ara 22:30 iznik_a. Devamı: başka Türk temaları kanaviçe — İznik çinisi, lale, İstanbul kedileri vb. 2–3 desen → 20 ürün. Sonra **C**: en iyi desenlerden tığ C2C / örgü şemaları. D (poster) ileride. Tempo: haftada 2–3 kez ~3 ürün.
5. ✅ Eski 6 ilanın linkleri tabloda (etsy.com/listing/<no>).
6. Instagram @stitchanatolia: profil hazır, 0 gönderi → ilk 9 gönderi hazırlanacak (henüz başlanmadı).
7. Her pazar Etsy istatistikleri. Son 7 gün (3 Aralık): 10 görüntülenme, 5 ziyaret, 0 sipariş.
8. 2. ay: Almanca/Fransızca ilan çevirileri (Translations), ilk deneme en çok bakılan 3–4 üründe.

## ⚠️ Kalite kuralları (ZORUNLU)
- PDF = kapak · motifler+DMC anahtarı · renkli şema · sembol şema · **büyük boy şema parçaları** (`tiles.js`, ~4,4 mm kare, kenarda soluk örtüşme, mini harita) · rehber. Büyük desen 9 s., küçük 7 s.
- Rehberde desene göre kumaş (beyaz ip varsa "beyaz kumaş kullanmayın"); özel durumda `meta.fabric` (ör. altlık: 7 count plastik kanaviçe; ayraç: keçe/püskül).
- Seviye "Beginner" / "Advanced beginner" (PDF = ilan). Ölçüler desenden **hesaplanarak** yazılır.
- Noktalı (her 2 ilmekte bir) kenar kullanma; tek başına ilmek oranı artar.
- Paketlerde içindekiler sayfasında "sayfa numaraları her desenin kendi bölümüne aittir" notu var.
- Her render sonrası: `python3 compress_pdf.py <pdf>` (Etsy 20 MB) + `python3 qa_check.py` → **0 hata olmadan dosya gönderme**. Yeni desende qa_check MAP'ine ekle.
- URUN_BILGILERI.txt'de **ETSY AYARLARI** bloğu olmalı.

## Teknik (`stitchanatolia_kaynak/`)
- Desenler: `designs.py` (G sınıfı: put, mirx, stamp, diamond, frame), `designs2..5.py` (star(), XG rengi designs3'te). Çıktı `designs/<slug>/pattern.js` + `all_patterns.js`. Önizleme: grid → PIL.
- PDF: `pattern2.html#slug` + `node render_all.js <slug...>` → `out/<slug>/` (PDF, sayfa PNG, Etsy görselleri via `listing2.html`).
- Video: `video.html` + `node render_video.js <slug>` (12 sn, 1080², NAMES haritası). Pinler: `pins.html` + `render_pins.js` (SLUGS/NAME/HOOK). Bilgi kartları: pins.html `meaningPin`, `meaningPin2`. Tek motif pin şablonu: `motif_pins.html` (kullanılmadı).
- Paketler: `bundle.html`/`render_bundle.js` (5'li), `bundle2.html#noel|nazar` + `render_bundle2.js` (üçlü), metin `listings5.py`.
- B partisi: `designs6.py` (iznik, lale, kediler; `python3 designs6.py [slug...]`, META sözlüğü, yeni renkler OR 976 ✿, MH 400 ▼, GY 414 ◐, PK 3354 ♥; kedi deseninde çevresinde 1 kare boşluk/halo) + `listings7.py` (YENİ STİL: 11ct satırı, "– 1 skein of each", kapanışta ilgili ürünler, etiketler depodaki tüm eski etiketlerle otomatik çakışma kontrolü). pattern2.html'de `meta.sizes` (ölçü tablosu) ve yeni ikonlar: rosette, tulip, leaf, tile, arch, vase, cat, mosque, tea. listings7.py çalışınca PDF'i sıkıştırılmamış kopyalar → ardından compress_pdf + qa_check.
- İlan metinleri: `listings.py` (details, common_note), `listings2..6.py` (her parti; çalıştırınca dosyaları klasöre kopyalar ve URUN_BILGILERI.txt'yi yeniden yazar → sonradan eklenen linkleri tekrar ekle).
- Haftalık pin: `pin_week.py`. Kontrol: `qa_check.py`. Sıkıştırma: `compress_pdf.py`.
- Fontlar: Cormorant Garamond + Inter; semboller DejaVu Sans. Playwright Chromium. ffmpeg, pdfunite, pypdf.
- DMC: RD 347 #B8312F · NV 311 #1F3B5C · GD 729 #CFA14A · CR 712 #F3EBD3 · BR 938 #3A2214 · TQ 3809 #3A7C82 · GN 3363 #5E7A4E · RB 820 #123A8C · LB 3846 #2EC1D6 · WH Blanc · BK 310 · XG 699 #1E6B3A.
