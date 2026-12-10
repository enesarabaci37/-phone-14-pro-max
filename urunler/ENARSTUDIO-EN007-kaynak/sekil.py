"""EN-007 Teacher Valentine cizimleri (mm, y asagi)."""
import math, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vektor'))
from vek import *

KIRMIZI, MAVI, SARI, YESIL, PEMBE, KOYU, TEN, BEYAZ = '#E63946', '#1F6FD1', '#F6B51E', '#2BA84A', '#F25C8A', '#2E1A2B', '#F4CF9A', '#FFFFFF'
ACIK = '#F9A8C9'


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


def kitaplar(w=80):
    k = []
    for i, (dx, ww, h) in enumerate([(0, 1.0, 16), (5, 0.88, 14), (-3, 0.94, 15)]):
        y = -i * 16
        k.append((kare(-w * ww / 2 + dx, y - h, w * ww / 2 + dx, y, 3),
                  birles(kare(w * ww / 2 + dx - 12, y - h + 3, w * ww / 2 + dx - 9, y - 3), kare(-w * ww / 2 + dx + 9, y - h + 3, -w * ww / 2 + dx + 12, y - 3))))
    return k




def zarf(w=80):
    """Mektup zarfi: govde, kapak cizgileri. Merkez (0,0)."""
    h = w * 0.66
    gov = kare(-w / 2, -h / 2, w / 2, h / 2, w * 0.06)
    kapak = cizgi(f'M{-w/2 + w*0.06} {-h/2 + w*0.05} L0 {h*0.08} L{w/2 - w*0.06} {-h/2 + w*0.05}', w * 0.035)
    alt = birles(cizgi(f'M{-w/2 + w*0.05} {h/2 - w*0.05} L{-w*0.12} {-h*0.02}', w * 0.03),
                 cizgi(f'M{w/2 - w*0.05} {h/2 - w*0.05} L{w*0.12} {-h*0.02}', w * 0.03))
    return gov, birles(kapak, alt)


def kalp_elma(w=60):
    """Kalp seklinde elma + sap + yaprak, merkez (0,0)."""
    g = kalp(0, 0, w)
    sap = cizgi(f'M0 {-w*0.3} C0 {-w*0.42} {w*0.03} {-w*0.52} {w*0.08} {-w*0.58}', w * 0.07)
    s = w / 100
    yaprak = tasi(olcek(yol('M0 0 C6 -10 20 -12 28 -8 C22 2 10 6 0 0Z'), s * 1.1), w * 0.07, -w * 0.52)
    return g, sap, yaprak
