"""EN-004 Valentine Earring SVG Bundle: 12 kupe tasarimi, GERCEK OLCU (mm, y asagi).

Her dosyada bir cift kupe vardir (asimetrik olanlarda ikinci kupe aynalanir).
Kupe boyu ~44 mm (yaklasik 1.75 inc), takma deligi 2.0 mm cap, delik ile kenar arasi >= 1.8 mm.
Kesim kurallari (gercek olcude): pozitif detay >= 1.5 mm, negatif bosluk >= 1.0 mm.
Yazi/font kullanilmaz; tum sekiller geometrik olarak cizilir.
"""
import math
from shapely.geometry import Point, Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity

QS = 32
ACMA_R, KAPAMA_R = 0.75, 0.5      # >= 1.5 mm pozitif, >= 1.0 mm negatif
MIN_DELIK, MIN_ADA = 2.0, 4.0     # takma deligi ~3.1 mm2 oldugu icin delik siniri 2 mm2
DELIK_R = 1.0                     # 2.0 mm cap
CIFT_ARA = 6.0
KENAR = 2.0


# ------------------------------------------------------------------ temel sekiller
def daire(cx, cy, r):
    return Point(cx, cy).buffer(r, quad_segs=64)


def cizgi(pts, w, uc=1):
    return LineString(pts).buffer(w / 2, cap_style=uc, join_style=1, quad_segs=24)


def kalp(cx, cy, w):
    """Dolgun klasik kalp; w genislik, (cx,cy) sinir kutusu merkezi."""
    pts = []
    for i in range(720):
        t = 2 * math.pi * i / 720
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((x, -y))
    p = Polygon(pts)
    x0, y0, x1, y1 = p.bounds
    k = w / (x1 - x0)
    p = affinity.scale(p, k, k, origin=(0, 0))
    x0, y0, x1, y1 = p.bounds
    return affinity.translate(p, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)


def kalp_girinti(k):
    """Kalbin ust ortasindaki girinti noktasinin y'si (x = merkez)."""
    x0, y0, x1, y1 = k.bounds
    cx = (x0 + x1) / 2
    hat = LineString([(cx, y0 - 1), (cx, y1 + 1)]).intersection(k)
    return hat.bounds[1]


def delik(cx, cy):
    return daire(cx, cy, DELIK_R)


def kulak(g, cx, ytop, r=3.3, icine=1.2):
    """Ust kenara yuvarlak askı kulagi ekler ve icine delik acar. ytop: kulagin oturdugu kenar noktasi."""
    cy = ytop - icine
    return unary_union([g, daire(cx, cy, r)]), delik(cx, cy)


# ------------------------------------------------------------------ 12 tasarim (tek kupe)
def t01_klasik():
    k = kalp(0, 20, 36)
    g, d = kulak(k, 0, kalp_girinti(k))
    return g.difference(d)


def t02_acik():
    k = kalp(0, 20, 36)
    yc = kalp_girinti(k)
    g, d = kulak(k, 0, yc)
    ic = k.buffer(-4.2, quad_segs=QS)
    return g.difference(ic).difference(d)


def t03_damla():
    g = unary_union([daire(0, 29, 15), daire(0, 4.4, 3.4)]).convex_hull
    return g.difference(kalp(0, 29.5, 16)).difference(delik(0, 4.4))


def t04_sallanan():
    ust = daire(0, 0, 6.0)
    ust = ust.difference(delik(0, -3.0)).difference(delik(0, 3.0))
    k = kalp(0, 26, 30)
    yc = kalp_girinti(k)
    alt, d = kulak(k, 0, yc)
    # kalp deligi ustteki parcanin alt deliginden 8.0 mm asagida (~8-10 mm halka ile baglanir)
    alt = affinity.translate(alt.difference(d), 0, (3.0 + 8.0) - (yc - 1.2))
    assert ust.distance(alt) >= 1.5, ust.distance(alt)
    return unary_union([ust, alt])


def t05_konfeti():
    k = kalp(0, 20, 38)
    g, d = kulak(k, 0, kalp_girinti(k))
    kes = [kalp(-8.0, 13.5, 8.5), kalp(5.2, 18.5, 10.0), kalp(-1.8, 25.8, 6.2)]
    for c in kes:
        assert k.buffer(-2.4).contains(c), c.bounds
    return g.difference(unary_union(kes)).difference(d)


def t06_gunbatimi():
    """Gun batimi kalp: alt yarida kalbin kenarina 3 mm kala biten 3 yatay yarik (EnarStudio isareti gibi)."""
    k = kalp(0, 20, 38)
    g, d = kulak(k, 0, kalp_girinti(k))
    ic = k.buffer(-3.0, quad_segs=QS)
    yarik = unary_union([box(-30, y, 30, y + 1.6) for y in (17.0, 21.3, 25.6)]).intersection(ic)
    return g.difference(yarik).difference(d)


def t07_mektup():
    zarf = box(-17, 0, 17, 24).buffer(-2.2, join_style=1, quad_segs=QS).buffer(2.2, join_style=1, quad_segs=QS)
    kapak = cizgi([(-13.2, 4.6), (0, 13.2), (13.2, 4.6)], 1.4)
    alt = unary_union([cizgi([(-13.2, 20.2), (-5.5, 14.8)], 1.4), cizgi([(13.2, 20.2), (5.5, 14.8)], 1.4)])
    muhur = kalp(0, 14.2, 9.0)
    g = zarf.difference(unary_union([kapak, alt]))
    g = unary_union([g, muhur.buffer(1.6, quad_segs=QS)]).difference(muhur)
    return g.difference(delik(0, 2.9))

def t08_kilit():
    k = kalp(0, 26, 32)
    y0 = k.bounds[1]
    R, w = 7.2, 3.0
    cy = y0 - 2.5
    kemer = daire(0, cy, R).difference(daire(0, cy, R - w)).intersection(box(-20, cy - R - 1, 20, cy))
    bacak = unary_union([box(-R, cy - 0.01, -R + w, y0 + 7.0), box(R - w, cy - 0.01, R, y0 + 7.0)])
    g = unary_union([k, kemer, bacak])
    anahtar = unary_union([daire(0, 25.0, 2.4), Polygon([(-1.0, 25.5), (1.0, 25.5), (1.7, 31.0), (-1.7, 31.0)])])
    return g.difference(anahtar)

def t09_ok():
    k = kalp(0, 22, 28)
    yc = kalp_girinti(k)
    a, b = (-18.5, 34.0), (21.0, 12.0)
    ux, uy = (b[0] - a[0]), (b[1] - a[1]); L = math.hypot(ux, uy); ux, uy = ux / L, uy / L
    nx, ny = -uy, ux
    P = lambda s, t: (a[0] + ux * s + nx * t, a[1] + uy * s + ny * t)
    govde = cizgi([P(1.0, 0), P(L - 5.0, 0)], 2.4, uc=2)
    uc = Polygon([P(L + 2.0, 0), P(L - 6.5, 4.4), P(L - 5.0, 0), P(L - 6.5, -4.4)])
    tuy = []
    for s0 in (0.0, 3.8):
        for z in (1, -1):
            tuy.append(Polygon([P(s0 + 1.0, 0), P(s0 + 4.2, 0), P(s0 + 1.8, 3.8 * z), P(s0 - 1.4, 3.8 * z)]))
    ok = unary_union([govde, uc] + tuy)
    g, d = kulak(unary_union([k, ok]), 0, yc)
    return g.difference(d)


def t10_dalgali():
    R, r, n = 14.6, 3.3, 14
    parca = [daire(0, 18, R)]
    for i in range(n):
        a = -math.pi / 2 + 2 * math.pi * i / n
        parca.append(daire(R * math.cos(a), 18 + R * math.sin(a), r))
    g = unary_union(parca)
    return g.difference(kalp(0, 18.6, 14.5)).difference(delik(0, 18 - R - 0.2))


def t11_papatya():
    cy, n = 19.0, 8
    yap = []
    for i in range(n):
        a = 90 + 360 * i / n
        e = affinity.scale(Point(0, 0).buffer(1, quad_segs=64), 6.6, 3.5)
        e = affinity.rotate(e, -a, origin=(0, 0))
        yap.append(affinity.translate(e, 10.0 * math.cos(math.radians(a)), cy - 10.0 * math.sin(math.radians(a))))
    g = unary_union(yap + [daire(0, cy, 6.6)])
    g = g.difference(kalp(0, cy + 0.3, 8.0))
    return g.difference(delik(0, cy - 10.0 - 3.4))


def t12_halka():
    cx, cy, R, w = 0, 20, 16.0, 3.0
    halka = daire(cx, cy, R).difference(daire(cx, cy, R - w))
    k = kalp(0, 0, 20.0)
    kh = k.bounds[3] - k.bounds[1]
    k = affinity.translate(k, 0, cy + R - w + 0.9 - kh / 2)
    yk = kalp_girinti(k)
    kopru = box(-1.5, cy - R + w - 0.5, 1.5, yk + 1.5)
    g = unary_union([halka, k, kopru])
    g, d = kulak(g, 0, cy - R, r=3.3, icine=0.6)
    return g.difference(d)


TASARIMLAR = [
    ('01', 'Classic-Heart', 'Classic Heart', t01_klasik, False),
    ('02', 'Open-Heart', 'Open Heart', t02_acik, False),
    ('03', 'Heart-Teardrop', 'Heart Teardrop', t03_damla, False),
    ('04', 'Heart-Dangle', 'Heart Dangle', t04_sallanan, False),
    ('05', 'Confetti-Heart', 'Confetti Heart', t05_konfeti, True),
    ('06', 'Sunset-Heart', 'Sunset Heart', t06_gunbatimi, False),
    ('07', 'Love-Letter', 'Love Letter', t07_mektup, False),
    ('08', 'Heart-Lock', 'Heart Lock', t08_kilit, False),
    ('09', 'Arrow-Heart', 'Arrow Heart', t09_ok, True),
    ('10', 'Scalloped-Heart', 'Scalloped Heart', t10_dalgali, False),
    ('11', 'Daisy-Heart', 'Daisy Heart', t11_papatya, False),
    ('12', 'Heart-Hoop', 'Heart Hoop', t12_halka, False),
]


# ------------------------------------------------------------------ son islem
def _ac(g, r):
    return g.buffer(-r, quad_segs=QS).buffer(r, quad_segs=QS)


def _kapa(g, r):
    return g.buffer(r, quad_segs=QS).buffer(-r, quad_segs=QS)


def yumusat(g):
    """Tek gecis: acma (dis koseler r=0.75) + kapama (ic koseler r=0.5). Dongu yok."""
    return _kapa(_ac(g, ACMA_R), KAPAMA_R).buffer(0)


def temizle(g):
    if g.geom_type == 'Polygon': g = MultiPolygon([g])
    out = []
    for p in getattr(g, 'geoms', []):
        if p.area < MIN_ADA: continue
        out.append(Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area >= MIN_DELIK]))
    return MultiPolygon(out)


def tek(fn):
    """Tasarimlar gercek olcude cizilir; olcekleme YOK (takma deligi her zaman 2.0 mm kalsin)."""
    g = fn().buffer(0)
    x0, y0, x1, y1 = g.bounds
    assert x1 - x0 <= 44.5 and y1 - y0 <= 46.0, (x1 - x0, y1 - y0)
    return affinity.translate(g, -x0, -y0)


def uret(fn, ayna):
    """Bir cift kupe: (geometri, w, h) mm."""
    a = yumusat(tek(fn))
    x0, y0, x1, y1 = a.bounds
    b = affinity.scale(a, -1, 1, origin=((x0 + x1) / 2, 0)) if ayna else a
    a = affinity.translate(a, KENAR, KENAR)
    b = affinity.translate(b, KENAR + (x1 - x0) + CIFT_ARA, KENAR)
    g = temizle(unary_union([a, b]).buffer(0))
    return g, round(2 * KENAR + 2 * (x1 - x0) + CIFT_ARA, 3), round(2 * KENAR + (y1 - y0), 3)
