"""StitchAnatolia B partisi: SA-016 İznik Çini, SA-017 Lale, SA-018 İstanbul Kedileri."""
from designs import G, save, PAL
import designs3  # XG rengi
import json, math

PAL['OR'] = {'dmc': '976', 'name': 'Golden Brown Medium', 'hex': '#C07A3A', 'sym': '✿'}
PAL['MH'] = {'dmc': '400', 'name': 'Mahogany Dark',       'hex': '#8F430F', 'sym': '▼'}
PAL['GY'] = {'dmc': '414', 'name': 'Steel Gray Dark',     'hex': '#8C8C8C', 'sym': '◐'}
PAL['PK'] = {'dmc': '3354', 'name': 'Dusty Rose Light',   'hex': '#E4A6AC', 'sym': '♥'}

def tpl(gr, rows, x0, y0, mp):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in mp: gr.put(x0 + i, y0 + j, mp[ch])

def rot4(gr, cx, cy, cells):
    """cells: (dx, dy, color) yukarı bakan; 4 yöne döndürerek koy."""
    for (dx, dy, c) in cells:
        for (a, b) in [(dx, dy), (-dy, dx), (-dx, -dy), (dy, -dx)]:
            gr.put(cx + a, cy + b, c)

def rows_cells(rows, ox, oy, mp):
    out = []
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in mp: out.append((i - ox, j - oy, mp[ch]))
    return out

def curve(p0, p1, p2, wmax, n=80):
    """Quadratic bezier boyunca sivri uçlu yaprak hücreleri."""
    pts = set()
    for k in range(n + 1):
        t = k / n
        x = (1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t*t*p2[0]
        y = (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t*t*p2[1]
        r = wmax * math.sin(math.pi * min(1, t * 1.15)) if t < 0.87 else wmax * 0.35 * (1 - t) / 0.13
        r = max(r, 0.5)
        for yy in range(int(y - r) - 1, int(y + r) + 2):
            for xx in range(int(x - r) - 1, int(x + r) + 2):
                if (xx - x) ** 2 + (yy - y) ** 2 <= r * r: pts.add((xx, yy))
    return pts

# ================================================================ SA-016 İznik
TULIP_S = ["...R...",
           ".R.R.R.",
           ".RRTRR.",
           ".RRTRR.",
           "..RRR..",
           "...G...",
           "...G..."]

def polar(gr, cx, cy, layers, quadrant=None, petals=8, rot=0.0):
    """layers: [(R0, amp, color)] dıştan içe; R = R0 + amp*|cos(petals/2*th)|^1.6"""
    Rm = max(l[0] + l[1] for l in layers) + 1
    for dy in range(-int(Rm), int(Rm) + 1):
        for dx in range(-int(Rm), int(Rm) + 1):
            if quadrant and (dx * quadrant[0] < 0 or dy * quadrant[1] < 0): continue
            r = math.hypot(dx, dy); th = math.atan2(dy, dx) - rot
            col = None
            for (R0, amp, cc) in layers:
                if r <= R0 + amp * abs(math.cos(petals / 2 * th)) ** 1.6: col = cc
            if col: gr.put(cx + dx, cy + dy, col)

def iznik():
    gr = G(71, 71); W, H = gr.W, gr.H; c = 35
    for i in range(W):
        for t in (0, 8):
            gr.put(i, t, 'RB'); gr.put(i, H - 1 - t, 'RB'); gr.put(t, i, 'RB'); gr.put(W - 1 - t, i, 'RB')
    for k in range(-3, 4):
        p = c + 7 * k
        for (x, y) in [(p, 4), (p, H - 5), (4, p), (W - 5, p)]:
            if k % 2 == 0: gr.diamond(x, y, [(3, 'TQ'), (1, 'RD')])
            else: gr.diamond(x, y, [(1, 'RD')])
    for (x, y) in [(4, 4), (W - 5, 4), (4, H - 5), (W - 5, H - 5)]:
        gr.diamond(x, y, [(3, 'RB'), (2, 'GN'), (0, 'RD')])
    # merkez rozet
    polar(gr, c, c, [(6.8, 4.6, 'RB'), (5.2, 3.2, 'TQ'), (4.4, 0, 'RB'), (3.4, 0, 'RD'), (1.0, 0, 'GN')])
    BIG = [".....R.....",
           "....RRR....",
           ".R..RRR..R.",
           ".RR.RRR.RR.",
           ".RR.RTR.RR.",
           ".RRRRTRRRR.",
           "..RRRTRRR..",
           "..RRRRRRR..",
           "...RRRRR...",
           "....RRR....",
           ".....G.....",
           ".....G.....",
           ".....G.....",
           ".....G....."]
    cells = []
    for (x, y) in curve((0, -14), (8, -21), (10, -12), 1.8):
        cells.append((x, y, 'GN')); cells.append((-x, y, 'GN'))
    cells += rows_cells(BIG, 5, 14 + 11, {'R': 'RD', 'T': 'TQ', 'G': 'GN'})
    rot4(gr, c, c, cells)
    for sx in (-1, 1):
        for sy in (-1, 1):
            polar(gr, c + sx * 16, c + sy * 16, [(2.4, 2.2, 'RB'), (1.6, 1.4, 'TQ'), (1.0, 0, 'RD')], petals=4, rot=math.pi / 4)
    for (x0, y0, sx, sy) in [(9, 9, 1, 1), (W - 10, 9, -1, 1), (9, H - 10, 1, -1), (W - 10, H - 10, -1, -1)]:
        polar(gr, x0, y0, [(5.4, 3.6, 'RB'), (4.0, 2.6, 'TQ'), (3.4, 0, 'RB'), (2.4, 0, 'RD')], quadrant=(sx, sy))
    return gr

# ================================================================ SA-017 Lale
LALE = ["..........R..........",
        ".........RRR.........",
        ".........RRR.........",
        "........RRRRR........",
        ".R......RRRRR......R.",
        ".RR.....RRRRR.....RR.",
        ".RRR....RRGRR....RRR.",
        "..RRR...RRGRR...RRR..",
        "..RRRR..RRGRR..RRRR..",
        "..RRRRR.RRGRR.RRRRR..",
        "...RRRR.RRGRR.RRRR...",
        "...RRRRR.RGR.RRRRR...",
        "...RRRRR.RGR.RRRRR...",
        "....RRRRR.G.RRRRR....",
        "....RRRRRR.RRRRRR....",
        ".....RRRRRRRRRRR.....",
        ".....RRRRRRRRRRR.....",
        "......RRRRRRRRR......",
        ".......RRRRRRR.......",
        "........RRRRR........",
        ".........GGG........."]
SMALL = ["...R...",
         ".R.R.R.",
         ".RRRRR.",
         ".RRGRR.",
         "..RRR..",
         "...G..."]

def lale():
    gr = G(61, 85); W, H = gr.W, gr.H; cx = 30
    for i in range(W):
        gr.put(i, 0, 'RB'); gr.put(i, H - 1, 'RB')
        gr.put(i, 2, 'GD'); gr.put(i, H - 3, 'GD')
    for j in range(H):
        gr.put(0, j, 'RB'); gr.put(W - 1, j, 'RB')
        gr.put(2, j, 'GD'); gr.put(W - 3, j, 'GD')
    # sivri kemer
    ys, a, R, ybot = 40, 24, 34, 71
    def inside(x, y, sh=0):
        if y > ybot - sh: return False
        if abs(x - cx) > a - sh: return False
        if y >= ys: return True
        return math.hypot(x - (cx + R - a), y - ys) <= R - sh and math.hypot(x - (cx - R + a), y - ys) <= R - sh
    for y in range(H):
        for x in range(W):
            if inside(x, y) and not inside(x, y, 2): gr.put(x, y, 'RB')
            elif inside(x, y, 2) and not inside(x, y, 3): gr.put(x, y, 'GD')
    # kemer köşeleri: küçük rozetler
    for sx in (-1, 1):
        gr.diamond(cx + sx * 21, 10, [(3, 'TQ'), (1, 'RD')])
        gr.diamond(cx + sx * 25, 21, [(1, 'RD')])
    gr.diamond(cx, 4, [(1, 'RD')])
    # yapraklar, dallar, sap
    for sx in (-1, 1):
        for (x, y) in curve((cx, 52), (cx + sx * 3, 38), (cx + sx * 16, 31), 2.0):
            gr.put(x, y, 'GN')
        for (x, y) in curve((cx, 61), (cx + sx * 12, 60), (cx + sx * 13, 52), 0.6):
            gr.put(x, y, 'GN')
        tpl(gr, SMALL, cx + sx * 13 - 3, 46, {'R': 'RD', 'G': 'GN'})
    for y in range(33, 60): gr.put(cx, y, 'GN')
    tpl(gr, LALE, cx - 10, 13, {'R': 'RD', 'G': 'GD'})
    for x in range(cx - 1, cx + 2): gr.put(x, 33, 'GN')
    # vazo
    VAZO = ["....BBBBB....",
            ".....BBB.....",
            "....BBBBB....",
            "..BBBBBBBBB..",
            ".BBTTTTTTTBB.",
            "BBBTRTRTRTBBB",
            ".BBTTTTTTTBB.",
            "..BBBBBBBBB..",
            "...BBBBBBB...",
            "....BBBBB...."]
    tpl(gr, VAZO, cx - 6, 59, {'B': 'RB', 'T': 'TQ', 'R': 'RD'})
    # alt bant: küçük laleler
    for k in range(-2, 3):
        tpl(gr, SMALL, cx + k * 11 - 3, 74, {'R': 'RD', 'G': 'GN'})
        for y in (80, 81): gr.put(cx + k * 11, y, 'GN')
    for i in range(3, W - 3): gr.put(i, 72, 'GD')
    return gr

# ================================================================ SA-018 İstanbul Kedileri
def ell(cx, cy, rx, ry):
    return {(x, y) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) for x in range(int(cx - rx) - 1, int(cx + rx) + 2)
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1}

CAT_L = ["..B.....",   # 0 kulak ucu
         "..BB....",   # 1
         "..BIB...",   # 2
         ".BBIBBBB",   # 3
         ".BBBBBSB",   # 4 alın (S = tekir çizgisi)
         ".BBBBSBB",   # 5
         ".BBEEBBB",   # 6 göz
         ".BBEPBBB",   # 7 göz bebeği
         ".BBBBBBN",   # 8 burun
         "..BBBBBM",   # 9 ağız
         "...BBBBB",   # 10 çene
         "...BBBBB",   # 11 boyun / tasma
         "..BBBBBB",   # 12
         ".SBBBBBB",   # 13
         ".BBBBBBB",   # 14
         "SBBBBBBB",   # 15
         "BBBBBBBB",   # 16
         "SBBBBBBB",   # 17
         "BBBBBBBL",   # 18 ön bacaklar
         "BBBBBBBL",   # 19
         "BBBBBBBL",   # 20
         ".BBBBBBL",   # 21
         "..BBBBBL"]   # 22 patiler
CAT = [r + r[-2::-1] for r in CAT_L]   # 15 genişlik

def cat(gr, x0, y0, m):
    cells = {}
    for j, r in enumerate(CAT):
        for i, ch in enumerate(r):
            if ch != '.': cells[(x0 + i, y0 + j)] = m.get(ch, m['B'])
    return cells

def kediler():
    gr = G(75, 61); W, H = gr.W, gr.H
    for i in range(W):
        gr.put(i, 0, 'NV'); gr.put(i, H - 1, 'NV'); gr.put(i, 2, 'GD'); gr.put(i, H - 3, 'GD')
    for j in range(H):
        gr.put(0, j, 'NV'); gr.put(W - 1, j, 'NV'); gr.put(2, j, 'GD'); gr.put(W - 3, j, 'GD')
    inner = lambda x, y: 3 <= x <= W - 4 and 3 <= y <= H - 4
    # hilal, yıldızlar, martılar
    for (x, y) in ell(9, 8.5, 4.4, 4.4) - ell(11.2, 7.3, 3.7, 3.7): gr.put(x, y, 'GD')
    for (x, y) in [(31, 6), (44, 5), (70, 13), (5, 16), (17, 6), (55, 10)]:
        for (dx, dy) in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]: gr.put(x + dx, y + dy, 'GD')
    for (x, y) in [(24, 9), (52, 7), (68, 7)]:
        for (dx, dy) in [(-2, 0), (-1, -1), (0, 0), (1, -1), (2, 0)]: gr.put(x + dx, y + dy, 'GY')
    sky = set(); base = 22   # ufuk çizgisi
    # büyük cami (ortada)
    sky |= {(x, y) for x in range(29, 46) for y in range(17, base + 1)}
    sky |= {p for p in ell(37, 16, 5.6, 5.6) if p[1] <= 16}
    for hx in (30, 44):
        sky |= {p for p in ell(hx, 17, 2.8, 2.8) if p[1] <= 17}
    sky |= {(37, 8), (37, 9), (36, 8), (38, 8), (37, 7)}
    for mx in (26, 48):
        for y in range(7, base + 1): sky.add((mx, y))
        for y in (11, 15): sky |= {(mx - 1, y), (mx + 1, y)}
        sky |= {(mx, 6), (mx, 5)}
    # küçük cami (sol)
    sky |= {(x, y) for x in range(8, 19) for y in range(18, base + 1)}
    sky |= {p for p in ell(13, 18, 3.6, 3.6) if p[1] <= 18}
    for y in range(11, base + 1): sky.add((20, y))
    sky |= {(19, 14), (21, 14), (20, 10), (20, 9)}
    # Galata kulesi (sağ)
    for y in range(11, base + 1):
        for x in range(60, 65): sky.add((x, y))
    for k in range(5):
        for x in range(60 + (k + 1) // 2, 65 - (k + 1) // 2): sky.add((x, 10 - k))
    sky |= {(62, 5)}
    for x in range(59, 66): sky.add((x, 13))
    # evler / sahil
    for (x0, x1, top) in [(3, 8, 20), (50, 58, 19), (66, 72, 20)]:
        for x in range(x0, x1):
            for y in range(top, base + 1): sky.add((x, y))
        for k in range((x1 - x0 + 1) // 2):
            for x in range(x0 + k, x1 - k): sky.add((x, top - 1 - k))
    for x in range(3, W - 3): sky.add((x, base))
    for (x, y) in sky:
        if inner(x, y): gr.put(x, y, 'NV')
    for (x, y) in [(61, 15), (63, 15), (32, 20), (35, 20), (39, 20), (42, 20), (5, 21), (53, 21), (55, 21), (69, 21), (11, 20), (15, 20)]:
        gr.g[y][x] = None
    # deniz (Boğaz): üç dalga çizgisi
    for k, y in enumerate((26, 32, 38)):
        for x in range(8, W - 8):
            gr.put(x, y + round(0.9 * math.sin(2 * math.pi * (x + k * 3) / 8)), 'TQ')
    # duvar
    for x in range(3, W - 3):
        for y in (46, 47): gr.put(x, y, 'BR')
    for y in range(48, H - 4):
        for x in range(3, W - 3):
            row = (y - 48) // 3; mortar = (y - 48) % 3 == 2 or (x + (4 if row % 2 else 0)) % 8 == 0
            if not mortar: gr.put(x, y, 'RD')
    # kediler + çay bardağı (çevrelerinde 1 kare boşluk)
    objs = []
    grey = cat(gr, 5, 23, {'B': 'GY', 'S': 'GY', 'I': 'PK', 'E': 'GN', 'P': 'BK', 'N': 'PK', 'M': 'BK', 'L': 'BK'})
    for x in range(8, 17): grey[(x, 34)] = 'RD'           # kırmızı tasma
    grey[(12, 35)] = 'GD'                                  # altın çan
    for (x, y) in [(3, 45), (4, 45), (5, 45), (3, 44), (4, 43)]: grey[(x, y)] = 'GY'  # kuyruk
    objs.append(grey)
    ginger = cat(gr, 30, 23, {'B': 'OR', 'S': 'MH', 'I': 'PK', 'E': 'GN', 'P': 'BK', 'N': 'PK', 'M': 'MH', 'L': 'MH'})
    for (x, y) in [(45, 44), (46, 44), (46, 43), (47, 42), (47, 41), (47, 40), (46, 39)]: ginger[(x, y)] = 'OR'
    ginger[(46, 39)] = 'MH'; ginger[(47, 41)] = 'MH'
    objs.append(ginger)
    black = cat(gr, 55, 23, {'B': 'BK', 'S': 'BK', 'I': 'PK', 'E': 'GD', 'P': 'BK', 'N': 'PK', 'M': 'BK', 'L': 'GY'})
    for (x, y) in [(69, 45), (70, 46), (70, 47), (70, 48), (70, 49), (70, 50), (69, 51), (69, 52)]: black[(x, y)] = 'BK'
    objs.append(black)
    TEA = ["..Y.Y..", ".Y.Y...", ".MMMMM.", "..MMM..", "..MMM..", ".MMMMM.", "..MMM..", "GGGGGGG"]
    tea = {}
    for j, r in enumerate(TEA):
        for i, ch in enumerate(r):
            if ch != '.': tea[(21 + i, 38 + j)] = {'G': 'GD', 'M': 'MH', 'Y': 'GY'}[ch]
    objs.append(tea)
    for o in objs:
        for (x, y) in {(x + dx, y + dy) for (x, y) in o for dx in (-1, 0, 1) for dy in (-1, 0, 1)}:
            if inner(x, y) and y < 46 and (x, y) not in o: gr.g[y][x] = None
    for o in objs:
        for (x, y), c in o.items(): gr.put(x, y, c)
    for y in range(H):   # halo sonrası tek kalan dalga ilmeklerini temizle
        for x in range(W):
            if gr.g[y][x] == 'TQ' and not any(0 <= x + dx < W and 0 <= y + dy < H and gr.g[y + dy][x + dx] == 'TQ'
                                               for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                gr.g[y][x] = None
    return gr

SIZES = [11, 14, 16, 18]
META = {
 'iznik': {'slug': 'iznik', 'title': 'İznik Tile<br>Cross Stitch Pattern', 'short': 'İznik Tile',
  'tagline': 'A cobalt and turquoise tile in the style of 16th-century İznik — a rosette, four tulips and curved saz leaves.',
  'level': 'Advanced beginner', 'sizes': SIZES,
  'fabric': '14 count Aida in white, antique white or cream. Real İznik tiles have a white ground, so white Aida gives the most authentic look; cream gives a warmer, antique feel. Leave at least 3 in (8 cm) extra on every side for framing.',
  'motifs': [
   ['rosette', 'Rozet · Rosette', 'CENTER', 'An eight-petalled rosette in cobalt and turquoise — the heart of a classic İznik tile.'],
   ['tulip', 'Lale · Tulip', 'FOUR SIDES', 'The tulip was the Ottoman flower of beauty and paradise; İznik potters painted it on countless tiles.'],
   ['leaf', 'Saz Yaprağı · Saz Leaf', 'AROUND THE TULIPS', 'Long curved “saz” leaves, the signature of the Ottoman court painters’ style.'],
   ['tile', 'Çini Bordür · Tile Border', 'BORDER & CORNERS', 'A cobalt frame with turquoise and coral diamonds; quarter rosettes in the corners echo the center.'],
  ]},
 'lale': {'slug': 'lale', 'title': 'Ottoman Tulip<br>“Lale”', 'short': 'Lale · Ottoman Tulip',
  'tagline': 'A tall red tulip in a cobalt vase under a pointed arch — the flower that gave its name to the Ottoman “Tulip Era”.',
  'level': 'Advanced beginner', 'sizes': SIZES,
  'fabric': '14 count Aida in cream, ecru or white — the cobalt, red and gold look lovely on all three. Leave at least 3 in (8 cm) extra on every side for framing.',
  'motifs': [
   ['tulip', 'Lale · Tulip', 'CENTER', 'The beloved flower of the Ottomans: beauty, love and the divine. It even named an era — the Tulip Era (Lale Devri).'],
   ['arch', 'Kemer · Arch', 'FRAME', 'A pointed arch like the niches on Ottoman tile panels and prayer rugs.'],
   ['vase', 'Vazo · Vase', 'BOTTOM', 'Tulips rising from a vase are a classic theme of İznik tiles.'],
   ['leaf', 'Saz Yaprağı · Saz Leaf', 'BESIDE THE STEM', 'Two long saz leaves and two buds; below, a border of five small tulips.'],
  ]},
 'kediler': {'slug': 'kediler', 'title': 'Istanbul Cats<br>Cross Stitch Pattern', 'short': 'Istanbul Cats',
  'tagline': 'Three Istanbul cats on a red brick wall, with the Bosphorus, domes, minarets and the Galata Tower behind them.',
  'level': 'Advanced beginner', 'sizes': SIZES,
  'fabric': '14 count Aida in cream, ecru or a soft light blue for the sky. Avoid black or navy fabric — the black cat and the skyline would disappear on it. Leave at least 3 in (8 cm) extra on every side for framing.',
  'motifs': [
   ['cat', 'Kediler · Istanbul Cats', 'FOREGROUND', 'Istanbul is famous for its street cats, fed and loved by the whole neighbourhood: a grey cat with a bell collar, a ginger tabby and a black cat.'],
   ['mosque', 'Silüet · Skyline', 'HORIZON', 'Domes and minarets of the old city and the Galata Tower, under a crescent moon, stars and seagulls.'],
   ['water', 'Boğaz · Bosphorus', 'BEHIND THE CATS', 'The waves of the Bosphorus, the strait between Europe and Asia.'],
   ['tea', 'Çay · Turkish Tea', 'ON THE WALL', 'A steaming tulip-shaped tea glass — no Istanbul evening without one.'],
  ]},
}

def write_all(slugs):
    DATA = json.loads(open('all_patterns.js').read()[len('const DATA='):].rstrip().rstrip(';'))
    for s in slugs:
        t = open(f'designs/{s}/pattern.js').read()
        DATA[s] = json.loads(t[len('const P='):].rstrip().rstrip(';'))
    open('all_patterns.js', 'w').write('const DATA=' + json.dumps(DATA, ensure_ascii=False) + ';')

if __name__ == '__main__':
    import sys
    fs = sys.argv[1:] or ['iznik', 'lale', 'kediler']
    for f in fs:
        save(f, globals()[f](), META[f])
    write_all(fs)
