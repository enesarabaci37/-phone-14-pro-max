"""EN-001 Botanical Split Monogram - geometri (EnarStudio tasarim standardi v1).

Koordinatlar mm, y yukari, orijin = isim bandinin merkezi. Cikis dosyalari
100 x 72 mm tuvale (y asagi) cevrilir.
"""
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity

KOK = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(KOK, 'font', 'PlayfairDisplay-700-AZ.woff2')

# ---- EnarStudio standart olculeri (mm, 100 mm referans genislik) ----
TUVAL_W, TUVAL_H = 100.0, 72.0
CAP = 68.0              # buyuk harf yuksekligi
BAND_DIS = 10.0         # ray dis kenari (merkezden)
RAY_KAL = 1.8           # ray kalinligi
BAND_IC = BAND_DIS - RAY_KAL   # 8.2 -> net bant yuksekligi 16.4
RAY_X = 49.0            # ray uc merkezi (yuvarlak uc, r = RAY_KAL/2)
ISIM_ALANI = (-27.0, -6.4, 27.0, 6.4)   # 54 x 12.8 mm bos isim alani
SAP = 1.5               # dal kalinligi (>= 1.2 + pay)
UC_R = 0.65             # dis uc yuvarlatma: en ince pozitif uc 1.3 mm (1.2 + pay)
IC_R = 0.55             # ic kose yuvarlatma: en dar negatif uc 1.1 mm (1.0 + pay)
MIN_ALAN = 6.0          # bundan kucuk ic bosluk/ada birakilmaz (mm2)
QS = 16                 # buffer yay cozunurlugu


class DuzPen(BasePen):
    """Glif konturlarini ince adimlarla duzlestirir."""
    def __init__(self, gs, adim=24):
        super().__init__(gs); self.k = []; self.c = None; self.n = adim
    def _moveTo(self, p): self.c = [p]
    def _lineTo(self, p): self.c.append(p)
    def _curveToOne(self, a, b, c):
        p0 = self.c[-1]
        for i in range(1, self.n + 1):
            t = i / self.n; u = 1 - t
            self.c.append((u**3*p0[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0],
                           u**3*p0[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]))
    def _qCurveToOne(self, a, b):
        p0 = self.c[-1]
        for i in range(1, self.n + 1):
            t = i / self.n; u = 1 - t
            self.c.append((u*u*p0[0]+2*u*t*a[0]+t*t*b[0], u*u*p0[1]+2*u*t*a[1]+t*t*b[1]))
    def _closePath(self):
        if self.c and len(self.c) > 2: self.k.append(self.c)
        self.c = None
    _endPath = _closePath


_font = None
def glif(ch):
    """Harfi cap yuksekligi CAP olacak, band merkezine ortali polygon olarak dondurur."""
    global _font
    if _font is None: _font = TTFont(FONT)
    gs = _font.getGlyphSet(); cm = _font.getBestCmap()
    capu = _font['OS/2'].sCapHeight or 708
    pen = DuzPen(gs); gs[cm[ord(ch)]].draw(pen)
    pos, neg = [], []
    for c in pen.k:
        sa = sum(c[i-1][0]*c[i][1] - c[i][0]*c[i-1][1] for i in range(len(c)))
        (pos if sa < 0 else neg).append(Polygon(c).buffer(0))  # TrueType: dis kontur saat yonu
    g = unary_union(pos).difference(unary_union(neg)) if neg else unary_union(pos)
    k = CAP / capu
    g = affinity.scale(g, k, k, origin=(0, 0))
    g = affinity.translate(g, 0, -CAP / 2)
    x0, _, x1, _ = g.bounds
    return affinity.translate(g, -(x0 + x1) / 2, 0)


def bez(p, n=60):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = p
    out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append((u**3*x0+3*u*u*t*x1+3*u*t*t*x2+t**3*x3, u**3*y0+3*u*u*t*y1+3*u*t*t*y2+t**3*y3))
    return out


def yaprak(taban, aci, boy, en, egim=0.06, sapcik=1.1):
    """Badem/defne yapragi (iki ucu sivri), tabanda 1.5 mm kalinliginda kisa
    yaprak sapi (petiol) ile dala baglanir. Orta damar hafif kavisli."""
    n = 48; ust, alt = [], []
    for i in range(n + 1):
        t = i / n
        w = en / 2 * math.sin(math.pi * t) ** 0.85
        cy = egim * boy * math.sin(math.pi * t)
        x = sapcik + t * boy
        ust.append((x, cy + w)); alt.append((x, cy - w))
    p = Polygon(ust + alt[::-1]).buffer(0)
    p = p.union(LineString([(0, 0), (sapcik + 0.9, 0)]).buffer(SAP / 2, quad_segs=QS))
    p = affinity.rotate(p, aci, origin=(0, 0))
    return affinity.translate(p, *taban)


def _tan(pts, i):
    a, b = pts[max(i - 1, 0)], pts[min(i + 1, len(pts) - 1)]
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


def _nokta(yol, x):
    i = min(range(len(yol)), key=lambda j: abs(yol[j][0] - x))
    return i, yol[i]


DAL_YOL = [(-47.9, 9.0), (-49.8, 0.0), (-45.5, -0.6), (-33.6, 0.3)]
DAL_YAPRAK = [  # (x, taraf, boy, en, aci)  taraf +1 ust, -1 alt
    (-45.4, +1, 5.4, 2.5, 50), (-42.4, -1, 5.4, 2.5, 46),
    (-39.4, +1, 5.2, 2.4, 44), (-36.4, -1, 5.0, 2.3, 42),
]


def dal():
    """Sol defne dali: ust rayin sol ucundan kivrilip banda yatay uzanir."""
    yol = bez(DAL_YOL, 120)
    sap = LineString(yol).buffer(SAP / 2, quad_segs=QS)
    parcalar = [sap]
    for x, taraf, boy, en, aci in DAL_YAPRAK:
        i, p = _nokta(yol, x); a = _tan(yol, i)
        parcalar.append(yaprak(p, a + taraf * aci, boy, en, egim=taraf * 0.05))
    a = _tan(yol, len(yol) - 3)
    parcalar.append(yaprak(yol[-6], a + 6, 4.6, 2.3, egim=0.05, sapcik=0.4))   # uc yaprak
    return unary_union(parcalar)


def cerceve():
    ust = LineString([(-RAY_X, BAND_DIS - RAY_KAL / 2), (RAY_X, BAND_DIS - RAY_KAL / 2)]).buffer(RAY_KAL / 2, quad_segs=QS)
    alt = affinity.rotate(ust, 180, origin=(0, 0))
    d1 = dal(); d2 = affinity.rotate(d1, 180, origin=(0, 0))
    return unary_union([ust, alt, d1, d2])


def yumusat(g, rp=UC_R, rn=IC_R):
    g = g.buffer(-rp, quad_segs=QS).buffer(rp, quad_segs=QS)      # pozitif uclar >= 2*rp
    return g.buffer(rn, quad_segs=QS).buffer(-rn, quad_segs=QS)   # negatif koseler >= 2*rn


def monogram(ch):
    g = glif(ch)
    kes = box(-200, -BAND_DIS + 0.6, 200, BAND_DIS - 0.6)   # rayla 0.6 mm bindirme
    harf = g.difference(kes)
    g = unary_union([harf, cerceve()])
    g = yumusat(g)
    g = g.buffer(0)
    if g.geom_type == 'Polygon': g = MultiPolygon([g])
    # bant kesiminden kalan cok kucuk ic bosluklari doldur / kucuk adaciklari at
    temiz = []
    for p in g.geoms:
        if p.area < MIN_ALAN: continue
        temiz.append(Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area >= MIN_ALAN]))
    return MultiPolygon(temiz)


def tuvale(g):
    """mm, y asagi, 0..100 x 0..72"""
    g = affinity.scale(g, 1, -1, origin=(0, 0))
    return affinity.translate(g, TUVAL_W / 2, TUVAL_H / 2)
