"""Her urun icin kullaniciya verilecek teslim ZIP'ini uretir (kurallar: /CLAUDE.md).

teslim/<NNN> <Ad>.zip
  <NNN> <Ad>/Etsy/Kapak Görselleri/      (yukleme sirasiyla)
  <NNN> <Ad>/Etsy/Etsy Yüklenecek Dosya/ (musteri ZIP'i)
  <NNN> <Ad>/Etsy/İlan Metni.docx
  <NNN> <Ad>/Pinterest/Pinler/            (yayin sirasiyla)
  <NNN> <Ad>/Pinterest/Pinterest Metni.docx
Metinler urun klasorundeki ilan/pinterest .txt dosyalarindan (baslik, etiket, aciklama, pinler) okunur.
"""
import re, glob, os, zipfile
from docx import Document
from docx.shared import Pt, RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

KOK = os.path.dirname(os.path.abspath(__file__))
TESLIM = os.path.join(os.path.dirname(KOK), 'teslim')

URUNLER = [
    dict(kod='EN001', klasor='001 Valentine Hearts',
         link='https://enarstudio.etsy.com/listing/4634617921/valentine-hearts-svg-bundle-12-heart-cut',
         durum='YAYINDA · İlan no 4634617921. Bu belge yayındaki ilanın birebir kaydıdır; değişiklik yaparken başvuru için.',
         panolar=['Valentine SVG Files', 'Valentine Craft Ideas', "Valentine's Day DIY Gifts"],
         konular='Valentine\'s Day, Cricut, DIY crafts (Pinterest\'in önerdiklerinden 3 tane)',
         craft='Scrapbooking', holiday="Valentine's Day (listede varsa), yoksa boş bırak",
         section='Valentine SVG', sku='EN-001',
         materials='svg, dxf, eps, pdf, png'),
    dict(kod='EN002', klasor='002 Kilim Motif', link=None,
         durum='TASLAK · Henüz yayında değil. Yayınlayınca linki Pinterest Metni\'ndeki boş link yerlerine yapıştır.',
         panolar=['Kilim Motifs SVG', 'Kilim Craft Ideas', 'Boho Decor Ideas'],
         konular='Turkish culture, Boho decor, Cricut (Pinterest\'in önerdiklerinden 3 tane)',
         craft='Scrapbooking', holiday='Boş bırak (tatil ürünü değil)',
         section='Kilim & Boho SVG', sku='EN-002',
         materials='svg, dxf, eps, pdf, png'),
]
FIYAT = '6.99 USD'


# ------------------------------------------------------------------ metin kaynaklari
def kod_blok(txt, baslik_regex):
    m = re.search(baslik_regex + r'[^\n]*\n```\n(.*?)\n```', txt, re.S)
    return m.group(1).strip()


def pinleri_oku(txt):
    pinler = []
    for blok in txt.split('=' * 60)[1:]:
        if not blok.strip().startswith('PIN'):
            continue
        al = lambda a, b: re.search(a + r':\n(.*?)\n\n' + (b or ''), blok + '\n\n', re.S).group(1).strip()
        pinler.append(dict(
            pano=re.search(r'Pano: (.*)', blok).group(1).strip(),
            baslik=al('BAŞLIK', None), aciklama=al('AÇIKLAMA', None),
            alt=al(r'ALTERNATİF METİN \(Alt text\)', None)))
    return pinler


# ------------------------------------------------------------------ docx yardimcilari
def yeni_belge():
    d = Document()
    st = d.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(11)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')
    st.paragraph_format.space_after = Pt(4)
    return d


def baslik(d, metin, boy=15):
    p = d.add_paragraph(); p.paragraph_format.space_before = Pt(14); p.paragraph_format.space_after = Pt(4)
    r = p.add_run(metin); r.bold = True; r.font.size = Pt(boy); r.font.color.rgb = RGBColor(0x1F, 0x5F, 0x61)


def alan(d, etiket, deger):
    """Kalin etiket + normal deger, tek satir."""
    p = d.add_paragraph(); r = p.add_run(etiket + (' ' if etiket.endswith('?') else ': ')); r.bold = True; p.add_run(deger)


def yazi(d, metin):
    d.add_paragraph(metin)


def kopya(d, etiket, metin):
    """Kopyalanacak metin: kalin etiket, altinda gri zeminli kutu (her satir ayri paragraf)."""
    p = d.add_paragraph(); r = p.add_run(etiket + ' (kopyala, yapıştır):'); r.bold = True
    for satir in metin.split('\n'):
        q = d.add_paragraph(satir)
        q.paragraph_format.space_after = Pt(0); q.paragraph_format.left_indent = Pt(10)
        sh = OxmlElement('w:shd'); sh.set(qn('w:val'), 'clear'); sh.set(qn('w:fill'), 'F1ECE4')
        q._p.get_or_add_pPr().append(sh)
    d.add_paragraph()


# ------------------------------------------------------------------ belgeler
def ilan_metni(u, txt, kapaklar, musteri_zip, yol):
    d = yeni_belge()
    h = d.add_heading(f'{u["klasor"]} · Etsy İlan Metni', 0)
    alan(d, 'Durum', u['durum'])
    yazi(d, 'Etsy → Shop Manager → Listings → Add a listing. Aşağıdaki adımları formdaki sırayla doldur.')

    baslik(d, '1. İlan türü')
    yazi(d, '"Digital files" (Dijital dosyalar) seç.')

    baslik(d, '2. Fotoğraflar (Photos)')
    yazi(d, '"Etsy/Kapak Görselleri" klasöründeki görselleri bu sırayla yükle. 1 numara kapak olur.')
    for k in kapaklar:
        yazi(d, '• ' + k)

    baslik(d, '3. Başlık (Title)')
    t = kod_blok(txt, r'## \d*\)? ?Başlık')
    kopya(d, f'Başlık ({len(t)} karakter, sınır 140)', t)

    baslik(d, '4. Kategori (Category)')
    yazi(d, 'Kutuya "svg" yaz ve "Cutting Machine Files" seç.')

    baslik(d, '5. Özellikler (Attributes)')
    alan(d, 'Craft type', u['craft'] + ' (listede vinyl / laser / party yok)')
    alan(d, 'Holiday', u['holiday'])
    alan(d, 'Diğerleri', 'Boş bırakabilirsin.')

    baslik(d, '6. Ürün bilgileri (Item details)')
    alan(d, 'What type of item is it?', 'Digital files')
    alan(d, 'Who made it?', 'I did')
    alan(d, 'What is it?', 'A supply or tool to make things')
    alan(d, 'How was it made?', 'With an AI generator')
    alan(d, 'When was it made?', '2020 – 2026')

    baslik(d, '7. Açıklama (Description)')
    kopya(d, 'Açıklama', kod_blok(txt, r'## \d*\)? ?Açıklama'))

    baslik(d, '8. Fiyat ve stok (Price & Inventory)')
    alan(d, 'Price', FIYAT)
    alan(d, 'Quantity', '999')
    alan(d, 'SKU', u['sku'])

    baslik(d, '9. Dijital dosya (Digital files)')
    yazi(d, f'"Etsy/Etsy Yüklenecek Dosya" klasöründeki tek dosyayı yükle: {musteri_zip}')

    baslik(d, '10. Etiketler (Tags)')
    tg = kod_blok(txt, r'## \d*\)? ?13 Etiket')
    kopya(d, f'13 etiket (her biri en fazla 20 karakter)', tg)

    baslik(d, '11. Malzemeler (Materials)')
    kopya(d, 'Materials', u['materials'])

    baslik(d, '12. Ayarlar (Settings)')
    alan(d, 'Shop section', u['section'] + ' (yoksa yeni bölüm oluştur)')
    alan(d, 'Renewal options', 'Automatic')
    alan(d, 'Featured', 'İsteğe bağlı')

    baslik(d, '13. Yayınla')
    yazi(d, 'Önce "Preview" ile kontrol et, sonra "Publish". Yayınlanınca "Share" ile linki kopyala.')

    baslik(d, 'Notlar')
    yazi(d, '• Mockup görselleri dijitaldir; açıklamada bu yazıyor.')
    yazi(d, '• Dosyalar yalnızca dijital kalite kontrolden geçti; fiziksel kesim testini sen yapacaksın.')
    d.save(yol)


def pinterest_metni(u, pinler, pin_adlari, yol):
    d = yeni_belge()
    d.add_heading(f'{u["klasor"]} · Pinterest Metni', 0)
    link = u['link'] or '[Etsy ilan linkini buraya yapıştır]'

    baslik(d, 'Önce yapılacaklar')
    yazi(d, '• Aşağıdaki panoları (Boards) oluştur, varsa geç:')
    for p in u['panolar']:
        yazi(d, '    – ' + p)
    if not u['link']:
        yazi(d, '• Etsy ilanını yayınlamadan pin atma; her pindeki linke ilan linkini yapıştır.')
    yazi(d, '• Pinterest → Oluştur → Pin oluştur. Görseli "Pinterest/Pinler" klasöründen sırayla seç.')
    yazi(d, '• "AI ile değiştirildi" sorusu çıkarsa işaretle (görseller dijital mockup).')
    yazi(d, '• Pinleri birkaç güne yay: günde 1–2 pin.')

    for i, (p, ad) in enumerate(zip(pinler, pin_adlari), 1):
        baslik(d, f'Pin {i}')
        alan(d, 'Görsel', ad)
        alan(d, 'Pano', p['pano'])
        alan(d, 'Konular (Topics)', u['konular'])
        kopya(d, 'Başlık', p['baslik'])
        kopya(d, 'Açıklama', p['aciklama'])
        kopya(d, 'Link', link)
        kopya(d, 'Alternatif metin (Diğer seçenekler → Alt text)', p['alt'])
    d.save(yol)


# ------------------------------------------------------------------ ZIP
def guzel_ad(dosya, kod, pin):
    """EN002-03-Symbol-Meanings.jpg -> '3 - Symbol Meanings.jpg' / EN002-Pin-02-X.jpg -> 'Pin 2 - X.jpg'"""
    k = os.path.splitext(os.path.basename(dosya))[0].replace(kod + '-', '').replace('Pin-', '')
    no, ad = k.split('-', 1)
    return f'{"Pin " if pin else ""}{int(no)} - {ad.replace("-", " ")}.jpg'


def uret(u):
    kod = u['kod']; U = os.path.join(KOK, 'ENARSTUDIO-' + kod)
    ilan_txt = open(glob.glob(os.path.join(U, 'Etsy', '*Ilan-Metni.txt'))[0]).read()
    pin_txt = open(glob.glob(os.path.join(U, 'Pinterest', '*Pinterest-Metinleri.txt'))[0]).read()
    kapaklar = sorted(glob.glob(os.path.join(U, 'Etsy', '1-Kapak-Gorselleri', '*.jpg')))
    pins = sorted(glob.glob(os.path.join(U, 'Pinterest', '1-Pinler', '*.jpg')))
    mz = glob.glob(os.path.join(U, 'Etsy', '3-Etsy-Yuklenecek-Dosya', '*.zip')); assert len(mz) == 1
    pinler = pinleri_oku(pin_txt); assert len(pinler) == len(pins)

    os.makedirs(TESLIM, exist_ok=True)
    gecici = os.path.join(TESLIM, '.tmp'); os.makedirs(gecici, exist_ok=True)
    kad = [guzel_ad(f, kod, False) for f in kapaklar]
    pad = [guzel_ad(f, kod, True) for f in pins]
    ilan = os.path.join(gecici, kod + '-ilan.docx'); pmet = os.path.join(gecici, kod + '-pin.docx')
    ilan_metni(u, ilan_txt, kad, os.path.basename(mz[0]), ilan)
    pinterest_metni(u, pinler, pad, pmet)

    R = u['klasor'] + '/'
    cikti = os.path.join(TESLIM, u['klasor'] + '.zip')
    with zipfile.ZipFile(cikti, 'w', zipfile.ZIP_DEFLATED) as z:
        for f, a in zip(kapaklar, kad):
            z.write(f, R + 'Etsy/Kapak Görselleri/' + a)
        z.write(mz[0], R + 'Etsy/Etsy Yüklenecek Dosya/' + os.path.basename(mz[0]))
        z.write(ilan, R + 'Etsy/İlan Metni.docx')
        for f, a in zip(pins, pad):
            z.write(f, R + 'Pinterest/Pinler/' + a)
        z.write(pmet, R + 'Pinterest/Pinterest Metni.docx')
    for f in (ilan, pmet):
        os.remove(f)
    os.rmdir(gecici)
    return cikti


if __name__ == '__main__':
    for u in URUNLER:
        print(uret(u))
