# Görev: eRank'te dijital ürün türü araştırması (EnarStudio Etsy mağazası)

Benim Etsy mağazam EnarStudio, dijital indirilebilir ürünler satıyor (şu an SVG kesim dosyaları). Hangi dijital ürün TÜRÜNE yöneleceğime karar vermek için eRank verisi topla. Tarayıcımda eRank'e zaten giriş yaptım, o oturumu kullan.

## Kurallar
- Sadece eRank'te gördüğün sayıları yaz. Hiçbir sayıyı tahmin etme, yuvarlama, uydurma.
- eRank "<20", "Unknown" ya da boş gösterirse aynen "<20" veya "veri yok" yaz.
- eRank'te hiçbir ayarı değiştirme, hiçbir şey satın alma, abonelik/deneme başlatma. Etsy'de hiçbir şey yapma.
- Giriş, şifre, ödeme ya da kota uyarısı çıkarsa dur ve bana sor.
- Her kelimenin Keyword Tool sonuç sayfasının ekran görüntüsünü al.

## Ayarlar
eRank > Keyword Tool, kaynak Etsy, ülke USA.

## Aranacak 12 kelime (tek tek, bu sırayla)
1. tumbler wrap png
2. sublimation png
3. shirt png
4. laser cut file
5. glowforge file
6. printable wall art
7. coloring pages
8. printable stickers
9. cake topper svg
10. earring svg
11. christmas ornament svg
12. svg bundle

## Her kelime için toplanacaklar
- Aylık arama (Avg. Searches), tıklama (Avg. Clicks), CTR, Etsy rekabeti (Etsy Competition / ilan sayısı)
- Arama/Rekabet = aylık arama ÷ ilan sayısı × 100 (sayı varsa hesapla, yoksa "hesaplanamaz")
- Trend grafiğinden zirve ayları (ay değeri 10 ve altıysa gürültü say, yazma)
- En çok arayan ülke ve yüzdesi
- Keyword Ideas listesinden, aylık araması sayısal olan en fazla 5 benzer kelime: "kelime (arama / ilan)"
- Top Listings'teki ilk 5 ilanın fiyatı ve başlıkta yazıyorsa tasarım/ürün sayısı, yazmıyorsa "?"

## Çıktı
Tek bir Markdown dosyası ver, adı: erank-urun-turleri-<bugünün tarihi>.md
1. Başlıkta tarih, kaynak (eRank Keyword Tool, Etsy, USA) ve kullanılan günlük kota.
2. Ana tablo: | # | Kelime | Aylık arama | Tıklama | CTR | Rekabet | Arama/Rekabet | Zirve ayları | En çok arayan ülke |
3. "Benzer kelimeler" bölümü: kelime kelime madde madde.
4. "Top Listings" tablosu: | Kelime | 1 | 2 | 3 | 4 | 5 | biçiminde "$fiyat (adet)".
5. Sonda kısa not: eksik kalan, hata veren ya da kotadan dolayı aranamayan kelimeler.
Yorum ya da öneri ekleme, sadece veri. Ekran görüntülerini de dosyayla birlikte ver.
