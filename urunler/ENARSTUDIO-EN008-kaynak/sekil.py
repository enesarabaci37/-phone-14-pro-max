"""EN-008 Nurse Valentine cizimleri (mm, y asagi). Tibbi haç/Kizilhac amblemi YOK (korumali isaret)."""
import math, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vektor'))
from vek import *

KIRMIZI, PEMBE, ACIK, SU, GRI, SARI, KOYU, BEYAZ = '#E63946', '#F25C8A', '#F9A8C9', '#2AA7A1', '#B8C2CC', '#F6B51E', '#2E1A2B', '#FFFFFF'
KALP_D = ('M50 92 C45 87 8 62 3 38 C-1 18 12 4 28 4 C39 4 46 10 50 18 C54 10 61 4 72 4 '
          'C88 4 101 18 97 38 C92 62 55 87 50 92Z')


def steteskop(w=80):
    """Kalp seklinde hortum + kulakliklar + gogus parcasi. Merkez kalbin ortasi. Sozluk doner."""
    s = w / 100
    hortum = cizgi(KALP_D, 6)
    kol = birles(cizgi('M50 20 C46 4 36 -6 30 -16', 5), cizgi('M50 20 C54 4 64 -6 70 -16', 5))
    uc = birles(daire(29, -18, 4.5), daire(71, -18, 4.5))
    sarkit = cizgi('M50 92 C50 100 58 106 66 106', 5)
    gogus = daire(76, 106, 11); ic = daire(76, 106, 6)
    d = dict(hortum=birles(hortum, sarkit), kol=kol, uc=uc, gogus=fark(gogus, ic), ic=ic)
    return {k: olcek(tasi(v, -50, -48), s) for k, v in d.items()}


def ekg(w=100, h=30, kal=4):
    """Kalp ritmi cizgisi, (0,0) sol uc, yatay."""
    s = w / 100
    pts = [(0, 0), (30, 0), (36, -0.33), (42, 0.4), (50, -1), (58, 0.73), (64, 0), (100, 0)]
    d = 'M' + ' L'.join(f'{x * s} {y * h}' for x, y in pts)
    return cizgi(d, kal, 'round')


def bone(w=80):
    """Hemsire sapkasi (haçsız): kavisli on yuz + kanat. Merkez (0,0)."""
    s = w / 100
    on = yol('M8 70 C10 40 22 22 50 18 C78 22 90 40 92 70 C70 62 30 62 8 70Z')
    bant = yol('M8 70 C30 62 70 62 92 70 L94 80 C70 72 30 72 6 80Z')
    return {k: olcek(tasi(v, -50, -50), s) for k, v in dict(on=on, bant=bant).items()}


def bant(L=80, H=26, aci=0):
    """Yara bandi: govde, orta ped, delikler. Merkez (0,0)."""
    gov = kare(-L / 2, -H / 2, L / 2, H / 2, H / 2)
    ped = kare(-L * 0.17, -H / 2 + 0.01, L * 0.17, H / 2 - 0.01)
    del_ = birles(*[daire(x, y, H * 0.06) for x in (-L * 0.36, -L * 0.27, L * 0.27, L * 0.36) for y in (-H * 0.2, H * 0.2)])
    d = dict(gov=fark(gov, ped, del_), ped=kesis(ped, gov), delik=del_)
    return {k: dondur(v, aci) for k, v in d.items()}


def siringa(L=110, H=22):
    """Yatay siringa, igne solda. Sozluk."""
    gov = kare(L * 0.2, -H / 2, L * 0.78, H / 2, 2.5)
    sivi = kare(L * 0.2 + 2.5, -H / 2 + 2.5, L * 0.55, H / 2 - 2.5, 1.5)
    kanat = kare(L * 0.78, -H * 0.85, L * 0.82, H * 0.85, 1.5)
    cubuk = kare(L * 0.82, -H * 0.16, L * 0.95, H * 0.16)
    tutamak = kare(L * 0.95, -H * 0.6, L, H * 0.6, 1.5)
    burun = cokgen([(L * 0.2, -H * 0.25), (L * 0.12, -H * 0.12), (L * 0.12, H * 0.12), (L * 0.2, H * 0.25)])
    igne = kare(0, -1.3, L * 0.12 + 0.5, 1.3, 1.2)
    olc = birles(*[kare(L * (0.3 + i * 0.08), -H / 2 + 0.01, L * (0.3 + i * 0.08) + 1.4, -H * 0.05) for i in range(6)])
    gov = fark(gov, sivi, olc)
    return dict(gov=gov, sivi=fark(sivi, olc), olc=kesis(olc, kare(L * 0.2, -H / 2, L * 0.78, H / 2)),
                kanat=kanat, cubuk=cubuk, tutamak=tutamak, burun=burun, igne=igne)


def pano(w=80):
    """Klips pano: tahta, kagit, klips. Merkez (0,0)."""
    h = w * 1.3
    tahta = kare(-w / 2, -h / 2, w / 2, h / 2, w * 0.07)
    kagit = kare(-w / 2 + w * 0.09, -h / 2 + w * 0.16, w / 2 - w * 0.09, h / 2 - w * 0.09, w * 0.03)
    klips = birles(kare(-w * 0.22, -h / 2 - w * 0.06, w * 0.22, -h / 2 + w * 0.12, w * 0.04),
                   kare(-w * 0.1, -h / 2 - w * 0.14, w * 0.1, -h / 2, w * 0.05))
    klips = fark(klips, daire(0, -h / 2 - w * 0.07, w * 0.035))
    return dict(tahta=fark(tahta, kagit), kagit=kagit, klips=klips)
