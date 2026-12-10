"""EN-005 Mardi Gras cizimleri (mm, y asagi). Hepsi SVG yol dizgisi + pathops."""
import math, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vektor'))
from vek import *

MOR, YESIL, ALTIN, KOYU = '#5B2A86', '#1E8A44', '#E3A72F', '#2B1640'


def simetrik(d_sag, cx=50):
    """Sag yarim (x>=cx) cizilir, aynasi ile birlestirilir."""
    p = yol(d_sag); return birles(p, ayna_x(p, cx))


def fleur():
    """Fleur de lis, 100 x ~104 kutu. Dondurulen parcalar: orta yaprak, 2 yan yaprak, kusak, alt sap + 2 kivrim."""
    orta = yol('M50 0 C57 10 66 22 66 38 C66 50 60 58 56 66 L44 66 C40 58 34 50 34 38 C34 22 43 10 50 0Z')
    yan = yol('M54 66 C56 50 66 34 80 30 C92 27 101 35 99 47 C98 56 90 61 84 57 '
              'C90 55 92 47 87 43 C80 38 70 48 64 66Z')
    kusak = kare(27, 63, 73, 72, 2.5)
    sap = yol('M45 72 L55 72 L53.5 90 L50 98 L46.5 90Z')
    kivrim = yol('M55 72 C63 73 71 78 73 86 C74.5 92 70 96 65.5 94 C68.5 91 68 85 63 81 C60 79 57.5 77 55 77Z')
    return {'orta': orta, 'yan': birles(yan, ayna_x(yan, 50)), 'kusak': kusak,
            'alt': birles(sap, kivrim, ayna_x(kivrim, 50))}


def maske():
    """Venedik tipi goz maskesi, 120 genislik."""
    sag = yol('M60 16 C66 8 80 4 96 6 C106 7 114 4 118 0 C120 14 117 26 108 33 C99 40 85 42 74 38 '
              'C67 35 63 33 60 36Z')
    govde = birles(sag, ayna_x(sag, 60))
    goz = yol('M67 22 C73 15 87 15 95 22 C88 30 74 30 67 22Z')
    gozler = birles(goz, ayna_x(goz, 60))
    return fark(govde, gozler), gozler


def tuy(L=60, W=14, aci=0, x=0, y=0):
    """Tuy: uzun badem + ortada ince sap boslugu."""
    t = yol(f'M0 0 C{W*0.6} {-L*0.25} {W*0.55} {-L*0.75} 0 {-L} C{-W*0.55} {-L*0.75} {-W*0.6} {-L*0.25} 0 0Z')
    sap = cizgi(f'M0 {L*0.02} L0 {-L*0.82}', 1.1, 'round')
    t = fark(t, sap)
    return tasi(dondur(t, aci), x, y)


def tac(w=100):
    """5 uclu tac + boncuklar, kusakta 3 elmas oyuk."""
    s = w / 100
    g = yol('M8 70 L4 26 L27 46 L50 10 L73 46 L96 26 L92 70Z')
    bon = birles(*[daire(x, y, 5.5) for x, y in [(4, 23), (50, 7), (96, 23)]])
    kus = kare(6, 68, 94, 84, 3)
    elmas = birles(*[cokgen([(x, 71.5), (x + 5, 76), (x, 80.5), (x - 5, 76)]) for x in (30, 50, 70)])
    return olcek(birles(g, bon), s), olcek(fark(kus, elmas), s), olcek(elmas, s)


def boncuk_dizi(x0, x1, y, sarkma, r, renkler=None, adim=0.86):
    """Iki nokta arasinda sarkan boncuk dizisi. Boncuklar birbirine hafif biner (tek parca)."""
    pts = []
    n = int(((x1 - x0) * 1.15) / (2 * r * adim))
    for i in range(n + 1):
        t = i / n; x = x0 + (x1 - x0) * t
        pts.append((x, y + sarkma * 4 * t * (1 - t)))
    # yay boyunca esit aralik
    L = [0]
    for i in range(1, len(pts)): L.append(L[-1] + math.dist(pts[i - 1], pts[i]))
    m = int(L[-1] / (2 * r * adim)); out = []
    for j in range(m + 1):
        s = L[-1] * j / m
        i = max(k for k in range(len(L)) if L[k] <= s) if s < L[-1] else len(L) - 2
        i = min(i, len(L) - 2); u = (s - L[i]) / (L[i + 1] - L[i])
        out.append(daire(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, r))
    return out


def soytari():
    """Soytari sapkasi: 3 sarkik uc + zil, alt bant."""
    sol = yol('M25 68 C23 48 16 35 3 31 C15 23 31 27 41 40 C45 50 46 60 46 68Z')
    orta = yol('M37 68 C35 44 41 22 50 4 C59 22 65 44 63 68Z')
    sag = ayna_x(sol, 50)
    ziller = [daire(2, 30, 5.5), daire(50, 4, 5.5), daire(98, 30, 5.5)]
    bant = kare(24, 66, 76, 80, 4)
    return sol, orta, sag, ziller, bant


def harlequin(x0, y0, x1, y1, n, renk_a, renk_b):
    """Elmas desen bandi: n elmas, iki renk donusumlu. (Elmaslar birbirine degmez, 0.8 mm aralik.)"""
    w = (x1 - x0) / n; h = y1 - y0; a, b = [], []
    for i in range(n):
        cx = x0 + w * (i + 0.5); e = cokgen([(cx, y0), (cx + w / 2 - 0.4, y0 + h / 2), (cx, y1), (cx - w / 2 + 0.4, y0 + h / 2)])
        (a if i % 2 == 0 else b).append(e)
    return birles(*a), birles(*b)
