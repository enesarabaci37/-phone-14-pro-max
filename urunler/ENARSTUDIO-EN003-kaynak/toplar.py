"""EN-003 v2 ikonlar: taninir, sade, kesime uygun tek renk toplar ve megafon. Birim ~mm, y asagi.
w: cizgi/bosluk kalinligi (kesimde >= ~1.6 mm olacak sekilde secilir)."""
import math
from shapely.geometry import Point, Polygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity


def daire(cx, cy, r):
    return Point(cx, cy).buffer(r, quad_segs=64)


def cizgi(pts, w, uc=1):
    return LineString(pts).buffer(w / 2, cap_style=uc, join_style=1, quad_segs=24)


def yay(cx, cy, r, a0, a1, n=90):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def yildiz(cx, cy, r, ic=0.42):
    return Polygon([(cx + (r if i % 2 == 0 else r * ic) * math.sin(math.radians(i * 36)),
                     cy - (r if i % 2 == 0 else r * ic) * math.cos(math.radians(i * 36))) for i in range(10)])


def kalp(cx, cy, w):
    """Dolgun klasik kalp; w genislik, (cx,cy) gorsel merkez."""
    pts = []
    for i in range(200):
        t = 2 * math.pi * i / 200
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((x, -y))
    p = Polygon(pts)
    x0, y0, x1, y1 = p.bounds
    k = w / (x1 - x0)
    p = affinity.scale(p, k, k, origin=(0, 0))
    x0, y0, x1, y1 = p.bounds
    return affinity.translate(p, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)


def _halka(cx, cy, R, w):
    return daire(cx, cy, R).difference(daire(cx, cy, R - w))


# ------------------------------------------------------------------ basketbol
def basketbol(cx, cy, R, w):
    """Dolu top, dikisler oyulur: dikey, yatay ve iki yan kavis."""
    disk = daire(cx, cy, R)
    kes = [cizgi([(cx, cy - R * 1.2), (cx, cy + R * 1.2)], w, 2),
           cizgi([(cx - R * 1.2, cy), (cx + R * 1.2, cy)], w, 2)]
    for s in (-1, 1):                                   # yan kavisler: merkezi top disinda olan daire yaylari
        mx = cx + s * R * 1.25
        kes.append(LineString(yay(mx, cy, R * 0.95, 0, 360, 240)).buffer(w / 2, quad_segs=24))
    return disk.difference(unary_union(kes))


# ------------------------------------------------------------------ beyzbol / softbol
def beyzbol(cx, cy, R, w, n=5, y_max=None):
    """Dolu top; iki yanda ( ) dikis cizgisi oyulur, her cizginin iki yaninda kisa egik dikis izleri.
    Izler ana cizgiye baglidir (ayri ada/serit kalmaz) ve seyrek tutulur."""
    disk = daire(cx, cy, R)
    kes = []
    for s in (-1, 1):
        mx, rr = cx + s * R * 1.42, R * 1.0            # kavis merkezi top disinda
        # kavisin top icindeki kismi
        a_ic = math.degrees(math.acos((R * R - (R * 1.42) ** 2 - rr ** 2) / (-2 * R * 1.42 * rr)))
        a0, a1 = (180 - a_ic, 180 + a_ic) if s > 0 else (-a_ic, a_ic)
        kes.append(LineString(yay(mx, cy, rr, a0, a1)).buffer(w / 2, quad_segs=24))
        for i in range(n):
            t = (i + 0.5) / n
            t = 0.14 + 0.72 * t
            a = math.radians(a0 + (a1 - a0) * t)
            px, py = mx + rr * math.cos(a), cy + rr * math.sin(a)
            if y_max is not None and py > y_max:
                continue
            nx, ny = math.cos(a), math.sin(a)              # yaricap yonu (cizgiye dik)
            tx, ty = -ny, nx                               # teget
            L = w * 1.45
            for yon in (-1, 1):                            # V: iki kol, teget yonune egik
                e = (px + nx * yon * L + tx * L * 0.75, py + ny * yon * L + ty * L * 0.75)
                kes.append(cizgi([(px, py), e], w * 0.9))
    return disk.difference(unary_union(kes))


# ------------------------------------------------------------------ futbol
def futbol(cx, cy, R, w):
    """Klasik ikon: dis halka + orta besgen + kenarda 5 yarim besgen + bunlari baglayan cizgiler.
    Malzeme = siyah kisimlar; beyaz altigenler oyulur."""
    disk = daire(cx, cy, R)
    def besgen(x, y, r, don):
        return Polygon([(x + r * math.sin(math.radians(don + 72 * i)),
                         y - r * math.cos(math.radians(don + 72 * i))) for i in range(5)])
    rp = R * 0.30
    parca = [_halka(cx, cy, R, w), besgen(cx, cy, rp, 0)]
    dis = []
    for i in range(5):
        a = math.radians(72 * i)
        ux, uy = math.sin(a), -math.cos(a)
        d, rr = R * 0.98, R * 0.30
        P = besgen(cx + ux * d, cy + uy * d, rr, 72 * i + 180)          # bir kosesi merkeze bakar
        parca.append(P.intersection(disk))
        ic = (cx + ux * (d - rr), cy + uy * (d - rr))
        parca.append(cizgi([(cx + ux * rp, cy + uy * rp), ic], w))
        dis.append(list(P.exterior.coords)[:5])
    return unary_union(parca).intersection(disk)


# ------------------------------------------------------------------ voleybol
def voleybol(cx, cy, R, w):
    """Dis halka + merkezden rime giden 3 kavisli dikis (firildak) + her bolmede dikise paralel 2 serit.
    Kavis i: merkezi rim uzerindeki O_i, yaricapi R olan dairenin merkez->rim yarisi."""
    disk = daire(cx, cy, R)
    seams, info = [], []
    for i in range(3):
        th = -90 + 120 * i
        ox, oy = cx + R * math.cos(math.radians(th)), cy + R * math.sin(math.radians(th))
        a_c = th + 180                                   # O_i'den bakinca top merkezi
        pts = yay(ox, oy, R, a_c, a_c - 60, 120)         # merkezden rime
        seams.append(cizgi(pts + [(ox + R * 1.2 * math.cos(math.radians(a_c - 60)), oy + R * 1.2 * math.sin(math.radians(a_c - 60)))], w))
        info.append((ox, oy, a_c))
    seam_u = unary_union(seams)
    parcalar = list(disk.difference(seam_u).geoms)
    parca = [_halka(cx, cy, R, w), seam_u]
    for ox, oy, a_c in info:
        ref = Point(ox + R * 0.82 * math.cos(math.radians(a_c - 30)), oy + R * 0.82 * math.sin(math.radians(a_c - 30)))
        bolme = [q for q in parcalar if q.contains(ref)]
        if not bolme: continue
        for rr in (R * 0.66, R * 0.33):
            c = LineString(yay(ox, oy, rr, 0, 360, 240)).buffer(w / 2, quad_segs=24)
            parca.append(c.intersection(bolme[0].buffer(w * 0.3)))
    return unary_union(parca).intersection(disk)


# ------------------------------------------------------------------ megafon
def megafon(cx, cy, s, w):
    """Cheer megafonu, yukari sag 20 derece egik; s ~ boy. Agiz, govde, ozel kenar halkasi, kulp, 3 ses cizgisi."""
    h = s
    g = [Polygon([(-0.50 * h, -0.13 * h), (0.30 * h, -0.36 * h), (0.30 * h, 0.36 * h), (-0.50 * h, 0.13 * h)]),
         box(-0.62 * h, -0.10 * h, -0.48 * h, 0.10 * h),
         box(0.30 * h, -0.40 * h, 0.38 * h, 0.40 * h)]
    kulp = cizgi([(-0.16 * h, 0.16 * h), (-0.16 * h, 0.40 * h), (-0.02 * h, 0.40 * h)], h * 0.09)
    gov = unary_union(g + [kulp])
    gov = gov.difference(box(0.27 * h - w, -h, 0.27 * h, h).intersection(g[0].buffer(-0.001)))   # kenar halkasi ayrimi
    ses = [cizgi([(0.48 * h + 0.02 * h * abs(k), 0.30 * h * k * 0.55), (0.64 * h, 0.30 * h * k * 1.05)], w * 1.2) for k in (-1, 0, 1)]
    m = unary_union([gov] + ses)
    m = affinity.rotate(m, -20, origin=(0, 0))
    x0, y0, x1, y1 = m.bounds
    return affinity.translate(m, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)
