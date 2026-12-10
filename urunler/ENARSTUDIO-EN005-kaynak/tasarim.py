"""EN-005 Mardi Gras SVG Bundle: 12 tisort tasarimi + 6 clipart. Her biri Tasarim (renk katmanlari)."""
from sekil import *

KAL = 1.6     # koyu dis kontur kalinligi (cizim olceginde)


def kontur(t, p, renk, k=KAL):
    t.ekle(KOYU, genislet(p, k)); t.ekle(renk, p); return t


def satirlar(parcalar, cx=100, y0=0, ara=6):
    """parcalar: Path listesi. Ust uste ortalar, aralarina `ara` mm bosluk. Yeni listeyi dondurur."""
    out, y = [], y0
    for p in parcalar:
        x0, a, x1, b = p.bounds
        out.append(tasi(p, cx - (x0 + x1) / 2, y - a)); y += (b - a) + ara
    return out


def fleur_t(t, cx, cy, w, k=KAL):
    f = fleur(); s = w / 100
    parca = {a: ortala_g(olcek(p, s), cx, cy, s) for a, p in f.items()}
    t.ekle(KOYU, genislet(birles(*parca.values()), k))
    t.ekle(MOR, parca['orta']); t.ekle(YESIL, parca['yan']); t.ekle(ALTIN, parca['kusak']); t.ekle(MOR, parca['alt'])
    return birles(*parca.values())


def ortala_g(p, cx, cy, s):
    """Fleur parcalarini ortak merkezle tasir (kutu 100 x 98)."""
    return tasi(p, cx - 50 * s, cy - 49 * s)


def boncuk_t(t, x0, x1, y, sarkma, r):
    bs = boncuk_dizi(x0, x1, y, sarkma, r)
    t.ekle(KOYU, genislet(birles(*bs), KAL * 0.8))
    for i, b in enumerate(bs): t.ekle([MOR, YESIL, ALTIN][i % 3], b)


def maske_t(t, cx, cy, w, tuyler=True):
    m, g = maske(); s = w / 120
    if tuyler:
        tt = [tuy(55, 15, a, 36 + i * 6 + 6 * 0, 8) for i, a in enumerate([-28, 0, 28])]
        tt = [tasi(olcek(x, s), cx - 60 * s, cy - 23 * s) for x in tt]
        t.ekle(KOYU, genislet(birles(*tt), KAL))
        for x, c in zip(tt, [YESIL, MOR, ALTIN]): t.ekle(c, x)
    m = tasi(olcek(m, s), cx - 60 * s, cy - 23 * s)
    t.ekle(KOYU, genislet(m, KAL)); t.ekle(MOR, m)
    return m


def tac_t(t, cx, cy, w):
    a, b, c = tac(w); x0, y0, x1, y1 = birles(a, b).bounds
    d = lambda p: tasi(p, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2)
    a, b, c = d(a), d(b), d(c)
    t.ekle(KOYU, genislet(birles(a, b), KAL)); t.ekle(ALTIN, a); t.ekle(MOR, b); t.ekle(YESIL, c)


def soytari_t(t, cx, cy, w):
    s1, s2, s3, z, bn = soytari(); s = w / 106
    d = lambda p: tasi(olcek(p, s), cx - 50 * s, cy - 41 * s)
    s1, s2, s3, bn = d(s1), d(s2), d(s3), d(bn); z = [d(x) for x in z]
    t.ekle(KOYU, genislet(birles(s1, s2, s3, bn, *z), KAL))
    t.ekle(MOR, s1); t.ekle(MOR, s3); t.ekle(YESIL, s2)
    for x in z: t.ekle(ALTIN, x)
    x0, y0, x1, y1 = bn.bounds
    ha, hb = harlequin(x0, y0, x1, y1, 6, 0, 0)
    t.ekle(ALTIN, bn); t.ekle(MOR, kesis(ha, bn)); t.ekle(YESIL, kesis(hb, bn))


def harlequin_yazi(t, p, k=KAL):
    """Yazinin icini 3 renk elmas desenle doldurur."""
    x0, y0, x1, y1 = p.bounds; h = y1 - y0; w = h * 0.55
    n = int((x1 - x0) / w) + 3
    renk = [MOR, YESIL, ALTIN]; gr = {c: [] for c in renk}
    for j in range(-1, 3):
        for i in range(-1, n):
            cx = x0 + i * w + (w / 2 if j % 2 else 0); cy = y0 + j * h / 2
            e = cokgen([(cx, cy - h / 2), (cx + w / 2, cy), (cx, cy + h / 2), (cx - w / 2, cy)])
            gr[renk[(i + j) % 3]].append(e)
    t.ekle(KOYU, genislet(p, k))
    for c in renk: t.ekle(c, kesis(birles(*gr[c]), p))


def yanyildiz(t, y, R, ara, k=KAL):
    x0, y0, x1, y1 = y.bounds; cy = (y0 + y1) / 2
    for x in (x0 - ara - R, x1 + ara + R): kontur(t, ortala(yildiz(0, 0, R, R * 0.43, 4, -90), x, cy), ALTIN, k)


# ------------------------------------------------------------------ 12 tisort tasarimi
def d01():
    t = Tasarim('Mardi-Gras-Fleur', 0, 0)
    y = yazi('Shrikhand-Regular', 'Mardi Gras', 30, 100, 96)
    fleur_t(t, 100, 32, 64)
    kontur(t, y, ALTIN, 2.0)
    boncuk_t(t, 36, 164, 122, 16, 3.2)
    return t


def d02():
    t = Tasarim('Let-The-Good-Times-Roll', 0, 0)
    a, b, c = satirlar([satir('Pacifico-Regular', 'Let the', 16),
                        satir('AbrilFatface-Regular', 'GOOD TIMES', 26, 0.6),
                        satir('Pacifico-Regular', 'Roll', 22)], 100, 62, 8)
    maske_t(t, 100, 26, 96)
    kontur(t, a, YESIL); kontur(t, b, MOR); kontur(t, c, ALTIN)
    return t


def d03():
    t = Tasarim('Mardi-Gras-Mask', 0, 0)
    ust = yay_yazi('AbrilFatface-Regular', 'MARDI GRAS', 17, 100, 150, 118, True, 1.6)
    kontur(t, ust, MOR)
    maske_t(t, 100, 112, 112)
    alt = yazi('Pacifico-Regular', 'Celebrate', 20, 100, 160)
    kontur(t, alt, ALTIN)
    return t


def d04():
    t = Tasarim('Fleur-De-Lis-Mardi-Gras', 0, 0)
    fleur_t(t, 100, 55, 92)
    y = yazi('BebasNeue-Regular', 'MARDI GRAS', 16, 100, 118, 3.2)
    kontur(t, y, MOR)
    yanyildiz(t, y, 4.5, 6)
    return t


def d05():
    t = Tasarim('Fat-Tuesday-Crown', 0, 0)
    tac_t(t, 100, 26, 56)
    a, b = satirlar([satir('Shrikhand-Regular', 'Fat', 30), satir('Pacifico-Regular', 'Tuesday', 24)], 100, 58, 0)
    b = tasi(b, 0, -2)
    kontur(t, birles(a), MOR, 2); kontur(t, b, YESIL, 2)
    return t


def d06(kelime='MAMA', ad='Mardi-Gras-Mama'):
    t = Tasarim(ad, 0, 0)
    ust = yazi('Pacifico-Regular', 'Mardi Gras', 22, 100, 30)
    alt = yazi('AlfaSlabOne-Regular', kelime, 34, 100, 72, 2)
    harlequin_yazi(t, alt, 2.2)
    kontur(t, ust, MOR, 1.8)
    return t


def d07():
    return d06('MINI', 'Mardi-Gras-Mini')


def d08():
    t = Tasarim('Throw-Me-Something-Mister', 0, 0)
    a, b, c = satirlar([satir('Lobster-Regular', 'Throw me', 18),
                        satir('Anton-Regular', 'SOMETHING', 26, 1.2),
                        satir('Lobster-Regular', 'Mister', 22)], 100, 20, 6)
    kontur(t, a, YESIL); kontur(t, b, MOR); kontur(t, c, ALTIN)
    x0, y0, x1, y1 = c.bounds
    boncuk_t(t, 46, 154, y1 + 4, 16, 2.4)
    return t


def d09():
    t = Tasarim('Laissez-Les-Bons-Temps-Rouler', 0, 0)
    cx, cy, R = 100, 100, 62
    dis = fark(daire(cx, cy, R), daire(cx, cy, R - 3))
    ic = fark(daire(cx, cy, R - 18), daire(cx, cy, R - 20.5))
    t.ekle(MOR, dis); t.ekle(YESIL, ic)
    u = yay_yazi('AlfaSlabOne-Regular', 'LAISSEZ LES BONS', 7.6, cx, cy, R - 13.4, True, 0.9)
    a = yay_yazi('AlfaSlabOne-Regular', 'TEMPS ROULER', 7.6, cx, cy, R - 16.4, False, 1.3)
    t.ekle(MOR, u); t.ekle(MOR, a)
    for deg in (180, 0):
        x, y = yay_noktasi(cx, cy, R - 9.5, deg); t.ekle(ALTIN, ortala(yildiz(0, 0, 3.6, 1.6, 5, -90), x, y))
    fleur_t(t, cx, cy + 1, 64)
    return t


def d10():
    t = Tasarim('Mardi-Gras-Vibes-Jester', 0, 0)
    soytari_t(t, 100, 20, 84)
    a = yazi('Shrikhand-Regular', 'Mardi Gras', 24, 100, 84)
    b = yazi('Pacifico-Regular', 'vibes', 26, 100, 112)
    kontur(t, a, MOR, 1.8); kontur(t, b, ALTIN, 1.8)
    return t


def d11():
    t = Tasarim('King-Cake-Season', 0, 0)
    tac_t(t, 100, 16, 46)
    a = yazi('Shrikhand-Regular', 'King Cake', 26, 100, 64)
    b = yazi('BebasNeue-Regular', 'SEASON', 15, 100, 97, 5)
    kontur(t, a, MOR, 1.8); kontur(t, b, YESIL, 1.5)
    yanyildiz(t, b, 4.2, 6, 1.2)
    return t


def d12():
    t = Tasarim('Happy-Mardi-Gras', 0, 0)
    a = yazi('Pacifico-Regular', 'Happy', 20, 100, 16)
    b = yazi('AlfaSlabOne-Regular', 'MARDI GRAS', 24, 100, 60, 1)
    x0, y0, x1, y1 = b.bounds
    ha, hb = harlequin(x0, y1 + 5, x1, y1 + 15, 11, 0, 0)
    t.ekle(KOYU, genislet(birles(ha, hb), 1.2)); t.ekle(YESIL, ha); t.ekle(ALTIN, hb)
    kontur(t, a, YESIL, 1.6); kontur(t, b, MOR, 1.8)
    return t


# ------------------------------------------------------------------ 6 clipart
def c01():
    t = Tasarim('Clipart-Fleur-De-Lis', 0, 0); fleur_t(t, 100, 100, 100); return t


def c02():
    t = Tasarim('Clipart-Feather-Mask', 0, 0); maske_t(t, 100, 100, 120); return t


def c03():
    t = Tasarim('Clipart-Crown', 0, 0); tac_t(t, 100, 100, 100); return t


def c04():
    t = Tasarim('Clipart-Bead-Necklace', 0, 0)
    r, R = 3.2, 50; n = int(2 * math.pi * R / (2 * r * 0.85))
    mk = [(100 + R * math.cos(2 * math.pi * i / n), 100 + R * math.sin(2 * math.pi * i / n)) for i in range(n)]
    bs = [daire(x, y, r) for x, y in mk]
    t.ekle(KOYU, birles(*[daire(x, y, r + 1.2) for x, y in mk]))
    for i, b in enumerate(bs): t.ekle([MOR, YESIL, ALTIN][i % 3], b)
    return t


def c05():
    t = Tasarim('Clipart-Jester-Hat', 0, 0); soytari_t(t, 100, 100, 100); return t


def c06():
    t = Tasarim('Clipart-Feathers', 0, 0)
    tt = [tuy(70, 18, a, 100 + dx, 120) for a, dx in [(-26, -6), (0, 0), (26, 6)]]
    t.ekle(KOYU, genislet(birles(*tt), 1.4))
    for x, c in zip(tt, [YESIL, MOR, ALTIN]): t.ekle(c, x)
    return t


TASARIMLAR = [
    ('01', 'Mardi Gras Fleur', d01), ('02', 'Let the Good Times Roll', d02), ('03', 'Mardi Gras Mask', d03),
    ('04', 'Fleur de Lis', d04), ('05', 'Fat Tuesday Crown', d05), ('06', 'Mardi Gras Mama', d06),
    ('07', 'Mardi Gras Mini', d07), ('08', 'Throw Me Something Mister', d08), ('09', 'Laissez Les Bons Temps Rouler', d09),
    ('10', 'Mardi Gras Vibes', d10), ('11', 'King Cake Season', d11), ('12', 'Happy Mardi Gras', d12),
    ('13', 'Clipart Fleur de Lis', c01), ('14', 'Clipart Feather Mask', c02), ('15', 'Clipart Crown', c03),
    ('16', 'Clipart Bead Necklace', c04), ('17', 'Clipart Jester Hat', c05), ('18', 'Clipart Feathers', c06),
]
