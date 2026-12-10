"""EN-006 100 Days of School cizimleri (mm, y asagi)."""
import math, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vektor'))
from vek import *

KIRMIZI, MAVI, SARI, YESIL, PEMBE, KOYU, TEN, BEYAZ = '#E63946', '#1F6FD1', '#F6B51E', '#2BA84A', '#EF5DA8', '#1B2440', '#F4CF9A', '#FFFFFF'


def kalem(L=120, H=18):
    """Yatay kursun kalem, sol uc sivri. Dondurulen parcalar sozluk."""
    r = H / 2
    uc = yol(f'M0 {r} L{H*1.5} 0 L{H*1.5} {H}Z')
    kursun = yol(f'M0 {r} L{H*0.5} {r - H*0.17} L{H*0.5} {r + H*0.17}Z')
    tahta = fark(uc, kursun)
    govde = kare(H * 1.5, 0, L - H * 1.6, H)
    seritler = birles(kare(H * 1.5, H / 3 - 0.5, L - H * 1.6, H / 3 + 0.5), kare(H * 1.5, 2 * H / 3 - 0.5, L - H * 1.6, 2 * H / 3 + 0.5))
    halka = kare(L - H * 1.6, -0.6, L - H * 0.9, H + 0.6, 1)
    silgi = kare(L - H * 0.9, 0, L, H, r * 0.7)
    return dict(kursun=kursun, tahta=tahta, govde=fark(govde, seritler), serit=seritler, halka=halka, silgi=silgi)


def elma(w=60):
    s = w / 100
    g = yol('M50 26 C40 16 22 14 12 26 C0 40 2 66 14 82 C24 96 38 100 50 92 C62 100 76 96 86 82 '
            'C98 66 100 40 88 26 C78 14 60 16 50 26Z')
    sap = cizgi('M50 28 C50 18 52 10 56 4', 5)
    yaprak = yol('M56 12 C62 2 76 0 84 4 C78 14 66 18 56 12Z')
    parlak = cizgi('M26 40 C22 46 21 54 23 60', 4.5)
    return {k: olcek(v, s) for k, v in dict(govde=fark(g, parlak), sap=sap, yaprak=yaprak).items()}


def gozluk(r=20, kal=4.5, ara=8):
    """Iki yuvarlak cerceve + kopru + saplar. Merkezler (0,0) ve (2r+ara, 0)."""
    c1, c2 = daire(0, 0, r), daire(2 * r + ara, 0, r)
    cerceve = birles(fark(c1, daire(0, 0, r - kal)), fark(c2, daire(2 * r + ara, 0, r - kal)))
    kopru = cizgi(f'M{r - kal/2} {-r*0.25} C{r + ara*0.3} {-r*0.55} {r + ara*0.7} {-r*0.55} {r + ara + kal/2} {-r*0.25}', kal * 0.8)
    sap = birles(cizgi(f'M{-r + 0.5} {-r*0.3} L{-r - ara*0.9} {-r*0.55}', kal * 0.8),
                 cizgi(f'M{3*r + ara - 0.5} {-r*0.3} L{3*r + ara*1.9} {-r*0.55}', kal * 0.8))
    cam = birles(daire(0, 0, r - kal), daire(2 * r + ara, 0, r - kal))
    return birles(cerceve, kopru, sap), cam


def gunes(r=20, n=12, uz=0.45):
    """Daire + yuvarlatilmis ucgen isinlar (aralikli)."""
    gov = daire(0, 0, r)
    isin = []
    for i in range(n):
        a = 2 * math.pi * i / n; b = math.pi / n * 0.55
        p1 = (math.cos(a - b) * (r + r * 0.12), math.sin(a - b) * (r + r * 0.12))
        p2 = (math.cos(a) * (r * (1 + uz + 0.12)), math.sin(a) * (r * (1 + uz + 0.12)))
        p3 = (math.cos(a + b) * (r + r * 0.12), math.sin(a + b) * (r + r * 0.12))
        isin.append(cokgen([p1, p2, p3]))
    return gov, birles(*isin)


def donut(r=20):
    hamur = fark(daire(0, 0, r), daire(0, 0, r * 0.32))
    # dalgali krema
    pts = []
    for i in range(73):
        a = 2 * math.pi * i / 72; q = r * (0.86 + 0.06 * math.sin(a * 7))
        pts.append((q * math.cos(a), q * math.sin(a)))
    krema = fark(cokgen(pts[:-1]), daire(0, 0, r * 0.42))
    serpme = []
    for i in range(14):
        a = 2 * math.pi * i / 14 + 0.2; q = r * (0.55 + 0.17 * (i % 2))
        x, y = q * math.cos(a), q * math.sin(a); d = 30 + 47 * i
        serpme.append(dondur(kare(x - r * 0.09, y - r * 0.035, x + r * 0.09, y + r * 0.035, r * 0.035), d, x, y))
    return hamur, krema, birles(*serpme)


def gokkusagi(R=50, bant=9):
    out = []
    for i in range(4):
        r1, r2 = R - i * bant, R - (i + 1) * bant
        p = fark(daire(0, 0, r1), daire(0, 0, r2))
        out.append(kesis(p, kare(-R - 1, -R - 1, R + 1, 0)))
    bulut = lambda cx: birles(daire(cx - 7, -1, 7), daire(cx + 2, -5, 9), daire(cx + 10, 0, 6.5), kare(cx - 14, -1, cx + 16.5, 6.5, 3.2))
    return out, birles(bulut(-R + bant * 2 - 2), bulut(R - bant * 2 + 2 - 4))


def kitaplar(w=80):
    k = []
    for i, (dx, ww, h) in enumerate([(0, 1.0, 16), (5, 0.88, 14), (-3, 0.94, 15)]):
        y = -i * 16
        k.append((kare(-w * ww / 2 + dx, y - h, w * ww / 2 + dx, y, 3),
                  birles(kare(w * ww / 2 + dx - 12, y - h + 3, w * ww / 2 + dx - 9, y - 3), kare(-w * ww / 2 + dx + 9, y - h + 3, -w * ww / 2 + dx + 12, y - 3))))
    return k


def simsek(h=40):
    s = h / 100
    return olcek(yol('M58 0 L18 56 L44 56 L34 100 L82 38 L56 38 L70 0Z'), s)
