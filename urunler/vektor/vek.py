"""EnarStudio vektor kutuphanesi (skia-pathops).

Butun geometri gercek Bezier egrileriyle tutulur: yazilar fontun kendi egrileri (uharfbuzz ile dizilir,
kerning ve baglantili harfler dahil), sekiller SVG yol dizgileriyle cizilir. Birlesim / fark islemleri
pathops ile yapilir; egriler noktalara bolunmez, yeniden uydurulmaz. Birim mm, y asagi.
"""
import math, os
import pathops
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.svgLib.path import parse_path

KOK = os.path.dirname(os.path.abspath(__file__))
P = pathops.Path


# ------------------------------------------------------------------ temel
def bos():
    return P()


def yol(d):
    """SVG yol dizgisi -> Path (dolgu kurali nonzero, birlesimle temizlenir)."""
    p = P(); parse_path(d, p.getPen()); return temiz(p)


def temiz(p):
    q = P(); q.addPath(p); q.fillType = pathops.FillType.WINDING
    return pathops.simplify(q, fix_winding=True, keep_starting_points=False)


def birles(*ps):
    ps = [x for x in ps if x is not None]
    if not ps: return P()
    try:
        return pathops.op(_tek(ps[0]), _tek(ps[1:]) if len(ps) > 1 else P(), pathops.PathOp.UNION,
                          fix_winding=True, keep_starting_points=False)
    except pathops.PathOpsError:
        # sayisal sorun: parcalari tek tek birlestir (gerekirse mikroskobik kaydirma ile)
        out = temiz(ps[0])
        for x in ps[1:]:
            for e in (0, 1e-4, -2e-4, 3e-4):
                try:
                    out = pathops.op(out, temiz(tasi(x, e, e)), pathops.PathOp.UNION, fix_winding=True,
                                     keep_starting_points=False); break
                except pathops.PathOpsError:
                    continue
            else:
                raise
        return out


def _tek(ps):
    if isinstance(ps, P): return ps
    q = P()
    for x in ps: q.addPath(temiz(x))
    q.fillType = pathops.FillType.WINDING
    return temiz(q)


def _bos_mu(p, tol=0.05):
    if not len(list(p.segments)): return True
    x0, y0, x1, y1 = p.bounds
    return (x1 - x0) < tol or (y1 - y0) < tol


def fark(a, *bs):
    """a - bs. Skia nadiren teget sekillerde delik doldurabiliyor: sonuc a'nin disina tasarsa
    b mikroskobik kaydirilip tekrar denenir."""
    A, B = _tek(a), _tek(list(bs))
    for e in (0, 1e-4, -2e-4, 3e-4, -5e-4):
        Bk = tasi(B, e, -e) if e else B
        q = pathops.op(A, Bk, pathops.PathOp.DIFFERENCE, fix_winding=True, keep_starting_points=False)
        tas = pathops.op(q, A, pathops.PathOp.DIFFERENCE, fix_winding=True, keep_starting_points=False)
        if _bos_mu(tas):
            return q
    raise ValueError('fark: kararli sonuc bulunamadi')


def kesis(a, b):
    return pathops.op(_tek(a), _tek(b), pathops.PathOp.INTERSECTION, fix_winding=True, keep_starting_points=False)


def mat(p, a=1, b=0, c=0, d=1, e=0, f=0):
    """x' = a x + c y + e ; y' = b x + d y + f"""
    return p.transform(scaleX=a, skewY=b, skewX=c, scaleY=d, translateX=e, translateY=f)


def tasi(p, dx, dy): return mat(p, e=dx, f=dy)


def olcek(p, sx, sy=None, cx=0, cy=0):
    sy = sx if sy is None else sy
    return mat(p, sx, 0, 0, sy, cx - sx * cx, cy - sy * cy)


def dondur(p, deg, cx=0, cy=0):
    t = math.radians(deg); c, s = math.cos(t), math.sin(t)
    return mat(p, c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy)


def ayna_x(p, cx):
    return mat(p, -1, 0, 0, 1, 2 * cx, 0)


def kutu(p):
    x0, y0, x1, y1 = p.bounds; return x0, y0, x1, y1


def ortala(p, cx, cy):
    x0, y0, x1, y1 = p.bounds
    return tasi(p, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)


def genislik(p, w, cx=None, cy=None):
    x0, y0, x1, y1 = p.bounds; s = w / (x1 - x0)
    q = olcek(p, s)
    return ortala(q, cx, cy) if cx is not None else q


def yukseklik(p, h, cx=None, cy=None):
    x0, y0, x1, y1 = p.bounds; s = h / (y1 - y0)
    q = olcek(p, s)
    return ortala(q, cx, cy) if cx is not None else q


def sigdir(p, w, h, cx, cy):
    x0, y0, x1, y1 = p.bounds; s = min(w / (x1 - x0), h / (y1 - y0))
    return ortala(olcek(p, s), cx, cy)


def genislet(p, w, kose='round'):
    """Sekli her yonden w mm buyutur (yuvarlak koseli)."""
    s = P(); s.addPath(temiz(p))
    j = {'round': pathops.LineJoin.ROUND_JOIN, 'miter': pathops.LineJoin.MITER_JOIN}[kose]
    s.stroke(2 * w, pathops.LineCap.ROUND_CAP, j, 4); s.convertConicsToQuads(0.001)
    try:
        return birles(p, s)
    except pathops.PathOpsError:
        # konturlari tek tek genislet
        parca = []
        for kon in p.contours:
            q = P(); q.addPath(kon); q.stroke(2 * w, pathops.LineCap.ROUND_CAP, j, 4); q.convertConicsToQuads(0.001)
            parca += [kon, q]
        return birles(*parca)


def daralt(p, w):
    """Sekli w mm inceltir: kutunun disi genisletilip geri cikarilir."""
    x0, y0, x1, y1 = p.bounds
    cer = kare(x0 - 5 * w - 2, y0 - 5 * w - 2, x1 + 5 * w + 2, y1 + 5 * w + 2)
    dis = fark(cer, p)
    return fark(p, genislet(dis, w))


def cizgi(d, w, uc='round'):
    """Acik bir SVG yolunu w mm kalinliginda dolu sekle cevirir."""
    p = P(); parse_path(d, p.getPen())
    cap = {'round': pathops.LineCap.ROUND_CAP, 'butt': pathops.LineCap.BUTT_CAP, 'square': pathops.LineCap.SQUARE_CAP}[uc]
    p.stroke(w, cap, pathops.LineJoin.ROUND_JOIN, 4); p.convertConicsToQuads(0.001)
    return temiz(p)


def halka(p, w):
    """Seklin etrafinda w mm kalinliginda dis cerceve (sekil haric)."""
    return fark(genislet(p, w), p)


# ------------------------------------------------------------------ temel sekiller
K = 0.5522847498


def elips(cx, cy, rx, ry=None):
    ry = rx if ry is None else ry
    kx, ky = rx * K, ry * K
    return yol(f'M{cx+rx} {cy} C{cx+rx} {cy+ky} {cx+kx} {cy+ry} {cx} {cy+ry} C{cx-kx} {cy+ry} {cx-rx} {cy+ky} {cx-rx} {cy} '
               f'C{cx-rx} {cy-ky} {cx-kx} {cy-ry} {cx} {cy-ry} C{cx+kx} {cy-ry} {cx+rx} {cy-ky} {cx+rx} {cy}Z')


daire = elips


def kare(x0, y0, x1, y1, r=0):
    if r <= 0: return yol(f'M{x0} {y0}H{x1}V{y1}H{x0}Z')
    k = r * (1 - K)
    return yol(f'M{x0+r} {y0}H{x1-r}C{x1-k} {y0} {x1} {y0+k} {x1} {y0+r}V{y1-r}C{x1} {y1-k} {x1-k} {y1} {x1-r} {y1}'
               f'H{x0+r}C{x0+k} {y1} {x0} {y1-k} {x0} {y1-r}V{y0+r}C{x0} {y0+k} {x0+k} {y0} {x0+r} {y0}Z')


def cokgen(pts):
    return yol('M' + ' L'.join(f'{x} {y}' for x, y in pts) + 'Z')


def yildiz(cx, cy, R, r=None, n=5, aci=-90, yuvarlak=0):
    r = R * 0.45 if r is None else r
    pts = []
    for i in range(2 * n):
        t = math.radians(aci + i * 180 / n); q = R if i % 2 == 0 else r
        pts.append((cx + q * math.cos(t), cy + q * math.sin(t)))
    s = cokgen(pts)
    return daralt(genislet(s, yuvarlak), yuvarlak) if yuvarlak else s


def kalp(cx, cy, w):
    """Klasik dolgun kalp, genislik w, merkez (cx, cy)."""
    s = w / 100
    d = ('M50 92 C45 87 8 62 3 38 C-1 18 12 4 28 4 C39 4 46 10 50 18 C54 10 61 4 72 4 '
         'C88 4 101 18 97 38 C92 62 55 87 50 92Z')
    return ortala(olcek(yol(d), s), cx, cy)


def yay_noktasi(cx, cy, r, deg):
    t = math.radians(deg); return cx + r * math.cos(t), cy + r * math.sin(t)


# ------------------------------------------------------------------ yazi
_F = {}


def _font(ad):
    if ad not in _F:
        yolu = os.path.join(KOK, 'font', ad + '.ttf')
        tt = TTFont(yolu)
        blob = hb.Blob.from_file_path(yolu); face = hb.Face(blob); fnt = hb.Font(face)
        cap = getattr(tt['OS/2'], 'sCapHeight', 0) or 0
        if cap <= 0:
            gs = tt.getGlyphSet(); from fontTools.pens.boundsPen import BoundsPen
            bp = BoundsPen(gs); gs[tt.getBestCmap()[ord('H')]].draw(bp); cap = bp.bounds[3]
        _F[ad] = (tt, tt.getGlyphSet(), fnt, tt['head'].unitsPerEm, cap)
    return _F[ad]


def _glif(ad, gname):
    tt, gs, *_ = _font(ad)
    p = P(); gs[gname].draw(p.getPen(glyphSet=gs)); return p


def satir(ad, yazi, boy, takip=0.0, ozellik=None):
    """Tek satir yazi. boy = buyuk harf yuksekligi (mm). Taban cizgisi y=0, x=0'dan baslar, y asagi.
    takip: harf arasi ek bosluk (mm). Fontun kerning ve baglantilari (liga/calt) uygulanir."""
    tt, gs, fnt, upm, cap = _font(ad)
    buf = hb.Buffer(); buf.add_str(yazi); buf.guess_segment_properties()
    hb.shape(fnt, buf, ozellik or {'kern': True, 'liga': True, 'calt': True})
    k = boy / cap
    order = tt.getGlyphOrder()
    out = P(); x = 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        g = _glif(ad, order[info.codepoint])
        if len(list(g.segments)):
            out.addPath(mat(g, k, 0, 0, -k, x + pos.x_offset * k, -pos.y_offset * k))
        x += pos.x_advance * k + takip
    out.fillType = pathops.FillType.WINDING
    return temiz(out)


def yazi(ad, yazi_, boy, cx, cy, takip=0.0, gen=None, yuk=None):
    """Satiri ortalar. gen/yuk verilirse o kutuya sigdirilir (oran korunur)."""
    p = satir(ad, yazi_, boy, takip)
    if gen or yuk:
        x0, y0, x1, y1 = p.bounds
        s = min((gen or 1e9) / (x1 - x0), (yuk or 1e9) / (y1 - y0)); p = olcek(p, s)
    return ortala(p, cx, cy)


def yay_yazi(ad, yazi_, boy, cx, cy, r, ust=True, takip=0.0):
    """Daire yayina yazi. ust=True: yazi yayin ustunde (taban yaricapta), False: alt yayda okunur sekilde
    (harf ust cizgisi yaricapta)."""
    tt, gs, fnt, upm, cap = _font(ad)
    buf = hb.Buffer(); buf.add_str(yazi_); buf.guess_segment_properties()
    hb.shape(fnt, buf, {'kern': True, 'liga': True})
    k = boy / cap; order = tt.getGlyphOrder()
    harf, x = [], 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        adv = pos.x_advance * k
        g = _glif(ad, order[info.codepoint])
        if len(list(g.segments)): harf.append((g, x + adv / 2, adv))
        x += adv + takip
    toplam = x - takip; out = P()
    for g, orta, adv in harf:
        g = mat(g, k, 0, 0, -k, -adv / 2, 0)               # harf ortasi x=0, taban y=0
        s = orta - toplam / 2
        if ust:
            g = tasi(g, 0, -r); g = dondur(g, math.degrees(s / r))
        else:
            g = tasi(g, 0, r + boy); g = dondur(g, -math.degrees(s / r))
        out.addPath(tasi(g, cx, cy))
    out.fillType = pathops.FillType.WINDING
    return temiz(out)


def bukum(p, egrilik, cx=None):
    """Yaziyi yay seklinde buker (ust kemer). egrilik>0: ortasi yukari. Noktalar egrilerle birlikte
    tasinir (kontrol noktalari dahil), yazi kucuk egrilikte bozulmaz."""
    x0, y0, x1, y1 = p.bounds
    cx = (x0 + x1) / 2 if cx is None else cx
    hw = (x1 - x0) / 2
    def f(x, y):
        u = (x - cx) / hw
        return x, y - egrilik * (1 - u * u)
    return _nokta_donustur(p, f)


def _nokta_donustur(p, f):
    q = P(); pen = q.getPen()
    for verb, pts in p.segments:
        if verb == 'moveTo': pen.moveTo(f(*pts[0]))
        elif verb == 'lineTo': pen.lineTo(f(*pts[0]))
        elif verb == 'curveTo': pen.curveTo(*[f(*a) for a in pts])
        elif verb == 'qCurveTo': pen.qCurveTo(*[f(*a) for a in pts])
        elif verb == 'closePath': pen.closePath()
        elif verb == 'endPath': pen.endPath()
    return temiz(q)


# ------------------------------------------------------------------ tasarim katmanlari
class Tasarim:
    """Renk katmanlari. Ekleme sirasi = alttan uste. Sonradan eklenen katmanlar alttakilerden oyulur
    (katmanlar ust uste binmez: tek renk kesimde birlestirilir, baskida bosluksuz durur)."""
    def __init__(self, ad, w, h):
        self.ad, self.w, self.h, self.k = ad, w, h, []

    def ekle(self, renk, p, ad=None):
        self.k.append([renk, p, ad or renk])
        return self

    def katmanlar(self):
        out, ust = [], P()
        for renk, p, ad in reversed(self.k):
            q = fark(p, ust) if len(list(ust.segments)) else temiz(p)
            ust = birles(ust, p)
            out.append((ad, renk, q))
        out.reverse()
        # ayni renkteki katmanlari birlestir
        sira, d = [], {}
        for ad, renk, q in out:
            if renk in d: d[renk][2] = birles(d[renk][2], q)
            else: d[renk] = [ad, renk, q]; sira.append(renk)
        return [tuple(d[r]) for r in sira if len(list(d[r][2].segments))]

    def tek(self):
        return birles(*[p for _, p, _ in self.k])
