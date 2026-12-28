# Atölye Araçları – Otomatik Dizme (CorelDRAW)

CorelDRAW için Türkçe dizme (nesting) eklentisi.

- Kurulum paketi: `dist/AtolyeAraclari.zip`. `Kurulum.bas` boş bir belgenin VBA projesine içe aktarılıp `Kur` çalıştırılır.
- Kaynak: `src/` (`frmDizme_kod.txt` pencere + dizme motorları, `modAtolye.bas`, `clsOlay.cls`, `kurulum_sablon.bas`).
- Paketleme: `python3 araclar/paketle.py` (önce `araclar/denetle.py` çalışır; tanımsız ad veya yanlış parametre sayısı varsa paket üretilmez).
- Motor sınaması: `python3 araclar/motor_testi.py` — gerçek şekil dizme motorunun Python karşılığını gerçek geometriyle sınar: çakışma, nesneler arası en kısa mesafe (tam), plaka sınırı, döndürme, başlangıç köşesi, kontur payı, kutu sayılan nesneler ve rastgele işler.

## Dizme türleri
- **Dikdörtgen:** her nesne kapladığı kutuya göre dizilir (MaxRects, birden çok kural ve sıralama).
- **Gerçek şekil:** nesnelerin dış hatları okunur, ızgaraya işlenir ve parçalar birbirinin boşluğuna oturtulur (0/90/180/270°). Sonra her parça komşusuna tam girilen boşluk kalana dek aşağı ve sola yaslanır; bu adım gerçek dış hatlarla ölçülür. Aynı iş dikdörtgen yöntemiyle de hesaplanır, kısa olan sonuç kullanılır. Şekli okunamayan nesne kutu sayılır.
