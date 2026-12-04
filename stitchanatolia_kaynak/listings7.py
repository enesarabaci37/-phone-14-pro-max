"""B partisi (SA-016..018) ilan metinleri -> URUN_BILGILERI.txt (UTF-8 BOM + CRLF). Yeni stil (4 Aralık).
   Sadece bu üç ürün için çalıştır; eski ürünlerin metinleri Etsy'de elle yenilendi."""
import os, shutil, glob, re
ROOT = '../StitchAnatolia_TUM_DOSYALAR/1_URUNLER'
PDF = {'iznik': 'Iznik_Tile_Cross_Stitch_Pattern.pdf', 'lale': 'Ottoman_Tulip_Lale_Cross_Stitch_Pattern.pdf',
       'kediler': 'Istanbul_Cats_Cross_Stitch_Pattern.pdf'}

def details(W, H, dmc, level):
    s = lambda n: f"{W/n:.1f} × {H/n:.1f} in ({W/n*2.54:.1f} × {H/n*2.54:.1f} cm)"
    return f"""━━━━━━━━━━━━━━━━━━━━
PATTERN DETAILS
━━━━━━━━━━━━━━━━━━━━
• Stitch count: {W} × {H}
• Colors: {len(dmc)} DMC threads ({', '.join(dmc)}) – 1 skein of each
• Full cross stitches only – no backstitch, no fractional stitches
• Skill level: {level}

Finished size:
• 11 count Aida: {s(11)}
• 14 count Aida: {s(14)}
• 16 count Aida: {s(16)}
• 18 count Aida: {s(18)}"""

def note(W, H, fabric, related):
    t = -(-W // 38) * -(-H // 54)
    return f"""━━━━━━━━━━━━━━━━━━━━
WHAT YOU GET
━━━━━━━━━━━━━━━━━━━━
A {5 + t}-page PDF (A4, also prints well on US Letter):
• Cover with stitched preview
• Motif meanings + DMC floss key with stitch counts
• Color chart and printer-friendly symbol chart (one-page overview)
• LARGE PRINT chart split over {t} pages – big, easy-to-read squares
• Step-by-step stitching guide with fabric tips

Fabric: {fabric}

━━━━━━━━━━━━━━━━━━━━
PLEASE NOTE
━━━━━━━━━━━━━━━━━━━━
• This is a DIGITAL PATTERN. No physical item, fabric or floss will be shipped.
• Your file is available to download right after purchase.
• Colors may look slightly different depending on your screen.
• For personal use only. You may sell items you stitch yourself, but please do not share or resell the pattern file.

{related}
Questions? Send me a message – I'm happy to help! 💛"""

L = [
 dict(slug='iznik', folder='19_Iznik_Cini', sku='SA-016', tr='İznik Çini', price='5.50', W=71, H=71, level='Advanced beginner',
  dmc=['347', '3809', '3363', '820'], copy='Bereket (SA-004) – o da 71×71 kare', occasion='Housewarming', holiday='BOŞ',
  fabric='white, antique white or cream 14 count Aida. White gives the most authentic İznik look.',
  title='Iznik Tile Cross Stitch Pattern PDF, Turkish Ottoman Tulip Mandala, Cobalt Blue Embroidery Chart',
  tags=['iznik cross stitch', 'iznik tile pattern', 'turkish tile art', 'ottoman tile', 'tile cross stitch', 'cobalt blue stitch',
        'rosette pattern', 'turkish ceramic', 'blue and red stitch', 'ceramic tile design', 'mandala cross stitch', 'pillow pattern', 'istanbul tile art'],
  intro="""A cobalt and turquoise tile inspired by the famous 16th-century İznik ceramics of the Ottoman palaces. 💙

İznik tiles still decorate the great mosques and palaces of Istanbul. This pattern brings their colors and motifs to your hoop:

• ROZET (Rosette) – an eight-petalled cobalt and turquoise flower at the center
• LALE (Tulip) – four coral-red tulips, the Ottoman flower of beauty
• SAZ YAPRAĞI (Saz Leaf) – long curved leaves, the signature of the court painters
• ÇİNİ BORDÜR (Tile Border) – a cobalt frame with turquoise and coral diamonds

Only 4 DMC colors. Lovely as a framed tile, a pillow front or a gift for a new home.""",
  related="More from my shop: the Ottoman Tulip “Lale” pattern, Istanbul Cats and the Bereket kilim pillow pattern – StitchAnatolia 🧵",
  pin_title='İznik Tile Cross Stitch Pattern | Ottoman Tulip & Rosette PDF', board='Anatolian Symbols & Meanings',
  pin_desc="A cross stitch pattern inspired by 16th-century İznik tiles: a cobalt and turquoise rosette, four coral tulips and curved saz leaves inside a tile border. 71 × 71 stitches, only 4 DMC colors, full stitches only. Instant PDF download with large print charts. #iznik #crossstitch #ottomanart #turkishtiles #crossstitchpattern"),
 dict(slug='lale', folder='20_Lale', sku='SA-017', tr='Lale', price='5.50', W=61, H=85, level='Advanced beginner',
  dmc=['347', '729', '3809', '3363', '820'], copy='Hayat Ağacı (SA-002) – o da 61×85', occasion='BOŞ', holiday="Mother's Day",
  fabric='cream, ecru or white 14 count Aida – the cobalt, red and gold look lovely on all three.',
  title='Tulip Cross Stitch Pattern PDF, Turkish Ottoman Lale in Vase, Floral Spring Embroidery Chart',
  tags=['tulip cross stitch', 'ottoman tulip', 'tulip pattern pdf', 'flower cross stitch', 'floral embroidery', 'spring cross stitch',
        'mothers day stitch', 'red tulip stitch', 'tulip in vase', 'botanical sampler', 'flower vase pattern', 'lale cross stitch', 'arch cross stitch'],
  intro="""A tall red tulip in a cobalt vase, framed by a pointed arch – the flower the Ottomans loved most. 🌷

The tulip (LALE) was so loved in the Ottoman Empire that an entire period was named after it: the Tulip Era (Lale Devri). It stands for beauty, love and the divine:

• LALE (Tulip) – the large red tulip at the center, with two small buds
• KEMER (Arch) – a pointed arch like the niches on Ottoman tile panels
• VAZO (Vase) – tulips rising from a vase, a classic İznik tile theme
• SAZ YAPRAĞI (Saz Leaf) – two long curved leaves, and a border of five small tulips below

A beautiful spring stitch and a lovely Mother's Day gift.""",
  related="More from my shop: the İznik Tile pattern, Istanbul Cats and the Tree of Life kilim pattern – StitchAnatolia 🧵",
  pin_title='Ottoman Tulip Cross Stitch Pattern | Lale in a Vase PDF', board='Boho Cross Stitch Ideas',
  pin_desc="The tulip was the favorite flower of the Ottomans – an entire era was named after it. This cross stitch pattern shows a tall red tulip in a cobalt vase under a pointed arch, with a border of small tulips. 61 × 85 stitches, 5 DMC colors, full stitches only. Instant PDF download. #tulip #crossstitch #floralembroidery #ottomanart #springstitch"),
 dict(slug='kediler', folder='21_Istanbul_Kedileri', sku='SA-018', tr='İstanbul Kedileri', price='5.50', W=75, H=61, level='Advanced beginner',
  dmc=['347', '311', '729', '938', '3809', '3363', '310', '976', '400', '414', '3354'], copy='Kuş (SA-011)', occasion='Birthday', holiday='BOŞ',
  fabric='cream, ecru or a soft light blue 14 count Aida. Avoid black or navy fabric – the black cat and the skyline would disappear on it.',
  title='Cat Cross Stitch Pattern PDF, Istanbul Cats with Galata Tower Skyline, Cute Turkish Embroidery Chart',
  tags=['cat cross stitch', 'istanbul cats', 'cat lover gift', 'black cat stitch', 'ginger cat pattern', 'grey cat stitch',
        'istanbul skyline', 'galata tower', 'cat pattern pdf', 'turkish cat', 'city cross stitch', 'cute cat embroidery', 'turkey travel gift'],
  intro="""Three Istanbul cats sit on a red brick wall on a Bosphorus evening. 🐈

Istanbul is famous for its street cats – fed, named and loved by the whole neighbourhood. This pattern is full of little details:

• KEDİLER (Cats) – a grey cat with a red collar and a gold bell, a ginger tabby and a black cat, with green or golden eyes, pink noses and pink ears
• SİLÜET (Skyline) – domes, minarets and the Galata Tower under a crescent moon, stars and seagulls
• BOĞAZ (Bosphorus) – the waves of the strait between Europe and Asia
• ÇAY (Turkish Tea) – a steaming tulip-shaped tea glass on the wall

A sweet gift for cat lovers and anyone who loves Istanbul.""",
  related="More from my shop: the İznik Tile and Ottoman Tulip “Lale” patterns, and the Kuş folk bird pattern – StitchAnatolia 🧵",
  pin_title='Istanbul Cats Cross Stitch Pattern | Cute Cats & Galata Tower PDF', board='Boho Cross Stitch Ideas',
  pin_desc="Three Istanbul cats on a red brick wall: a grey cat with a bell collar, a ginger tabby and a black cat, with the Bosphorus, domes, minarets and the Galata Tower behind them. 75 × 61 stitches, full stitches only. A sweet gift for cat lovers. Instant PDF download. #catcrossstitch #istanbul #catlover #crossstitchpattern #crossstitch"),
]

# eski ürünlerin (depodaki) etiketleri: aynen tekrar etmesin
OLD = set()
for f in glob.glob('listings*.py') + glob.glob(ROOT + '/*/URUN_BILGILERI.txt'):
    if f.endswith('listings7.py') or any(x in f for x in ('19_Iznik', '20_Lale', '21_Istanbul')): continue
    t = open(f, encoding='utf-8-sig').read()
    for m in re.finditer(r"tags=\[([^\]]*)\]", t): OLD |= set(re.findall(r"'([^']+)'", m.group(1)))
    m = re.search(r'ETİKETLER[^\n]*\n((?:[^\n]+\n)+?)\n', t.replace('\r\n', '\n'))
    if m: OLD |= {x.strip() for x in m.group(1).splitlines() if x.strip()}

def wtxt(path, s):
    open(path, 'w', encoding='utf-8-sig', newline='\r\n').write(s)

ALL = []
for it in L:
    assert len(it['title']) <= 140 and len(it['tags']) == 13 and all(len(t) <= 20 for t in it['tags']), it['slug']
    assert len(set(it['tags'])) == 13 and len(it['pin_title']) <= 100
    clash = OLD & set(it['tags']); assert not clash, (it['slug'], clash)
    ALL += it['tags']
    desc = it['intro'] + "\n\nDesigned in Taşköprü, a small town in northern Türkiye.\n\n" + details(it['W'], it['H'], it['dmc'], it['level']) + "\n\n" + note(it['W'], it['H'], it['fabric'], it['related'])
    D = f"{ROOT}/{it['folder']}"; os.makedirs(D + '/Etsy', exist_ok=True); os.makedirs(D + '/Pinterest', exist_ok=True)
    s = it['slug']
    shutil.copy(f'out/{s}/{PDF[s]}', D)
    for f in ('etsy_gorsel_1_kapak.png', 'etsy_gorsel_2_icerik.png'): shutil.copy(f'out/{s}/{f}', D + '/Etsy')
    shutil.copy(f"video_out/{it['folder']}_video.mp4", D + '/Etsy')
    for v in 'ab': shutil.copy(f'pins/pin_{s}_{v}.png', f'{D}/Pinterest/pin_{s}_{v}_dikey.png')
    txt = f"""{it['folder'].split('_',1)[0]} {it['tr']}  ·  SKU: {it['sku']}  ·  Fiyat: {it['price']} $
Link: (Etsy'ye yükleyince buraya yaz)

==================== ETSY ====================

ETSY AYARLARI (alan alan):
Kopyalanacak ilan : {it['copy']} (⚙️ -> Copy)
Photos            : Eski görselleri sil -> Etsy/etsy_gorsel_1_kapak.png (ilk) + Etsy/etsy_gorsel_2_icerik.png
Video             : Etsy/{it['folder']}_video.mp4
Digital files     : Eski PDF'i sil -> {PDF[s]}
Craft type        : Cross stitch, Embroidery, Needlepoint
Self-published    : Yes
Occasion          : {it['occasion']} (kopyadan farklı bir şey gelirse ✕ ile kaldır)
Holiday           : {it['holiday']} (kopyadan farklı bir şey gelirse ✕ ile kaldır)
Price             : {it['price']}
Quantity          : 999
SKU               : {it['sku']}
Shop section      : Turkish Art (YENİ bölüm: açılır listede "+ Create new section" -> Turkish Art; üç yeni ürün buraya)
Feature listing   : Kapalı
Renewal           : Automatic
How it's made     : I did · A supply or tool to make things · With an AI generator

BAŞLIK ({len(it['title'])}/140):
{it['title']}

ETİKETLER (13 adet, tek tek ekle):
""" + "\n".join(it['tags']) + f"""

AÇIKLAMA:
{desc}

==================== PINTEREST ====================
pin_{s}_a / pin_{s}_b / video -> Link: bu ürünün Etsy linki
Pano: {it['board']} (b versiyonu da aynı panoya olabilir)

BAŞLIK ({len(it['pin_title'])}/100):
{it['pin_title']}

AÇIKLAMA:
{it['pin_desc']}
"""
    wtxt(D + '/URUN_BILGILERI.txt', txt)
    print(it['sku'], s, len(it['title']), len(it['pin_title']))
assert len(ALL) == len(set(ALL)), 'yeni ürünler arasında tekrar eden etiket'
print('eski etiket sayısı:', len(OLD), '· çakışma yok')
