# Kalite kontrol

`sa build` komutunun son adımı (veya `sa qc <kod>`) her ürünü kontrol eder. Raporlar şunlardır:

- `08_Kalite_Kontrol/<kod>_qc-rapor.json`: makine okur
- `08_Kalite_Kontrol/<kod>_qc-rapor.md`: insan okur
- `08_Kalite_Kontrol/pdf-onizleme/`: PDF sayfalarının görsel kontrol sayfaları
- `08_Kalite_Kontrol/<kod>_gorseller_kontakt.jpg`: Etsy görsellerinin kontakt sayfası

## Sonuç

| Sonuç | Anlamı | Etsy |
|---|---|---|
| **PASS** | Kritik hata yok, gözden geçirme maddeleri insan onayıyla kapandı | Yayın kapılarına geçilir |
| **REVIEW REQUIRED** | Kritik hata yok, insan onayı bekleyen madde var | Taslak oluşturulabilir, yayın engellenir |
| **FAIL** | En az bir kritik hata var | Etsy'ye hiçbir şey gönderilmez |

**SKIP** bir kontrolün bu derlemede çalışmadığını gösterir ve **başarılı sayılmaz**. Test edilemeyen hiçbir şey PASS olarak işaretlenmez.

## Temel ilke

Kontroller, üretici kodun belleğindeki veriye değil, **diskteki dosyanın kendisine** bakar. PDF'ler pdf.js ile yeniden açılır.
Desen, sayfadaki sembol karakterlerinin konumlarından ve kenardaki 10'luk koordinat numaralarından hücre hücre yeniden kurulur,
sonra ana veriyle karşılaştırılır. PNG'ler tarayıcının çözücüsüyle okunur. OXS yeniden ayrıştırılır, SVG yolları tek tek okunur.

## Kontroller

| Grup | Kontrol | Kritik |
|---|---|---|
| Ana veri | SHA-256 sağlama toplamı; ölçü, ilmek, boş hücre, renk ve renk başına sayılar kilitli değerlerle aynı; ilmek + boş = toplam | ✔ |
| Ana veri | **SA-001 sabit referans**: 71×91, 2.607 ilmek, 3.854 boş, 6 renk, renk başına sayılar. Asla 81×101 olamaz. | ✔ |
| Ana veri | DMC kodları doğrulanmış tabloda; renk değerleri tabloyla aynı | ✔ |
| Ana veri | Renk adı farkı (kaynaktan doğrulanmış adlar geçer); kullanılmayan renk; konfeti ilmek oranı > %3 | gözden geçirme |
| Ana veri | Semboller benzersiz ve boş değil | ✔ |
| Ana veri | Simetri ölçümü | bilgi |
| Dışa aktarım | OXS geri okuma birebir · SVG her hücre · CSV tüm hücreler · PNG 1 px ve 10 px her hücre doğru renk ve saydamlık | ✔ |
| Dışa aktarım | Uygulamanın çizim motoru her ilmeği doğru koordinat ve renkte çiziyor | ✔ |
| PDF | Her şema PDF'i (A4 ve US Letter): kağıt ölçüsü, boş sayfa yok, anahtarda sembol→DMC doğru, bölünmüş sayfalar desenin **%100**'ünü kapsıyor, **her hücre** ana veriyle aynı (yarım, ¾ ve tam ilmek türü dahil) | ✔ |
| PDF | Sayfa düzeninin görsel kontrolü | insan onayı |
| Görseller | Görsel sayısı ≤ 20; kısa kenar ≥ 2000 px | ✔ |
| Görseller | Perspektif ve ışık içeren sahneler ile PSD mockup'lar (piksel düzeyinde otomatik doğrulanamaz) | insan onayı |
| Görseller | PSD'de uygulanamayan özellikler | gözden geçirme |
| Video | Süre 5–15 sn (parçalı MP4 dahil okunur), ≤ 100 MB | ✔ |
| Listing | Başlık ≤ 140; ≤ 13 etiket, her biri ≤ 20; açıklamadaki ölçü, ilmek ve renk sayıları ana veriyle aynı; yasak iddia yok; simülasyon açıklaması var | ✔ |
| Müşteri paketi | ≤ 5 dosya, her biri ≤ 20 MB, ZIP'ler CRC ile doğrulanır | ✔ |
| Kurallar | Dosya adları ürün kodunu içeriyor, Untitled/Test/Final2 yok; kod benzersiz | ✔ |
| Kurallar | Diğer ürünlerle benzerlik ≥ %90 ise | ✔ |
| Kurallar | Benzerlik ≥ %60 ise | gözden geçirme |
| Kurallar | Köken: AI → FAIL; deneme ürünü → yayın engeli | ✔ |
| Kurallar | Telif / özgünlük; tasarım onayı; gerçek numune fotoğrafı | insan onayı |

## İnsan onayı

```bat
node tools\sa.js approve SA-002 --design --by "Ad Soyad"
node tools\sa.js approve SA-002 --photo --by "Ad Soyad"
```

`--design` ile insan şunları onaylamış olur: tasarım özgün, PDF ve görsel kontrol sayfalarına bakıldı. Bu onay görsel ve telif
gözden geçirmelerini kapatır, ama yalnızca onay anındaki ana veri için geçerlidir. Desen değişirse onay düşer.

`--photo` için önce işlenmiş numunenin fotoğrafını `04_Mockuplar/Gercek_Fotograf/` klasörüne koyun.

## Otomatik testler

```bat
cd tools
npm test
```

Toplam 29 test: birim, entegrasyon ve regresyon. **Negatif testler** de var; QC'nin hatayı gerçekten yakaladığını kanıtlarlar:

- Tek hücre değişikliği
- Anahtarda renk takası
- Başka desenin PDF'i
- OXS'te tek hücre değişikliği
- "Hand stitched" iddiası
- Etsy'de yarıda kalan yükleme (çift ilan oluşmamalı)

Etsy testleri sahte yerel sunucuyla çalışır, gerçek Etsy'ye istek gitmez.
