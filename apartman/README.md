# Apartman Yönetimi 2 (Windows)

Tek yöneticinin kullandığı, sade bir aidat ve gider takip programı. Giriş şifreyle yapılır.

## İndirme
GitHub deposundaki **Releases** bölümünden en son `Apartman-Yonetimi.zip` dosyasını indirin. Zip'e sağ tıklayıp **Tümünü ayıkla** deyin, açılan klasördeki `Apartman-Yonetimi.exe` dosyasını çalıştırın.
1. sürümü kullanıyorsanız kayıtlarınız olduğu gibi açılır, hiçbir şey kaybolmaz.

## Aidat nasıl hesaplanır?
Ayarlar'da ya da Bu Ay ekranındaki **Yöntemi değiştir** düğmesiyle seçilir:
- **Giderlere göre (otomatik):** O ay girilen bütün giderler (temizlikçi, asansör, malzeme…) toplanır ve dairelere eşit bölünür. Gider ekledikçe, düzelttikçe ya da sildikçe dairelerin borcu kendiliğinden güncellenir.
  - *Bütün dairelere:* Boş dairelerin payı ev sahibine düşer. Bu daireler gri "EV SAHİBİ" olarak görünür ve borçlu sayılmaz. **Ev sahibi payını öde** düğmesi bu payı tek seferde kasaya ekler.
  - *Sadece dolu dairelere:* Masrafın tamamını oturanlar öder.
- **Sabit tutar:** Her ay her daireye aynı aidat yazılır.

Bir dairenin özel aidatına 0 yazılırsa o daire aidattan muaf olur.

## Ekranlar
- **Bu Ay:** Seçilen ayda kim ödedi, kim ödemedi. Satırlar renkli: yeşil ödedi, turuncu eksik ödedi, kırmızı ödemedi. Satıra çift tıklayınca o daireden ödeme alınır. Üstte toplanan para, beklenen para ve kasa görünür. Ay oklarla değiştirilir.
- **Daireler:** Oturanlar, telefonlar, borç durumu. Sağda seçili dairenin bütün aidat ve ödemeleri listelenir. Buradan kiracı değişimi yapılır.
- **Giderler:** O ayın harcamaları, bankadaki ve eldeki para. **Her ay tekrarlanan giderler** (temizlikçi, asansör bakımı…) bir kere tanımlanır ve her ayın başında kendiliğinden eklenir. Ekstra giderler **Ekstra Gider Ekle** ile girilir.
- **Raporlar (PDF):** Dört rapor, hepsi tek tıkla çıkar:
  - **Aylık Rapor:** Kim ödedi, kim ödemedi; geçen aylardan kalan borçlar (hangi gider için, hangi daireler); o ay ne harcandı; kasada ne kaldı ve geçen aydan kalanın neyden oluştuğu.
  - **Yıllık Ödeme Çizelgesi:** Bütün daireler ve 12 ay tek sayfada (✔ ödedi, ✘ ödemedi). Arkasında yılın gelir-gider özeti.
  - **Borçlu Listesi:** Sadece borcu olan daireler ve ödemedikleri aylar.
  - **Daire Hesap Dökümü:** Tek bir dairenin bütün hareketleri.

  Tek ayar şu: "Oturanların adları raporlarda yazılsın". Panoya asılacak raporlarda bu işaret kaldırılırsa sadece daire numaraları görünür.
- **Ayarlar:** Apartman bilgileri (PDF'lerde görünür), aidat tutarı, şifre, Google Drive klasörü.

Ödeme alındıktan sonra makbuz PDF'i ve WhatsApp teşekkür mesajı çıkarılabilir.

## Veriler
Veriler `%APPDATA%\ApartmanYonetimi\apartman.json` dosyasında tutulur; 1. sürümle aynı dosyadır. Ayarlar'dan bir Google Drive klasörü seçilirse iki bilgisayar aynı verileri kullanır.
PDF'ler `Belgeler\Apartman Yonetimi` klasörüne kaydedilir.

## Geliştirme
`python apartman.py` ile çalışır (Python 3, tkinter, reportlab). `.exe`, her değişiklikte GitHub Actions ile derlenir (`.github/workflows/apartman.yml`).
