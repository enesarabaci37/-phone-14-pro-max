"""SA-013..015 ilan metinleri -> URUN_BILGILERI.txt (UTF-8 BOM + CRLF)"""
import os, shutil, glob
from listings import details, common_note
ROOT = '../StitchAnatolia_TUM_DOSYALAR/1_URUNLER'
PDF = {'kocboynuzu': 'Anatolian_Kilim_Kocboynuzu_Rams_Horn_Cross_Stitch_Pattern.pdf',
       'ayrac_seti': 'Kilim_Bookmark_Cross_Stitch_Pattern_Set.pdf',
       'altlik_seti': 'Kilim_Coaster_Cross_Stitch_Pattern_Set.pdf'}
L = [
 dict(slug='kocboynuzu', folder='16_Kocboynuzu', sku='SA-013', tr='Koçboynuzu', price='5.50', W=61, H=85, level='Advanced beginner',
  dmc=['347','311','729','712','938','3809'], copy='Elibelinde', section='Kilim Patterns', occasion='Housewarming', holiday="Father's Day",
  title="Ram's Horn Cross Stitch Pattern PDF, Turkish Kilim Kocboynuzu Motif, Folk Art Embroidery Chart, Anatolian Rug Design, Instant Download",
  tags=['ram horn stitch','kilim cross stitch','turkish pattern','folk art pattern','cross stitch pdf','geometric pattern','boho cross stitch','ethnic embroidery','dmc pattern','modern cross stitch','rug cross stitch','anatolian motif','fathers day gift'],
  intro="""Three bold ram's horn motifs — the Anatolian kilim symbol of strength and courage. 🐏

KOÇBOYNUZU (ram's horn) is one of the most powerful motifs in Turkish weaving. Woven beside the female figure, it stands for the man who protects the home:

• KOÇBOYNUZU (Ram's Horn) – strength, heroism, courage and fertility
• SMALL HORNS – a row of little horns on both sides, repeating the wish for protection
• BAKLAVA (Diamond) – small diamonds for protection and good luck
• SU YOLU (River Path) – the zigzag border, the flow of life

A meaningful gift for a father, a husband or a new home.""",
  pin_title="Ram's Horn Kilim Cross Stitch Pattern | Turkish Koçboynuzu PDF", board='Anatolian Symbols & Meanings',
  pin_desc="Koçboynuzu (ram's horn) is the Anatolian kilim symbol of strength, courage and protection. This cross stitch pattern stacks three bold ram's horn motifs inside a zigzag river border. 61 × 85 stitches, 6 DMC colors, full stitches only. Instant PDF download with large print charts. #kilim #crossstitch #folkart #turkishsymbols #crossstitchpattern"),
 dict(slug='ayrac_seti', folder='17_Ayrac_Seti', sku='SA-014', tr='Kilim Ayraç Seti', price='3.50', W=69, H=71, level='Beginner',
  dmc=['347','311','729','3809'], copy='Mini Nazar Evil Eye Set (SA-005)', section='Kilim Patterns', occasion='BOŞ', holiday='BOŞ',
  title='Bookmark Cross Stitch Pattern PDF, Set of 3 Turkish Kilim Bookmarks, Evil Eye and Star Designs, Easy Beginner Embroidery, Instant Download',
  tags=['bookmark pattern','cross stitch pdf','evil eye stitch','kilim cross stitch','beginner pattern','small cross stitch','quick stitch','book lover gift','turkish pattern','boho cross stitch','star cross stitch','easy cross stitch','bookmark stitch'],
  intro="""Three slim kilim bookmarks — quick to stitch and a lovely gift for book lovers. 🔖

Each bookmark is 19 × 71 stitches, about 1.4 × 5.1 inches (3.5 × 12.9 cm) on 14 count Aida:

• GÖZ (Evil Eye) – a column of protective eyes, a little nazar for your favourite book
• SU YOLU (River Path) – the kilim zigzag of flowing water: life and abundance
• YILDIZ (Star) – kilim stars for happiness and good fortune

Only 4 DMC colors and full cross stitches — perfect for beginners. The PDF guide shows how to finish them with a felt back and a tassel.""",
  pin_title='Kilim Bookmark Cross Stitch Patterns | Set of 3 Easy Designs PDF', board='Boho Cross Stitch Ideas',
  pin_desc="Three slim Turkish kilim bookmarks to cross stitch: evil eye, river path and stars. About 1.4 × 5.1 in each, only 4 DMC colors, full stitches only — quick, beginner friendly and a lovely gift for book lovers. Instant PDF download. #bookmark #crossstitch #easycrossstitch #evileye #kilim"),
 dict(slug='altlik_seti', folder='18_Altlik_Seti', sku='SA-015', tr='Kilim Bardak Altlığı Seti', price='4.50', W=63, H=63, level='Beginner',
  dmc=['347','311','729','712','938','3809'], copy='Bereket (SA-004)', section='Kilim Patterns', occasion='Housewarming', holiday='BOŞ',
  title='Coaster Cross Stitch Pattern PDF, Set of 4 Turkish Kilim Coasters, Plastic Canvas or Aida, Evil Eye Star Designs, Easy, Instant Download',
  tags=['coaster pattern','cross stitch pdf','plastic canvas','kilim cross stitch','evil eye stitch','beginner pattern','small cross stitch','housewarming gift','turkish pattern','boho cross stitch','coaster set','geometric pattern','quick stitch'],
  intro="""Four square kilim coasters for your coffee table. ☕

Each coaster is 29 × 29 stitches:
• on 7 count plastic canvas: about 4.1 × 4.1 in (10.5 cm) — real coaster size
• on 14 count Aida: about 2 × 2 in (5 cm) — a mini for cards, ornaments or framing

The four designs:
• GÖZ (Evil Eye) – keeps envy away from your home and table
• YILDIZ (Star) – an eight-pointed kilim star for happiness and good fortune
• BEREKET (Abundance) – layered diamonds for a full table that never lacks
• KOÇBOYNUZU (Ram's Horn) – strength and protection for the home

Full cross stitches only, beginner friendly. A lovely handmade housewarming gift.""",
  pin_title='Kilim Coaster Cross Stitch Patterns | Set of 4 Plastic Canvas PDF', board='Boho Cross Stitch Ideas',
  pin_desc="Four Turkish kilim coasters to cross stitch: evil eye, star, abundance and ram's horn. Stitch them on 7 count plastic canvas for 4 inch coasters, or on 14 count Aida as minis. Beginner friendly, full stitches only. Instant PDF download. #coasters #plasticcanvas #crossstitch #kilim #housewarming"),
]
def wtxt(path, s):
    open(path, 'w', encoding='utf-8-sig', newline='\r\n').write(s)
for it in L:
    assert len(it['title']) <= 140 and len(it['tags']) == 13 and all(len(t) <= 20 for t in it['tags']), it['slug']
    assert len(set(it['tags'])) == 13 and len(it['pin_title']) <= 100
    desc = it['intro'] + "\n\nDesigned in Taşköprü, a small town in northern Türkiye.\n\n" + details(it['W'], it['H'], it['dmc'], it['level']) + "\n\n" + common_note(it['W'], it['H'])
    D = f"{ROOT}/{it['folder']}"; os.makedirs(D + '/Etsy', exist_ok=True); os.makedirs(D + '/Pinterest', exist_ok=True)
    s = it['slug']
    shutil.copy(f'out/{s}/{PDF[s]}', D)
    for f in ('etsy_gorsel_1_kapak.png', 'etsy_gorsel_2_icerik.png'): shutil.copy(f'out/{s}/{f}', D + '/Etsy')
    shutil.copy(f"video_out/{it['folder']}_video.mp4", D + '/Etsy')
    for v in 'ab': shutil.copy(f'pins/pin_{s}_{v}.png', f'{D}/Pinterest/pin_{s}_{v}_dikey.png')
    txt = f"""{it['folder'].split('_',1)[0]} {it['tr']}  ·  SKU: {it['sku']}  ·  Fiyat: {it['price']} $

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
pin_{s}_a / pin_{s}_b / video -> Link: bu ürünün Etsy linki
Pano: {it['board']} (b versiyonu da aynı panoya olabilir)

BAŞLIK ({len(it['pin_title'])}/100):
{it['pin_title']}

AÇIKLAMA:
{it['pin_desc']}
"""
    wtxt(D + '/URUN_BILGILERI.txt', txt)
    print(it['sku'], s, len(it['title']), len(it['pin_title']))
