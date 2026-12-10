"""EN-007 Teacher Valentine PNG Bundle: 12 tisort tasarimi + 6 clipart."""
from sekil import *

KAL = 1.8
LI, PA, SH, TI = 'LilitaOne-Regular', 'Pacifico-Regular', 'Shrikhand-Regular', 'TitanOne-Regular'


def kontur(t, p, renk, k=KAL):
    t.ekle(KOYU, genislet(p, k)); t.ekle(renk, p); return t


def satirlar(parcalar, cx=100, y0=0, ara=6):
    out, y = [], y0
    for p in parcalar:
        x0, a, x1, b = p.bounds
        out.append(tasi(p, cx - (x0 + x1) / 2, y - a)); y += (b - a) + ara
    return out


def renkli_harf(t, ad, metin, boy, cx, cy, renkler, takip=0, k=KAL):
    p = yazi(ad, metin, boy, cx, cy, takip)
    t.ekle(KOYU, genislet(p, k))
    tam = satir(ad, metin, boy, takip); dx = p.bounds[0] - tam.bounds[0]
    dy = (p.bounds[1] + p.bounds[3]) / 2 - (tam.bounds[1] + tam.bounds[3]) / 2
    i = 0
    for j, ch in enumerate(metin):
        if ch == ' ':
            continue
        on = satir(ad, metin[:j + 1], boy, takip)
        onceki = satir(ad, metin[:j], boy, takip) if j else P()
        harf = fark(on, onceki) if len(list(onceki.segments)) else on
        t.ekle(renkler[i % len(renkler)], tasi(harf, dx, dy)); i += 1
    return p


def kalp_t(t, cx, cy, w, renk=KIRMIZI, parlak=True):
    k = kalp(cx, cy, w); kontur(t, k, renk)
    if parlak:
        p = cizgi(f'M{cx - w*0.3} {cy - w*0.18} C{cx - w*0.36} {cy - w*0.08} {cx - w*0.33} {cy + w*0.02} {cx - w*0.27} {cy + w*0.08}', w * 0.06)
        t.ekle(BEYAZ, kesis(p, k))
    return k


def kalem_t(t, cx, cy, L, H, aci=0):
    k = kalem(L, H); x0, y0, x1, y1 = birles(*k.values()).bounds
    d = lambda p: dondur(tasi(p, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2), aci, cx, cy)
    k = {a: d(b) for a, b in k.items()}
    t.ekle(KOYU, genislet(birles(*k.values()), KAL))
    t.ekle(TEN, k['tahta']); t.ekle(KOYU, k['kursun']); t.ekle(SARI, k['govde']); t.ekle('#E09A0B', k['serit'])
    t.ekle(MAVI, k['halka']); t.ekle(PEMBE, k['silgi'])


def kalem_kalp(t, cx, cy, w, renk=KIRMIZI):
    """Kalbe saplanmis kalem (Cupid oku gibi)."""
    kalp_t(t, cx, cy, w, renk)
    kalem_t(t, cx, cy + w * 0.02, w * 1.5, w * 0.16, -24)


def kalp_elma_t(t, cx, cy, w, renk=KIRMIZI):
    g, sap, yap = kalp_elma(w)
    g, sap, yap = tasi(g, cx, cy), tasi(sap, cx, cy), tasi(yap, cx, cy)
    t.ekle(KOYU, genislet(birles(g, sap, yap), KAL))
    t.ekle('#8B5A2B', sap); t.ekle(YESIL, yap); t.ekle(renk, g)
    p = cizgi(f'M{cx - w*0.3} {cy - w*0.18} C{cx - w*0.36} {cy - w*0.08} {cx - w*0.33} {cy + w*0.02} {cx - w*0.27} {cy + w*0.08}', w * 0.06)
    t.ekle(BEYAZ, kesis(p, g))


def soz_kalbi(t, cx, cy, w, yazi_, renk, yazi_renk=KIRMIZI, boy=None, aci=0):
    """Konusma kalbi (conversation heart): pastel kalp, icinde kisa yazi."""
    k = dondur(kalp(cx, cy, w), aci, cx, cy)
    boy = boy or w * 0.2
    y = dondur(yazi(LI, yazi_, boy, cx, cy - w * 0.04, 0.6, gen=w * 0.62), aci, cx, cy)
    t.ekle(KOYU, genislet(k, KAL)); t.ekle(renk, k); t.ekle(yazi_renk, y)


def kucuk_kalpler(t, pts, renk=PEMBE):
    for x, y, w in pts:
        kontur(t, kalp(x, y, w), renk, 1.3)


# ------------------------------------------------------------------ 12 tasarim
def d01():
    t = Tasarim('Teacher-Of-Sweethearts', 0, 0)
    kalp_t(t, 100, 26, 46)
    a, b = satirlar([satir(PA, 'Teacher of', 22), satir(LI, 'SWEETHEARTS', 22, 1.2)], 100, 56, 4)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI)
    return t


def d02():
    t = Tasarim('One-Loved-Teacher', 0, 0)
    a, b, c = satirlar([satir(PA, 'One', 24), satir(SH, 'LOVED', 36, 1), satir(LI, 'TEACHER', 22, 3)], 100, 10, 6)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI); kontur(t, c, PEMBE)
    y = (b.bounds[1] + b.bounds[3]) / 2
    kucuk_kalpler(t, [(b.bounds[0] - 13, y, 14), (b.bounds[2] + 13, y, 14)], PEMBE)
    return t


def d03():
    t = Tasarim('Teaching-Little-Hearts', 0, 0)
    kalp_elma_t(t, 100, 30, 46)
    a, b = satirlar([satir(PA, 'Teaching', 26), satir(LI, 'LITTLE HEARTS', 20, 1.2)], 100, 60, 3)
    kontur(t, a, KIRMIZI); kontur(t, b, PEMBE)
    return t


def d04():
    t = Tasarim('Love-Teaching', 0, 0)
    a, b = satirlar([satir(PA, 'Love', 40), satir(LI, 'TEACHING', 24, 2)], 100, 10, 6)
    kontur(t, a, KIRMIZI); kontur(t, b, PEMBE)
    kalem_t(t, 100, b.bounds[3] + 16, 118, 14)
    kucuk_kalpler(t, [(a.bounds[2] + 10, a.bounds[1] + 8, 12)], PEMBE)
    return t


def d05():
    t = Tasarim('XOXO-Teacher', 0, 0)
    p = renkli_harf(t, TI, 'XOXO', 40, 100, 30, [KIRMIZI, PEMBE], 2)
    b = yazi(PA, 'Teacher', 30, 100, p.bounds[3] + 26); kontur(t, b, KIRMIZI)
    kucuk_kalpler(t, [(p.bounds[0] - 12, 30, 13), (p.bounds[2] + 12, 30, 13)], ACIK)
    return t


def d06():
    t = Tasarim('Cupids-Favorite-Teacher', 0, 0)
    kalem_kalp(t, 100, 30, 54)
    a, b = satirlar([satir(PA, "Cupid's", 26), satir(LI, 'FAVORITE TEACHER', 18, 1.2)], 100, 68, 3)
    kontur(t, a, KIRMIZI); kontur(t, b, PEMBE)
    return t


def d07():
    t = Tasarim('Teacher-Valentine', 0, 0)
    kalem_kalp(t, 100, 32, 56, PEMBE)
    a, b = satirlar([satir(PA, 'Teacher', 28), satir(LI, 'VALENTINE', 24, 2)], 100, 72, 2)
    kontur(t, a, KIRMIZI); kontur(t, b, PEMBE)
    return t


def d08():
    t = Tasarim('Happy-Valentines-Day-Class', 0, 0)
    a, b, c = satirlar([satir(LI, 'HAPPY', 18, 3), satir(PA, "Valentine's Day", 26), satir(SH, 'CLASS!', 30, 1)], 100, 10, 3)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI); kontur(t, c, PEMBE)
    y = (a.bounds[1] + a.bounds[3]) / 2
    kucuk_kalpler(t, [(a.bounds[0] - 12, y, 11), (a.bounds[2] + 12, y, 11)], KIRMIZI)
    return t


def d09():
    t = Tasarim('My-Students-Stole-My-Heart', 0, 0)
    a, b, c = satirlar([satir(PA, 'My Students', 24), satir(LI, 'STOLE MY', 20, 2), satir(SH, 'HEART', 34, 1)], 100, 10, 3)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI); kontur(t, c, KIRMIZI)
    y = (c.bounds[1] + c.bounds[3]) / 2
    kalp_t(t, c.bounds[2] + 16, y, 20, PEMBE); kalp_t(t, c.bounds[0] - 16, y, 20, PEMBE)
    return t


def d10():
    t = Tasarim('Sweet-On-My-Class', 0, 0)
    soz_kalbi(t, 52, 38, 56, 'LOVE', ACIK, KIRMIZI, boy=11, aci=-12)
    soz_kalbi(t, 100, 30, 58, 'A+', '#FFE08A', KIRMIZI, boy=16)
    soz_kalbi(t, 148, 38, 56, 'XOXO', '#BFE3C9', KIRMIZI, boy=11, aci=12)
    a = yazi(PA, 'Sweet on My Class', 24, 100, 92); kontur(t, a, KIRMIZI)
    return t


def d11():
    t = Tasarim('Teach-Love-Inspire', 0, 0)
    a, b, c = satirlar([satir(LI, 'TEACH', 22, 4), satir(PA, 'Love', 36), satir(LI, 'INSPIRE', 22, 4)], 100, 10, 6)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI); kontur(t, c, PEMBE)
    y = (b.bounds[1] + b.bounds[3]) / 2
    kalp_elma_t(t, b.bounds[0] - 18, y, 20); kalp_t(t, b.bounds[2] + 18, y + 2, 20, PEMBE)
    return t


def d12():
    t = Tasarim('Loving-My-Class', 0, 0)
    a, b = satirlar([satir(PA, 'Loving', 30), satir(SH, 'MY CLASS', 30, 1)], 100, 26, 2)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI)
    kucuk_kalpler(t, [(70, 16, 11), (100, 10, 13), (130, 16, 11)], KIRMIZI)
    return t


# ------------------------------------------------------------------ 6 clipart
def c01():
    t = Tasarim('Clipart-Heart-Apple', 0, 0); kalp_elma_t(t, 100, 100, 100); return t


def c02():
    t = Tasarim('Clipart-Pencil-Heart', 0, 0); kalem_kalp(t, 100, 100, 90); return t


def c03():
    t = Tasarim('Clipart-Conversation-Hearts', 0, 0)
    soz_kalbi(t, 60, 60, 64, 'BE MINE', ACIK, KIRMIZI, aci=-10)
    soz_kalbi(t, 130, 58, 64, 'A+', '#FFE08A', KIRMIZI, boy=18, aci=8)
    soz_kalbi(t, 96, 118, 64, 'XOXO', '#BFE3C9', KIRMIZI)
    return t


def c04():
    t = Tasarim('Clipart-Love-Letter', 0, 0)
    gov, cz = zarf(120); gov, cz = tasi(gov, 100, 100), tasi(cz, 100, 100)
    t.ekle(KOYU, genislet(gov, KAL)); t.ekle('#FBE3EC', gov); t.ekle(KOYU, kesis(cz, gov))
    kalp_t(t, 100, 104, 30, KIRMIZI)
    return t


def c05():
    t = Tasarim('Clipart-Heart-Glasses', 0, 0)
    k1, k2 = kalp(70, 100, 52), kalp(130, 100, 52)
    cer = birles(halka(k1, 5), halka(k2, 5))
    kop = cizgi('M93 92 C97 86 103 86 107 92', 4.5)
    sap = birles(cizgi('M45 88 L30 80', 4.5), cizgi('M155 88 L170 80', 4.5))
    gz = birles(cer, kop, sap)
    ic = birles(daralt(k1, 2.5 + KAL), daralt(k2, 2.5 + KAL))
    t.ekle(KOYU, fark(genislet(gz, KAL), ic)); t.ekle(KIRMIZI, gz)
    t.ekle(ACIK, birles(daralt(k1, 2.5 + KAL + 0.01), daralt(k2, 2.5 + KAL + 0.01)))
    return t


def c06():
    t = Tasarim('Clipart-Books-And-Heart', 0, 0)
    for (k, ser), c in zip(kitaplar(90), [PEMBE, KIRMIZI, ACIK]):
        k, ser = tasi(k, 100, 130), tasi(ser, 100, 130)
        t.ekle(KOYU, genislet(k, KAL)); t.ekle(c, k); t.ekle(SARI, ser)
    kalp_t(t, 102, 66, 40, KIRMIZI)
    return t


TASARIMLAR = [
    ('01', 'Teacher of Sweethearts', d01), ('02', 'One Loved Teacher', d02), ('03', 'Teaching Little Hearts', d03),
    ('04', 'Love Teaching', d04), ('05', 'XOXO Teacher', d05), ('06', "Cupid's Favorite Teacher", d06),
    ('07', 'Teacher Valentine', d07), ('08', "Happy Valentine's Day Class", d08), ('09', 'My Students Stole My Heart', d09),
    ('10', 'Sweet on My Class', d10), ('11', 'Teach Love Inspire', d11), ('12', 'Loving My Class', d12),
    ('13', 'Clipart Heart Apple', c01), ('14', 'Clipart Pencil Heart', c02), ('15', 'Clipart Conversation Hearts', c03),
    ('16', 'Clipart Love Letter', c04), ('17', 'Clipart Heart Glasses', c05), ('18', 'Clipart Books and Heart', c06),
]
