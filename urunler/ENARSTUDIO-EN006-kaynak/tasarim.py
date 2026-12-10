"""EN-006 100 Days of School SVG Bundle: 12 tisort tasarimi + 6 clipart."""
from sekil import *

KAL = 1.8
RENK4 = [KIRMIZI, MAVI, SARI, YESIL]


def kontur(t, p, renk, k=KAL):
    t.ekle(KOYU, genislet(p, k)); t.ekle(renk, p); return t


def satirlar(parcalar, cx=100, y0=0, ara=6):
    out, y = [], y0
    for p in parcalar:
        x0, a, x1, b = p.bounds
        out.append(tasi(p, cx - (x0 + x1) / 2, y - a)); y += (b - a) + ara
    return out


def renkli_harf(t, ad, metin, boy, cx, cy, renkler=RENK4, takip=0, k=KAL):
    """Her harf ayri renk (anaokulu stili)."""
    p = yazi(ad, metin, boy, cx, cy, takip)
    t.ekle(KOYU, genislet(p, k))
    # harfleri tek tek bul: ayni satiri harf harf yeniden dizip renklendir
    x0 = p.bounds[0]; tam = satir(ad, metin, boy, takip); dx = x0 - tam.bounds[0]
    dy = (p.bounds[1] + p.bounds[3]) / 2 - (tam.bounds[1] + tam.bounds[3]) / 2
    i = 0; xx = 0
    for j, ch in enumerate(metin):
        on = satir(ad, metin[:j + 1], boy, takip)
        if ch != ' ':
            onceki = satir(ad, metin[:j], boy, takip) if j else P()
            harf = fark(on, onceki) if len(list(onceki.segments)) else on
            t.ekle(renkler[i % len(renkler)], tasi(harf, dx, dy)); i += 1
    return p


def yuz(t, cx, cy, h, sifir, renk_bir=KIRMIZI, font='TitanOne-Regular'):
    """'1' + iki sifir yerine sifir(cx, cy, h) fonksiyonunun cizdigi sekiller. Genisligi dondurur."""
    bir = satir(font, '1', h)
    bw = bir.bounds[2] - bir.bounds[0]
    o_w = h * 0.92; ara = h * 0.12
    toplam = bw + 2 * o_w + 2 * ara
    x = cx - toplam / 2
    bir = tasi(bir, x - bir.bounds[0], cy - (bir.bounds[1] + bir.bounds[3]) / 2)
    kontur(t, bir, renk_bir)
    for i in range(2):
        ox = x + bw + ara + o_w / 2 + i * (o_w + ara)
        sifir(t, ox, cy, o_w, i)
    return toplam


def yuz_yazi(t, cx, cy, h, renk=KIRMIZI, font='TitanOne-Regular'):
    p = yazi(font, '100', h, cx, cy, 1.0); kontur(t, p, renk); return p


def kalem_t(t, cx, cy, L, H, aci=0):
    k = kalem(L, H); x0, y0, x1, y1 = birles(*k.values()).bounds
    d = lambda p: dondur(tasi(p, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2), aci, cx, cy)
    k = {a: d(b) for a, b in k.items()}
    t.ekle(KOYU, genislet(birles(*k.values()), KAL))
    t.ekle(TEN, k['tahta']); t.ekle(KOYU, k['kursun']); t.ekle(SARI, k['govde']); t.ekle('#E09A0B', k['serit'])
    t.ekle(MAVI, k['halka']); t.ekle(PEMBE, k['silgi'])


def elma_t(t, cx, cy, w):
    e = elma(w); x0, y0, x1, y1 = birles(*e.values()).bounds
    e = {a: tasi(b, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2) for a, b in e.items()}
    t.ekle(KOYU, genislet(birles(*e.values()), KAL))
    t.ekle(KIRMIZI, e['govde']); t.ekle('#8B5A2B', e['sap']); t.ekle(YESIL, e['yaprak'])


def kalp_t(t, cx, cy, w, renk=KIRMIZI):
    k = kalp(cx, cy, w); kontur(t, k, renk)
    parlak = cizgi(f'M{cx - w*0.3} {cy - w*0.18} C{cx - w*0.36} {cy - w*0.08} {cx - w*0.33} {cy + w*0.02} {cx - w*0.27} {cy + w*0.08}', w * 0.06)
    t.ekle(BEYAZ, kesis(parlak, k))


def gozluk_sifir(t, cx, cy, w, i):
    pass


def gozluk_t(t, gz, r, kal, ara, dx=0, dy=0):
    ic = birles(daire(dx, dy, r - kal - KAL), daire(dx + 2 * r + ara, dy, r - kal - KAL))
    t.ekle(KOYU, fark(genislet(gz, KAL), ic)); t.ekle(MAVI, gz)


def gunes_t(t, cx, cy, w):
    g, isin = gunes(w / 2 / 1.57)
    g, isin = tasi(g, cx, cy), tasi(isin, cx, cy)
    t.ekle(KOYU, genislet(birles(g, isin), KAL)); t.ekle('#F08A24', isin); t.ekle(SARI, g)


def donut_t(t, cx, cy, w, krema_renk=PEMBE):
    h, k, s = donut(w / 2)
    h, k, s = tasi(h, cx, cy), tasi(k, cx, cy), tasi(s, cx, cy)
    t.ekle(KOYU, genislet(h, KAL)); t.ekle('#E0A050', h); t.ekle(krema_renk, k)
    t.ekle(KOYU, kesis(genislet(s, 0.01), k) if False else P())
    renk = [MAVI, SARI, BEYAZ, YESIL]
    for i, c in enumerate(s.contours):
        q = P(); q.addPath(c); t.ekle(renk[i % 4], kesis(q, k))


def yildiz_t(t, cx, cy, R, renk=SARI, k=1.4):
    kontur(t, yildiz(cx, cy, R, R * 0.48, 5, -90, R * 0.08), renk, k)


# ------------------------------------------------------------------ 12 tasarim
def d01():
    t = Tasarim('100-Days-Of-School', 0, 0)
    yuz_yazi(t, 100, 40, 48, KIRMIZI)
    a, b = satirlar([satir('LilitaOne-Regular', 'DAYS OF', 18, 1.5), satir('LilitaOne-Regular', 'SCHOOL', 26, 2)], 100, 76, 5)
    kontur(t, a, MAVI); kontur(t, b, YESIL)
    kalem_t(t, 100, b.bounds[3] + 16, 120, 14)
    return t


def d02():
    t = Tasarim('100-Days-Smarter', 0, 0)
    def sifir(t, cx, cy, w, i):
        if i == 0:
            gz, cam = gozluk(w * 0.47, w * 0.11, w * 0.18)
            gz = tasi(gz, cx, cy); cam = tasi(cam, cx, cy)
            t.ekle(KOYU, genislet(gz, KAL)); t.ekle(MAVI, gz)
    bir = satir('TitanOne-Regular', '1', 48); bw = bir.bounds[2] - bir.bounds[0]
    gz, cam = gozluk(21, 5.2, 8)
    gw = gz.bounds[2] - gz.bounds[0]
    x = 100 - (bw + 6 + gw) / 2
    bir = tasi(bir, x - bir.bounds[0], 40 - (bir.bounds[1] + bir.bounds[3]) / 2); kontur(t, bir, KIRMIZI)
    dx, dy = x + bw + 6 - gz.bounds[0], 40 - (gz.bounds[1] + gz.bounds[3]) / 2 + 2
    gozluk_t(t, tasi(gz, dx, dy), 21, 5.2, 8, dx, dy)
    a = yazi('LilitaOne-Regular', 'DAYS', 18, 100, 82, 3)
    b = yazi('Pacifico-Regular', 'Smarter', 26, 100, 112)
    kontur(t, a, YESIL); kontur(t, b, KIRMIZI)
    return t


def d03():
    t = Tasarim('100-Days-Loved', 0, 0)
    bir = satir('TitanOne-Regular', '1', 50); bw = bir.bounds[2] - bir.bounds[0]
    kw = 48; x = 100 - (bw + 2 * kw + 8) / 2
    bir = tasi(bir, x - bir.bounds[0], 40 - (bir.bounds[1] + bir.bounds[3]) / 2); kontur(t, bir, KIRMIZI)
    kalp_t(t, x + bw + 4 + kw / 2, 41, kw, PEMBE); kalp_t(t, x + bw + 6 + kw * 1.5, 41, kw, KIRMIZI)
    a = yazi('LilitaOne-Regular', 'DAYS', 18, 100, 84, 3)
    b = yazi('Pacifico-Regular', 'Loved', 28, 100, 114)
    kontur(t, a, MAVI); kontur(t, b, PEMBE)
    return t


def d04():
    t = Tasarim('Happy-100th-Day', 0, 0)
    a = yazi('Pacifico-Regular', 'Happy', 22, 100, 17)
    b = yazi('TitanOne-Regular', '100th', 40, 100, 62, 1)
    c = yazi('LilitaOne-Regular', 'DAY OF SCHOOL', 15, 100, 96, 1.5)
    kontur(t, a, PEMBE); renkli_harf(t, 'TitanOne-Regular', '100th', 40, 100, 62, takip=1); kontur(t, c, MAVI)
    for x, y, r in [(46, 22, 7), (154, 22, 7)]: yildiz_t(t, x, y, r)
    return t


def d05():
    t = Tasarim('100-Days-Brighter', 0, 0)
    bir = satir('TitanOne-Regular', '1', 46); bw = bir.bounds[2] - bir.bounds[0]
    gw = 54; x = 100 - (bw + 2 * gw + 12) / 2
    bir = tasi(bir, x - bir.bounds[0], 40 - (bir.bounds[1] + bir.bounds[3]) / 2); kontur(t, bir, '#F08A24')
    gunes_t(t, x + bw + gw / 2 + 5, 40, gw); gunes_t(t, x + bw + gw * 1.5 + 12, 40, gw)
    a = yazi('LilitaOne-Regular', 'DAYS', 18, 100, 86, 3)
    b = yazi('Pacifico-Regular', 'Brighter', 26, 100, 116)
    kontur(t, a, MAVI); kontur(t, b, '#F08A24')
    return t


def d06():
    t = Tasarim('100-Days-Sweeter', 0, 0)
    bir = satir('TitanOne-Regular', '1', 46); bw = bir.bounds[2] - bir.bounds[0]
    dw = 46; x = 100 - (bw + 2 * dw + 10) / 2
    bir = tasi(bir, x - bir.bounds[0], 40 - (bir.bounds[1] + bir.bounds[3]) / 2); kontur(t, bir, PEMBE)
    donut_t(t, x + bw + 5 + dw / 2, 40, dw, PEMBE); donut_t(t, x + bw + 10 + dw * 1.5, 40, dw, '#8B5A2B')
    a = yazi('LilitaOne-Regular', 'DAYS', 18, 100, 82, 3)
    b = yazi('Pacifico-Regular', 'Sweeter', 26, 100, 112)
    kontur(t, a, MAVI); kontur(t, b, PEMBE)
    return t


def d07():
    t = Tasarim('Level-100-Unlocked', 0, 0)
    a = yazi('Bungee-Regular', 'LEVEL', 14, 100, 20, 2)
    b = yazi('Bungee-Regular', '100', 44, 100, 56, 2)
    c = yazi('Bungee-Regular', 'UNLOCKED', 15, 100, 92, 1.5)
    kontur(t, a, MAVI); kontur(t, b, YESIL); kontur(t, c, MAVI)
    # piksel kalpler
    px = 2.6; desen = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']
    for k, cx in enumerate([64, 100, 136]):
        h = birles(*[kare(cx + (j - 3.5) * px, 104 + i * px, cx + (j - 2.5) * px, 105 + (i + 1) * px - 1 + 0.0)
                     for i, r in enumerate(desen) for j, ch in enumerate(r) if ch == 'X'])
        kontur(t, h, KIRMIZI, 1.2)
    return t


def d08():
    t = Tasarim('100-Days-Of-Teaching', 0, 0)
    elma_t(t, 100, 24, 40)
    y = yuz_yazi(t, 100, 74, 40, KIRMIZI)
    a, b = satirlar([satir('LilitaOne-Regular', 'DAYS OF', 15, 1.5), satir('Pacifico-Regular', 'Teaching', 26)], 100, 102, 2)
    kontur(t, a, YESIL); kontur(t, b, MAVI)
    return t


def d09():
    t = Tasarim('I-Survived-100-Days', 0, 0)
    a = yazi('Pacifico-Regular', 'I survived', 22, 100, 20)
    b = yuz_yazi(t, 100, 60, 44, MAVI)
    c, d = satirlar([satir('LilitaOne-Regular', 'DAYS OF', 16, 1.5), satir('LilitaOne-Regular', 'SCHOOL', 22, 2)], 100, 88, 4)
    kontur(t, a, KIRMIZI); kontur(t, c, YESIL); kontur(t, d, KIRMIZI)
    for x, y, r in [(34, 52, 6), (166, 52, 6)]: yildiz_t(t, x, y, r)
    return t


def d10():
    t = Tasarim('100-Magical-Days', 0, 0)
    bantlar, bulut = gokkusagi(40, 7.5)
    bantlar = [tasi(b, 100, 44) for b in bantlar]; bulut = tasi(bulut, 100, 44)
    t.ekle(KOYU, genislet(birles(*bantlar, bulut), KAL))
    for b, c in zip(bantlar, [KIRMIZI, SARI, YESIL, MAVI]): t.ekle(c, b)
    t.ekle(BEYAZ, bulut)
    y = yazi('TitanOne-Regular', '100', 34, 100, 74, 1); kontur(t, y, PEMBE)
    a = yazi('Pacifico-Regular', 'Magical Days', 24, 100, 118)
    kontur(t, a, '#8E44AD')
    for x, yy, r in [(44, 24, 6), (156, 24, 6), (34, 70, 5), (166, 70, 5)]: yildiz_t(t, x, yy, r)
    return t


def d11():
    t = Tasarim('100-Days-Stronger', 0, 0)
    y = yuz_yazi(t, 100, 40, 46, MAVI)
    x0, _, x1, _ = y.bounds
    for x, a in [(x0 - 16, -12), (x1 + 16, 12)]:
        s = simsek(36); s = dondur(ortala(s, x, 40), a, x, 40); kontur(t, s, SARI)
    a = yazi('LilitaOne-Regular', 'DAYS', 18, 100, 82, 3)
    b = yazi('Pacifico-Regular', 'Stronger', 26, 100, 112)
    kontur(t, a, KIRMIZI); kontur(t, b, MAVI)
    return t


def d12():
    t = Tasarim('100-Days-Of-Learning', 0, 0)
    for (k, ser), c in zip(kitaplar(70), [MAVI, KIRMIZI, YESIL]):
        k, ser = tasi(k, 100, 46), tasi(ser, 100, 46)
        t.ekle(KOYU, genislet(k, KAL)); t.ekle(c, k); t.ekle(SARI, ser)
    a = yuz_yazi(t, 100, 76, 38, KIRMIZI)
    b, c = satirlar([satir('LilitaOne-Regular', 'DAYS OF', 15, 1.5), satir('Pacifico-Regular', 'Learning', 26)], 100, 100, 2)
    kontur(t, b, MAVI); kontur(t, c, YESIL)
    return t


# ------------------------------------------------------------------ 6 clipart
def c01():
    t = Tasarim('Clipart-Pencil', 0, 0); kalem_t(t, 100, 100, 160, 22, -30); return t


def c02():
    t = Tasarim('Clipart-Apple', 0, 0); elma_t(t, 100, 100, 100); return t


def c03():
    t = Tasarim('Clipart-Glasses', 0, 0)
    gz, cam = gozluk(30, 6, 12); gozluk_t(t, gz, 30, 6, 12); return t


def c04():
    t = Tasarim('Clipart-Donut', 0, 0); donut_t(t, 100, 100, 100); return t


def c05():
    t = Tasarim('Clipart-Rainbow', 0, 0)
    bantlar, bulut = gokkusagi(60, 11)
    t.ekle(KOYU, genislet(birles(*bantlar, bulut), KAL))
    for b, c in zip(bantlar, [KIRMIZI, SARI, YESIL, MAVI]): t.ekle(c, b)
    t.ekle(BEYAZ, bulut); return t


def c06():
    t = Tasarim('Clipart-Books', 0, 0)
    for (k, ser), c in zip(kitaplar(90), [MAVI, KIRMIZI, YESIL]):
        t.ekle(KOYU, genislet(k, KAL)); t.ekle(c, k); t.ekle(SARI, ser)
    return t


TASARIMLAR = [
    ('01', '100 Days of School', d01), ('02', '100 Days Smarter', d02), ('03', '100 Days Loved', d03),
    ('04', 'Happy 100th Day', d04), ('05', '100 Days Brighter', d05), ('06', '100 Days Sweeter', d06),
    ('07', 'Level 100 Unlocked', d07), ('08', '100 Days of Teaching', d08), ('09', 'I Survived 100 Days', d09),
    ('10', '100 Magical Days', d10), ('11', '100 Days Stronger', d11), ('12', '100 Days of Learning', d12),
    ('13', 'Clipart Pencil', c01), ('14', 'Clipart Apple', c02), ('15', 'Clipart Glasses', c03),
    ('16', 'Clipart Donut', c04), ('17', 'Clipart Rainbow', c05), ('18', 'Clipart Books', c06),
]
