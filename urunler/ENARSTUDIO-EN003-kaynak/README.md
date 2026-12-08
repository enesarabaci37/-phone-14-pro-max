# EN-003 Sports Mom SVG Bundle · kaynak

12 tasarım: 6 spor (Soccer, Cheer, Softball, Volleyball, Basketball, Baseball) × 2 stil (Script, Badge).

## Üretim sırası
1. `python3 uret.py` → `tasarim.py` + `yazi.py` geometrisi, `yaz.py` ile SVG/DXF/EPS/PDF, `png.js` ile PNG → `../ENARSTUDIO-EN003/Etsy/`
2. `python3 qc.py` → `kontrol/Quality-Control/EN003-QC-Raporu.md` (dosyaları bağımsız geri okur; min. detay 1.2 mm, min. boşluk 1.0 mm)
3. `python3 deneme.py` → 500×380 mm deneme kesim sayfası (`kontrol/Quality-Control/`)
4. `node gorseller.js` (7 ilan görseli), `node pinterest.js` (6 pin), `node belgeler.js` (User Guide + License PDF)
5. Müşteri ZIP'i: `../ENARSTUDIO-EN003/Etsy/3-Etsy-Yuklenecek-Dosya/EN003-Sports-Mom-SVG-Bundle.zip`
6. `python3 ../teslim.py` → `teslim/003 Sports Mom.zip`

## Fontlar (hepsi SIL OFL)
Tasarımlarda (şekle çevrildi): Pacifico (el yazısı), Alfa Slab One (MOM), Bebas Neue (kavisli yazı ve şerit).
Görsellerde: Anton, Kaushan Script, Outfit. Graduate indirildi, kullanılmadı.

## v2 (yeniden çizim)
- Toplar `toplar.py` içinde sıfırdan: futbol (orta beşgen + kenar beşgenler), basketbol, beyzbol/softbol ( ) dikiş + V izler,
  voleybol (3 kavisli dikiş + paralel şeritler), megafon, kalp.
- Script: el yazısı MOM'un üstünde, MOM'u kesmez; yalnız aşağı inen kuyruklar boşluklu oyulur.
- Badge: kavisli spor adı + top + içinde MOM yazan şerit.
- Yumuşatma: tek açma(0.72)/kapama(0.58), sabitlenene kadar; kalan ince köprüler malzeme EKLENEREK kalınlaştırılır.
  Eski sürümdeki malzeme kesen döngü harflerde çentik açıyordu, kaldırıldı.

## Notlar
- Yalnızca dijital QC yapıldı; fiziksel deneme kesimi yapılmadı.
- Mockup'lar CSS/SVG ile çizilmiş dijital mockup'tır.
- Takım, lig, okul veya marka adı/logosu yok.

## v3 – Kullanıcının çizimleri kaynak
- Son dosyalar `kullanici-svg/` altındaki, kullanıcının elle vektörleştirdiği 12 SVG'den üretilir (`svg_oku.py` → `uret.py`).
- Hiçbir yumuşatma/kırpma yapılmaz; yalnız 0.5 mm² altı kırıntı filtresi var (hiç bulunmadı).
- `qc.py`: köşe yuvarlanması sayılmaz; yıldız ucu, M iç kaması, serif kaması gibi tasarım özellikleri UYARI olarak raporlanır, dosya bütünlüğü kontrolleri aynen geçer/kalır.
