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
         durum='YAYINDA · İlan no 4634617921. Bu belge yayındaki ilanın kaydıdır; düzenleme yaparken başvuru için.',
         panolar=['Valentine SVG Files', 'Valentine Craft Ideas', "Valentine's Day DIY Gifts"],
         konular=['Sevgililer Günü', 'Sevgililer Günü El İşleri', 'Kendin Yap ve El Sanatları', 'Kalpler', 'El İşi', 'Cricut Projeleri', 'Vinil', 'Tişört Tasarımı', 'Kupa', 'Sevgililer Günü Hediyeleri'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Anniversary', holiday="Valentine's Day",
         section='None', feature='Açık (✓)', sku='EN-001'),
    dict(kod='EN002', klasor='002 Kilim Motif',
         link='https://enarstudio.etsy.com/listing/4635086180/kilim-motifs-svg-bundle-12-anatolian-cut',
         durum='YAYINDA · İlan no 4635086180. Bu belge yayındaki ilanın kaydıdır; düzenleme yaparken başvuru için.',
         panolar=['Kilim Motifs SVG', 'Kilim Craft Ideas', 'Boho Decor Ideas'],
         konular=['Kilim', 'Türk Motifleri', 'Nazar Boncuğu', 'Hayat Ağacı', 'Etnik Desenler', 'Bohem Dekorasyon', 'Duvar Dekorasyonu', 'Desenler', 'Cricut Projeleri', 'Kendin Yap ve El Sanatları'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Boş bırak', holiday='Boş bırak (tatil ürünü değil)',
         section='None', feature='Açık (✓), yeni ürün mağazanın en üstünde görünsün', sku='EN-002'),
    dict(kod='EN003', klasor='003 Sports Mom', fiyat='4.99 USD',
         link='https://enarstudio.etsy.com/listing/4635206965/sports-mom-svg-bundle-soccer-mom-cheer',
         durum='YAYINDA · İlan no 4635206965. Bu belge yayındaki ilanın kaydıdır; düzenleme yaparken başvuru için.',
         panolar=['Sports Mom SVG', 'Game Day Shirt Ideas', 'Cricut Mom Shirts'],
         konular=['Tişört Tasarımı', 'Anne Tişörtleri', 'Futbol', 'Beyzbol', 'Basketbol', 'Voleybol', 'Amigo', 'Cricut Projeleri', 'Vinil', 'Kendin Yap ve El Sanatları'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Boş bırak', holiday="Boş bırak (Mother's Day seçme; ürün tüm sezon satılır)",
         section='None', feature='Açık (✓), yeni ürün mağazanın en üstünde görünsün', sku='EN-003'),
    dict(kod='EN004', klasor='004 Valentine Earrings', link='https://enarstudio.etsy.com/listing/4636934853/valentine-earring-svg-bundle-valentines', fiyat='4.99 USD',
         durum='YAYINDA · İlan no 4636934853. Bu belge yayındaki ilanın kaydıdır; düzenleme yaparken başvuru için.',
         panolar=['Valentine Earring SVGs', 'Faux Leather Earring Ideas', 'Valentine Gift Ideas DIY'],
         konular=['Küpe', 'Deri Küpe', 'Kendin Yap Küpe', 'Takı Yapımı', 'Kendin Yap Takı', 'Sevgililer Günü', 'Sevgililer Günü El İşleri', 'Lazer Kesim', 'Cricut Projeleri', 'Kendin Yap ve El Sanatları'],
         craft=['Woodworking & carpentry', 'Engraving'],
         occasion='Anniversary', holiday="Valentine's Day",
         section='None', feature='Açık (✓), Sevgililer Günü ürünü mağazanın en üstünde görünsün', sku='EN-004'),
    dict(kod='EN005', klasor='005 Mardi Gras', link='https://enarstudio.etsy.com/listing/4636937022/mardi-gras-svg-bundle-mardi-gras-clipart', fiyat='5.99 USD',
         durum='YAYINDA · İlan no 4636937022. Bu belge yayındaki ilanın kaydıdır; düzenleme yaparken başvuru için.',
         panolar=['Mardi Gras SVG Files', 'Mardi Gras Shirt Ideas', 'Mardi Gras Party Ideas'],
         konular=['Mardi Gras', 'Mardi Gras Partisi', 'Karnaval', 'Mardi Gras Kıyafetleri', 'Parti Dekorasyonu', 'Parti', 'Tişört Tasarımı', 'Cricut Projeleri', 'Vinil', 'Kendin Yap ve El Sanatları'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Boş bırak', holiday='Listede "Mardi Gras" varsa onu seç, yoksa boş bırak',
         section='None', feature='Açık (✓), sezon ürünü mağazanın en üstünde görünsün', sku='EN-005'),
    dict(kod='EN006', klasor='006 100 Days of School', link='https://enarstudio.etsy.com/listing/4636938792/100-days-of-school-svg-bundle-100th-day', fiyat='4.99 USD',
         durum='YAYINDA · İlan no 4636938792. Bu belge yayındaki ilanın kaydıdır; düzenleme yaparken başvuru için.',
         panolar=['100 Days of School Ideas', 'Teacher Shirt Ideas', 'School SVG Files'],
         konular=['Okulun 100. Günü', 'Okul', 'Öğretmen', 'Öğretmen Tişörtleri', 'Sınıf', 'Sınıf Dekorasyonu', 'Çocuk Tişörtleri', 'Tişört Tasarımı', 'Cricut Projeleri', 'Kendin Yap ve El Sanatları'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Back to school (listede varsa), yoksa boş bırak', holiday='Boş bırak',
         section='None', feature='Açık (✓), sezon ürünü mağazanın en üstünde görünsün', sku='EN-006'),
    dict(kod='EN007', klasor='007 Teacher Valentine', link=None, fiyat='4.99 USD',
         durum='TASLAK · Henüz yayında değil. Plan: 2. gün (EN-008 ile birlikte).',
         panolar=['Teacher Valentine Ideas', 'Teacher Shirt Ideas', 'Valentine PNG Designs'],
         konular=['Sevgililer Günü', 'Öğretmen', 'Öğretmen Tişörtleri', 'Sevgililer Günü Tişörtleri', 'Okul', 'Sınıf', 'Süblimasyon', 'Tişört Tasarımı', 'Sevgililer Günü Hediyeleri', 'Kendin Yap ve El Sanatları'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Boş bırak', holiday="Valentine's Day",
         section='None', feature='Açık (✓), Sevgililer Günü ürünü mağazanın en üstünde görünsün', sku='EN-007'),
    dict(kod='EN008', klasor='008 Nurse Valentine', link=None, fiyat='4.99 USD',
         durum='TASLAK · Henüz yayında değil. Plan: 2. gün (EN-007 ile birlikte).',
         panolar=['Nurse Valentine Ideas', 'Nurse Shirt Ideas', 'Valentine PNG Designs'],
         konular=['Sevgililer Günü', 'Hemşire', 'Hemşirelik', 'Hemşire Tişörtleri', 'Sevgililer Günü Tişörtleri', 'Süblimasyon', 'Tişört Tasarımı', 'Hemşire Hediyeleri', 'Sevgililer Günü Hediyeleri', 'Kendin Yap ve El Sanatları'],
         craft=['Card making & stationery', 'Scrapbooking'],
         occasion='Boş bırak', holiday="Valentine's Day",
         section='None', feature='Açık (✓), Sevgililer Günü ürünü mağazanın en üstünde görünsün', sku='EN-008'),
]
# Etsy 'Craft type' listesinde (dijital dosya kategorisi) GERCEKTE olan secenekler (2026-12 ekran goruntusu).
CRAFT_LISTE = ['Card making & stationery', 'Dollhouses & miniatures', 'Engraving', 'Home improvement',
               'Model making', 'Robotics', 'Scrapbooking', 'Woodworking & carpentry']
FIYAT = '6.99 USD'  # varsayilan; urunde 'fiyat' varsa o kullanilir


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


def liste(d, etiket, ogeler, not_=None):
    """Kalin etiket, altinda her oge AYRI satirda numarali (kolay okunur, tek tek kopyalanir)."""
    p = d.add_paragraph(); p.add_run(etiket + ':').bold = True
    if not_:
        p.add_run(' ' + not_)
    for i, o in enumerate(ogeler, 1):
        q = d.add_paragraph(f'{i}. {o}'); q.paragraph_format.space_after = Pt(0); q.paragraph_format.left_indent = Pt(10)
    d.add_paragraph()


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
def baslik_kontrol(t):
    """Etsy kurallari: en fazla 140 karakter, 14 kelime, 3 tamami buyuk harf kelime."""
    kelime = re.findall(r"[A-Za-z0-9'&]+", t)
    buyuk = [k for k in kelime if len(k) > 1 and k.isupper()]
    assert len(t) <= 140, ('baslik > 140', t)
    assert len(kelime) <= 14, ('baslik > 14 kelime', len(kelime), t)
    assert len(buyuk) <= 3, ('baslikta > 3 BUYUK kelime', buyuk, t)
    return len(t), len(kelime), len(buyuk)


def ilan_metni(u, txt, kapaklar, musteri_zip, yol):
    d = yeni_belge()
    d.add_heading(f'{u["klasor"]} · Etsy İlan Metni', 0)
    alan(d, 'Durum', u['durum'])
    yazi(d, 'Etsy → Shop Manager → Listings → Add a listing → Standard list. '
            'Form yukarıdan aşağıya bu sırayla gidiyor; her başlık formdaki bölümün adıyla aynı.')

    # ---------------------------------------------------------------- 1
    baslik(d, '1. Photo and video')
    yazi(d, 'Add photos\'a bas, "Etsy/Kapak Görselleri" klasöründeki 7 görseli bu sırayla seç. 1 numara otomatik "Featured" (kapak) olur.')
    for k in kapaklar:
        yazi(d, '• ' + k)
    alan(d, 'Add videos', 'Boş bırak.')
    alan(d, 'Thumbnails', 'Dokunma; kapak görseli düzgün ortalanıyor.')

    # ---------------------------------------------------------------- 2
    baslik(d, '2. Item details')
    alan(d, 'Category', 'Altta "Your top categories" kısmındaki "+ Cutting Machine Files (Digital)" yazısına tıkla.')
    t = kod_blok(txt, r'## \d*\)? ?Başlık')
    n, w, c = baslik_kontrol(t)
    kopya(d, f'Title ({n}/140 karakter, {w} kelime, en fazla 3 tam büyük harfli kelime kuralına uygun)', t)
    alan(d, 'Digital files', f'"This digital item is made to order" kutusu BOŞ kalsın. "+ Add file" → '
                             f'"Etsy/Etsy Yüklenecek Dosya" klasöründeki {musteri_zip} dosyasını seç. Tek dosya yeterli.')
    alan(d, 'Note to buyers for digital items', 'Dokunma. Bu mağaza ayarı; EnarStudio metni zaten kayıtlı. '
                                                 'Sadece "StitchAnatolia" yazmadığını kontrol et.')
    kopya(d, 'Description', kod_blok(txt, r'## \d*\)? ?Açıklama'))

    # ---------------------------------------------------------------- 3
    baslik(d, '3. Item options')
    alan(d, 'Variations', 'Dijital üründe kapalı, bir şey yapma.')
    alan(d, 'Custom options', 'Ekleme ("Add field"a basma).')

    # ---------------------------------------------------------------- 4
    baslik(d, '4. Attributes')
    tg = kod_blok(txt, r'## \d*\)? ?13 Etiket')
    etiketler = [x.strip() for x in tg.split(',')]
    assert len(etiketler) == 13 and all(len(x) <= 20 for x in etiketler), etiketler
    liste(d, 'Tags (13 etiket)', etiketler, 'Her birini kutuya yapıştırıp Add\'e bas. Sonunda sağda "All 13 used" yazmalı.')
    kopya(d, 'Kısa yol: 13 etiketi tek seferde eklemek istersen bu satırı kutuya yapıştırıp Add\'e bas', tg)
    assert all(c in CRAFT_LISTE for c in u['craft']), u['craft']
    liste(d, 'Craft type', u['craft'], 'Kutuya tıkla, açılan listeden bunları tikle; başka bir şey seçme.')
    alan(d, 'Occasion', u['occasion'])
    alan(d, 'Holiday', u['holiday'])
    yazi(d, 'Category seçince başka özellik kutuları çıkarsa boş bırakabilirsin.')

    # ---------------------------------------------------------------- 5
    baslik(d, '5. Price and inventory')
    alan(d, 'Price', u.get('fiyat', FIYAT).replace(' USD', '') + ' (US$)')
    alan(d, 'Quantity', '999')
    alan(d, 'SKU', u['sku'])

    # ---------------------------------------------------------------- 6
    baslik(d, '6. Shipping, processing, and returns')
    yazi(d, 'Bir şey yapma. Dijital üründe "Buyers will download your uploaded files immediately" yazıyor.')

    # ---------------------------------------------------------------- 7
    baslik(d, "7. How it's made")
    alan(d, 'Who made it?', 'I did')
    alan(d, 'What is it?', 'A supply or tool to make things')
    alan(d, 'How is this digital content created?', 'With an AI generator')
    alan(d, 'Production partners for this listing', 'Ekleme.')

    # ---------------------------------------------------------------- 8
    baslik(d, '8. Legal and compliance')
    alan(d, 'GPSR manufacturer and safety information', 'Boş bırak ("Add info"ya basma).')

    # ---------------------------------------------------------------- 9
    baslik(d, '9. Settings')
    alan(d, 'Shop section', u['section'])
    alan(d, 'Feature this listing', u['feature'])
    alan(d, 'Renewal options', 'Automatic')

    # ---------------------------------------------------------------- 10
    baslik(d, '10. Kaydet ve yayınla')
    yazi(d, '1) Save as draft  →  2) Preview ile kapak, başlık ve fiyatı kontrol et  →  3) Publish')
    yazi(d, 'Yayınlanınca ilanın "Share" linkini kopyala; Pinterest Metni\'ndeki link yerlerine o yapıştırılacak.')
    d.save(yol)


def pinterest_metni(u, pinler, pin_adlari, yol):
    d = yeni_belge()
    d.add_heading(f'{u["klasor"]} · Pinterest Metni', 0)
    link = u['link'] or '[Etsy ilan linkini buraya yapıştır]'

    baslik(d, 'Önce yapılacaklar')
    yazi(d, '• Aşağıdaki panolar hesabında yoksa önce oluştur (bir kez yeterli, sonraki pinlerde listeden seçersin). '
            'En kolayı: pin oluştururken "Pano seç" kutusunu aç → en alttaki "Pano oluştur" → adı aynen yaz → Oluştur. '
            '"Gizli tut" kapalı kalsın:')
    for p in u['panolar']:
        yazi(d, '    – ' + p)
    if not u['link']:
        yazi(d, '• Etsy ilanını yayınlamadan pin atma; her pindeki linke ilan linkini yapıştır.')
    yazi(d, '• Pinterest → Oluştur → Pin oluştur. Görseli "Pinterest/Pinler" klasöründen sırayla seç.')
    yazi(d, '• "AI ile değiştirildi" sorusu çıkarsa işaretle (görseller dijital mockup).')
    yazi(d, '• Pinleri birkaç güne yay: günde 3–5 pin, aynı ürünün pinleri arasına başka ürünlerin pinlerini karıştır.')

    for i, (p, ad) in enumerate(zip(pinler, pin_adlari), 1):
        baslik(d, f'Pin {i}')
        alan(d, 'Görsel', ad)
        kopya(d, 'Başlık (Title)', p['baslik'])
        kopya(d, 'Açıklama (Description)', p['aciklama'])
        kopya(d, 'Bağlantı (Link)', link)
        alan(d, 'Pano (Board)', p['pano'])
        liste(d, 'Konular (Tagged topics)', u['konular'], 'Önem sırasına göre. 1\'den başla; çıkmazsa sıradakini dene. '
              'Listede çıkan ilk 3-5 tanesini seç, yeter. Hiçbiri çıkmazsa boş bırak.')
        kopya(d, 'Alternatif metin (Diğer seçenekler → Alt text)', p['alt'])
        alan(d, 'Son', 'Yayınla (Publish)')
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
    import sys
    sec = sys.argv[1:]   # orn: python3 teslim.py EN005  (bos = hepsi)
    for u in URUNLER:
        if not sec or u['kod'] in sec:
            print(uret(u))
