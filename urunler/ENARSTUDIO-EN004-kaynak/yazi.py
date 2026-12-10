"""OFL fontlardan yaziyi shapely geometrisine cevirir (y asagi, birim mm).

Konturlar yon (saat yonu / tersi) ile siniflandirilir: dis konturlar birlestirilir, ic konturlar
cikarilir. Boylece ust uste binen konturlu (nonzero) fontlar da dogru dolar.
"""
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import affinity

KOK = os.path.dirname(os.path.abspath(__file__))
_FONT = {}
ADIM_C, ADIM_Q = 16, 12   # egri bolme adimi (yuksek cozunurluklu cikti icin artirilabilir)


def font(ad):
    if ad not in _FONT:
        f = TTFont(os.path.join(KOK, 'font', ad + '.ttf'))
        _FONT[ad] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm,
                     f['OS/2'].sCapHeight or f['head'].unitsPerEm * 0.7)
    return _FONT[ad]


class _DuzPen(BasePen):
    """Egrileri kisa dogru parcalarina boler; her kontur bir nokta listesi."""
    def __init__(self, gs):
        super().__init__(gs); self.kons, self.cur = [], []
    def _moveTo(self, p): self.cur = [p]
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for i in range(1, ADIM_C + 1):
            t = i / ADIM_C; u = 1 - t
            self.cur.append((u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0],
                             u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]))
    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for i in range(1, ADIM_Q + 1):
            t = i / ADIM_Q; u = 1 - t
            self.cur.append((u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]))
    def _closePath(self):
        if len(self.cur) >= 3: self.kons.append(self.cur)
        self.cur = []
    _endPath = _closePath


def _isaretli_alan(k):
    return sum(k[i][0] * k[(i+1) % len(k)][1] - k[(i+1) % len(k)][0] * k[i][1] for i in range(len(k))) / 2


def glif(ad, ch):
    """Tek harfin geometrisi (font birimi, y yukari) ve ilerleme genisligi. Nonzero dolgu kurali."""
    f, gs, cmap, upm, cap = font(ad)
    g = gs[cmap[ord(ch)]]
    p = _DuzPen(gs); g.draw(p)
    if not p.kons:
        return Polygon(), g.width
    kons = [(Polygon(k).buffer(0), _isaretli_alan(k)) for k in p.kons]
    ana = max(kons, key=lambda x: abs(x[1]))[1] > 0
    dis = unary_union([k for k, a in kons if (a > 0) == ana])
    ic = unary_union([k for k, a in kons if (a > 0) != ana])
    return dis.difference(ic), g.width


def _kern(ad, a, b):
    f = font(ad)[0]
    if 'kern' in f:
        try:
            return f['kern'].kernTables[0].kernTable.get((font(ad)[2][ord(a)], font(ad)[2][ord(b)]), 0)
        except Exception:
            return 0
    return 0


def metin(ad, yazi, boy, takip=0.0):
    """Duz satir: boy = buyuk harf yuksekligi (mm). Taban cizgisi y=0, sol x=0. y asagi."""
    f, gs, cmap, upm, cap = font(ad)
    k = boy / cap
    x, parca = 0.0, []
    for i, ch in enumerate(yazi):
        if ch == ' ':
            x += gs[cmap[32]].width * k + takip; continue
        g, adv = glif(ad, ch)
        if not g.is_empty:
            parca.append(affinity.translate(affinity.scale(g, k, -k, origin=(0, 0)), x, 0))
        x += adv * k + takip
        if i + 1 < len(yazi) and yazi[i+1] != ' ':
            x += _kern(ad, ch, yazi[i+1]) * k
    return unary_union(parca)


def ortala(g, cx, cy):
    x0, y0, x1, y1 = g.bounds
    return affinity.translate(g, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)


def genislige(g, w):
    x0, y0, x1, y1 = g.bounds
    s = w / (x1 - x0)
    return affinity.scale(g, s, s, origin=(x0, y0))


def yay_metin(ad, yazi, boy, r, cx, cy, ust=True, takip=0.0):
    """Daire yayi uzerine yazi. ust=True: yazi dairenin ustunde, harfler disa bakar.
    r: harflerin taban cizgisinin yaricapi (ust) ya da ust cizgisinin yaricapi (alt)."""
    f, gs, cmap, upm, cap = font(ad)
    k = boy / cap
    harfler, x = [], 0.0
    for i, ch in enumerate(yazi):
        adv = gs[cmap[ord(ch)]].width * k
        if ch != ' ':
            g, _ = glif(ad, ch)
            harfler.append((affinity.scale(g, k, -k, origin=(0, 0)), x + adv / 2, adv))
        x += adv + takip
    toplam = x - takip
    out = []
    for g, orta, adv in harfler:
        g = affinity.translate(g, -adv / 2, 0)              # harf merkezi x=0, taban y=0
        s = orta - toplam / 2                                # yay boyunca konum
        if ust:
            aci = s / r                                      # rad, saat yonunde
            g = affinity.translate(g, 0, -r)                 # taban yaricapa
            g = affinity.rotate(g, math.degrees(aci), origin=(0, 0))
        else:
            aci = -s / r
            g = affinity.translate(g, 0, r + boy)            # harf ust cizgisi yaricapta
            g = affinity.rotate(g, math.degrees(aci), origin=(0, 0))
        out.append(affinity.translate(g, cx, cy))
    return unary_union(out)
