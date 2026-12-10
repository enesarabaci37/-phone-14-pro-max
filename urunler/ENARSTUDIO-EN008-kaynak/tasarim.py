"""EN-008 Nurse Valentine PNG Bundle: 12 tisort tasarimi + 6 clipart."""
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


def soz_kalbi(t, cx, cy, w, yazi_, renk, yazi_renk=KIRMIZI, boy=None, aci=0):
    """Konusma kalbi (conversation heart): pastel kalp, icinde kisa yazi."""
    k = dondur(kalp(cx, cy, w), aci, cx, cy)
    boy = boy or w * 0.2
    y = dondur(yazi(LI, yazi_, boy, cx, cy - w * 0.04, 0.6, gen=w * 0.62), aci, cx, cy)
    t.ekle(KOYU, genislet(k, KAL)); t.ekle(renk, k); t.ekle(yazi_renk, y)


def kucuk_kalpler(t, pts, renk=PEMBE):
    for x, y, w in pts:
        kontur(t, kalp(x, y, w), renk, 1.3)


def stet_t(t, cx, cy, w, tup=SU):
    d = {k: tasi(v, cx, cy) for k, v in steteskop(w).items()}
    s = w / 100
    ic = daralt(olcek(tasi(yol(KALP_D), -50, -48), s), 3 * s + KAL)
    t.ekle(KOYU, fark(genislet(birles(*d.values()), KAL), tasi(ic, cx, cy)))
    t.ekle(tup, birles(d['hortum'], d['kol'])); t.ekle(GRI, d['uc']); t.ekle(GRI, d['gogus']); t.ekle(BEYAZ, d['ic'])


def ekg_t(t, x0, y, w, renk=KIRMIZI, h=30, kal=4):
    e = tasi(ekg(w, h, kal), x0, y); kontur(t, e, renk, 1.4); return e


def ekg_kalp(t, cx, cy, w, renk=KIRMIZI):
    """Kalp + ustunden gecen beyaz ritim cizgisi."""
    k = kalp(cx, cy, w); kontur(t, k, renk)
    e = tasi(ekg(w * 1.5, w * 0.34, w * 0.06), cx - w * 0.75, cy - w * 0.02)
    t.ekle(KOYU, genislet(e, 1.4)); t.ekle(BEYAZ, kesis(e, daralt(k, 0.01)) if False else e)


def bone_t(t, cx, cy, w):
    b = {k: tasi(v, cx, cy) for k, v in bone(w).items()}
    t.ekle(KOYU, genislet(birles(*b.values()), KAL)); t.ekle(BEYAZ, b['on']); t.ekle(PEMBE, b['bant'])
    kalp_t(t, cx, cy - w * 0.08, w * 0.3, KIRMIZI, False)


def bant_t(t, cx, cy, L, H, aci, renk='#F2C7A5'):
    b = {k: tasi(v, cx, cy) for k, v in bant(L, H, aci).items()}
    t.ekle(KOYU, genislet(birles(b['gov'], b['ped']), KAL)); t.ekle(renk, b['gov']); t.ekle('#FBE7D8', b['ped'])


def siringa_t(t, cx, cy, L, H, aci=0):
    s = siringa(L, H); x0, y0, x1, y1 = birles(*s.values()).bounds
    s = {k: dondur(tasi(v, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2), aci, cx, cy) for k, v in s.items()}
    t.ekle(KOYU, genislet(birles(*s.values()), KAL))
    t.ekle(GRI, birles(s['igne'], s['cubuk'])); t.ekle(SU, birles(s['kanat'], s['tutamak'], s['burun']))
    t.ekle('#EAF6F6', s['gov']); t.ekle(PEMBE, s['sivi']); t.ekle(KOYU, s['olc'])


def pano_t(t, cx, cy, w):
    p = {k: tasi(v, cx, cy) for k, v in pano(w).items()}
    t.ekle(KOYU, genislet(birles(*p.values()), KAL)); t.ekle('#C98A4B', p['tahta']); t.ekle(BEYAZ, p['kagit']); t.ekle(GRI, p['klips'])
    kalp_t(t, cx, cy - w * 0.05, w * 0.42, KIRMIZI)
    for i in range(3):
        y = cy + w * 0.3 + i * w * 0.1
        t.ekle(ACIK, cizgi(f'M{cx - w*0.25} {y} L{cx + w*0.25 - (i == 2) * w * 0.15} {y}', w * 0.035))


# ------------------------------------------------------------------ 12 tasarim
def d01():
    t = Tasarim('Nurse-Valentine', 0, 0)
    stet_t(t, 100, 30, 46)
    a, b = satirlar([satir(PA, 'Nurse', 30), satir(LI, 'VALENTINE', 24, 2)], 100, 68, 2)
    kontur(t, a, KIRMIZI); kontur(t, b, PEMBE)
    return t


def d02():
    t = Tasarim('Nursing-Is-A-Work-Of-Heart', 0, 0)
    a, b, c = satirlar([satir(PA, 'Nursing is a', 22), satir(LI, 'WORK OF', 20, 3), satir(SH, 'HEART', 36, 1)], 100, 10, 5)
    kontur(t, a, SU); kontur(t, b, PEMBE); kontur(t, c, KIRMIZI)
    y = (c.bounds[1] + c.bounds[3]) / 2
    kalp_t(t, c.bounds[0] - 14, y, 18, PEMBE); kalp_t(t, c.bounds[2] + 14, y, 18, PEMBE)
    return t


def d03():
    t = Tasarim('Cupids-Favorite-Nurse', 0, 0)
    ekg_kalp(t, 100, 30, 52)
    a, b = satirlar([satir(PA, "Cupid's", 26), satir(LI, 'FAVORITE NURSE', 20, 1.5)], 100, 64, 3)
    kontur(t, a, KIRMIZI); kontur(t, b, PEMBE)
    return t


def d04():
    t = Tasarim('XOXO-Nurse', 0, 0)
    p = renkli_harf(t, TI, 'XOXO', 40, 100, 30, [KIRMIZI, PEMBE], 2)
    b = yazi(PA, 'Nurse', 32, 100, p.bounds[3] + 26); kontur(t, b, SU)
    kucuk_kalpler(t, [(p.bounds[0] - 12, 30, 13), (p.bounds[2] + 12, 30, 13)], ACIK)
    return t


def d05():
    t = Tasarim('Caring-Hearts', 0, 0)
    a, b = satirlar([satir(PA, 'Caring', 30), satir(SH, 'HEARTS', 34, 1)], 100, 48, 4)
    kalp_t(t, 84, 22, 34, PEMBE); kalp_t(t, 116, 24, 34, KIRMIZI)
    bant_t(t, 100, 24, 40, 12, -30)
    kontur(t, a, SU); kontur(t, b, KIRMIZI)
    return t


def d06():
    t = Tasarim('Taking-Care-Of-Hearts', 0, 0)
    a, b = satirlar([satir(PA, 'Taking Care', 26), satir(LI, 'OF HEARTS', 24, 2)], 100, 10, 4)
    kontur(t, a, KIRMIZI); kontur(t, b, SU)
    y = b.bounds[3] + 14
    ekg_t(t, 100 - 60, y, 50, PEMBE, 18, 3); kalp_t(t, 100, y, 18, KIRMIZI, False); ekg_t(t, 100 + 10, y, 50, PEMBE, 18, 3)
    return t


def d07():
    t = Tasarim('Love-Nursing', 0, 0)
    a, b = satirlar([satir(PA, 'Love', 40), satir(LI, 'NURSING', 26, 2)], 100, 10, 6)
    kontur(t, a, KIRMIZI); kontur(t, b, SU)
    ekg_t(t, b.bounds[0], b.bounds[3] + 14, b.bounds[2] - b.bounds[0], PEMBE, 20, 3.2)
    kucuk_kalpler(t, [(a.bounds[2] + 10, a.bounds[1] + 8, 12)], PEMBE)
    return t


def d08():
    t = Tasarim('Nurse-Life-Valentine-Edition', 0, 0)
    a, b = satirlar([satir(SH, 'NURSE LIFE', 32, 1), satir(PA, 'Valentine Edition', 24)], 100, 30, 9)
    kontur(t, a, SU); kontur(t, b, KIRMIZI)
    kucuk_kalpler(t, [(70, 16, 11), (100, 10, 13), (130, 16, 11)], PEMBE)
    return t


def d09():
    t = Tasarim('Every-Heartbeat-Matters', 0, 0)
    ekg_t(t, 30, 30, 140, KIRMIZI, 34, 4)
    kalp_t(t, 100, 30, 0.01, KIRMIZI, False) if False else None
    a, b = satirlar([satir(LI, 'EVERY HEARTBEAT', 20, 1.5), satir(PA, 'Matters', 30)], 100, 58, 3)
    kontur(t, a, SU); kontur(t, b, PEMBE)
    return t


def d10():
    t = Tasarim('Sweetest-Nurse', 0, 0)
    soz_kalbi(t, 52, 38, 56, 'CARE', ACIK, KIRMIZI, boy=11, aci=-12)
    soz_kalbi(t, 100, 30, 58, 'RN', '#BFE8E5', KIRMIZI, boy=16)
    soz_kalbi(t, 148, 38, 56, 'XOXO', '#FFE08A', KIRMIZI, boy=11, aci=12)
    a = yazi(PA, 'Sweetest Nurse', 26, 100, 92); kontur(t, a, KIRMIZI)
    return t


def d11():
    t = Tasarim('Valentine-Nurse-Squad', 0, 0)
    a, b = satirlar([satir(PA, 'Valentine', 28), satir(SH, 'NURSE SQUAD', 30, 1)], 100, 14, 8)
    kontur(t, a, PEMBE); kontur(t, b, SU)
    y = (a.bounds[1] + a.bounds[3]) / 2 + 4
    kalp_t(t, a.bounds[0] - 14, y, 18, KIRMIZI); kalp_t(t, a.bounds[2] + 14, y, 18, KIRMIZI)
    return t


def d12():
    t = Tasarim('One-Loved-Nurse', 0, 0)
    a, b, c = satirlar([satir(PA, 'One', 24), satir(SH, 'LOVED', 36, 1), satir(LI, 'NURSE', 24, 4)], 100, 10, 6)
    kontur(t, a, PEMBE); kontur(t, b, KIRMIZI); kontur(t, c, SU)
    y = (b.bounds[1] + b.bounds[3]) / 2
    kucuk_kalpler(t, [(b.bounds[0] - 13, y, 14), (b.bounds[2] + 13, y, 14)], PEMBE)
    return t


# ------------------------------------------------------------------ 6 clipart
def c01():
    t = Tasarim('Clipart-Stethoscope-Heart', 0, 0); stet_t(t, 100, 100, 110); return t


def c02():
    t = Tasarim('Clipart-Heartbeat-Heart', 0, 0); ekg_kalp(t, 100, 100, 110); return t


def kapsul_t(t, cx, cy, L, H, aci, r1=PEMBE, r2=BEYAZ):
    g = kare(-L / 2, -H / 2, L / 2, H / 2, H / 2)
    sol, sag = kesis(g, kare(-L, -H, 0, H)), kesis(g, kare(0, -H, L, H))
    d = lambda p: dondur(tasi(p, cx, cy), aci, cx, cy)
    t.ekle(KOYU, genislet(d(g), KAL)); t.ekle(r1, d(sol)); t.ekle(r2, d(sag))
    t.ekle(KOYU, d(kare(-0.7, -H / 2, 0.7, H / 2)))


def c03():
    t = Tasarim('Clipart-Love-Pills', 0, 0)
    kapsul_t(t, 82, 100, 90, 34, -35); kapsul_t(t, 128, 112, 90, 34, 40, KIRMIZI, ACIK)
    kucuk_kalpler(t, [(60, 48, 22), (150, 52, 18), (110, 158, 16)], KIRMIZI)
    return t


def c04():
    t = Tasarim('Clipart-Bandage-Hearts', 0, 0)
    bant_t(t, 100, 100, 120, 34, 35); bant_t(t, 100, 100, 120, 34, -35)
    kalp_t(t, 100, 100, 30, KIRMIZI, False)
    return t


def c05():
    t = Tasarim('Clipart-Syringe-Heart', 0, 0)
    siringa_t(t, 100, 110, 150, 28, -20); kalp_t(t, 128, 50, 34, KIRMIZI)
    return t


def c06():
    t = Tasarim('Clipart-Clipboard-Heart', 0, 0); pano_t(t, 100, 100, 90); return t


TASARIMLAR = [
    ('01', 'Nurse Valentine', d01), ('02', 'Nursing Is a Work of Heart', d02), ('03', "Cupid's Favorite Nurse", d03),
    ('04', 'XOXO Nurse', d04), ('05', 'Caring Hearts', d05), ('06', 'Taking Care of Hearts', d06),
    ('07', 'Love Nursing', d07), ('08', 'Nurse Life Valentine Edition', d08), ('09', 'Every Heartbeat Matters', d09),
    ('10', 'Sweetest Nurse', d10), ('11', 'Valentine Nurse Squad', d11), ('12', 'One Loved Nurse', d12),
    ('13', 'Clipart Stethoscope Heart', c01), ('14', 'Clipart Heartbeat Heart', c02), ('15', 'Clipart Love Pills', c03),
    ('16', 'Clipart Bandage Hearts', c04), ('17', 'Clipart Syringe Heart', c05), ('18', 'Clipart Clipboard Heart', c06),
]
