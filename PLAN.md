# Ders Bahçesi: Proje Notları ve Devir Belgesi

> Yeni oturumdaki Claude için: Bu dosya, önceki sohbette kullanıcıyla (veli) konuşulan her şeyi özetler. Konuşma Türkçe; kullanıcıya Türkçe, sade ve sıcak bir dille cevap ver. Kararlar aşağıda **kesinleşti**. Kullanıcı "başla" dediğinde doğrudan yapmaya geç, aynı soruları tekrar sorma.

## Kim için, ne yapıyoruz

- Kullanıcının **8 yaşında, 2. sınıfa giden kızı** için eğitici oyunlar.
- **1. aşama bitti:** `akil-bahcesi.html` (ve onun bağımsız hali `index.html`): 5 zeka oyunu (Hafıza Kartları, Sıradaki Ne?, Meyve Sudoku, Kaydır Diz, Renk Sırası). Seviye ve yıldız sistemi var, ilerleme `localStorage`'da saklanıyor.
  - Claude linki: https://claude.ai/artifact/9bSS26YNrkhahnhHQLCTLX
- **2. aşama (yapılacak):** 2. sınıf müfredatına göre **4 dersin hepsini** kapsayan tek bir ders uygulaması. Akıl Bahçesi oyunları da bunun içine girecek.

## Kesinleşen kararlar

1. **Dört ders birden:** Matematik, Türkçe, Hayat Bilgisi, İngilizce.
2. **Sesli okuma olacak:** Talimatlar ve sorular okunacak (Web Speech API `speechSynthesis`, `tr-TR`; İngilizce kelimeler için `en-US`/`en-GB`). Ses yoksa veya çalışmazsa sayfa yine sorunsuz çalışmalı. Sesi açıp kapatan bir düğme olmalı. iPad Safari'de ses ancak bir dokunuştan sonra başlar.
3. **Akıl Bahçesi'nin 5 oyunu** yeni uygulamanın içinde bir bölüm olarak yer alacak.
4. **Cihaz: Apple iPad (Safari).** Büyük dokunma alanları olmalı; hem yatay hem dikey çalışmalı. Hover'a dayanan bir etkileşim olmamalı.
5. **Yayınlama:**
   - Önce **Claude linki** (Artifact). Veli kendi telefonundan deneyecek.
   - Sonra **GitHub Pages** (ücretsiz). Veli ayrı ve **herkese açık** bir depo açacak (ad önerisi: `ders-bahcesi`). iPad'de Safari'den "Ana Ekrana Ekle" ile uygulama gibi kullanılacak. Veliye GitHub Pages ayarını adım adım göster.
   - Ücretli GitHub planına gerek olmadığı konuşuldu: ücretli plan Pages sitesini gizli yapmıyor, sadece kodu gizliyor.
   - Kızın tabletinde Claude'a giriş **yapılmayacak**.
6. **Gizlilik:** Uygulamada kızın adı, fotoğrafı veya kişisel bilgisi olmayacak. İlerleme sadece cihazda (`localStorage`) tutulacak, hiçbir şey internete gönderilmeyecek.
7. **Henüz cevaplanmamış (isteğe bağlı) sorular:**
   - Veli ekranı (hangi konuda kaç doğru/yanlış) isteniyor mu? Sorulmuştu ama cevap gelmedi. Basit bir veli özeti eklemek mantıklı, sonra sorulabilir.
   - Kitabın içindekiler sayfasının fotoğrafı: gelirse öğretmenin işlediği sıraya göre öncelik verilir.

## Müfredat özeti (MEB Türkiye Yüzyılı Maarif Modeli, 2. sınıf)

Kaynak: tymm.meb.gov.tr'deki resmi öğretim programları. Dikkat: arama sonuçlarında çıkan bazı belgeler özel eğitim programına ait; onlar kullanılmamalı.

### Matematik (180 saat, haftada ~5). İşleniş sırası:
1. **Nesnelerin Geometrisi (1)** (25 saat): nesneleri geometrik şekillere göre sınıflama, cisimlerle yapı kurma, şekillerle model oluşturma, yön/konum/büyüklük değişince ne değişir, standart olmayan araçlarla sıvı ölçümü tahmini
2. **Sayılar ve Nicelikler (1)** (41 saat): 100'e kadar sayılar, onluk-birlik çözümleme, sayı doğrusu, sıralama, onluğa yuvarlama. **Ritmik sayma:** 20 içinde ikişer, 30 içinde üçer, 40 içinde dörder, 100 içinde beşer ve onar (ileri ve geri), yüzlük tablo. Sayı ve şekil örüntüleri (3 = üçgen, 4 = kare…). 50'ye kadar nesne sayısını tahmin etme.
3. **İşlemlerden Cebirsel Düşünmeye** (55 saat): toplamı 100'ü geçmeyen eldeli toplama (iki ve üç sayı), 100 içinde çıkarma, günlük yaşam problemleri, tahmin ve zihinden işlem, toplama-çıkarma ilişkisi. **Çarpma:** tekrarlı toplama, 1-2-3-4-5 ile çarpma, **5'e kadar çarpım tablosu**, değişme özelliği. **Bölme:** eşit paylaştırma ve ardışık çıkarma (bölünen, bölen, bölüm, kalan). Eşitliğin anlamı. Kavramlar: deste vb.
4. **Sayılar ve Nicelikler (2)** (30 saat): bütün-yarım-çeyrek; paralar (madenî paralar, kuruş-lira); zaman: **tam, yarım ve çeyrek saat** (analog saat), dakika-saat, saat-gün, gün-hafta-ay, ay-mevsim-yıl; metre, santimetre, kilogram, gram (tahmin ve ölçme).
5. **Nesnelerin Geometrisi (2)** (11 saat): mesafe ve yön kullanarak hedefe ulaşma stratejisi (kodlama benzeri), simetrik şekilleri ayırt etme
6. **Veriye Dayalı Araştırma** (10 saat): en çok iki kategorik veri grubu, nesne grafiği ve tablo

Kasım ayında çoğu sınıf 2. temada (100'e kadar sayılar, ritmik sayma) olur.

### Türkçe (haftada ~8 saat). 8 tema:
Değerlerimizle Varız · Atatürk ve Çocuk · Doğada Neler Oluyor? · Okuma Serüvenimiz · Yeteneklerimizi Tanıyoruz · Mucit Çocuk · Kültür Hazinemiz · Haklarımızı Biliyoruz

Beceriler: vurgu, tonlama ve noktalamaya dikkat ederek okuma; okuduğunu anlama (karakter, olay sırası, neden-sonuç, başlık ve görselden konuyu tahmin etme); **zıt anlamlı sözcükler**; bilinmeyen sözcüğün anlamını resimli sözlük ve bağlamdan bulma; yazımda **büyük harf**, **noktalama** ve **kısaltmalar**; anlamlı ve kurallı cümle kurma.

### Hayat Bilgisi (144 saat, haftada 4). 6 öğrenme alanı:
1. **Ben ve Okulum:** planlı olmak, öğretmen ve arkadaşlarla iletişim, arkadaşlık, sınıf içi karar alma
2. **Sağlığım ve Güvenliğim:** sağlıklı büyüme ve alışkanlıklar, **çevrim içi güvenlik**, **temel trafik işaret levhaları**, acil durumda yetkililerle iletişim (112)
3. **Ailem ve Toplum:** ailenin önemi, nezaket ve görgü kuralları, görev ve sorumluluklar
4. **Yaşadığım Yer ve Ülkem:** tarihî mekânlar ve doğal güzellikler, yönetim birimleri (il, ilçe, muhtarlık), **Atatürk'ün öğrencilik hayatı**, millî ve dinî gün ve bayramlar
5. **Doğa ve Çevre:** **hava olayları ve mevsimler**, doğadan yararlanarak yön bulma, afetlere karşı önlemler, doğal kaynakları tasarruflu kullanma
6. **Bilim, Teknoloji ve Sanat:** bilim insanları, teknolojik ürünlerin değişimi, sanatın günlük yaşamdaki yeri

### İngilizce (A1.1, haftada 2 saat). 6 tema:
1. **School Life:** selamlaşma ve tanışma, okuldaki kişiler ve yerler, haftanın günleri, bayramlar
2. **Classroom Life:** sınıf komutları, sınıf eşyaları, **renkler** (red, white, black, pink, blue, purple, yellow, brown, green, orange)
3. **Personal Life:** **vücut bölümleri** ve fiziksel özellikler, kıyafetler, yaş ve doğum günü, hava durumu
4. **Family Life:** aile üyeleri ve görünüşleri (big, small, tall…)
5. **Homes & Houses & Neighbourhoods:** evin bölümleri, odalar, eşyalar, **evcil hayvanlar**
6. **Life in the City & the World:** temel yiyecekler, öğünler, **meyveler** (tomatoes, bananas, apples, oranges, pears, strawberries, grapes, cherries)

Sayılar 1-20. Odak dinleyip tanıma; yazma çok az.

## Önerilen oyun fikirleri (veliyle konuşuldu)

- **Matematik:** onluk-birlik blokları, yüzlük tabloda ritmik sayma, analog saati parmakla kurma (tam/yarım/çeyrek), market ve para üstü (kuruş-lira), pizza ile yarım/çeyrek, çarpmayı gruplarla gösterme (3 sepet × 4 elma), simetri tamamlama, yön oklarıyla robotu hedefe götürme, nesne grafiği okuma, sayı doğrusu.
- **Türkçe:** kısa hikaye ve anlama soruları (sesli okumalı), zıt anlamlı eşleştirme, karışık olayları sıraya dizme, büyük harf ve noktalama hatasını bulma, kısaltmalar, resimli sözlük.
- **Hayat Bilgisi:** trafik işaretleri, mevsim ve hava olayları eşleştirme, sağlıklı/sağlıksız ayırma, internette doğru davranış, bayramlar, Atatürk'ün öğrencilik hayatı, tasarruf.
- **İngilizce:** dokununca sesli okunan resimli kelime kartları, "Dinle, doğru resmi seç", renk ve sayı oyunları.

## Pedagojik ilkeler (konuşuldu)

- Önce **görerek** anlatım (somut model), sonra alıştırma.
- Yanlışta önce **ipucu** ver ("Önce birlikleri topla"), cevabı hemen söyleme.
- Zorlandığı sorular daha sık tekrar gelsin (basit aralıklı tekrar).
- Kısa oturumlar (günde 10-15 dakika), 1-3 yıldız, kaybedince cesaretlendirici dil ("Az kaldı!").

## Teknik notlar (1. aşamadan öğrenilenler)

- Artifact dosyasında `<!doctype>`, `<html>`, `<head>` ve `<body>` yok; yayınlarken iskelet ekleniyor. GitHub Pages için `index.html` bağımsız sürüm olmalı (doctype, viewport meta ve `apple-mobile-web-app-capable` ile).
- CSS'de `[hidden]{display:none!important}` **şart**. Yoksa `display:grid` olan gizli modal bağımsız sürümde dokunmaları engelliyor (bu hata yaşandı).
- Sınıf adı çakışmasına dikkat: kart arka yüzü için `.back` kullanmak "Oyunlar" geri düğmesini boyamıştı; `.cback` olarak değiştirildi.
- Fontlar: Baloo 2 (başlık) ve Nunito (metin), Google Fonts'tan.
- Test: Playwright ile 390 px ve iPad genişliğinde (~820 px) açıp her oyunu tıklayarak konsol hatasına bak.
- Dal: `claude/happy-feynman-ga17g5`. Commit ve push sonrası veliye linki ver.

## Durum (2. aşama)

- **Ders Bahçesi yapıldı:** `ders-bahcesi.html` (Artifact) ve `index.html` (bağımsız, `tools/build_index.py` ile üretilir). 4 ders + Akıl Bahçesi, toplam 42 konu.
- Veli ekranı eklendi (6-9 arası iki sayının çarpımı ile açılıyor).
- Akıl Bahçesi'nin eski kayıtları (`akil-bahcesi-v1`) ilk açılışta yeni kayda taşınıyor.
- Test: Playwright ile 390 px ve 820 px'te her konunun her seviyesi baştan sona oynandı (ipucu ve cevap gösterme dahil), konsol hatası yok.

## Akıl Bahçesi'ne eklenecek 4 yeni oyun (veli onayladı)

**Aynı linke** eklenecek: `akil-bahcesi.html` dosyası güncellenip https://claude.ai/artifact/9bSS26YNrkhahnhHQLCTLX adresine yeniden yayınlanacak (yeni oturumda `url` parametresiyle; önce `action: "read"` ile oku). `index.html` de güncellenecek. Mevcut ilerleme (`localStorage` anahtarı `akil-bahcesi-v1`) korunmalı. Hepsi bölüm bölüm ilerleyecek ve 1-3 yıldız verecek.

1. **Labirent:** Yol, **Apple Pencil veya parmakla çizilir** (Pointer Events, `touch-action:none`). Çizgi duvardan geçemez. Labirentler her seferinde yeni üretilir ve bölüm geçtikçe büyür. İleri bölümlerde önce anahtar, sonra kapı.
2. **Robot Yolu (kodlama):** Ok komutlarını sıraya dizer, "Çalıştır" ile robotun hareketini izler. Zorluk sırası: düz yol → dönüşler → engeller → birden fazla yıldız → **"tekrarla" bloğu** (döngü). 3 yıldız için en az komut.
3. **Terazi Bulmacası:** tek terazi (1 karpuz = 3 elma) → iki terazi zinciri → üç terazi ve sayılar. Sorular her seferinde yeniden üretilir.
4. **Hanoi Kulesi:** 3 → 4 → 5 → 6 halka. 3 yıldız için en az hamle (2^n − 1). Sonraki bölümlerde karışık başlangıç ve farklı hedef direk.

✅ Bu 4 oyun hem Akıl Bahçesi linkine hem de **Ders Bahçesi**'nin Akıl Bahçesi bölümüne eklendi (Ders Bahçesi linki: https://claude.ai/artifact/W2hwKHmJX7xmV5pv5S8Eaj). Veli kızının iPad'inde **Ders Bahçesi**'ni kullanıyor; bundan sonraki değişiklikler öncelikle ders-bahcesi.html'e yapılmalı.

## Sıradaki adımlar

0. ✅ YAPILDI: Akıl Bahçesi'ne 4 yeni oyun (Labirent, Robot Yolu, Terazi, Hanoi Kulesi) eklendi ve aynı linke yayınlandı. Toplam 9 oyun.
1. Veli "başla" deyince: tek dosyalık **Ders Bahçesi** uygulamasını yap (4 ders + Akıl Bahçesi + sesli okuma + iPad uyumu).
2. Test et, commit ve push yap, Claude Artifact olarak yayınla, linki veliye gönder.
3. Veli beğenince: GitHub'da herkese açık `ders-bahcesi` deposu, `index.html` ve Pages ayarı (adım adım). Ardından iPad'de Ana Ekrana Ekle.

## Yayın yerleri (ÖNEMLİ)

Kızı iPad'de **GitHub Pages** adresini kullanıyor: `enesarabaci37.github.io/ders-bahcesi/`. Bu sayfa ayrı **`enesarabaci37/ders-bahcesi`** deposunun `main` dalındaki `index.html` dosyasından yayınlanıyor.
Her değişiklikte üç yer güncellenmeli:
1. `ders-bahcesi.html` dosyasını düzenle, `python3 tools/build_index.py` çalıştır (bu depo, `claude/happy-feynman-ga17g5` dalı).
2. Claude linkini güncelle: https://claude.ai/artifact/W2hwKHmJX7xmV5pv5S8Eaj
3. Üretilen `index.html` dosyasını `enesarabaci37/ders-bahcesi` deposunun `main` dalına kopyala ve push et. Veli bunun için izin verdi; yeni oturumda depoyu `add_repo` ile ekle. Sayfa 1-2 dakikada güncellenir.

## Uzun vadeli plan (veli istedi, 10 Kasım 2026)

- Uygulama **zamanla geliştirilecek**: yeni konular, yeni oyunlar ve iyileştirmeler eklenecek. Bu süregelen bir proje; her oturumda bu dosyayı oku ve kaldığın yerden devam et.
- Veli linki **kızının sınıf arkadaşlarıyla paylaşıyor**. Bu yüzden:
  - Her değişiklik bütün sınıfı etkiler. Yayınlamadan önce mutlaka test et (iPad ve telefon genişliği, konsol hatası yok).
  - Kayıt anahtarlarını (`ders-bahcesi-v1`) değiştirme ve mevcut ilerlemeyi silecek bir değişiklik yapma.
  - Uygulamaya hiçbir kişisel bilgi (çocuk adı vb.) ekleme, hiçbir veriyi internete gönderme. Bu depo **herkese açık**, bu dosyaya da kişisel bilgi yazma.
- Konuşulan ama henüz yapılmayan isteğe bağlı fikirler: yazı tiplerini sayfaya gömmek (Google Fonts bağlantısını kaldırmak), velilere bilgi notu, nötr isimli GitHub hesabına taşıma.

## Yılan oyunu (28 Kasım 2026)

Veli eski yılan oyununa benzer bir oyun istedi; Akıl Bahçesi'ne 10. oyun olarak **Yılan** eklendi (`RUN.snake`, etkinlik kimliği `snake`).
- Kontrol: kaydırma, gitmek istenen yere dokunma, ekrandaki ok düğmeleri, klavye okları. Yılan ilk ok verilene kadar beklemede durur; çarpınca da yeniden bekler (çocuk ani hareketle şaşırmasın).
- 3 can. Çarpmak ya da yanlış sayıyı yemek bir can götürür. Yıldız: hiç can kaybetmeden 3, bir can 2, iki can 1.
- Bölümler: 1 meyve (kenarlardan geçilir) · 2 duvarlar · 3 sayıları 1'den sırayla · 4 ağaçlar · 5 ikişer · 6 beşer · 7 toplama (10'a kadar) · 8 onar · 9 toplama ve çıkarma (20'ye kadar). 10. bölümden sonra üçer/dörder/geriye sayma, daha büyük işlemler ve hızlanma ile sonsuz devam eder.
- Telefonda ızgara 2 kare küçülür; iPad yatayda ok düğmeleri oyun alanının yanına geçer.
- ✅ 28 Kasım 2026: Bu daldaki dosyalar Pages sürümüyle eşitlendi. `index.html` = Pages deposundaki dosyanın birebir kopyası (Blok Çiftliği ve Orman Dostları dahil; onların sayfaları `blok/` ve `orman/` klasörlerinde, yalnızca Pages deposunda). `ders-bahcesi.html` = Claude linkine yayınlanan sürüm; içinde Blok Çiftliği ve Orman Dostları **yok**, çünkü onlar ayrı sayfa ve Claude linkinde açılmıyor.
- Değişiklik yaparken: önce Pages deposundaki `index.html`'i düzenle ve test et. Sonra Claude sürümünü ondan üret: ilk 12 satırı (başlık kısmı) ve en sondaki `</html>` satırını at, Blok/Orman satırlarını çıkar. `tools/build_index.py` artık **kullanılmamalı**, çünkü ters yönde çalışıp Blok/Orman'ı silerdi.

## Oyunla öğrenme dünyaları (veli istedi, 28 Kasım 2026)

Veli madde madde konu yerine **her ders için içinde dolaşılan bir oyun dünyası** istedi: çocuk oynarken öğrensin. 2. dönem (8 Şubat - 25 Haziran 2027) müfredatına göre ilerlenecek.
- ✅ **İngilizce: Pip's House** (`ingilizce/index.html`, Pages deposunda). Papağan Pip'in evi; her şey İngilizce sesli okunur, 🇹🇷 düğmesi Türkçe ipucu gösterir. 8 bölüm: My Family, My House (odalar), In-On-Under, Pet Shop (sayma), Breakfast Time (yiyecekler, öğünler), At the Market (sayılar + meyveler), Get Dressed (hava durumu + kıyafetler), Paint the House (renkler). Her bölümde önce kelime kartları, sonra 6 görev; 1-3 yıldız ve çıkartma. Kayıt: `pips-house-v1`; ana kayda `stars.pip`, `level.pip` ve günlük hedef yazılır. Ana sayfada İngilizce listesinde ilk sırada (`href:'ingilizce/'`). Ana sayfa artık `#ing`, `#mat` gibi ders kimliğiyle açılan adresleri destekliyor.
- ✅ **Matematik: Sayı Kasabası** (`matematik/index.html`). Bilge Baykuş 🦉 rehber; her şey Türkçe sesli. 10 dükkân, sınıftaki işleniş sırasıyla: 🧁 Pastane (problem çözme: önce işlemi seç, sonra tuş takımıyla cevapla), 🚂 Tren (10'a tamamlama, onluk ekleme, ikizler, tahmin), ⚖️ Terazi (eşitlik, eksik sayı, doğru/yanlış), 🐔 Çiftlik (sepetlere yumurta koyarak çarpma, çarpım tablosu), 🍕 Pizzacı (eşit paylaştırma, kalanlı bölme, yarım/çeyrek boyama), 🏪 Market (kasaya tam para koyma, para üstü, kuruş), ⏰ Saat Kulesi (saat kurma, okuma, süre), 📏 Ölçüm (cetvel, birim, terazi, tahmin), 🗺️ Hazine Haritası (yön ve konum), 📊 Anket (çetele, grafik). Kayıt: `sayi-kasabasi-v1`; ana kayda `stars.kasaba`, `level.kasaba`. Yanlışta önce ipucu, ikinci yanlışta doğru cevap gösterilir. Tekrar oynandıkça sayılar büyür.
- ✅ **Türkçe: Masal Kitaplığı** (`turkce/index.html`). Kitap Kurdu Kıtır 🐛 rehber. 8 kitap: ⭐ Yetenek Şenliği, 💡 Mucit Çocuk, 🏺 Kültür Hazinemiz (Nasreddin Hoca fıkraları, bilmece, atasözü, tekerleme), ⚖️ Haklarımızı Biliyoruz, 🔠 Harf Atölyesi (büyük harf düzeltme, kısaltma), ❗ Noktalama Durağı, 🏭 Cümle Fabrikası (sözcüklerden cümle, heceleri birleştirme), 🌼 Kelime Bahçesi (eş/zıt anlam eşleştirme, bağlamdan anlam). Tema kitaplarında her kitapta 2 (kültürde 3) özgün hikâye var, sesli okunur ve okunan cümle renklenir; her turda sıradaki hikâye gelir. Yeni hikâye eklemek için `STORIES` / `FIKRA` dizilerine aynı biçimde ekle. Kayıt: `masal-kitapligi-v1`; ana kayda `stars.kitap`, `level.kitap`.
- ✅ **Hayat Bilgisi: Keşif Yolculuğu** (`hayat/index.html`). Arı Vız 🐝 rehber. 10 durak: 🏛️ Tarihî ve Doğal Yerler, 🏢 Yönetim Binası, 🎓 Atatürk'ün Okulu, 🎉 Bayram Meydanı, 🌦️ Hava İstasyonu, 🧭 Yön Bulma Kampı, 🌋 Afet Eğitim Merkezi, 💧 Yeşil Ev (israfı bul, geri dönüşüm), 🔬 Bilim Müzesi, 🎨 Sanat Atölyesi. Görev türleri: çoktan seçmeli, kutulara ayırma, eşleştirme, sıralama, doğru kartları bulma, pusula. Kayıt: `kesif-yolculugu-v1`; ana kayda `stars.kesif`, `level.kesif`.
- Dört ders dünyası tamamlandı. Sonraki fikirler: kızın geri bildirimine göre zorluk ayarı, yeni hikâyeler ve sorular, dünyaların açılma kuralı (şimdi 1 yıldız yeterli).
- Bu oyun sayfaları Claude linkinde açılmaz (ayrı sayfa); yalnızca GitHub Pages'te çalışır.

## Gerçekçi ses: ElevenLabs (28-29 Kasım 2026)

Veli, cihaz sesi yerine ElevenLabs ile gerçekçi bir Türkçe ses istedi ve **Gökçe Deniz** sesini seçti (İngilizce cümleler için Amerikan aksanlı **Jessica**). Veli ElevenLabs paketini Creator'a yükseltti.
- Ses modeli indirilemez; cümleler önceden kaydedilip Pages deposuna konur. iPad ElevenLabs'e hiç bağlanmaz, anahtar hiçbir dosyada yok.
- `ses/ses.js` yedi sayfanın (ana sayfa, 4 dünya, orman, blok) ortak ses katmanıdır. `ses/manifest.json` "dil|metin" → `ses/k/xx/<hash>.mp3`. Sırası: tam kayıt → sayı ve kalıp parçalarından birleştirme (ör. "53" + "artı" + "6" + "kaç eder?") → yoksa cihaz sesi.
- 5.680 kayıt (yaklaşık 134 MB): sabit cümleler, sık sayılı cümleler, sayılar (ekli hâlleri) ve kalıp parçaları. Kısa oyun turlarında okunan cümlelerin yaklaşık %98'i bu sesle çıkıyor.
- Ses dosyaları yalnızca Pages deposunda; bu dalda sadece kod ve araçlar var (`tools/ses/`). Yeni metin eklenince: tarayıcı betikleriyle (`crawl_main.js`, `crawl_worlds.js`) cümleleri topla, `gen_missing.py plan` ile bak, `run` ile üret. Metinler değişirse eski kayıt çalmaz, cihaz sesine düşer; yeniden üretmek gerekir.
- ElevenLabs API anahtarında "Per credit refresh period" sınırı 160.000'e çıkarıldı. Kalan hak yaklaşık 48.000 karakter (yeni içerik için yedek).

## Blok Çiftliği yenilendi (5 Aralık 2026, veli "A: karma" seçti)

- Dünya, arazi ve inşaat blok olarak kaldı. Hayvanlar, karakter ve ağaçlar **yumuşak hatlı** (yuvarlak, düşük poligon) oldu (`BUILD` nesnesi, `smesh/ov/scyl` yardımcıları).
- Doğal ağaçlar artık blok değil: gövde görünmez katı blok `B.TRUNK` (22, kırılamaz), tepe ve gövde `InstancedMesh` ile çiziliyor (`buildForest`). Haritada yeşil görünür.
- **İp:** her hayvanın bilgi panelinde "🪢 İple gezdir" (papağan ve sincap hariç), en fazla 4 hayvan. İp el ile hayvanın boynu arasında sarkan bir eğri. İpli hayvan 9 bloktan fazla geride kalırsa yanına gelir.
- **Yavrulama:** aynı türden iki tok yetişkin 12 blok içindeyse "💕 Yavru" düğmesi çıkar. 3 saniye sonra yavru doğar, annesini izler, 10 dakikada büyür (beslenirse her seferinde 1 dk hızlanır). Tür başına en fazla 10. Yavrular kayıtta `b` (doğum zamanı) ile saklanır, hayvanat bahçesi yavruları da dahil.
- **Papağan:** köye yakın ağaçlarda 3 papağan uçuyor. 🌱 tohumla arkadaş olur (`S.parrots`), "🦜 Omzuma kon" ile kızın omzuna konar (`S.perched`).
- **Sincaplar:** köye en yakın 5 meşede dalda yuva ve gövdede kovuk var. Her yuvada 2 yavru (5 dakikada büyür), 2 yetişkin yerde dolaşır, gövdeye tırmanıp yuvayı ziyaret eder. Yavrular büyüyünce iner; yuva boşalınca 3 dakika sonra yeni yavrular gelir.
- Yeni sesler (sincap ve papağan tanıtımları, yavru ve papağan mesajları) ElevenLabs ile kaydedildi.

## Blok Çiftliği: çizgi film hayvanları (Aralık 2026)
- Gözler tek parça birleşik geometri (eyeGeo, vertexColors); yumuşak malzeme Phong.
- Yeni modeller: civciv (tavuk yavrusu, büyüyünce swapModel ile tavuk olur), zurafa, koala, penguen (waddle), tembel.
- Rafta PLACEABLE hayvanlar (3B ikon: animalIcon, render target), 🍼 yavru modu, placed hayvanlar S.animals içinde p:1, "Ormana gönder".
- Dikilen ağaç (TRUNK blokları + cartoonTree) ve kuş evi (yavru kuşlu) S.decor; basılı tutunca kaldırılır.
- Pngtree görselleri filigranlı/lisanslı olduğu için kullanılmadı; aynı tarzda kodla modellendi.
