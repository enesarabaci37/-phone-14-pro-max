"""EN-002 Valentine Hearts SVG Bundle - 12 tasarim geometrisi (mm, y asagi).

Kesim kurallari EnarStudio standardi v1 ile aynidir: tum dis uclar r=0.65 mm
(>=1.3 mm pozitif detay), ic koseler r=0.55 mm (>=1.1 mm negatif bosluk),
6 mm2'den kucuk ic bosluk birakilmaz.
"""
import math, os
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

KOK = os.path.dirname(os.path.abspath(__file__))
QS = 16
UC_R, IC_R = 0.65, 0.55
MIN_DELIK, MIN_ADA = 6.0, 4.0
HEDEF = 96.0     # uzun kenar (mm); tuval = tasarim + 2 mm kenar -> uzun kenar 100 mm
KENAR = 2.0


# ------------------------------------------------------------------ temel sekiller
def kalp(cx, cy, s, n=360):
    """Klasik kalp; s = genislik/2 olcegi. Ust girinti y=cy-5s/16, alt uc y=cy+17s/16."""
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        pts.append((cx + s * math.sin(t) ** 3,
                    cy - s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16))
    return Polygon(pts).buffer(0)


def cizgi(pts, w, uc='round'):
    cap = {'round': 1, 'flat': 2, 'square': 3}[uc]
    return LineString(pts).buffer(w / 2, cap_style=cap, join_style=1, quad_segs=QS)


def halka(p, w):
    return p.difference(p.buffer(-w, quad_segs=QS, join_style=1))


def kalp_halka(cx, cy, s, w):
    """Sabit kalinlikli kalp cerceve (ic kenar paralel offset)."""
    k = kalp(cx, cy, s)
    return k.exterior.buffer(w / 2, quad_segs=QS, join_style=1)


def bez(p0, p1, p2, p3, n=40):
    return [((1 - t) ** 3 * p0[0] + 3 * (1 - t) ** 2 * t * p1[0] + 3 * (1 - t) * t * t * p2[0] + t ** 3 * p3[0],
             (1 - t) ** 3 * p0[1] + 3 * (1 - t) ** 2 * t * p1[1] + 3 * (1 - t) * t * t * p2[1] + t ** 3 * p3[1])
            for t in [i / n for i in range(n + 1)]]


class _Pen(BasePen):
    def __init__(self, gs):
        super().__init__(gs); self.k = []; self.c = None
    def _moveTo(self, p): self.c = [p]
    def _lineTo(self, p): self.c.append(p)
    def _curveToOne(self, a, b, c):
        p0 = self.c[-1]
        self.c += bez(p0, a, b, c, 24)[1:]
    def _qCurveToOne(self, a, b):
        p0 = self.c[-1]
        for i in range(1, 25):
            t = i / 24; u = 1 - t
            self.c.append((u * u * p0[0] + 2 * u * t * a[0] + t * t * b[0], u * u * p0[1] + 2 * u * t * a[1] + t * t * b[1]))
    def _closePath(self):
        if self.c and len(self.c) > 2: self.k.append(self.c)
        self.c = None
    _endPath = _closePath


_fontlar = {}
def yazi(font, s, boy, aralik=0.0):
    """Metni egriye cevirir; boy = em boyutu (mm). y asagi, taban cizgisi y=0."""
    if font not in _fontlar: _fontlar[font] = TTFont(os.path.join(KOK, 'font', font))
    f = _fontlar[font]; gs = f.getGlyphSet(); cm = f.getBestCmap(); k = boy / f['head'].unitsPerEm
    x = 0; parca = []
    for ch in s:
        g = cm[ord(ch)]; pen = _Pen(gs); gs[g].draw(pen)
        pos, neg = [], []
        for c in pen.k:
            sa = sum(c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1] for i in range(len(c)))
            P = Polygon([(x + px * k, -py * k) for px, py in c]).buffer(0)
            (pos if sa < 0 else neg).append(P)
        if pos:
            gp = unary_union(pos)
            if neg: gp = gp.difference(unary_union(neg))
            parca.append(gp)
        x += f['hmtx'][g][0] * k + aralik * boy
    return unary_union(parca)


# ------------------------------------------------------------------ 12 tasarim
def t01_seritli_kalp():
    h = kalp(50, 46, 46)
    seritler = [box(-10, y, 110, y + 3.2) for y in (55.5, 66.0, 76.5)]
    return h.difference(unary_union(seritler))


def t02_dalgali_kalp():
    h = kalp(50, 46, 46)
    ic = h.buffer(-3.6, quad_segs=QS)
    dalgalar = []
    for j, y in enumerate([38, 46.5, 55, 63.5, 72, 80.5]):
        faz = j * 0.9
        pts = [(x / 4, y + 2.4 * math.sin(x / 4 / 7.5 + faz)) for x in range(-20, 421)]
        dalgalar.append(cizgi(pts, 2.6))
    # dalgalar cerceveye baglanir -> tek parca, kolay ayiklama
    return unary_union([halka(h, 3.6), unary_union(dalgalar).intersection(ic.buffer(0.8))])


def t03_ic_ice_kalpler():
    """Paralel (es aralikli) ic ice kalpler: her halka ayni kalinlik, ayni bosluk."""
    w, bosluk = 3.4, 3.4
    k = kalp(50, 46, 46)
    parca = []; d = 0
    for i in range(4):
        dis = k.buffer(-d, quad_segs=QS) if d else k
        parca.append(halka(dis, w)); d += w + bosluk
    parca.append(k.buffer(-d, quad_segs=QS))
    return unary_union(parca)


def t04_birbirine_gecmis_kalpler():
    """Iki kalp halkasi, merkez cizgileri tam 2 noktada kesisir:
    ust kesisimde A, alt kesisimde B ustten gecer (gercek orgu)."""
    w, aralik = 4.0, 1.8
    ka, kb = kalp(32, 40, 28), kalp(68, 56, 28)   # kesisim acilari ~78 derece
    A = ka.exterior.buffer(w / 2, quad_segs=QS); B = kb.exterior.buffer(w / 2, quad_segs=QS)
    pts = ka.exterior.intersection(kb.exterior)
    pts = sorted(getattr(pts, 'geoms', [pts]), key=lambda p: p.y)
    assert len(pts) == 2, len(pts)
    ust, alt = pts
    B2 = B.difference(A.intersection(ust.buffer(w * 2)).buffer(aralik, quad_segs=QS))
    A2 = A.difference(B.intersection(alt.buffer(w * 2)).buffer(aralik, quad_segs=QS))
    return unary_union([A2, B2])


def t05_oklu_kalp():
    h = kalp(50, 44, 34)
    p0, p1 = (8, 84), (90, 20)
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    P = lambda t, n=0: (p0[0] + ux * t + nx * n, p0[1] + uy * t + ny * n)
    sap = cizgi([P(0), P(L - 8)], 2.6, 'flat')
    uc = Polygon([P(L + 1.5), P(L - 11, 5.2), P(L - 8), P(L - 11, -5.2)])
    tuyler = []
    for t0 in (0.0, 7.0):              # iki kat, geriye yatik dolu tuyler
        for sgn in (1, -1):
            tuyler.append(Polygon([P(t0, 0), P(t0 + 6.0, 0), P(t0 + 2.6, sgn * 5.0), P(t0 - 3.4, sgn * 5.0)]))
    kanal = cizgi([p0, p1], 2.6 + 2 * 1.8, 'flat').intersection(h)
    govde = h.difference(kanal).buffer(-1.2, quad_segs=QS).buffer(1.2, quad_segs=QS)  # kanal kenarinda ince serit kalmasin
    return unary_union([govde, sap, uc, *tuyler])


def t06_love():
    t = yazi('pacifico.woff2', 'love', 60)
    x0, y0, x1, y1 = t.bounds
    return unary_union([t, kalp(x1 + 8, y0 + 13, 8.5)])


def t07_xoxo():
    return yazi('outfit700.woff2', 'XOXO', 60, 0.04)


def t08_be_mine():
    t = yazi('pacifico.woff2', 'Be mine', 48)
    x0, y0, x1, y1 = t.bounds
    return unary_union([t, kalp((x0 + x1) / 2 + 6, y1 + 11, 9)])


def t09_you_and_me():
    t1 = yazi('pacifico.woff2', 'You', 44); t2 = yazi('pacifico.woff2', '&', 40); t3 = yazi('pacifico.woff2', 'me', 44)
    b1 = t1.bounds; t2 = affinity.translate(t2, b1[2] + 5, 0); b2 = t2.bounds; t3 = affinity.translate(t3, b2[2] + 5, 0)
    return unary_union([t1, t2, t3])


def t10_ask_mektubu():
    w = 3.4
    zarf = box(8, 22, 92, 80).buffer(3, join_style=1, quad_segs=QS).buffer(-3, join_style=1, quad_segs=QS)
    cer = halka(zarf, w)
    kapak = cizgi([(10, 25), (50, 54), (90, 25)], w)
    alt = unary_union([cizgi([(10, 78), (38, 55)], w * 0.8), cizgi([(90, 78), (62, 55)], w * 0.8)])
    muhur = kalp(50, 57, 11)
    return unary_union([cer, kapak.intersection(zarf), alt.intersection(zarf), muhur])


def t11_kalp_atisi():
    w = 3.0
    ekg = [(4, 58), (28, 58), (33, 50), (38, 66), (44, 30), (50, 70), (55, 52), (59, 58), (64, 58)]
    h = kalp_halka(79, 50, 18, w)
    return unary_union([cizgi(ekg, w), h])


def t12_uc_kalp():
    buyuk = kalp(34, 56, 26)
    cerceve = kalp_halka(68, 38, 19, 3.6).difference(buyuk.buffer(2.0, quad_segs=QS))
    return unary_union([buyuk, cerceve, kalp(80, 78, 10)])


TASARIMLAR = [
    ('01', 'Striped-Heart', 'Striped Heart', t01_seritli_kalp),
    ('02', 'Wave-Heart', 'Wave Heart', t02_dalgali_kalp),
    ('03', 'Nested-Hearts', 'Nested Hearts', t03_ic_ice_kalpler),
    ('04', 'Linked-Hearts', 'Linked Hearts', t04_birbirine_gecmis_kalpler),
    ('05', 'Arrow-Heart', 'Arrow Heart', t05_oklu_kalp),
    ('06', 'Love-Script', 'Love', t06_love),
    ('07', 'XOXO', 'XOXO', t07_xoxo),
    ('08', 'Be-Mine', 'Be Mine', t08_be_mine),
    ('09', 'You-And-Me', 'You & Me', t09_you_and_me),
    ('10', 'Love-Letter', 'Love Letter', t10_ask_mektubu),
    ('11', 'Heartbeat', 'Heartbeat', t11_kalp_atisi),
    ('12', 'Three-Hearts', 'Three Hearts', t12_uc_kalp),
]


# ------------------------------------------------------------------ son islem
def yumusat(g):
    g = g.buffer(-UC_R, quad_segs=QS).buffer(UC_R, quad_segs=QS)
    return g.buffer(IC_R, quad_segs=QS).buffer(-IC_R, quad_segs=QS)


def temizle(g):
    if g.geom_type == 'Polygon': g = MultiPolygon([g])
    out = []
    for p in getattr(g, 'geoms', []):
        if p.area < MIN_ADA: continue
        out.append(Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area >= MIN_DELIK]))
    return MultiPolygon(out)


def olcekle(g):
    """Uzun kenar HEDEF mm olacak sekilde olcekle, KENAR mm bosluklu tuvale yerlestir."""
    x0, y0, x1, y1 = g.bounds
    k = HEDEF / max(x1 - x0, y1 - y0)
    g = affinity.scale(g, k, k, origin=(x0, y0))
    g = affinity.translate(g, -x0 + KENAR, -y0 + KENAR)
    x0, y0, x1, y1 = g.bounds
    return g, round(x1 + KENAR, 3), round(y1 + KENAR, 3)


def uret(fn):
    g = fn().buffer(0)
    g, w, h = olcekle(g)          # once olcek, sonra mm cinsinden yumusatma
    g = temizle(yumusat(g).buffer(0))
    return g, w, h
