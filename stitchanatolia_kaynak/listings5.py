"""Üçlü paketlerin ilan metinleri: 14_Noel_Paketi, 15_Nazar_Paketi -> URUN_BILGILERI.txt (UTF-8 BOM + CRLF)."""
import os, glob
from pypdf import PdfReader
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'StitchAnatolia_TUM_DOSYALAR', '1_URUNLER')
NOTE = """━━━━━━━━━━━━━━━━━━━━
PLEASE NOTE
━━━━━━━━━━━━━━━━━━━━
• This is a DIGITAL PATTERN BUNDLE. No physical item, fabric or floss will be shipped.
• Your file is available to download right after purchase.
• Colors may look slightly different depending on your screen.
• For personal use only. You may sell items you stitch yourself, but please do not share or resell the pattern files.

More Anatolian kilim patterns in my shop: StitchAnatolia 🧵
Questions? Send me a message – I'm happy to help! 💛"""
L = [
 dict(folder='14_Noel_Paketi', sku='SA-BUNDLE-02', tr='Noel Paketi (3 desen)', price='9.50', copy='Turkish Kilim Cross Stitch Pattern Bundle (5\'li paket, SA-BUNDLE-01)',
  section='Christmas', occasion='BOŞ (Housewarming gelirse ✕ ile kaldır)', holiday='Christmas',
  title='Christmas Cross Stitch Pattern Bundle PDF, 3 Turkish Kilim Holiday Designs, Ornaments Tree and Star, Boho Xmas Embroidery, Instant Download',
  tags=['xmas cross stitch','christmas pattern','pattern bundle','cross stitch bundle','christmas ornament','christmas tree','holiday stitch','kilim cross stitch','boho christmas','cross stitch pdf','star cross stitch','christmas gift','turkish pattern'],
  intro="""Three Christmas cross stitch patterns in Turkish kilim style — in one PDF, and 34% cheaper than buying them separately. 🎄⭐

1. CHRISTMAS ORNAMENTS – six tiny kilim ornaments: star, pine tree, snowflake, heart, bell and evil eye. About 1 inch wide each, quick to finish before the holidays (63 × 47 stitches, 6 colors, beginner)
2. CHRISTMAS TREE – a kilim Christmas tree with golden garlands, a star on top and gifts underneath, framed by a zigzag river border (61 × 85 stitches, 6 colors)
3. "YILDIZ" STAR – a bold eight-pointed kilim star, the Anatolian symbol of happiness and good fortune; perfect for a pillow (69 × 69 stitches, 6 colors)

Stitch the ornaments for the tree and gift tags, frame the tree for your holiday decor and make the star into a pillow — or give them as handmade Christmas gifts.

Designed in Taşköprü, a small town in northern Türkiye.""",
  details="""━━━━━━━━━━━━━━━━━━━━
DETAILS
━━━━━━━━━━━━━━━━━━━━
• Full cross stitches only – no backstitch, no fractional stitches
• DMC embroidery floss, 2 strands on 14 count Aida
• Skill level: Beginner to advanced beginner""",
  pin_title='Kilim Christmas Cross Stitch Bundle | 3 Holiday Patterns PDF', board='Christmas Cross Stitch',
  pin_desc="Three Christmas cross stitch patterns in Turkish kilim style in one PDF: six mini ornaments, a kilim Christmas tree and an eight-pointed star. Large print charts, DMC keys, instant download. Save 34% vs. buying separately. #christmascrossstitch #crossstitch #christmasornaments #kilim #handmadechristmas"),
 dict(folder='15_Nazar_Paketi', sku='SA-BUNDLE-03', tr='Nazar Paketi (3 desen)', price='8.50', copy='Turkish Kilim Cross Stitch Pattern Bundle (5\'li paket, SA-BUNDLE-01)',
  section='Evil Eye', occasion='Housewarming', holiday='BOŞ',
  title='Evil Eye Cross Stitch Pattern Bundle PDF, 3 Turkish Nazar Designs, Medallion, Mini Set, Sampler, Boho Protection Stitch, Instant Download',
  tags=['evil eye stitch','nazar cross stitch','evil eye bundle','pattern bundle','cross stitch bundle','evil eye pattern','kilim cross stitch','turkish pattern','cross stitch pdf','protection symbol','boho cross stitch','evil eye gift','anatolian motif'],
  intro="""Three evil eye cross stitch patterns from Anatolian kilims — in one PDF, and 37% cheaper than buying them separately. 🧿

The NAZAR (evil eye) is Türkiye's most loved protective symbol. This bundle brings together three ways to stitch it:

1. "NAZAR" MEDALLION – a framed kilim medallion with the evil eye at its heart, ram's horns and stars (71 × 91 stitches, 6 colors)
2. MINI NAZAR SET – four small evil eye motifs, about 1.6 × 1.6 inches each, for cards, bookmarks and gifts (53 × 53 stitches, 10 colors, beginner)
3. GÖZ EYE SAMPLER – six protective kilim eye motifs in one sampler: classic eye, amulet, hooked eye, four eyes, star eye and the blue bead (75 × 53 stitches, 10 colors, beginner)

A meaningful gift for a new home, a new baby or anyone who needs a little protection.

Designed in Taşköprü, a small town in northern Türkiye.""",
  details="""━━━━━━━━━━━━━━━━━━━━
DETAILS
━━━━━━━━━━━━━━━━━━━━
• Full cross stitches only – no backstitch, no fractional stitches
• DMC embroidery floss, 2 strands on 14 count Aida
• Skill level: Beginner to advanced beginner""",
  pin_title='Evil Eye Cross Stitch Bundle | 3 Turkish Nazar Patterns PDF', board='Evil Eye Cross Stitch',
  pin_desc="Three Turkish evil eye cross stitch patterns in one PDF: a kilim nazar medallion, four mini nazars and a sampler of six kilim eye motifs. Large print charts, DMC keys, instant download. Save 37% vs. buying separately. #evileye #nazar #crossstitch #kilim #crossstitchpattern"),
]
for it in L:
    assert len(it['title']) <= 140, (it['folder'], len(it['title']))
    assert len(it['tags']) == 13 and len(set(it['tags'])) == 13 and all(len(t) <= 20 for t in it['tags']), it['tags']
    assert len(it['pin_title']) <= 100
    d = os.path.join(ROOT, it['folder']); pdf = glob.glob(d + '/*.pdf')[0]; n = len(PdfReader(pdf).pages)
    wyg = f"""━━━━━━━━━━━━━━━━━━━━
WHAT YOU GET
━━━━━━━━━━━━━━━━━━━━
One {n}-page PDF (A4, also prints well on US Letter):
• Collection cover + contents page
• For every pattern: cover, motif meanings + DMC floss key with stitch counts, color + printer-friendly overview charts, LARGE PRINT charts split over several pages, step-by-step stitching guide with fabric tips"""
    desc = it['intro'] + '\n\n' + wyg + '\n\n' + it['details'] + '\n\n' + NOTE
    txt = f"""{it['folder'].split('_',1)[0]} {it['tr']}  ·  SKU: {it['sku']}  ·  Fiyat: {it['price']} $

==================== ETSY ====================

ETSY AYARLARI (alan alan):
Kopyalanacak ilan : {it['copy']} (⚙️ -> Copy)
Photos            : Eski görselleri sil -> Etsy/etsy_gorsel_1_kapak.png (ilk) + Etsy/etsy_gorsel_2_icerik.png
Video             : Etsy/{it['folder']}_video.mp4
Digital files     : Eski PDF'i sil -> {os.path.basename(pdf)} ({n} sayfa)
Craft type        : Cross stitch, Embroidery, Needlepoint
Self-published    : Yes
Occasion          : {it['occasion']}
Holiday           : {it['holiday']}
Price             : {it['price']}
Quantity          : 999
SKU               : {it['sku']}
Shop section      : {it['section']}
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
pin_*_paket_dikey -> Link: bu ürünün Etsy linki
Pano: {it['board']}

BAŞLIK ({len(it['pin_title'])}/100):
{it['pin_title']}

AÇIKLAMA:
{it['pin_desc']}
"""
    open(d + '/URUN_BILGILERI.txt', 'w', encoding='utf-8-sig', newline='\r\n').write(txt)
    print(it['sku'], len(it['title']), n, 'sayfa')
