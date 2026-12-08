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


# ------------------------------------------------------------------ yardimcilar
def daire(cx, cy, r):
    return Point(cx, cy).buffer(r, quad_segs=48)


def cizgi(pts, w, uc=2):
    return LineString(pts).buffer(w / 2, cap_style=uc, join_style=1, quad_segs=24)


def yay(cx, cy, r, a0, a1, n=80):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def yildiz(cx, cy, r, ic=0.45, don=0):
    return Polygon([(cx + (r if i % 2 == 0 else r * ic) * math.sin(math.radians(i * 36 + don)),
                     cy - (r if i % 2 == 0 else r * ic) * math.cos(math.radians(i * 36 + don))) for i in range(10)])


def kalp(cx, cy, w):
    s = w / 2
    sol = daire(cx - s / 2, cy - s * 0.12, s / 2 * 1.02)
    sag = daire(cx + s / 2, cy - s * 0.12, s / 2 * 1.02)
    alt = Polygon([(cx - s * 0.97, cy + s * 0.05), (cx + s * 0.97, cy + s * 0.05), (cx, cy + s * 1.02)])
    return unary_union([sol, sag, alt])


# ------------------------------------------------------------------ toplar (R yaricap, seam bosluk g)
def basketbol(cx, cy, R, g=None):
    g = g or max(R * 0.085, 2.0)
    disk = daire(cx, cy, R)
    kes = [cizgi([(cx, cy - R * 1.1), (cx, cy + R * 1.1)], g), cizgi([(cx - R * 1.1, cy), (cx + R * 1.1, cy)], g)]
    for s in (-1, 1):
        kes.append(LineString(yay(cx + s * R * 1.32, cy, R * 1.02, 120 if s > 0 else -60, 240 if s > 0 else 60))
                   .buffer(g / 2, cap_style=2, quad_segs=24))
    return disk.difference(unary_union(kes))


def beyzbol(cx, cy, R, g=None, dikis=True):
    g = g or max(R * 0.075, 1.9)
    disk = daire(cx, cy, R)
    kes = []
    for s in (-1, 1):
        mx, rr = cx + s * R * 1.38, R * 0.98
        a0, a1 = (140, 220) if s > 0 else (-40, 40)
        pts = yay(mx, cy, rr, a0, a1)
        kes.append(LineString(pts).buffer(g / 2, cap_style=1, quad_segs=24))
        if dikis:                                   # dikis izleri: seam'in iki yaninda V-siz kisa egik cizgiler
            for t in [i / 7 for i in range(1, 7)]:
                a = math.radians(a0 + (a1 - a0) * t)
                px, py = mx + rr * math.cos(a), cy + rr * math.sin(a)
                nx, ny = math.cos(a), math.sin(a)          # seam'e dik (yaricap yonu)
                tx, ty = -ny, nx
                for yon in (-1, 1):
                    b = (px, py)                                  # dikis seam'e bagli: arada ince serit kalmaz
                    e = (px + nx * yon * g * 2.6 + tx * g * 0.9, py + ny * yon * g * 2.6 + ty * g * 0.9)
                    kes.append(cizgi([b, e], g * 0.85, uc=1))
    return disk.difference(unary_union(kes))


def futbol(cx, cy, R):
    """Klasik futbol topu: orta besgen, kose yonlerinde kenara tasan 5 besgen, aralarinda dikis cizgileri, dis halka."""
    w = max(R * 0.075, 2.0)
    disk = daire(cx, cy, R)
    halka = disk.difference(daire(cx, cy, R - w * 1.2))
    def besgen(x, y, r, don):
        return Polygon([(x + r * math.sin(math.radians(don + 72 * i)), y - r * math.cos(math.radians(don + 72 * i))) for i in range(5)])
    rp = R * 0.27
    parca = [halka, besgen(cx, cy, rp, 0)]
    dis_koseler = []
    for i in range(5):
        a = math.radians(72 * i)
        ux, uy = math.sin(a), -math.cos(a)
        d = R * 0.93
        parca.append(besgen(cx + ux * d, cy + uy * d, rp * 0.95, 72 * i + 180).intersection(disk))   # ice bakan kose
        ic_kose = (cx + ux * (d - rp * 0.95), cy + uy * (d - rp * 0.95))
        parca.append(cizgi([(cx + ux * rp, cy + uy * rp), ic_kose], w, uc=1))                          # orta -> dis besgen
        dis_koseler.append([(cx + ux * d + rp * 0.95 * math.sin(math.radians(72 * i + 180 + 72 * j)),
                             cy + uy * d - rp * 0.95 * math.cos(math.radians(72 * i + 180 + 72 * j))) for j in range(5)])
    for i in range(5):                                   # komsu dis besgenleri birlestiren altigen kenarlari
        A, B = dis_koseler[i], dis_koseler[(i + 1) % 5]
        pa = min(A, key=lambda p: math.dist(p, B[0]) + math.dist(p, B[4]))
        pb = min(B, key=lambda p: math.dist(p, pa))
        parca.append(cizgi([pa, pb], w, uc=1).intersection(disk))
    return unary_union(parca)


def voleybol(cx, cy, R, g=None):
    """Voleybol: merkezden kenara giden 3 kavisli dikis + her panelde bir paralel kavis."""
    g = g or max(R * 0.08, 2.0)
    disk = daire(cx, cy, R)
    def kavis(a0, r0, r1, buk):
        pts = []
        for i in range(41):
            t = i / 40
            r = r0 + (r1 - r0) * t
            a = math.radians(a0 + buk * math.sin(math.pi * t * 0.9))
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
        return LineString(pts).buffer(g / 2, cap_style=2, quad_segs=16)
    kes = []
    for i in range(3):
        a0 = 90 + 120 * i
        kes.append(kavis(a0, 0, R * 1.05, 38))
        kes.append(kavis(a0 + 62, R * 0.42, R * 1.05, 30))
    return disk.difference(unary_union(kes))


def megafon(cx, cy, s):
    """Cheer megafonu: saga bakan koni, iki serit oyma, tutma kolu, ses cizgileri. s ~ yukseklik."""
    h = s
    koni = Polygon([(cx - h * 0.55, cy - h * 0.16), (cx + h * 0.35, cy - h * 0.48), (cx + h * 0.35, cy + h * 0.48), (cx - h * 0.55, cy + h * 0.16)])
    agiz = box(cx - h * 0.72, cy - h * 0.13, cx - h * 0.52, cy + h * 0.13)
    kol = cizgi([(cx - h * 0.18, cy + h * 0.22), (cx - h * 0.18, cy + h * 0.48)], h * 0.11, uc=1)
    gov = unary_union([koni, agiz, kol])
    serit = unary_union([box(cx + x - h * 0.025, cy - h, cx + x + h * 0.025, cy + h) for x in (-h * 0.12, h * 0.12)])
    gov = gov.difference(serit.intersection(koni))
    ses = [cizgi(yay(cx + h * 0.35, cy, h * r, -38, 38, 40), h * 0.075, uc=1) for r in (0.66, 0.86)]
    return unary_union([gov] + ses)


TOP = {
    'Soccer': lambda x, y, r: futbol(x, y, r),
    'Basketball': lambda x, y, r: basketbol(x, y, r),
    'Baseball': lambda x, y, r: beyzbol(x, y, r),
    'Softball': lambda x, y, r: beyzbol(x, y, r),
    'Volleyball': lambda x, y, r: voleybol(x, y, r),
    'Cheer': lambda x, y, r: megafon(x, y, r * 1.9),
}


# ------------------------------------------------------------------ stil A: Script
def stil_script(spor):
    """El yazisi spor adi ustte, altinda dev MOM (O = top). Yazi altindaki MOM'dan bosluklu oyulur."""
    cap = 30.0
    M = Y.metin('alfaslabone', 'M', cap)
    mx0, _, mx1, _ = M.bounds
    mw = mx1 - mx0
    R = cap * 0.56
    bosluk = 3.0
    M1 = affinity.translate(M, -mx0, 0)
    o_x = mw + bosluk + R
    if spor == 'Cheer':
        O = kalp(o_x, -cap / 2, R * 2.15)
    else:
        O = TOP[spor](o_x, -cap / 2, R)
    M2 = affinity.translate(M, -mx0 + o_x + R + bosluk, 0)
    mom = unary_union([M1, O, M2])
    x0, y0, x1, y1 = mom.bounds
    sc = Y.metin('kaushanscript', spor, 26.0)
    sc = Y.genislige(sc, (x1 - x0) * 0.98)
    sx0, sy0, sx1, sy1 = sc.bounds
    if sy1 - sy0 > cap * 1.25:                     # kisa kelimeler (Cheer) asiri buyumesin
        sc = affinity.scale(sc, cap * 1.25 / (sy1 - sy0), cap * 1.25 / (sy1 - sy0), origin='center')
    sc = affinity.rotate(sc, -4, origin='center')
    sx0, sy0, sx1, sy1 = sc.bounds
    # taban cizgisi (yazinin govdesi) MOM'un ust kenarina biraz binsin; inen harfler MOM'a girer
    taban = sy0 + (sy1 - sy0) * 0.80
    sc = affinity.translate(sc, x0 + (x1 - x0) / 2 - (sx0 + sx1) / 2, y0 + cap * 0.05 - taban)
    sc = sc.buffer(0.6, join_style=1, quad_segs=16)          # ince el yazisi cizgileri kesimde kaybolmasin
    mom = mom.difference(sc.buffer(1.7, join_style=1))
    return unary_union([mom, sc])


# ------------------------------------------------------------------ stil B: Badge
def serit_bant(cx, cy, w, h, yazi):
    """Uclari catal kesik serit; yazi icinden oyulur."""
    c = h * 0.32
    govde = Polygon([(cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2), (cx + w / 2 - c, cy), (cx + w / 2, cy + h / 2),
                     (cx - w / 2, cy + h / 2), (cx - w / 2 + c, cy)])
    t = Y.metin('bebasneue', yazi, h * 0.56, takip=h * 0.06)
    t = Y.ortala(t, cx, cy)
    if t.bounds[2] - t.bounds[0] > w - 2 * c - h * 0.5:
        t = Y.ortala(Y.genislige(t, w - 2 * c - h * 0.5), cx, cy)
    return govde.difference(t)


def stil_badge(spor, alt='LOUD & PROUD'):
    cx, cy, R = 50.0, 52.0, 21.0
    ikon = TOP[spor](cx, cy, R) if spor != 'Cheer' else megafon(cx - R * 0.12, cy, R * 1.45)
    yazi = f'{spor.upper()} MOM'
    r_yay, boy = R + 7.5, 10.0
    tam = Y.metin('anton', yazi, boy, takip=0.8)
    uzun = tam.bounds[2] - tam.bounds[0]
    sinir = r_yay * math.radians(140)
    if uzun > sinir:
        boy = boy * sinir / uzun
    ust = Y.yay_metin('anton', yazi, boy, r_yay, cx, cy, ust=True, takip=0.8 * boy / 10)
    x0, y0, x1, y1 = ust.bounds
    bant = serit_bant(cx, cy + R + 11.5, 84, 15, alt)
    yz = [yildiz(cx - 40, cy + 2, 4.4), yildiz(cx + 40, cy + 2, 4.4)]
    return unary_union([ikon, ust, bant] + yz)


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


def _sorunlu(g):
    """QC olcutunden biraz siki: pozitif < 1.26 mm ve negatif < 1.06 mm bolgeler."""
    poz = g.difference(_ac(g, 0.63)); neg = _kapa(g, 0.53).difference(g)
    al = lambda x: [p for p in getattr(x, 'geoms', [x]) if not p.is_empty and p.area > 0.005]
    return al(poz), al(neg)


def yumusat(g):
    """Dis uclar r=0.65, ic koseler r=0.55. Sonra kalan ince boğum / dar bosluklar yalnizca malzeme
    kaldirilarak (her adimda azalan, bu yuzden mutlaka biten) duzeltilir."""
    g = _kapa(_ac(g, UC_R), IC_R)
    for _ in range(10):
        poz, neg = _sorunlu(g)
        if not poz and not neg:
            break
        kes = unary_union([p.buffer(0.7, quad_segs=QS) for p in poz] + [p.buffer(0.6, quad_segs=QS) for p in neg])
        g = _ac(g.difference(kes), 0.65).buffer(0)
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
