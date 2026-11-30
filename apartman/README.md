# Apartman Yönetimi 2 (Windows)

Tek yöneticinin kullandığı, sade bir aidat ve gider takip programı. Giriş şifreyle yapılır.

## İndirme
GitHub deposundaki **Releases** bölümünden en son `Apartman-Yonetimi.zip` dosyasını indirin. Zip'e sağ tıklayıp **Tümünü ayıkla** deyin, açılan klasördeki `Apartman-Yonetimi.exe` dosyasını çalıştırın.
1. sürümü kullanıyorsanız kayıtlarınız olduğu gibi açılır, hiçbir şey kaybolmaz.

## Ekranlar
- **Bu Ay:** Seçilen ayda kim ödedi, kim ödemedi. Satırlar renkli: yeşil ödedi, turuncu eksik ödedi, kırmızı ödemedi. Satıra çift tıklayınca o daireden ödeme alınır. Üstte toplanan para, beklenen para ve kasa görünür. Ay oklarla değiştirilir.
- **Daireler:** Oturanlar, telefonlar, borç durumu. Sağda seçili dairenin bütün aidat ve ödemeleri listelenir. Buradan kiracı değişimi yapılır.
- **Giderler:** O ayın harcamaları, bankadaki ve eldeki para.
- **Raporlar (PDF):** Dört rapor, hepsi tek tıkla çıkar:
  - **Aylık Rapor:** Kim ödedi, kim ödemedi; o ay ne harcandı; kasada ne kaldı.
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
