# Mockup kütüphanesi

Lisanslı PSD mockup'larınızı (ör. Freepik Premium) bu klasöre koyun ve `library.example.json` dosyasını
`library.json` adıyla kopyalayıp düzenleyin. Her ürün derlemesinde (`sa build`) etkin şablonlar otomatik doldurulur.

- **PSD dosyaları git'e girmez** (lisans gereği paylaşılmaz; `.gitignore`).
- `type`: hoop, wood-frame, black-frame, white-frame, wall, table, macro, flatlay, tote, pillow, decor
- `license`: lisans türü ve belgesinin yeri (QC raporunda gösterilir). Lisansı ticari kullanıma izin vermeyen mockup'ı eklemeyin.
- Akıllı nesne (Smart Object) bulunan PSD'lerde desen akıllı nesnenin perspektifine yerleştirilir; desen **kesilmez, esnetilmez** (oran korunur).
- Motorun uygulayamadığı PSD özellikleri (katman efektleri, akıllı filtreler, hazır warp stilleri, bazı ayar katmanları)
  sessizce atlanmaz: QC raporunda **REVIEW** olarak listelenir.
- Farklı bir klasör kullanmak için: `SA_MOCKUP_DIR=D:\Mockuplar` ortam değişkeni.
