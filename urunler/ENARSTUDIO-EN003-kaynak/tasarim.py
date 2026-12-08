"""EN-003 Sports Mom SVG Bundle: 6 spor x 2 stil = 12 tek renk kesim tasarimi (birim ~mm, y asagi).

Stil A "Script": el yazisi spor adi + kalin blok MOM; MOM'daki O harfi yerine top (cheer'da kalp).
Stil B "Badge": ortada top / megafon, ustte yay seklinde SPOR MOM, altta icinden yazi oyulmus serit.
Yazilar OFL fontlardan (Kaushan Script, Alfa Slab One, Anton, Bebas Neue) cizgiye cevrilir.
Kesim kurallari EnarStudio standardi v1 (EN-001/002 ile ayni).
"""
import math
from shapely.geometry import Point, Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity
import yazi as Y

QS = 16
UC_R, IC_R = 0.65, 0.55
MIN_DELIK, MIN_ADA = 6.0, 4.0
HEDEF = 96.0
KENAR = 2.0


import toplar as T

W_IKON = 1.9          # top dikis/cizgi kalinligi (tasarim birimi ~ mm)


def ikon(spor, cx, cy, R):
    return {'Soccer': T.futbol, 'Basketball': T.basketbol, 'Baseball': T.beyzbol, 'Softball': T.beyzbol,
            'Volleyball': T.voleybol}[spor](cx, cy, R, W_IKON)


# ------------------------------------------------------------------ stil A: Script
def stil_script(spor):
    """Ustte Pacifico el yazisi spor adi, altta kalin MOM (Alfa Slab One); O harfi = top (Cheer'da kalp).
    El yazisi MOM'un ustunde durur; yalniz asagi inen kuyruklar MOM'a girer ve 1.8 birim bosluklu oyulur."""
    cap = 30.0
    M = Y.metin('alfaslabone', 'M', cap)
    mx0, _, mx1, _ = M.bounds
    mw = mx1 - mx0
    R = cap * 0.56
    ara = 2.2
    o_x = mw + ara + R
    if spor == 'Cheer':
        O = T.kalp(o_x, -cap / 2 + cap * 0.02, R * 1.98)
    elif spor in ('Baseball', 'Softball'):
        O = T.beyzbol(o_x, -cap / 2, R, W_IKON, n=4)
    else:
        O = ikon(spor, o_x, -cap / 2, R)
    mom = unary_union([affinity.translate(M, -mx0, 0), O, affinity.translate(M, -mx0 + o_x + R + ara, 0)])
    x0, y0, x1, y1 = mom.bounds
    sc = Y.metin('pacifico', spor, 20.0)           # taban y=0
    k = (x1 - x0) * 0.96 / (sc.bounds[2] - sc.bounds[0])
    sx0, sy0, sx1, sy1 = affinity.scale(sc, k, k, origin=(0, 0)).bounds
    if -sy0 > cap * 1.05:                          # yukselen harfler cok uzamasin (kisa kelimeler)
        k = k * cap * 1.05 / -sy0
    sc = affinity.scale(sc, k, k, origin=(0, 0))
    sx0, sy0, sx1, sy1 = sc.bounds
    taban = y0 - 2.4                               # taban MOM'un 2.4 ustunde
    if spor in ('Volleyball',):                    # y kuyrugu topun ustunde biter, topu kesmez
        taban = y0 - 2.6 - sy1
    sc = affinity.translate(sc, (x0 + x1) / 2 - (sx0 + sx1) / 2, taban)
    mom = mom.difference(sc.buffer(1.8, join_style=1, quad_segs=16))
    return unary_union([mom, sc])


# ------------------------------------------------------------------ stil B: Badge
def serit_bant(cx, cy, w, h, yazi):
    """Uclari catal kesik serit; yazi ve iki kucuk yildiz icinden oyulur."""
    c = h * 0.34
    govde = Polygon([(cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2), (cx + w / 2 - c, cy), (cx + w / 2, cy + h / 2),
                     (cx - w / 2, cy + h / 2), (cx - w / 2 + c, cy)])
    t = Y.ortala(Y.metin('bebasneue', yazi, h * 0.64, takip=h * 0.10), cx, cy)
    tw = t.bounds[2] - t.bounds[0]
    yz = [T.yildiz(cx + s * (tw / 2 + h * 0.42), cy, h * 0.20) for s in (-1, 1)]
    return govde.difference(unary_union([t] + yz)), govde


def stil_badge(spor):
    cx, cy, R = 50.0, 50.0, 22.0
    if spor == 'Cheer':
        ik = T.megafon(cx - 1.0, cy - 2.0, R * 1.5, W_IKON)
    elif spor in ('Baseball', 'Softball'):
        ik = T.beyzbol(cx, cy, R, W_IKON, n=6, y_max=cy + R * 0.45)     # serit arkasinda kalan dikis cizilmez
    else:
        ik = ikon(spor, cx, cy, R)
    boy = 12.0
    r_yay = R + 4.0
    yazi = spor.upper()
    ust = Y.yay_metin('bebasneue', yazi, boy, r_yay, cx, cy, ust=True, takip=1.1)
    # yaziyla ayni yayin uclarina yildiz
    tam = Y.metin('bebasneue', yazi, boy, takip=1.1)
    span = (tam.bounds[2] - tam.bounds[0]) / r_yay
    rs = r_yay + boy / 2
    yz = [T.yildiz(cx + s * rs * math.sin(span / 2 + 0.36), cy - rs * math.cos(span / 2 + 0.36), 4.2) for s in (-1, 1)]
    bant, govde = serit_bant(cx, cy + R + 3.0, 72, 18, 'MOM')
    ik = ik.difference(govde.buffer(1.6, join_style=2))
    return unary_union([ik, ust, bant] + yz)


# ------------------------------------------------------------------ liste
SPORLAR = ['Soccer', 'Cheer', 'Softball', 'Volleyball', 'Basketball', 'Baseball']
TASARIMLAR = []
for i, sp in enumerate(SPORLAR):
    TASARIMLAR.append((f'{2*i+1:02d}', f'{sp}-Mom-Script', f'{sp} Mom Script', (lambda s=sp: stil_script(s))))
    TASARIMLAR.append((f'{2*i+2:02d}', f'{sp}-Mom-Badge', f'{sp} Mom Badge', (lambda s=sp: stil_badge(s))))


# ------------------------------------------------------------------ boru hatti (EN-001/002 ile ayni)
def _ac(g, r):
    return g.buffer(-r, quad_segs=QS).buffer(r, quad_segs=QS)


def _kapa(g, r):
    return g.buffer(r, quad_segs=QS).buffer(-r, quad_segs=QS)


def yumusat(g):
    """Tek gecis: acma r=0.68 (ince < 1.36 mm uclari temizler, dis koseleri yuvarlar), kapama r=0.58
    (dar < 1.16 mm bosluklari kapatir). QC sinirlarindan (1.2 / 1.0 mm) pay birakir; malzeme kesen dongu yok,
    bu yuzden harflerde ve dikislerde centik olusmaz."""
    g = _kapa(_ac(g, 0.72), 0.58)
    for _ in range(4):                      # acma/kapama sabitlenene kadar (ince kopru <-> dar bogaz etkilesimi)
        y = _kapa(_ac(g, 0.72), 0.58)
        if y.symmetric_difference(g).area < 0.01:
            break
        g = y
    # kalan sinirdaki ince kopruler: kesmek yerine malzeme ekleyerek kalinlastir (centik olusmaz)
    for _ in range(3):
        ince = g.difference(_ac(g, 0.66))
        ince = [p for p in getattr(ince, 'geoms', [ince]) if not p.is_empty and p.area > 0.008]
        if not ince:
            break
        g = _kapa(g.union(unary_union([p.buffer(0.35, quad_segs=QS) for p in ince])), 0.58)
    return g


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
