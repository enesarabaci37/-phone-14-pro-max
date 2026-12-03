"""StitchAnatolia 3. parti: SA-013 Koçboynuzu, SA-014 Kilim Ayraç Seti, SA-015 Kilim Bardak Altlığı Seti."""
from designs import G, save, PAL
from designs2 import star
import designs3  # XG rengi
import json

# Büyük koçboynuzu: ortada baklava, iki yana dışa kıvrılan boynuzlar
KOC_BIG = [
 "..XXXX.........XXXX..",
 ".XX..XX.......XX..XX.",
 "XX....XX.....XX....XX",
 "XX.AA..XX...XX..AA.XX",
 "XX.A...XX...XX...A.XX",
 ".XX....XX...XX....XX.",
 "..XXXXXX.....XXXXXX..",
 ".......XX...XX.......",
 "........XXBXX........",
 ".......XXBBBXX.......",
 "......XXBBCBBXX......",
 ".......XXBBBXX.......",
 "........XXBXX........",
 ".........XXX.........",
 "..........X..........",
]

def koc(gr, x0, y0, c, a, b, cc):
    gr.stamp(KOC_BIG, x0, y0, c, {'A': a, 'B': b, 'C': cc})

def frame_simple(gr, out, inner, dot):
    W, H = gr.W, gr.H
    for x in range(W):
        gr.put(x, 0, out); gr.put(x, H - 1, out)
    for y in range(H):
        gr.put(0, y, out); gr.put(W - 1, y, out)
    for x in range(2, W - 2):
        gr.put(x, 2, inner); gr.put(x, H - 3, inner)
    for y in range(2, H - 2):
        gr.put(2, y, inner); gr.put(W - 3, y, inner)
    for (x, y) in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3)]:
        gr.put(x, y, dot)

# ---------------------------------------------------------------- SA-013 Koçboynuzu
def kocboynuzu():
    gr = G(61, 85); gr.frame(zig='RD', dot='GD', inner='NV')
    cx = gr.CX
    rows = [(14, 'RD', 'GD', 'NV', 'CR'), (35, 'NV', 'GD', 'RD', 'GD'), (56, 'RD', 'GD', 'NV', 'CR')]
    for (y0, c, a, b, cc) in rows:
        koc(gr, cx - 10, y0, c, a, b, cc)
    for y in (31, 52):
        gr.diamond(cx, y, [(2, 'TQ'), (0, 'GD')])
        for sx in (-1, 1):
            gr.diamond(cx + sx * 11, y, [(1, 'TQ')])
    # yanlarda küçük koçboynuzu sırası (KOC'un küçük hali)
    SMALL = ["X...X", "XX.XX", ".XXX."]
    for y in range(13, 72, 6):
        gr.stamp(SMALL, 11, y, 'BR'); gr.stamp(SMALL, gr.W - 16, y, 'BR')
    save('kocboynuzu', gr, {
      'slug': 'kocboynuzu', 'title': 'Anatolian Kilim<br>“Koçboynuzu”', 'short': 'Koçboynuzu · Ram’s Horn',
      'tagline': 'Three bold ram’s horn motifs — the kilim symbol of strength, courage and a fertile, protected home.',
      'level': 'Beginner+',
      'motifs': [
        ['ram', 'Koçboynuzu · Ram’s Horn', 'CENTER ×3', 'The ram’s horns: male strength, heroism and fertility — the power that protects the family.'],
        ['ram', 'Küçük Koçboynuzu · Small Horns', 'SIDES', 'A row of small horns on both sides, repeating the wish for strength and protection.'],
        ['diamond', 'Baklava · Diamond', 'BETWEEN', 'Small diamonds woven as wishes for protection and good luck.'],
        ['water', 'Su Yolu · River Path', 'BORDER', 'The zigzag of flowing water — life, continuity and abundance.'],
      ]})

# ---------------------------------------------------------------- SA-014 Ayraç Seti
def ayrac_seti():
    BW, BH, GAP = 19, 71, 6
    gr = G(BW * 3 + GAP * 2, BH)
    for i in range(3):
        x0 = i * (BW + GAP)
        out = ['RD', 'NV', 'TQ'][i]
        for x in range(x0, x0 + BW):
            gr.put(x, 0, out); gr.put(x, BH - 1, out)
        for y in range(BH):
            gr.put(x0, y, out); gr.put(x0 + BW - 1, y, out)
        for y in range(2, BH - 2):
            gr.put(x0 + 2, y, 'GD'); gr.put(x0 + BW - 3, y, 'GD')
        for x in range(x0 + 2, x0 + BW - 2):
            gr.put(x, 2, 'GD'); gr.put(x, BH - 3, 'GD')
        cx = x0 + BW // 2
        if i == 0:   # nazar gözleri
            for k, cy in enumerate(range(9, BH - 6, 13)):
                gr.diamond(cx, cy, [(5, 'NV'), (4, 'RD'), (2, 'GD'), (0, 'NV')])
        elif i == 1:  # su yolu zigzag
            for y in range(4, BH - 4):
                t = y % 8; o = t if t <= 4 else 8 - t
                for dx in (o - 4, o - 3):
                    gr.put(cx + dx, y, 'RD')
                for dx in (4 - o, 3 - o):
                    gr.put(cx + dx, y, 'NV')
            for y in range(8, BH - 4, 8):
                gr.put(cx, y, 'GD')
        else:        # yıldızlar
            for cy in range(9, BH - 6, 13):
                star(gr, cx, cy, [(4, 'TQ'), (3, 'GD'), (1, 'RD')])
    save('ayrac_seti', gr, {
      'slug': 'ayrac_seti', 'title': 'Kilim Bookmark<br>Cross Stitch Set', 'short': 'Kilim Bookmark Set',
      'tagline': 'Three slim kilim bookmarks — evil eye, river path and stars. Quick to stitch, perfect as a gift for book lovers.',
      'level': 'Beginner',
      'fabric': '14 count Aida in cream or ecru. Each bookmark is 19 × 71 stitches, about 1.4 × 5.1 in (3.5 × 12.9 cm). Stitch them on one piece of fabric, then cut each out with 2–3 rows of fabric around the border, back it with felt (fabric glue or a running stitch) and add a tassel if you like.',
      'motifs': [
        ['eye', 'Göz · Evil Eye', 'BOOKMARK 1', 'A column of protective eyes — a little nazar to keep in your favourite book.'],
        ['water', 'Su Yolu · River Path', 'BOOKMARK 2', 'The zigzag of flowing water: life, continuity and abundance.'],
        ['star', 'Yıldız · Star', 'BOOKMARK 3', 'Kilim stars for happiness and good fortune.'],
        ['diamond', 'Altın Kenar · Gold Edge', 'BORDERS', 'A golden inner line frames every bookmark.'],
      ]})

# ---------------------------------------------------------------- SA-015 Altlık Seti
def altlik_seti():
    S, GAP = 29, 5
    gr = G(S * 2 + GAP, S * 2 + GAP)
    origins = [(0, 0), (S + GAP, 0), (0, S + GAP), (S + GAP, S + GAP)]
    outs = ['RD', 'NV', 'TQ', 'BR']
    for n, (x0, y0) in enumerate(origins):
        out = outs[n]
        for i in range(S):
            gr.put(x0 + i, y0, out); gr.put(x0 + i, y0 + S - 1, out)
            gr.put(x0, y0 + i, out); gr.put(x0 + S - 1, y0 + i, out)
        for i in range(2, S - 2):
            gr.put(x0 + i, y0 + 2, 'GD'); gr.put(x0 + i, y0 + S - 3, 'GD')
            gr.put(x0 + 2, y0 + i, 'GD'); gr.put(x0 + S - 3, y0 + i, 'GD')
        cx, cy = x0 + S // 2, y0 + S // 2
        if n == 0:   # göz
            gr.diamond(cx, cy, [(9, 'NV'), (8, 'RD'), (5, 'GD'), (3, 'CR'), (1, 'NV')])
        elif n == 1:  # yıldız
            star(gr, cx, cy, [(7, 'NV'), (6, 'GD'), (4, 'RD'), (2, 'CR'), (0, 'NV')])
        elif n == 2:  # bereket (katmanlı baklava + 4 nokta)
            gr.diamond(cx, cy, [(7, 'TQ'), (6, 'CR'), (4, 'RD'), (2, 'GD'), (0, 'TQ')])
            for (dx, dy) in [(0, -10), (0, 10), (-10, 0), (10, 0)]:
                gr.diamond(cx + dx, cy + dy, [(1, 'RD')])
        else:        # koçboynuzu
            SM = ["XX.........XX",
                  "XX.........XX",
                  ".XX.......XX.",
                  "..XX.....XX..",
                  "...XXXXXXX...",
                  "......X......"]
            gr.stamp(SM, cx - 6, cy - 10, 'BR')
            gr.stamp(SM[::-1], cx - 6, cy + 5, 'BR')
            gr.diamond(cx, cy, [(4, 'RD'), (2, 'GD'), (0, 'BR')])
            for sx in (-1, 1):
                gr.diamond(cx + sx * 9, cy, [(1, 'TQ')])
    save('altlik_seti', gr, {
      'slug': 'altlik_seti', 'title': 'Kilim Coaster<br>Cross Stitch Set', 'short': 'Kilim Coaster Set',
      'tagline': 'Four square kilim coasters — evil eye, star, abundance and ram’s horn. Small, quick and lovely for the coffee table.',
      'level': 'Beginner',
      'fabric': 'For real coasters, stitch each design on <b>7 count plastic canvas</b> (about 4.1 × 4.1 in / 10.5 cm) and cut it out one row outside the border. On 14 count Aida each design is a 2 × 2 in mini (great for cards and ornaments).',
      'motifs': [
        ['eye', 'Göz · Evil Eye', 'TOP LEFT', 'The protective eye keeps envy away from your home and table.'],
        ['star', 'Yıldız · Star', 'TOP RIGHT', 'An eight-pointed kilim star for happiness and good fortune.'],
        ['diamond', 'Bereket · Abundance', 'BOTTOM LEFT', 'Layered diamonds wishing for a full table that never lacks.'],
        ['ram', 'Koçboynuzu · Ram’s Horn', 'BOTTOM RIGHT', 'Ram’s horns: strength and protection for the home.'],
      ]})

def write_all():
    DATA = json.loads(open('all_patterns.js').read()[len('const DATA='):].rstrip().rstrip(';'))
    for s in ['kocboynuzu', 'ayrac_seti', 'altlik_seti']:
        t = open(f'designs/{s}/pattern.js').read()
        DATA[s] = json.loads(t[len('const P='):].rstrip().rstrip(';'))
    open('all_patterns.js', 'w').write('const DATA=' + json.dumps(DATA, ensure_ascii=False) + ';')

if __name__ == '__main__':
    kocboynuzu(); ayrac_seti(); altlik_seti(); write_all()
