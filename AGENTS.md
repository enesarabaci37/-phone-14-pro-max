# AGENTS.md — StitchAnatolia deposunda çalışan tüm yapay zekâ ajanları için kurallar (CLAUDE.md ile aynı)

Bu depo, StitchAnatolia Etsy mağazasının ürün üretim sistemidir. Ayrıntılar: README.md, AUTOMATION_WORKFLOW.md.

## Değişmez kurallar
1. **Ana veri tek doğruluk kaynağıdır** (`products/*/02_Desen_Verisi/*.pattern.json`). Ölçü, ilmek sayısı, renk elle yazılmaz; ölçek/yumuşatma/ara değer yok.
2. **SA-001 Nazar 71×91, 2.607 ilmek, 3.854 boş, 6 renktir.** Asla 81×101 olamaz. `tools/test` ve QC bunu korur.
3. **Desen üretme.** Etsy (Ekim 2026) yapay zekâ ile üretilmiş nakış/kanaviçe desenlerini yasakladı. Desenler tasarımcıdan (`inbox/`) gelir.
4. **Sahte fotoğraf üretme.** İşlenmiş numune fotoğrafı yoksa ürün taslakta kalır ve kullanıcıya bildirilir.
5. **Onay ve yayın insanındır.** `sa approve` komutunu kendin çalıştırma; `sa.config.json → etsy.allowPublish/budgetUsd` değerlerini değiştirme; kullanıcı açıkça istemedikçe yayımlama.
6. **Gizli bilgi yazma.** Anahtar/belirteç kodda veya git'te olmaz (`.secrets/`, ortam değişkenleri).
7. **Doğrulanmamış iddia yok:** "hand stitched", "human made / no AI", "Pattern Keeper uyumlu" (test edilmeden).
8. **Test edilmeyeni başarılı sayma.** QC SKIP/REVIEW'u PASS diye raporlama.
9. Ürün dosyalarının üzerine yazma (sistem eskisini `10_Yedekler`'e taşır); `01_Orijinal_Kaynak`'a dokunma.
10. Kod değiştirdikten sonra: `cd tools && npm test` ve `node sa.js build SA-001` → QC'de kritik FAIL olmamalı.

## "N yeni ürün üret ve yükle" denince
`sa_inbox` → (yetersizse dur, tasarım iste) → `sa_create_from_inbox` ×N → `sa_batch` → FAIL varsa raporla →
`sa_etsy_check` / `sa_etsy_draft` (kimlik bilgisi yoksa söyle) → `sa_dashboard` → kullanıcıya: ürünler, QC sonuçları,
taslak bağlantıları, bekleyen insan onayları (tasarım + gerçek fotoğraf), eksik erişimler.
