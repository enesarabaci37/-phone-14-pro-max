# Atölye Araçları – Otomatik Dizme (CorelDRAW)

CorelDRAW için Türkçe dizme (nesting) eklentisi.

- Kurulum paketi: `dist/AtolyeAraclari.zip`. `Kurulum.bas` boş bir belgenin VBA projesine içe aktarılıp `Kur` çalıştırılır.
- Kaynak: `src/` (`frmDizme_kod.txt` pencere + dizme motorları, `modAtolye.bas`, `clsOlay.cls`, `kurulum_sablon.bas`).
- Paketleme: `python3 araclar/paketle.py` (önce `araclar/denetle.py` çalışır; tanımsız ad veya yanlış parametre sayısı varsa paket üretilmez).

## Dizme türleri
- **Dikdörtgen:** her nesne kapladığı kutuya göre dizilir (MaxRects, birden çok kural ve sıralama).
- **Gerçek şekil:** nesnelerin dış hatları okunur ve üç adımda dizilir:
  1. *Izgara yerleşimi:* dış hatlar bir ızgaraya işlenir, parçalar birbirinin boşluğuna oturtulur (0/90/180/270°). Boşluk payı yuvarlak fırçayla işlendiği için iki maske değmiyorsa nesneler arası gerçek mesafe boşluktan az olamaz.
  2. *Yaslama:* her parça gerçek dış hatlarıyla ölçülerek komşusuna tam girilen boşluk kalana dek aşağı ve sola kaydırılır; hiçbir parça kıpırdamayana dek yinelenir.
  3. *Sıra dizme:* bütün nesneler aynı şekildeyse sıra sıra dizilir, her sıra alttakinin çukuruna oturtulur (yuvarlaklarda petek dizilimi). Ölçüler yine gerçek dış hatlarla bulunur.

  Aynı iş dikdörtgen yöntemiyle de hesaplanır, en kısa sonuç kullanılır. Şekli okunamayan nesne kutu sayılır.

## Sınama (CorelDRAW gerektirmez)
- `python3 araclar/motor_testi.py` — gerçek şekil motorunun Python karşılığını sınar: çakışma, nesneler arası en kısa mesafe, plaka sınırı, döndürme, başlangıç köşesi, kontur payı, kutu sayılan nesneler, rastgele işler. `shapely` kuruluysa bağımsız bir kesin denetim de yapılır (çakışma, mesafe, "biraz daha kayabilecekken duran" nesne).
- `python3 araclar/kurulum_sinama.py` — kurulumun kod yazma adımını sınar: kod düzenleyicisi taklit edilip içine arıza konur (çağrı hata verir, yarım yazar, bağlantı kopar, modül yazdırmaz). Sonuçta modülde ya yeni kodun tamamı, ya eski kodun tamamı olmalı ya da modül boş kalmalıdır; yarım ya da karışık modül kabul edilmez. Kurulum, CorelDRAW'da her adımı `kurulum_gunlugu.txt` dosyasına yazar (takılırsa son satır yerini gösterir).
- `python3 araclar/vba_sinama.py [hizli|tam|yuk TOHUM ADET MOD]` — **VBA kodunun kendisini** sınar: `araclar/vba_cevir.py` motor yordamlarını Python'a çevirir (diziler sınır denetimli, `And`/`Or` kısa devresiz, `ByRef`, `Long` yuvarlaması taklit edilir) ve aynı denetimlerden geçirir. VBA sonucu Python karşılığıyla aynı çıkmalıdır.

Sınanamayan kısım: nesnelerin CorelDRAW'dan okunması, sayfaya yerleştirilmesi ve pencere.
