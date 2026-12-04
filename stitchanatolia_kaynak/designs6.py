"""StitchAnatolia B partisi: SA-016 İznik Çini, SA-017 Lale, SA-018 İstanbul Kedileri."""
from designs import G, save, PAL
import designs3  # XG rengi
import json, math

PAL['OR'] = {'dmc': '976', 'name': 'Golden Brown Medium', 'hex': '#C07A3A', 'sym': '♦'}
PAL['MH'] = {'dmc': '400', 'name': 'Mahogany Dark',       'hex': '#8F430F', 'sym': '▼'}
PAL['GY'] = {'dmc': '414', 'name': 'Steel Gray Dark',     'hex': '#8C8C8C', 'sym': '◐'}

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

def cat_cells(cx, base, tail_dir=1):
    """Arkadan oturan kedi; base = oturduğu satır."""
    body = ell(cx, base - 5.5, 5.8, 6.2)
    head = ell(cx, base - 13.5, 3.9, 3.4)
    pts = {p for p in body | head if p[1] <= base}
    t = min(y for (x, y) in head)
    for sx in (-1, 1):
        pts |= {(cx + sx * 3, t - 2), (cx + sx * 3, t - 1), (cx + sx * 2, t - 1), (cx + sx * 3, t), (cx + sx * 2, t), (cx + sx * 1, t)}
    tail = set()
    for (x, y) in curve((cx + tail_dir * 4, base - 1), (cx + tail_dir * 8, base + 1), (cx + tail_dir * 7, base + 8), 1.0, 60):
        if y > base - 2: tail.add((x, y))
    return pts, tail

def kediler():
    gr = G(81, 53); W, H = gr.W, gr.H
    for i in range(W):
        gr.put(i, 0, 'NV'); gr.put(i, H - 1, 'NV')
    for j in range(H):
        gr.put(0, j, 'NV'); gr.put(W - 1, j, 'NV')
    moon = ell(66, 10, 4.6, 4.6) - ell(68.2, 8.8, 3.9, 3.9)
    for (x, y) in moon: gr.put(x, y, 'GD')
    for (x, y) in [(7, 6), (21, 7), (36, 5), (58, 13), (76, 20), (4, 20), (45, 9)]:
        for (dx, dy) in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]: gr.put(x + dx, y + dy, 'GD')
    sky = set(); base = 38
    # cami
    sky |= {(x, y) for x in range(18, 39) for y in range(30, base)}
    sky |= {p for p in ell(28, 29, 8.0, 8.0) if p[1] <= 29}
    for hx in (19, 37):
        sky |= {p for p in ell(hx, 31, 4.2, 4.2) if p[1] <= 31}
    sky |= {(28, 18), (28, 19), (28, 20), (28, 17), (27, 18), (29, 18)}
    for mx in (13, 42):
        for y in range(12, base): sky.add((mx, y)); sky.add((mx + 1, y))
        for y in (19, 20): sky |= {(mx - 1, y), (mx + 2, y)}
        sky |= {(mx, 9), (mx, 10), (mx + 1, 10), (mx, 11), (mx + 1, 11), (mx, 8)}
    # Galata kulesi
    for y in range(17, base):
        for x in range(50, 57): sky.add((x, y))
    for k in range(8):
        for x in range(50 + k // 2, 57 - k // 2): sky.add((x, 16 - k))
    sky |= {(53, 8), (53, 7)}
    for x in range(49, 58): sky.add((x, 21))
    # evler
    for (x0, x1, top) in [(2, 9, 33), (58, 64, 32), (70, 78, 33)]:
        for x in range(x0, x1):
            for y in range(top, base): sky.add((x, y))
        for k in range((x1 - x0 + 1) // 2):
            for x in range(x0 + k, x1 - k): sky.add((x, top - 1 - k))
    for (x, y) in sky:
        if 0 < x < W - 1 and 0 < y: gr.put(x, y, 'NV')
    for (x, y) in [(52, 25), (54, 25), (52, 30), (54, 30), (4, 35), (6, 35), (60, 34), (62, 34), (72, 35), (75, 35)]:
        gr.g[y][x] = None
    # deniz
    for y, ph in [(39, 0), (41, 3)]:
        for x in range(1, W - 1):
            tt = (x + ph) % 6
            if tt in (0, 1, 2): gr.put(x, y + (0 if tt == 1 else 1), 'TQ')
    # duvar
    for x in range(1, W - 1):
        for y in (44, 45): gr.put(x, y, 'BR')
    for y in range(46, H - 1):
        for x in range(1, W - 1):
            row = (y - 46) // 3; mortar = (y - 46) % 3 == 2 or (x + (4 if row % 2 else 0)) % 8 == 0
            if not mortar: gr.put(x, y, 'RD')
    cats = [(16, 'GY', None, -1), (40, 'OR', 'MH', 1), (64, 'BK', None, 1)]
    for (cx, col, stripe, td) in cats:
        body, tail = cat_cells(cx, 43, td)
        allp = body | tail
        halo = {(x + dx, y + dy) for (x, y) in allp for dx in (-1, 0, 1) for dy in (-1, 0, 1)}
        for (x, y) in halo:
            if 0 < x < W - 1 and 0 < y < 44 and (x, y) not in allp: gr.g[y][x] = None
        for (x, y) in allp: gr.put(x, y, col)
        if stripe:
            for (x, y) in body:
                if y < 42 and y % 3 == 0 and 2 <= abs(x - cx) <= 5: gr.put(x, y, stripe)
    return gr

if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        save(f, globals()[f](), {'slug': f, 'title': 'x', 'motifs': []})
