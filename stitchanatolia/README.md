# StitchAnatolia — Desen Editörü & Mockup Stüdyosu

Kendi bilgisayarınızda, **internetsiz** çalışan kanaviçe (cross-stitch) desen editörü ve mockup üretici.
Kurulum gerekmez. Dosyalarınız hiçbir sunucuya gönderilmez.

## Nasıl açılır?

- **Windows:** `StitchAnatolia-Baslat.bat` dosyasına çift tıklayın (Chrome/Edge'de kendi penceresinde açılır)
- **veya:** `index.html` dosyasına çift tıklayın (Chrome veya Edge önerilir)

Klasörü bir bütün olarak tutun (`css/`, `js/` klasörleri `index.html` ile aynı yerde olmalı).

## 🛍️ Etsy Paketi (tek tıkla satışa hazır)

Üst çubuktaki turuncu **Etsy Paketi** düğmesi, deseninizden satışa hazır tek bir ZIP üretir:

| Klasör | İçerik |
|---|---|
| `1 Listing Fotograflari ve Video` | 13 adet 2000×2000 görsel: **kasnak kapak**, **ilmek yakın çekim** (perspektif + alan derinliği), **siyah çerçeve**, **ahşap çerçeve**, **masa üstü** (desenin kendi iplik renkleriyle), **bez çanta**, PDF önizleme (tablet dahil), PDF içeriği, şema yakın çekim (renkli + S/B), pakette neler var, renk anahtarı, bitmiş ölçü, teşekkür. Ayrıca **listing videosu** (MP4, ≈10 sn) ve tam çözünürlüklü görsel. Mockup Stüdyosu'nda işaretlediğiniz PSD mockup'lar da otomatik eklenir |
| `2 Alici Dosyalari` | 6 PDF: renkli sembollü şema, siyah-beyaz şema, tek sayfa renkli, tek sayfa S/B, hızlı başvuru, **Pattern Keeper** uyumlu şema |
| `3 Listing Metni` | Başlık (≤140 karakter), **13 etiket** (≤20 karakter), tam açıklama (9 kumaş için ölçü tablosu, indirme talimatı, telif), ana fotoğraf alt metni |
| `4 Listing Onizleme` | Görseller ve metin tek PDF'te, kontrol için |

- PDF'ler **vektör**: her yakınlaştırmada keskin, yazdırmada net. Türkçe karakter destekli yazı tipi gömülüdür
- Şema sayfaları eşit parçalara bölünür. Her sayfada mini harita, merkez okları, 10'luk kalın çizgiler ve **o sayfadaki renkler** vardır
- Boş kenarlar otomatik kırpılır. Yalnızca kullanılan renkler listelenir
- Dil: **English** (Etsy için önerilen) ya da **Türkçe**. Görseller, PDF'ler ve metin seçilen dilde üretilir
- Filigran yok. İsterseniz mockup'lara küçük "© mağaza adı" yazısı eklenir

## Desen Editörü

| Özellik | Açıklama |
|---|---|
| İlmek türleri | Tam çarpı, yarım (/ ve \\), ¾ ilmek, kenar ilmeği (backstitch), Fransız düğümü |
| Şekiller | Çizgi, dikdörtgen, elips, **baklava/elmas** (kilim için), boş ya da dolu |
| Simetri | Yatay, dikey ve **dört yönlü** ayna çizim (kilim motifleri için) |
| Motif kütüphanesi | Göz, Koçboynuzu, Elibelinde, Bereket, Yıldız, Hayat Ağacı, Muska, Pıtrak, Akrep, Küpe, Saç Bağı, Bukağı, Kurt İzi, Köşe Gülü + bordürler |
| Yazı | Türkçe karakterli (Ç Ğ İ Ö Ş Ü) piksel yazı tipi |
| Seçim | Kopyala / kes / yapıştır, aynala, döndür, seçime kırp |
| Renkler | 454 DMC rengi, arama (Türkçe renk adıyla da), renk değiştirme, ilmek sayısı ve **çile hesabı** |
| Fotoğraftan desen | Görseli DMC renklerine dönüştürür (renk sayısı, arka plan temizleme, dithering) |
| Görünüm | Gerçekçi iplik dokusu, düz renk, sembollü şema |
| Kayıt | Otomatik kayıt (tarayıcıda) + proje dosyası (`.stitchanatolia.json`) |

### Dışa aktarma
- **PDF desen kitapçığı:** kapak, önizleme, DMC renk anahtarı, çile sayısı, sayfalara bölünmüş sembollü şema (Etsy dijital ürün için)
- **Gerçekçi PNG**, renkli veya siyah-beyaz **şema PNG**, proje dosyası

## Mockup Stüdyosu

- **Hazır sahneler:** Ahşap kasnak, çerçeve, masa üstü (desenin iplik çileleriyle), yastık
- **Kendi PSD mockup'larınız:** `+ Mockup Ekle` ile ya da sürükleyip bırakarak ekleyin
  - Görünür tüm akıllı nesneler (Smart Object) **otomatik bulunur** ve desen içlerine yerleşir
  - **Her akıllı nesneye ayrı içerik** verilebilir: işlenmiş desen, düz renk desen, **PDF kapak sayfası**, **PDF şema sayfası**. A4 flyer mockup'larında otomatik olarak kapak, şema ve desen dağıtılır (Etsy'de PDF desen satışı için)
  - Photoshop **perspektifi ve özel warp'ı (Bezier ve ızgaralı "quilt" warp)** uygulanır. Kâğıt kıvrımı ve kumaş bükülmesi korunur
  - Katmanlar blend modları, opaklık, katman maskeleri, kırpma maskeleri, geçişli (pass-through) gruplar ve **Curves / Levels / Parlaklık-Kontrast** ayar katmanlarıyla yeniden birleştirilir
  - "Image Not Included", "Your design here", "Delete" gibi yazı katmanları **otomatik gizlenir**. **Katmanlar** listesinden istediğiniz katmanı açıp kapatabilirsiniz
  - Dolgu opaklığı %0 olan (efektle görünen) akıllı nesnelerde desen yine görünür
  - Akıllı nesne maskeliyse (ör. yuvarlak kasnak), **Otomatik sığdır** desenin maskeden taşmayacağı boyutu bulur
  - Desen boyutu, yatay/dikey kaydırma, karışım (PSD'deki gibi / çarpma / normal) ve Aida zemini (göster/gizle) her mockup için ayrı ayarlanır
  - 16-bit PSD'ler ve 200 MB üzeri dosyalar test edildi
- **PNG/JPG mockup'lar:** 4 köşeyi sürükleyerek yerleştirin. Mockup'ın gölge ve dokusu desene aktarılır. Şeffaf PNG çerçeveler üste konabilir
  - İpucu: düz bir kumaş fotoğrafı (ör. keten doku) ekleyip **Aida kumaş zemini → Gizle** seçerseniz ilmekler doğrudan o kumaşa işlenmiş gibi görünür
- **Çıktı:** JPG/PNG, boyut sınırı (4000 / 3000 / 2000 / 1080 px), filigran, işaretlenen tüm mockup'ları tek **ZIP** dosyasında indirme
- Mockup'lar bu bilgisayarda tarayıcı deposunda (IndexedDB) saklanır. Bir sonraki açılışta hazır gelir

### PSD sınırlamaları
- **Katman efektleri** (drop shadow, bevel vb.), **akıllı filtreler** (Liquify, Ripple) ve hazır warp stilleri (Arc, Twist vb.) uygulanmaz. Özel (custom) warp uygulanır
- Hue/Saturation, Color Balance gibi bazı ayar katmanları yok sayılır (Curves, Levels ve Parlaklık/Kontrast uygulanır)
- Sorun çıkan bir PSD'de "Birleştirme → Düz (yedek mod)" seçeneğini deneyin

## Klavye kısayolları

`B` ilmek · `E` silgi · `G` kova · `I` damlalık · `L` çizgi · `U` dikdörtgen · `O` elips · `D` elmas · `T` yazı · `M` seçim · `S` kenar ilmeği · `K` düğüm · `H` el · `X` renkleri değiştir · `0` sığdır · `+`/`-` zoom · `Ctrl+Z/Y` geri/ileri · `Ctrl+C/X/V` kopyala/kes/yapıştır · `Ctrl+S` kaydet · Motif yerleştirirken `R` döndür, `H`/`V` aynala, `Esc` bitir · **Sağ tık her araçta siler**

## Teknik
Saf HTML + JavaScript (derleme yok). Dahili açık kaynak kütüphaneler: `ag-psd` (PSD okuma, MIT), `jsPDF` (PDF, MIT), `JSZip` (ZIP, MIT/GPLv3). PDF yazı tipi: DejaVu Sans (serbest lisans).
DMC RGB değerleri yaklaşıktır. Ekranda görünen renk gerçek iplikten biraz farklı olabilir.
