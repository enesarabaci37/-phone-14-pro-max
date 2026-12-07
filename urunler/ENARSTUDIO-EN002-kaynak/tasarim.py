"""EN-002 Kilim Motifs SVG Bundle - 12 Anadolu kilim sembolu (tasarim birimi ~mm, y asagi).

Kilim dokumasinin 45 derecelik diyagonal mantigiyla, duz kenarli seritler ve elmaslardan kurulur.
Tum tasarimlar en az bir eksende ayna simetriktir (donel kanca / svastika benzeri bicim yok).
Kesim kurallari EnarStudio standardi v1: dis uclar r=0.65 mm, ic koseler r=0.55 mm,
6 mm2'den kucuk ic bosluk ve 4 mm2'den kucuk ada birakilmaz.
"""
import math
from shapely.geometry import Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity

QS = 16
UC_R, IC_R = 0.65, 0.55
MIN_DELIK, MIN_ADA = 6.0, 4.0
HEDEF = 96.0     # uzun kenar (mm); tuval = tasarim + 2 mm kenar -> uzun kenar 100 mm
KENAR = 2.0
R2 = math.sqrt(2)


# ------------------------------------------------------------------ temel sekiller
def serit(pts, w, uc='kare'):
    """Duz kenarli serit; koseler sivri (mitre)."""
    cap = {'duz': 2, 'kare': 3}[uc]
    return LineString(pts).buffer(w / 2, cap_style=cap, join_style=2, mitre_limit=6)


def elmas(cx, cy, r):
    return Polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)])


def elmas_halka(cx, cy, r, w):
    """Dik kalinligi w olan elmas cerceve."""
    return elmas(cx, cy, r).difference(elmas(cx, cy, r - w * R2))


def halka(p, w):
    return p.difference(p.buffer(-w, join_style=2, mitre_limit=6))


def ayna_x(g, cx=50):
    return unary_union([g, affinity.scale(g, -1, 1, origin=(cx, 0))])


def ayna_y(g, cy=50):
    return unary_union([g, affinity.scale(g, 1, -1, origin=(0, cy))])


# ------------------------------------------------------------------ 12 motif
def t01_goz():
    """Goz / Nazar: kotu gozden korunma."""
    g = [elmas_halka(50, 50, 34, 7), elmas(50, 50, 13)]
    for a in range(4):   # dort ucta disa bakan kucuk ucgen 'isinlar'
        u = Polygon([(50, 4), (58, 13), (42, 13)])
        g.append(affinity.rotate(u, 90 * a, origin=(50, 50)))
    return unary_union(g)


def t02_yildiz():
    """Yildiz: mutluluk ve sans."""
    kare = box(14, 14, 86, 86)
    y = unary_union([kare, affinity.rotate(kare, 45, origin=(50, 50))])
    ic = affinity.scale(y, 0.34, 0.34, origin=(50, 50))
    return unary_union([halka(y, 6.5), ic])


def t03_kocboynuzu():
    """Kocboynuzu: guc, kahramanlik, bereket (ice kivrilan iki boynuz)."""
    sol = serit([(50, 36), (29, 15), (12, 32), (12, 52), (29, 69), (42, 56), (33, 47)], 7.5, 'duz')
    g = [ayna_x(sol), serit([(50, 36), (50, 92)], 7.5), elmas(50, 91, 8)]
    return unary_union(g)

def t04_elibelinde():
    """Elibelinde: annelik, kadinlik, bereket."""
    bas = elmas(50, 12, 9)
    govde = Polygon([(31, 26), (69, 26), (50, 59)])
    etek = Polygon([(50, 52), (27, 94), (73, 94)])
    kol = serit([(33, 28), (13, 49), (45, 58)], 6.5)
    return unary_union([bas, govde, etek, ayna_x(kol)])


def t05_hayat_agaci():
    """Hayat agaci: olumsuzluk, yasam, umut."""
    g = [serit([(50, 94), (50, 18)], 7), elmas(50, 13, 10)]
    for y, L in [(82, 30), (61, 23), (41, 16)]:
        g.append(serit([(50 - L, y - L), (50, y), (50 + L, y - L)], 6))
        g += [elmas(50 - L, y - L - 6, 6.5), elmas(50 + L, y - L - 6, 6.5)]
    g.append(serit([(36, 100), (50, 88), (64, 100)], 6))
    return unary_union(g)

def t06_muska():
    """Muska: nazardan ve kotuluklerden korunma."""
    ucgen = Polygon([(50, 6), (92, 60), (8, 60)])
    g = [halka(ucgen, 7.5), affinity.scale(ucgen, 0.32, 0.32, origin=(50, 46))]
    for x in (28, 50, 72):
        g += [serit([(x, 58), (x, 82)], 5.5), elmas(x, 89, 7)]
    return unary_union(g)


def t07_su_yolu():
    """Su yolu: hayatin akisi, suyun onemi."""
    g = []
    for y0 in (16, 46, 76):
        pts = [(5 + 15 * i, y0 + (8 if i % 2 else -8)) for i in range(7)]
        g.append(serit(pts, 7.5, 'duz'))
    return unary_union(g)


def t08_pitrak():
    """Pitrak: nazardan korunma, bolluk."""
    g = [elmas_halka(50, 50, 21, 6), elmas(50, 50, 6.5)]
    for cx, cy in [(50, 13), (87, 50), (50, 87), (13, 50)]:
        g.append(elmas(cx, cy, 12.5))
    for cx, cy in [(24, 24), (76, 24), (76, 76), (24, 76)]:
        g.append(elmas(cx, cy, 7))
    return unary_union(g)


def t09_bukagi():
    """Bukagi: birlik, beraberlik, ailenin devami (ic ice gecmis iki elmas)."""
    w, aralik = 7.0, 2.2
    ka, kb = elmas(30, 50, 32), elmas(70, 50, 32)
    A = ka.exterior.buffer(w / 2, join_style=2, mitre_limit=6)
    B = kb.exterior.buffer(w / 2, join_style=2, mitre_limit=6)
    pts = sorted(ka.exterior.intersection(kb.exterior).geoms, key=lambda p: p.y); ust, alt = pts
    B2 = B.difference(A.intersection(ust.buffer(w * 1.2)).buffer(aralik, join_style=2))
    A2 = A.difference(B.intersection(alt.buffer(w * 1.2)).buffer(aralik, join_style=2))
    return unary_union([A2, B2])

def t10_sac_bagi():
    """Sac bagi: evlilik istegi, sevgi."""
    sol = Polygon([(6, 14), (6, 86), (42, 50)])
    g = [halka(sol, 7), affinity.scale(sol, 0.34, 0.34, origin=(17, 50))]
    g = ayna_x(unary_union(g))
    return unary_union([g, elmas(50, 50, 10)])

def t11_akrep():
    """Akrep: akrep ve kotuluklerden korunma."""
    g = [serit([(50, 16), (50, 90)], 7), elmas(50, 52, 16), elmas(50, 95, 7)]
    yan = [serit([(50, 22), (31, 7), (21, 17)], 6, 'duz'),
           serit([(46, 42), (18, 29), (11, 39)], 6, 'duz'),
           serit([(46, 62), (18, 75), (11, 65)], 6, 'duz')]
    return unary_union(g + [ayna_x(unary_union(yan))])


def t12_madalyon():
    """Kilim madalyonu (gobek): kilimin merkez motifi."""
    g = [elmas_halka(50, 50, 48, 6), elmas_halka(50, 50, 31, 5),
         elmas(50, 50, 13).difference(elmas(50, 50, 5))]
    for a in range(4):   # ic cercevenin her kenarinda disa bakan dis
        u = elmas(50 - 15.5, 50 - 15.5, 6)
        g.append(affinity.rotate(u, 90 * a, origin=(50, 50)))
    return unary_union(g)

TASARIMLAR = [
    ('01', 'Evil-Eye', 'Evil Eye (Göz)', t01_goz),
    ('02', 'Star', 'Star (Yıldız)', t02_yildiz),
    ('03', 'Rams-Horn', "Ram's Horn (Koçboynuzu)", t03_kocboynuzu),
    ('04', 'Elibelinde', 'Hands on Hips (Elibelinde)', t04_elibelinde),
    ('05', 'Tree-Of-Life', 'Tree of Life (Hayat Ağacı)', t05_hayat_agaci),
    ('06', 'Amulet', 'Amulet (Muska)', t06_muska),
    ('07', 'Water-Path', 'Water Path (Su Yolu)', t07_su_yolu),
    ('08', 'Burdock', 'Burdock (Pıtrak)', t08_pitrak),
    ('09', 'Fetter', 'Fetter (Bukağı)', t09_bukagi),
    ('10', 'Hair-Band', 'Hair Band (Saç Bağı)', t10_sac_bagi),
    ('11', 'Scorpion', 'Scorpion (Akrep)', t11_akrep),
    ('12', 'Medallion', 'Medallion (Göbek)', t12_madalyon),
]


# ------------------------------------------------------------------ boru hatti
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
    x0, y0, x1, y1 = g.bounds
    k = HEDEF / max(x1 - x0, y1 - y0)
    g = affinity.scale(g, k, k, origin=(x0, y0))
    g = affinity.translate(g, -x0 + KENAR, -y0 + KENAR)
    x0, y0, x1, y1 = g.bounds
    return g, round(x1 + KENAR, 3), round(y1 + KENAR, 3)


def uret(fn):
    g = fn().buffer(0)
    g, w, h = olcekle(g)
    g = temizle(yumusat(g).buffer(0))
    return g, w, h
