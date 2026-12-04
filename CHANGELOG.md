# Değişiklik günlüğü

## 2026-12-04 — Otomatik ürün üretim sistemi
- **Ana desen verisi** (`stitchanatolia.pattern` v2): SHA-256 sağlama toplamı, kilitli beklenen değerler, OXS/SVG/CSV/PNG.
- **SA-001 Nazar** sabit referans: Crosstia PDF'inden hücre hücre çıkarıldı (71×91, 2.607 ilmek).
- **Başsız motor + CLI (`sa`) + MCP sunucusu**: arayüz açmadan PDF, görsel, video, listing, PSD mockup, paket.
- **Devam ettirilebilir derleme**, güvenli yazma (üzerine yazma yok, yedek), deterministik PDF/ZIP.
- **Zorunlu QC**: PDF'ler pdf.js ile geri okunup hücre hücre doğrulanır; PNG/SVG/OXS/CSV, listing iddiaları, Etsy sınırları,
  ZIP bütünlüğü, dosya adları, benzerlik, köken, insan onayları. JSON + MD rapor, PASS / REVIEW REQUIRED / FAIL.
- **Etsy API v3 istemcisi**: OAuth PKCE, yalnızca taslak (varsayılan), tekrar çalıştırılabilir (çift ilan yok), yayın kapıları.
- US Letter PDF'ler; "dijital önizleme" etiketleri; doğrulanmamış iddialar kaldırıldı ("Human-made", PK uyumluluğu).
- Yönetim paneli (`dashboard.html`), 29 otomatik test, belgeler.
- Yedek noktası: geliştirme öncesi sürüm commit 940894e (`git checkout 940894e`).

## 940894e — Etsy Paketi
- 13 listing görseli, video, 6 alıcı PDF'i, listing metni tek ZIP'te.

## e0cd761 — Mockup stüdyosu: gerçek PSD desteği
## c95cd6d — Desen editörü ve mockup stüdyosu (v1)
