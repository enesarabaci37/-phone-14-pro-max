"""Gerçek şekil dizme motorunun Python karşılığı ve sınaması.

src/frmDizme_kod.txt içindeki AralikCikar / MaskeleriKur / YerBul / Sigar / SekilIsaretle /
SekilDiz / SekilYerlesimi (sonuç çevirme) / Konum / CizResim yordamlarının satır satır
karşılığıdır. Amaç algoritmanın doğruluğunu CorelDRAW olmadan sınamak:
  - hiçbir iki nesne üst üste binmiyor mu, aradaki boşluk korunuyor mu
  - nesneler plakanın içinde mi
  - döndürme (0/90/180/270) ve başlangıç köşesi (ayna) dönüşümleri gerçek dönüşle uyuşuyor mu
Kullanım: python3 araclar/motor_testi.py [onizleme.bmp]
"""
import math, random, sys, time

EPS = 0.0001

class D:  # modül düzeyi değişkenler
    pass
g = D()

# ------------------------------------------------------------------ kaynaklar
def kaynaklari_kur(sekiller, pKontur=False, kontur=None, kutular=()):
    """sekiller: her nesne için sayfa koordinatında çokgen zincirleri.
    kontur: nesne başına çizgi yarı kalınlığı (pKontur ile).  kutular: şekli "okunamayan" nesnelerin sıra numaraları"""
    m = len(sekiller)
    g.srcTamam = [False] * (m + 2); g.srcIlk = [0] * (m + 2); g.srcAdet = [0] * (m + 2)
    g.srcGW = [0.0] * (m + 2); g.srcGH = [0.0] * (m + 2)
    g.srcExL = [0.0] * (m + 2); g.srcExB = [0.0] * (m + 2)
    g.srcOW = [0.0] * (m + 2); g.srcOH = [0.0] * (m + 2); g.srcAlan = [0.0] * (m + 2)
    g.ptX = [0.0]; g.ptY = [0.0]; g.ptYeni = [False]; g.ptEgri = [False]; g.ptN = 0
    g.pKontur = pKontur
    for i, zincirler in enumerate(sekiller, 1):
        if zincirler is None:   # şekli okunamayan nesne: (w, h) kutu
            continue
        xs = [p[0] for z in zincirler for p in z]; ys = [p[1] for z in zincirler for p in z]
        gx, gy = min(xs), min(ys)
        g.srcGW[i] = max(xs) - gx; g.srcGH[i] = max(ys) - gy
        e = kontur[i - 1] if kontur else 0.0
        g.srcExL[i] = e; g.srcExB[i] = e
        g.srcOW[i] = g.srcGW[i] + 2 * e; g.srcOH[i] = g.srcGH[i] + 2 * e
        g.srcIlk[i] = g.ptN + 1
        if i in kutular: continue
        for z in zincirler:
            for j, (x, y) in enumerate(z):
                g.ptX.append(x - gx); g.ptY.append(y - gy); g.ptYeni.append(j == 0); g.ptN += 1
                g.ptEgri.append(getattr(g, 'egriIsaretle', False) and j > 0)
        g.srcAdet[i] = g.ptN - g.srcIlk[i] + 1
        g.srcTamam[i] = True

def KaynakBoyut(i, o):
    if g.pKontur: W, H = g.srcOW[i], g.srcOH[i]
    else: W, H = g.srcGW[i], g.srcGH[i]
    return (H, W) if (o & 1) == 1 else (W, H)

def AralikCikar(i, o, aynaX, aynaY, cx0, olX, cy0, olY, e, sis, adimH, nSut, nSat, L, R, taban):
    if g.pKontur:
        ex, ey, W, H = g.srcExL[i], g.srcExB[i], g.srcOW[i], g.srcOH[i]
    else:
        ex, ey, W, H = 0.0, 0.0, g.srcGW[i], g.srcGH[i]
    Wo, Ho = (H, W) if (o & 1) == 1 else (W, H)
    olc = max(abs(olX), abs(olY))
    son = g.srcIlk[i] + g.srcAdet[i] - 1
    ilkNokta = True
    pu = pv = 0.0
    for j in range(g.srcIlk[i], son + 1):
        u = g.ptX[j] + ex; v = g.ptY[j] + ey
        if o == 1:
            t = u; u = H - v; v = t
        elif o == 2:
            u = W - u; v = H - v
        elif o == 3:
            t = u; u = v; v = W - t
        if aynaX: u = Wo - u
        if aynaY: v = Ho - v
        if g.ptYeni[j] or ilkNokta:
            n = 1; pu = u; pv = v
        else:
            n = int(math.floor(math.sqrt((u - pu) * (u - pu) + (v - pv) * (v - pv)) * olc / adimH)) + 1
        ilkNokta = False
        du = (u - pu) / n; dv = (v - pv) / n
        for k in range(1, n + 1):
            cf = cx0 + (pu + du * k) * olX
            rf = cy0 + (pv + dv * k) * olY
            c1 = math.floor(cf - e); c2 = math.floor(cf + sis + e)
            r1 = math.floor(rf - e); r2 = math.floor(rf + sis + e)
            c1 = min(max(c1, 0), nSut - 1); c2 = min(max(c2, 0), nSut - 1)
            r1 = min(max(r1, 0), nSat - 1); r2 = min(max(r2, 0), nSat - 1)
            for satir in range(r1, r2 + 1):
                if c1 < L[taban + satir]: L[taban + satir] = c1
                if c2 > R[taban + satir]: R[taban + satir] = c2
        pu = u; pv = v

def AlanHesapla(i):
    W, H = KaynakBoyut(i, 0)
    sonuc = g.srcGW[i] * g.srcGH[i]
    if not g.srcTamam[i] or W <= 0 or H <= 0: return sonuc
    hucre = max(H / 240, 0.05)
    nSat = int(H / hucre) + 1; nSut = int(W / hucre) + 1
    L = [nSut] * nSat; R = [-1] * nSat
    AralikCikar(i, 0, False, False, 0, 1 / hucre, 0, 1 / hucre, 0, 0, 0.5, nSut, nSat, L, R, 0)
    alan = sum(R[r] - L[r] for r in range(nSat) if R[r] > L[r]) * hucre * hucre
    if 0 < alan < sonuc: sonuc = alan
    return sonuc

# ------------------------------------------------------------------ maskeler
def MaskeleriKur(m, cz, allowRot, aynaX, aynaY, usW, usH):
    g.mCz = cz
    sis = g.pGap / cz
    A = lambda v: [[v] * 4 for _ in range(m + 1)]
    g.mNx = A(0); g.mNy = A(0); g.mOff = A(0); g.mGenis = A(0); g.mGenisSat = A(0)
    g.mAtla = A(False); g.mWo = A(0.0); g.mHo = A(0.0)
    g.mL = []; g.mR = []
    for i in range(1, m + 1):
        oMaks = (3 if g.srcTamam[i] else 1) if allowRot else 0
        for o in range(4):
            Wo, Ho = KaynakBoyut(i, o)
            g.mWo[i][o] = Wo; g.mHo[i][o] = Ho
            if o > oMaks or Wo > usW + EPS or Ho > usH + EPS:
                g.mAtla[i][o] = True
                continue
            nx = max(int((Wo + g.pGap - 0.000001) / cz) + 1, 1)
            ny = max(int((Ho + g.pGap - 0.000001) / cz) + 1, 1)
            g.mNx[i][o] = nx; g.mNy[i][o] = ny
            off = len(g.mL)
            g.mOff[i][o] = off
            g.mL += [nx] * ny; g.mR += [-1] * ny
            dolu = 0
            if g.srcTamam[i]:
                AralikCikar(i, o, aynaX, aynaY, 0, 1 / cz, 0, 1 / cz, max(0.125, 0.25 / cz), sis, 0.25, nx, ny, g.mL, g.mR, off)
                dK = KonturHucre(i, cz)
                if dK > 0: MaskeGenislet(off, nx, ny, dK)
                dolu = sum(1 for s in range(ny) if g.mL[off + s] <= g.mR[off + s])
            if dolu == 0:
                for s in range(ny): g.mL[off + s] = 0; g.mR[off + s] = nx - 1
            gen = 0
            for s in range(ny):
                if g.mR[off + s] - g.mL[off + s] + 1 > gen:
                    gen = g.mR[off + s] - g.mL[off + s] + 1; g.mGenisSat[i][o] = s
            g.mGenis[i][o] = gen
            for a in range(o):
                if not g.mAtla[i][a] and AyniMaske(i, a, o): g.mAtla[i][o] = True

def KonturHucre(i, cz):
    if not g.pKontur: return 0
    e = max(max(g.srcExL[i], g.srcExB[i]), max(g.srcOW[i] - g.srcGW[i] - g.srcExL[i], g.srcOH[i] - g.srcGH[i] - g.srcExB[i]))
    if e <= cz / 8: return 0
    return -math.floor(-((e - cz / 8) / cz))

def MaskeGenislet(off, nx, ny, d):
    tl = [0] * ny; tr = [0] * ny
    for satir in range(ny):
        a = nx; b = -1
        for q in range(satir - d, satir + d + 1):
            if 0 <= q <= ny - 1 and g.mL[off + q] <= g.mR[off + q]:
                a = min(a, g.mL[off + q]); b = max(b, g.mR[off + q])
        if a <= b:
            a = max(a - d, 0); b = min(b + d, nx - 1)
        tl[satir] = a; tr[satir] = b
    for satir in range(ny):
        g.mL[off + satir] = tl[satir]; g.mR[off + satir] = tr[satir]

def AyniMaske(i, o1, o2):
    if g.mNx[i][o1] != g.mNx[i][o2] or g.mNy[i][o1] != g.mNy[i][o2]: return False
    f1, f2 = g.mOff[i][o1], g.mOff[i][o2]
    return all(g.mL[f1 + s] == g.mL[f2 + s] and g.mR[f1 + s] == g.mR[f2 + s] for s in range(g.mNy[i][o1]))

# ------------------------------------------------------------------ ızgara
def IzgaraSifirla():
    g.gRun = [None] * g.gRows          # satır başına liste (VBA: gRun(c, yy))
    g.gKirli = [False] * g.gRows
    g.gBosSay = [0] * g.gRows

def SatirIsaretle(yy, c1, c2):
    """satırda [c1..c2] aralığını dolu yapar, koşu uzunluklarını yalnızca değişen yerde günceller"""
    if not g.gKirli[yy]:
        g.gRun[yy] = [g.gCols - c for c in range(g.gCols)]
        g.gKirli[yy] = True
        g.gBosSay[yy] = g.gCols
    row = g.gRun[yy]
    if c2 < g.gCols - 1:
        v = row[c2 + 1]
        if v > 0: onceki = 1; k = v
        else: onceki = -1; k = -v
    else:
        onceki = 0; k = 0
    yeniDolu = 0
    for c in range(c2, -1, -1):
        v = row[c]
        if c >= c1:
            if v > 0: yeniDolu += 1
            k = k + 1 if onceki == -1 else 1
            row[c] = -k; onceki = -1
        elif v < 0:
            k = k + 1 if onceki == -1 else 1
            if v == -k: break
            row[c] = -k; onceki = -1
        else:
            k = k + 1 if onceki == 1 else 1
            if v == k: break
            row[c] = k; onceki = 1
    g.gBosSay[yy] -= yeniDolu
    g.sayac_isaret = getattr(g, 'sayac_isaret', 0) + (c2 - c + 1)

def Sigar(off, ny, x, y):
    for satir in range(ny):
        yy = y + satir
        if g.gKirli[yy]:
            a = g.mL[off + satir]; b = g.mR[off + satir]
            if a <= b:
                c = x + a
                v = g.gRun[yy][c]
                if v < b - a + 1:
                    if v < 0: return False, -v
                    return False, v - g.gRun[yy][c + v]
    return True, 0

def YerBul(i, o, ustSinir, ySinir):
    nx = g.mNx[i][o]; ny = g.mNy[i][o]; off = g.mOff[i][o]
    xSon = g.gCols - nx
    v = math.floor((g.gUsW - g.mWo[i][o]) / g.mCz + 0.000001)
    if v < xSon: xSon = v
    ySon = g.gRows - ny
    v = math.floor((g.gUsH - g.mHo[i][o]) / g.mCz + 0.000001)
    if v < ySon: ySon = v
    if xSon < 0 or ySon < 0: return False, 0, 0
    gs = g.mGenisSat[i][o]; gen = g.mGenis[i][o]
    y = g.sDevY[i][o]; x = g.sDevX[i][o]
    while y <= ySon:
        if y + ny >= ustSinir: break
        if y > ySinir: break
        yy = y + gs
        eleme = g.gKirli[yy] and g.gBosSay[yy] < gen
        if not eleme:
            while x <= xSon:
                ok, atla = Sigar(off, ny, x, y)
                if ok:
                    g.sDevY[i][o] = y; g.sDevX[i][o] = x
                    return True, x, y
                x += atla
        y += 1; x = 0
    g.sDevY[i][o] = y; g.sDevX[i][o] = x
    return False, 0, 0

def SekilIsaretle(i, o, x, y):
    ny = g.mNy[i][o]; off = g.mOff[i][o]
    for satir in range(ny):
        a = g.mL[off + satir]; b = g.mR[off + satir]
        if a <= b:
            SatirIsaretle(y + satir, x + a, x + b)

def SekilDiz(n, ordr, yonKurali):
    m = len(g.mNx) - 1
    placed = [False] * (n + 1); pS = [0] * (n + 1); pCX = [0] * (n + 1); pCY = [0] * (n + 1); pO = [0] * (n + 1)
    kalan = n; plaka = 0; toplamUst = 0.0
    while kalan > 0:
        plaka += 1
        IzgaraSifirla()
        g.sDevY = [[0] * 4 for _ in range(m + 1)]; g.sDevX = [[0] * 4 for _ in range(m + 1)]
        konan = 0; plakaUst = 0.0
        for k in range(1, n + 1):
            it = ordr[k]
            if not placed[it]:
                i = g.iSrc[it]
                bo = -1
                for tur in (1, 2):
                    eniyiUst = eniyiY = eniyiX = 2147483647
                    for o in range(4):
                        izinli = not g.mAtla[i][o]
                        if izinli and tur == 1:
                            if yonKurali == 2 and (o & 1) == 1: izinli = False
                            if yonKurali == 3 and (o & 1) == 0: izinli = False
                        if izinli:
                            if yonKurali == 1:
                                ok, x, y = YerBul(i, o, 2147483647, eniyiY)
                                if ok:
                                    ust2 = y + g.mNy[i][o]
                                    if y < eniyiY or (y == eniyiY and x < eniyiX) or (y == eniyiY and x == eniyiX and ust2 < eniyiUst):
                                        eniyiY = y; eniyiX = x; eniyiUst = ust2
                                        bo = o; bx = x; ky = y
                            else:
                                ok, x, y = YerBul(i, o, eniyiUst, 2147483647)
                                if ok:
                                    eniyiUst = y + g.mNy[i][o]; bo = o; bx = x; ky = y
                    if bo >= 0 or yonKurali < 2: break
                if bo >= 0:
                    SekilIsaretle(i, bo, bx, ky)
                    placed[it] = True; pS[it] = plaka; pCX[it] = bx; pCY[it] = ky; pO[it] = bo
                    kalan -= 1; konan += 1
                    ust = ky * g.mCz + g.mHo[i][bo]
                    if ust > plakaUst: plakaUst = ust
        if konan == 0: return -1, None, None, None, None, 0
        toplamUst += plakaUst
    return plaka, pS, pCX, pCY, pO, toplamUst

def HucreUydur(m, cz):
    enCok = 0; enIyi = 0.0
    for i in range(1, m + 1):
        W, H = KaynakBoyut(i, 0)
        for d in (W, H):
            say = 0
            for kat in range(1, m + 1):
                W2, H2 = KaynakBoyut(kat, 0)
                if abs(W2 - d) < 0.05: say += 1
                if abs(H2 - d) < 0.05: say += 1
            if say > enCok: enCok = say; enIyi = d
        if i > 60: break
    if enIyi <= 0: return cz
    kat = int((enIyi + g.pGap) / cz + 0.5)
    if kat < 1: kat = 1
    yeni = (enIyi + g.pGap) / kat
    return yeni if cz * 0.7 <= yeni <= cz * 1.35 else cz

def IzgaraDene(n, m, allowRot, hedef, maksGecis, usW, usH, aynaX, aynaY):
    """Bir ızgara inceliğiyle dizer, en iyi sonucu tam boşluğa yaslar.
    Döner: (plaka sayısı, pS, x[], y[], pO, toplam boy, hücre) ya da None"""
    minBoyut = min(min(KaynakBoyut(i, 0)) for i in range(1, m + 1))
    cz = usW / hedef
    if minBoyut / 4 < cz: cz = minBoyut / 4
    if cz < usW / (hedef * 2): cz = usW / (hedef * 2)
    if cz < 0.5: cz = 0.5
    if ((usW + g.pGap) / cz) * ((usH + g.pGap) / cz) > 3000000.0:
        cz = math.sqrt((usW + g.pGap) * (usH + g.pGap) / 3000000.0)
    cz = HucreUydur(m, cz)
    g.gUsW = usW; g.gUsH = usH
    g.gCols = -math.floor(-((usW + g.pGap) / cz)) + 1
    g.gRows = -math.floor(-((usH + g.pGap) / cz)) + 1
    MaskeleriKur(m, cz, allowRot, aynaX, aynaY, usW, usH)
    kuralSay = 4 if allowRot else 2
    # alt sınır: tek sıraya sığan işte boy en uzun nesneden kısa olamaz
    altSinir = max((min(KaynakBoyut(i, 0)) if allowRot else KaynakBoyut(i, 0)[1]) for i in range(1, m + 1))
    rnd = random.Random(11)
    best = None; iyilesmeyen = 0
    for gecis in range(1, maksGecis + 1):
        g.gecisSay = getattr(g, 'gecisSay', 0) + 1
        sira = (gecis - 1) // kuralSay + 1
        key = [0.0] * (n + 1)
        for k in range(1, n + 1):
            i = g.iSrc[k]; W, H = KaynakBoyut(i, 0)
            if sira == 1: key[k] = g.srcAlan[i]
            elif sira == 2: key[k] = max(W, H) * 1e10 + g.srcAlan[i]
            elif sira == 3: key[k] = H * 1e10 + g.srcAlan[i]
            elif sira == 4: key[k] = W * 1e10 + g.srcAlan[i]
            else: key[k] = g.srcAlan[i] * (0.55 + 0.9 * rnd.random())
        ordr = [0] + sorted(range(1, n + 1), key=lambda k: -key[k])
        s, pS, pCX, pCY, pO, ust = SekilDiz(n, ordr, (gecis - 1) % kuralSay)
        if s > 0 and (best is None or s < best[0] or (s == best[0] and ust < best[5] - 0.01)):
            best = (s, pS, pCX, pCY, pO, ust); iyilesmeyen = 0
        else:
            iyilesmeyen += 1
        if best is not None:
            if best[0] == 1 and best[5] <= altSinir + cz: break
            if gecis >= kuralSay * 2 and iyilesmeyen >= kuralSay * 3: break
    if best is None: return None
    bestS, bS, bCX, bCY, bO, bestUst = best
    g.izgaraUst = bestUst
    ParcalariHazirla(n, bCX, bCY, bO, aynaX, aynaY)
    if getattr(g, 'sikistir', True): Sikistir(n, bS)
    topE = [0.0] * (bestS + 1)
    for k in range(1, n + 1):
        if g.ky2[k] > topE[bS[k]]: topE[bS[k]] = g.ky2[k]
    return bestS, bS, list(g.kx1), list(g.ky1), bO, sum(topE[1:]), cz, topE

def SekilYerlesimi(n, m, allowRot, kalite, usW, usH, pBasla, pRulo):
    aynaX = pBasla in (2, 4); aynaY = pBasla in (3, 4)
    kuralSay = 4 if allowRot else 2
    ayarlar = getattr(g, 'AYAR', None) or ([(100, 1)], [(130, 4), (190, 4)], [(120, 6), (170, 6), (240, 6)])
    g.gecisSay = 0
    en = None
    for hedef, sira in ayarlar[kalite]:
        r = IzgaraDene(n, m, allowRot, hedef, kuralSay * sira, usW, usH, aynaX, aynaY)
        if r and (en is None or r[0] < en[0] or (r[0] == en[0] and r[5] < en[5] - 0.01)): en = r
    if en is None: return None
    bestS, bS, ex, ey, bO, bestUst, cz, topE = en
    rS = [0] * (n + 1); rX = [0.0] * (n + 1); rY = [0.0] * (n + 1); rO = [0] * (n + 1)
    for k in range(1, n + 1):
        i = g.iSrc[k]
        Wo, Ho = KaynakBoyut(i, bO[k])
        xe = ex[k]; ye = ey[k]
        if aynaX: xe = usW - xe - Wo
        if aynaY:
            ye = (topE[bS[k]] if pRulo else usH) - ye - Ho
        rS[k] = bS[k]; rX[k] = xe; rY[k] = ye; rO[k] = bO[k]
    return bestS, rS, rX, rY, rO, bestUst, cz

# ------------------------------------------------------------------ sıkıştırma
def ParcalariHazirla(n, pCX, pCY, pO, aynaX, aynaY):
    g.kX = [0.0]; g.kY = [0.0]; g.kYeni = [False]; g.kEgri = [False]
    g.kIlk = [0] * (n + 1); g.kAdet = [0] * (n + 1); g.kKont = [0.0] * (n + 1)
    g.kx1 = [0.0] * (n + 1); g.ky1 = [0.0] * (n + 1); g.kx2 = [0.0] * (n + 1); g.ky2 = [0.0] * (n + 1)
    p = 0
    for k in range(1, n + 1):
        i = g.iSrc[k]; o = pO[k]
        Wo, Ho = KaynakBoyut(i, o)
        x0 = pCX[k] * g.mCz; y0 = pCY[k] * g.mCz
        g.kx1[k] = x0; g.ky1[k] = y0; g.kx2[k] = x0 + Wo; g.ky2[k] = y0 + Ho
        g.kIlk[k] = p + 1
        if g.srcTamam[i]:
            if g.pKontur:
                ex = g.srcExL[i]; ey = g.srcExB[i]; W = g.srcOW[i]; H = g.srcOH[i]
                g.kKont[k] = max(max(ex, ey), max(W - g.srcGW[i] - ex, H - g.srcGH[i] - ey))
            else:
                ex = ey = 0.0; W = g.srcGW[i]; H = g.srcGH[i]
            son = g.srcIlk[i] + g.srcAdet[i] - 1
            for j in range(g.srcIlk[i], son + 1):
                u = g.ptX[j] + ex; v = g.ptY[j] + ey
                if o == 1: t = u; u = H - v; v = t
                elif o == 2: u = W - u; v = H - v
                elif o == 3: t = u; u = v; v = W - t
                if aynaX: u = Wo - u
                if aynaY: v = Ho - v
                p += 1
                g.kX.append(x0 + u); g.kY.append(y0 + v)
                g.kYeni.append(g.ptYeni[j] or j == g.srcIlk[i]); g.kEgri.append(g.ptEgri[j])
        else:
            for (xx, yy, yeni) in ((x0, y0, True), (x0 + Wo, y0, False), (x0 + Wo, y0 + Ho, False), (x0, y0 + Ho, False), (x0, y0, False)):
                p += 1; g.kX.append(xx); g.kY.append(yy); g.kYeni.append(yeni); g.kEgri.append(False)
        g.kAdet[k] = p - g.kIlk[k] + 1

def Sikistir(n, pS):
    sinir = 2.5 * g.mCz + 1
    for tur in (1, 2):
        for yon in (0, 1):
            key = [0.0] * (n + 1)
            for k in range(1, n + 1):
                key[k] = -(pS[k] * 10000000.0 + (g.ky1[k] if yon == 0 else g.kx1[k]))
            sira = [0] + sorted(range(1, n + 1), key=lambda k: -key[k])
            for q in range(1, n + 1):
                a = sira[q]
                d = g.ky1[a] if yon == 0 else g.kx1[a]
                if d > sinir: d = sinir
                if d > 0.000001:
                    for b in range(1, n + 1):
                        if b != a and pS[b] == pS[a]:
                            c = KaymaPayi(a, b, g.pGap + g.kKont[a] + g.kKont[b], d, yon == 1)
                            if c < d: d = c
                            if d <= 0.000001: break
                    if d > 0.000001: ParcaKaydir(a, d, yon == 1)

def ParcaKaydir(a, d, yatay):
    for j in range(g.kIlk[a], g.kIlk[a] + g.kAdet[a]):
        if yatay: g.kX[j] -= d
        else: g.kY[j] -= d
    if yatay: g.kx1[a] -= d; g.kx2[a] -= d
    else: g.ky1[a] -= d; g.ky2[a] -= d

def NoktaAl(j, yatay):
    return (g.kY[j], g.kX[j]) if yatay else (g.kX[j], g.kY[j])

def Stadyum(px, q1x, q1y, q2x, q2y, gg):
    TOL = 0.000001
    xmin, xmax = (q1x, q2x) if q1x < q2x else (q2x, q1x)
    if px <= xmin - gg + TOL or px >= xmax + gg - TOL: return False, 0, 0
    ust = -1e30; alt = 1e30; var = False
    if gg > 0:
        for qx, qy in ((q1x, q1y), (q2x, q2y)):
            dx = px - qx
            if abs(dx) < gg - TOL:
                h = math.sqrt(gg * gg - dx * dx)
                ust = max(ust, qy + h); alt = min(alt, qy - h); var = True
    dx = q2x - q1x; dy = q2y - q1y
    if abs(dx) > 0.000000001:
        uz = math.sqrt(dx * dx + dy * dy)
        nx = -dy / uz; ny = dx / uz
        t = (px - q1x - gg * nx) / dx
        if 0 <= t <= 1:
            y = q1y + t * dy + gg * ny
            ust = max(ust, y); alt = min(alt, y); var = True
        if gg > 0:
            t = (px - q1x + gg * nx) / dx
            if 0 <= t <= 1:
                y = q1y + t * dy - gg * ny
                ust = max(ust, y); alt = min(alt, y); var = True
    return var, ust, alt

def KaymaPayi(a, b, gg, dMaks, yatay):
    TOL = 0.000001; UC = 0.0002; EGRI_PAYI = 0.06
    d = dMaks
    if yatay:
        ax1, ax2, ay1, ay2 = g.ky1[a], g.ky2[a], g.kx1[a], g.kx2[a]
        bx1, bx2, by1, by2 = g.ky1[b], g.ky2[b], g.kx1[b], g.kx2[b]
    else:
        ax1, ax2, ay1, ay2 = g.kx1[a], g.kx2[a], g.ky1[a], g.ky2[a]
        bx1, bx2, by1, by2 = g.kx1[b], g.kx2[b], g.ky1[b], g.ky2[b]
    if bx2 + gg <= ax1 or bx1 - gg >= ax2: return d
    if by1 >= ay2: return d
    if ay1 - by2 - gg >= d: return d
    sonA = g.kIlk[a] + g.kAdet[a] - 1; sonB = g.kIlk[b] + g.kAdet[b] - 1
    for j in range(g.kIlk[a] + 1, sonA + 1):
        if not g.kYeni[j]:
            p1x, p1y = NoktaAl(j - 1, yatay); p2x, p2y = NoktaAl(j, yatay)
            if min(p1y, p2y) - by2 - gg < d:
                if max(p1x, p2x) > bx1 - gg and min(p1x, p2x) < bx2 + gg:
                    uz = math.sqrt((p2x - p1x) ** 2 + (p2y - p1y) ** 2)
                    for tp in (1, 2):
                        if uz > 3 * UC:
                            f = UC / uz
                            if tp == 2: f = 1 - f
                        else: f = 0.5
                        px = p1x + (p2x - p1x) * f; py = p1y + (p2y - p1y) * f
                        if py - by2 - gg < d and px > bx1 - gg and px < bx2 + gg:
                            for m in range(g.kIlk[b] + 1, sonB + 1):
                                if not g.kYeni[m]:
                                    q1x, q1y = NoktaAl(m - 1, yatay); q2x, q2y = NoktaAl(m, yatay)
                                    if max(q1y, q2y) + gg > py - d:
                                        var, ust, alt = Stadyum(px, q1x, q1y, q2x, q2y, gg)
                                        if var:
                                            ek = EGRI_PAYI if g.kEgri[m] else 0
                                            if py >= ust - TOL:
                                                c = max(py - ust - ek, 0)
                                                if c < d: d = c
                                            elif py > alt + TOL:
                                                if py >= (ust + alt) / 2: d = 0
                        if uz <= 3 * UC: break
        if d <= 0: break
    if d > 0:
        for j in range(g.kIlk[b] + 1, sonB + 1):
            if not g.kYeni[j]:
                p1x, p1y = NoktaAl(j - 1, yatay); p2x, p2y = NoktaAl(j, yatay)
                if ay1 - max(p1y, p2y) - gg < d and min(p1y, p2y) < ay2:
                    if max(p1x, p2x) > ax1 - gg and min(p1x, p2x) < ax2 + gg:
                        uz = math.sqrt((p2x - p1x) ** 2 + (p2y - p1y) ** 2)
                        for tp in (1, 2):
                            if uz > 3 * UC:
                                f = UC / uz
                                if tp == 2: f = 1 - f
                            else: f = 0.5
                            px = p1x + (p2x - p1x) * f; py = p1y + (p2y - p1y) * f
                            if ay1 - py - gg < d and py < ay2 and px > ax1 - gg and px < ax2 + gg:
                                for m in range(g.kIlk[a] + 1, sonA + 1):
                                    if not g.kYeni[m]:
                                        q1x, q1y = NoktaAl(m - 1, yatay); q2x, q2y = NoktaAl(m, yatay)
                                        if min(q1y, q2y) - gg < py + d:
                                            var, ust, alt = Stadyum(px, q1x, q1y, q2x, q2y, gg)
                                            if var:
                                                ek = EGRI_PAYI if g.kEgri[m] else 0
                                                if py <= alt + TOL:
                                                    c = max(alt - py - ek, 0)
                                                    if c < d: d = c
                                                elif py < ust - TOL:
                                                    if py <= (ust + alt) / 2: d = 0
                            if uz <= 3 * UC: break
            if d <= 0: break
    return d

# ------------------------------------------------------------------ gerçek geometri (sınama)
def uygula_gercek(zincirler, o, hedefX, hedefY):
    """CorelDRAW'daki işlem: merkez etrafında o*90 derece saat yönü tersine döndür,
    sonra kutunun sol-alt köşesini hedefe taşı."""
    xs = [p[0] for z in zincirler for p in z]; ys = [p[1] for z in zincirler for p in z]
    cx = (min(xs) + max(xs)) / 2; cy = (min(ys) + max(ys)) / 2
    a = math.radians(90 * o); ca, sa = round(math.cos(a)), round(math.sin(a))
    yeni = [[(cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca) for x, y in z] for z in zincirler]
    xs = [p[0] for z in yeni for p in z]; ys = [p[1] for z in yeni for p in z]
    dx = hedefX - min(xs); dy = hedefY - min(ys)
    return [[(x + dx, y + dy) for x, y in z] for z in yeni]

def icinde(zincirler, px, py):
    """çift-tek kuralı (tüm zincirler birlikte); köşe çakışmalarına karşı py çok az kaydırılır"""
    xs = [p[0] for z in zincirler for p in z]; ys = [p[1] for z in zincirler for p in z]
    if px <= min(xs) + 1e-6 or px >= max(xs) - 1e-6 or py <= min(ys) + 1e-6 or py >= max(ys) - 1e-6: return False
    py += 1.2345e-5
    ic = False
    for z in zincirler:
        for j in range(len(z) - 1):
            x1, y1 = z[j]; x2, y2 = z[j + 1]
            if (y1 > py) != (y2 > py):
                if px < x1 + (py - y1) * (x2 - x1) / (y2 - y1): ic = not ic
    return ic

def kenar_noktalari(zincirler, adim):
    out = []
    for z in zincirler:
        for j in range(len(z) - 1):
            x1, y1 = z[j]; x2, y2 = z[j + 1]
            n = max(1, int(math.hypot(x2 - x1, y2 - y1) / adim))
            for t in range(n + 1):
                out.append((x1 + (x2 - x1) * t / n, y1 + (y2 - y1) * t / n))
    return out

def nokta_parca(px, py, x1, y1, x2, y2):
    dx = x2 - x1; dy = y2 - y1; L2 = dx * dx + dy * dy
    t = 0 if L2 == 0 else max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / L2))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))

def oklid(A, B):
    """iki çokgen zincir kümesinin sınırları arasındaki en kısa mesafe (tam)"""
    en = 1e30
    for P, Q in ((A, B), (B, A)):
        for z in P:
            for (px, py) in z:
                for w in Q:
                    for j in range(len(w) - 1):
                        d = nokta_parca(px, py, w[j][0], w[j][1], w[j + 1][0], w[j + 1][1])
                        if d < en: en = d
    return en

def kutu_zinciri(zincirler):
    xs = [p[0] for z in zincirler for p in z]; ys = [p[1] for z in zincirler for p in z]
    return cokgen((min(xs), min(ys)), (max(xs), min(ys)), (max(xs), max(ys)), (min(xs), max(ys)))

def sina(sekiller, kopya, usW, usH, gap, allowRot, pBasla, pRulo, kalite=1, ad='', kontur=None, kutular=(), sessiz=False):
    m = len(sekiller)
    g.pGap = gap
    kaynaklari_kur(sekiller, kontur is not None, kontur, kutular)
    # şekli okunamayan nesne gerçekte kutusu kadar yer kaplar sayılır
    gercek = [kutu_zinciri(z) if (i + 1) in kutular else z for i, z in enumerate(sekiller)]
    ek = [0.0] + [(kontur[i] if kontur else 0.0) for i in range(m)]
    for i in range(1, m + 1): g.srcAlan[i] = AlanHesapla(i)
    g.iSrc = [0] + [i for i in range(1, m + 1) for _ in range(kopya)]
    n = len(g.iSrc) - 1
    t0 = time.time()
    son = SekilYerlesimi(n, m, allowRot, kalite, usW, usH, pBasla, pRulo)
    sure = time.time() - t0
    assert son, 'yerleşim yok'
    S, rS, rX, rY, rO, ust, cz = son
    # gerçek yerleşim
    yer = {}
    for k in range(1, n + 1):
        e = ek[g.iSrc[k]]
        yer[k] = uygula_gercek(gercek[g.iSrc[k] - 1], rO[k], rX[k] + e, rY[k] + e)
    hata = 0; enAzAra = 1e9; g.tamAra = 0
    for s in range(1, S + 1):
        ks = [k for k in range(1, n + 1) if rS[k] == s]
        kutu = {}
        for k in ks:
            xs = [p[0] for z in yer[k] for p in z]; ys = [p[1] for z in yer[k] for p in z]
            e = ek[g.iSrc[k]]
            kutu[k] = (min(xs) - e, min(ys) - e, max(xs) + e, max(ys) + e)
            if kutu[k][0] < -1e-6 or kutu[k][1] < -1e-6 or kutu[k][2] > usW + 1e-6 or kutu[k][3] > usH + 1e-6:
                hata += 1; print('  PLAKA DIŞI', k, kutu[k])
        kn = {k: kenar_noktalari(yer[k], 0.5) for k in ks}
        for a in ks:
            for b in ks:
                if a >= b: continue
                A, B = kutu[a], kutu[b]
                gerek = gap + ek[g.iSrc[a]] + ek[g.iSrc[b]]
                if A[0] > B[2] + gap + 1 or B[0] > A[2] + gap + 1 or A[1] > B[3] + gap + 1 or B[1] > A[3] + gap + 1: continue
                # üst üste binme: birinin kenar noktası diğerinin içinde mi
                # üst üste binme: birinin kenar noktası diğerinin içinde ve kenarından 0,002 mm'den derinde mi
                derin = 0.0
                for P, Q in ((a, b), (b, a)):
                    for x, y in kn[P]:
                        if icinde(yer[Q], x, y):
                            dd = min(nokta_parca(x, y, w[j][0], w[j][1], w[j + 1][0], w[j + 1][1]) for w in yer[Q] for j in range(len(w) - 1))
                            if dd > derin: derin = dd
                if derin > 0.002:
                    hata += 1; print('  ÇAKIŞMA', a, b, 'derinlik', round(derin, 4))
                    continue
                d = oklid(yer[a], yer[b])
                enAzAra = min(enAzAra, d)
                if d < gerek - 0.001: hata += 1; print('  BOŞLUK AZ', a, b, round(d, 4), 'gereken', round(gerek, 4))
                if abs(d - gerek) < 0.001: g.tamAra = getattr(g, 'tamAra', 0) + 1
                d -= ek[g.iSrc[a]] + ek[g.iSrc[b]]
    alan = sum(g.srcAlan[g.iSrc[k]] for k in range(1, n + 1))
    if not sessiz or hata: print(f'{ad:34s} baş={pBasla} rulo={int(pRulo)} | {n:3d} nesne {S} plaka  boy {g.izgaraUst:7.1f} -> {ust:7.1f} mm  ızgara {cz:4.2f}  '
          f'doluluk %{100 * alan / (usW * ust):4.1f}  en az ara {enAzAra if enAzAra < 1e8 else 0:6.3f}  tam boşlukta {getattr(g, "tamAra", 0):3d} çift  {g.gecisSay:3d} geçiş {sure:5.2f} sn  '
          + ('TAMAM' if hata == 0 else f'*** {hata} HATA ***'))
    return hata, (S, rS, rX, rY, rO, ust, cz)

# ------------------------------------------------------------------ önizleme resmi
def RGB(r, gg, b): return r + gg * 256 + b * 65536

def BmpLong(konum, v):
    g.bm[konum] = v & 255; g.bm[konum + 1] = (v // 256) & 255
    g.bm[konum + 2] = (v // 65536) & 255; g.bm[konum + 3] = (v // 16777216) & 255

def BmpHazirla(renk):
    g.bmSatir = ((g.bmW * 3 + 3) // 4) * 4
    boyut = 54 + g.bmSatir * g.bmH
    g.bm = bytearray(boyut)
    g.bm[0] = 66; g.bm[1] = 77
    BmpLong(2, boyut); BmpLong(10, 54); BmpLong(14, 40); BmpLong(18, g.bmW); BmpLong(22, g.bmH)
    g.bm[26] = 1; g.bm[28] = 24
    BmpLong(34, g.bmSatir * g.bmH); BmpLong(38, 2835); BmpLong(42, 2835)
    kr = renk & 255; kg = (renk // 256) & 255; kb = (renk // 65536) & 255
    for y in range(g.bmH):
        p = 54 + y * g.bmSatir
        for x in range(g.bmW):
            g.bm[p] = kb; g.bm[p + 1] = kg; g.bm[p + 2] = kr; p += 3

def BmpYatay(satir, c1, c2, renk):
    c1 = int(c1); c2 = int(c2)
    if satir < 0 or satir > g.bmH - 1: return
    if c1 < 0: c1 = 0
    if c2 > g.bmW - 1: c2 = g.bmW - 1
    if c1 > c2: return
    kr = renk & 255; kg = (renk // 256) & 255; kb = (renk // 65536) & 255
    p = 54 + (g.bmH - 1 - satir) * g.bmSatir + c1 * 3
    for x in range(c1, c2 + 1):
        g.bm[p] = kb; g.bm[p + 1] = kg; g.bm[p + 2] = kr; p += 3

def BmpKutu(x1, y1, x2, y2, renk):
    for y in range(y1, y2 + 1): BmpYatay(y, x1, x2, renk)

def BmpCerceve(x1, y1, x2, y2, renk):
    BmpYatay(y1, x1, x2, renk); BmpYatay(y2, x1, x2, renk)
    for y in range(y1, y2 + 1):
        BmpYatay(y, x1, x1, renk); BmpYatay(y, x2, x2, renk)

def BmpSekil(r1, r2, L, R, ic, kenar):
    for satir in range(r1, r2 + 1):
        a = L[satir]; b = R[satir]
        if a <= b:
            BmpYatay(satir, a, b, ic); BmpYatay(satir, a, a, kenar); BmpYatay(satir, b, b, kenar)
            for q in (-1, 1):
                if satir + q < r1 or satir + q > r2:
                    BmpYatay(satir, a, b, kenar)
                else:
                    pa = L[satir + q]; pb = R[satir + q]
                    if pa > pb: BmpYatay(satir, a, b, kenar)
                    else:
                        if pa > a: BmpYatay(satir, a, min(b, pa), kenar)
                        if pb < b: BmpYatay(satir, max(a, pb), b, kenar)

def CizResim(hs, pMatW, pKenar, gosterPlaka, n, rS, rX, rY, rO, icW=400, icH=424):
    g.bmW = int(round(icW * 1.5)); g.bmH = int(round(icH * 1.5))
    BmpHazirla(RGB(236, 238, 240))
    sc = min((g.bmW - 46) / pMatW, (g.bmH - 46) / hs)
    sx = (g.bmW - pMatW * sc) / 2; sy = (g.bmH - hs * sc) / 2
    x1 = math.floor(sx); y1 = math.floor(sy); x2 = math.floor(sx + pMatW * sc); y2 = math.floor(sy + hs * sc)
    BmpKutu(x1 + 4, y1 + 4, x2 + 4, y2 + 4, RGB(212, 215, 219))
    BmpKutu(x1, y1, x2, y2, RGB(255, 255, 255))
    if pKenar > 0:
        BmpCerceve(math.floor(sx + pKenar * sc), math.floor(sy + pKenar * sc),
                   math.floor(sx + (pMatW - pKenar) * sc), math.floor(sy + (hs - pKenar) * sc), RGB(215, 215, 215))
    satL = [0] * g.bmH; satR = [0] * g.bmH
    for k in range(1, n + 1):
        if rS[k] == gosterPlaka:
            i = g.iSrc[k]
            w, h = KaynakBoyut(i, rO[k]); x = rX[k]; y = rY[k]
            r1 = math.floor(sy + (hs - pKenar - y - h) * sc) - 2
            r2 = math.floor(sy + (hs - pKenar - y) * sc) + 2
            if r1 < 0: r1 = 0
            if r2 > g.bmH - 1: r2 = g.bmH - 1
            if r1 <= r2:
                for satir in range(r1, r2 + 1): satL[satir] = g.bmW; satR[satir] = -1
                if g.srcTamam[i]:
                    AralikCikar(i, rO[k], False, False, sx + (pKenar + x) * sc, sc,
                                sy + (hs - pKenar - y) * sc, -sc, 0, 0, 0.5, g.bmW, g.bmH, satL, satR, 0)
                else:
                    cL = math.floor(sx + (pKenar + x) * sc); cR = math.floor(sx + (pKenar + x + w) * sc)
                    for satir in range(r1, r2 + 1): satL[satir] = cL; satR[satir] = cR
                if rO[k] != 0: BmpSekil(r1, r2, satL, satR, RGB(214, 232, 160), RGB(120, 150, 30))
                else: BmpSekil(r1, r2, satL, satR, RGB(178, 226, 220), RGB(20, 150, 135))
    BmpCerceve(x1, y1, x2, y2, RGB(220, 40, 40))
    BmpCerceve(x1 + 1, y1 + 1, x2 - 1, y2 - 1, RGB(220, 40, 40))
    return bytes(g.bm)

# ------------------------------------------------------------------ örnek şekiller
def daire(r, n=72): return [[(r + r * math.cos(2 * math.pi * t / n), r + r * math.sin(2 * math.pi * t / n)) for t in range(n + 1)]]
def cokgen(*p): return [list(p) + [p[0]]]
def Lsekil(a, b, k): return cokgen((0, 0), (a, 0), (a, k), (k, k), (k, b), (0, b))
def ucgen(a, b): return cokgen((0, 0), (a, 0), (0, b))
def dikd(a, b): return cokgen((0, 0), (a, 0), (a, b), (0, b))
def yildiz(R, r, n=5):
    p = []
    for t in range(2 * n):
        rr = R if t % 2 == 0 else r; an = math.pi / 2 + math.pi * t / n
        p.append((R + rr * math.cos(an), R + rr * math.sin(an)))
    return cokgen(*p)
def halka(R, r): return [daire(R)[0], [(R - r + x, R - r + y) for x, y in daire(r)[0]]]
def Tsekil(a, b, k):
    return cokgen((0, b - k), ((a - k) / 2, b - k), ((a - k) / 2, 0), ((a + k) / 2, 0),
                  ((a + k) / 2, b - k), (a, b - k), (a, b), (0, b))

if __name__ == '__main__':
    toplam = 0
    karisik = [daire(50), daire(50), daire(35), Lsekil(120, 120, 40), ucgen(140, 90), yildiz(60, 25), halka(45, 20), Tsekil(110, 90, 30), dikd(80, 30)]
    for pBasla in range(5):
        for pRulo in (True, False):
            h, _ = sina(karisik, 3, 600, 1500, 3, True, pBasla, pRulo, ad='karışık şekiller x3')
            toplam += h
    h, _ = sina(karisik, 3, 600, 1500, 0, True, 0, True, ad='karışık, boşluk 0'); toplam += h
    h, _ = sina(karisik, 3, 600, 1500, 3, False, 0, True, ad='karışık, döndürme yok'); toplam += h
    h, _ = sina([ucgen(140, 90)], 30, 600, 3000, 2, True, 0, True, ad='30 üçgen'); toplam += h
    h, _ = sina([daire(40)], 40, 500, 3000, 2, True, 1, True, ad='40 daire (zemin-orta)'); toplam += h
    h, _ = sina([Lsekil(100, 150, 35)], 24, 620, 3000, 4, True, 0, True, kalite=2, ad='24 L şekli (en az fire)'); toplam += h
    h, _ = sina([dikd(430, 560)], 28, 1490, 9490, 0, True, 0, True, ad='28 menü (dikdörtgen)'); toplam += h
    h, _ = sina(karisik, 12, 600, 700, 3, True, 0, False, ad='çok plakalı (600x700)'); toplam += h
    # --- kontur ölçüye katılınca, şekli okunamayan nesneler, tek nesne, uç durumlar
    h, _ = sina(karisik, 3, 600, 1500, 3, True, 0, True, ad='kontur 1 mm ölçüye katılı', kontur=[1.0] * 9); toplam += h
    h, _ = sina(karisik, 3, 600, 1500, 0, True, 2, True, ad='kontur farklı kalınlıklar', kontur=[0.1, 0.5, 2.0, 0.0, 1.5, 0.3, 0.8, 0.05, 1.0]); toplam += h
    h, _ = sina(karisik, 3, 600, 1500, 3, True, 0, True, ad='3 nesne kutu sayılıyor', kutular=(2, 5, 8)); toplam += h
    h, _ = sina(karisik, 3, 600, 1500, 2, True, 4, False, ad='hepsi kutu sayılıyor', kutular=tuple(range(1, 10))); toplam += h
    h, _ = sina([yildiz(60, 25)], 1, 600, 1500, 3, True, 0, True, ad='tek nesne'); toplam += h
    h, _ = sina([dikd(600, 40), daire(20)], 4, 600, 1500, 0, True, 1, True, ad='plaka eninde nesne'); toplam += h
    h, _ = sina([dikd(3, 2), daire(150), ucgen(4, 5)], 6, 400, 3000, 1, True, 0, True, ad='çok küçük ve çok büyük'); toplam += h
    for kal in (0, 1, 2):
        h, _ = sina(karisik, 5, 1144, 9494, 5, True, 1, True, kalite=kal, ad=f'115 cm rulo, arama düzeyi {kal}'); toplam += h

    # --- rastgele işler
    rnd = random.Random(2024)
    def rastgele_sekil():
        t = rnd.choice('dksyLTu')
        b = rnd.uniform(8, 160)
        if t == 'd': return daire(b / 2, 40)
        if t == 'k': return dikd(b, b * rnd.uniform(0.2, 2.5))
        if t == 's':   # girintili rastgele çokgen
            n = rnd.randint(5, 11); p = []
            for q in range(n):
                r = b / 2 * rnd.uniform(0.35, 1.0); an = 2 * math.pi * q / n
                p.append((b / 2 + r * math.cos(an), b / 2 + r * math.sin(an)))
            return cokgen(*p)
        if t == 'y': return yildiz(b / 2, b / 2 * rnd.uniform(0.3, 0.6), rnd.randint(4, 8))
        if t == 'L': return Lsekil(b, b * rnd.uniform(0.6, 1.6), b * rnd.uniform(0.2, 0.5))
        if t == 'T': return Tsekil(b, b * rnd.uniform(0.6, 1.4), b * rnd.uniform(0.2, 0.4))
        return ucgen(b, b * rnd.uniform(0.4, 1.5))
    rastHata = 0
    for deneme in range(1, 41):
        sek = [rastgele_sekil() for _ in range(rnd.randint(2, 14))]
        enBuyuk = max(max(max(p[0] for z in s_ for p in z), max(p[1] for z in s_ for p in z)) for s_ in sek)
        usW = rnd.uniform(enBuyuk + 5, enBuyuk * 6)
        usH = rnd.choice([9494, enBuyuk * rnd.uniform(1.5, 4)])
        kon = [rnd.choice([0, 0.1, 0.5, 1.5]) for _ in sek] if rnd.random() < 0.3 else None
        ku = tuple(i + 1 for i in range(len(sek)) if rnd.random() < 0.15)
        h, _ = sina(sek, rnd.randint(1, 4), usW, usH, rnd.choice([0, 0, 1, 2.5, 5, 10]), rnd.random() < 0.7,
                    rnd.randint(0, 4), rnd.random() < 0.6, kalite=rnd.randint(0, 2), ad=f'rastgele {deneme}',
                    kontur=kon, kutular=ku, sessiz=True)
        rastHata += h
    print(f'rastgele 40 iş: {rastHata} hata')
    toplam += rastHata
    print('TOPLAM HATA:', toplam)
    if len(sys.argv) > 1:
        # önizleme resmini üret (karışık şekiller, 600 mm en, kenar 5, rulo)
        h, (S, rS, rX, rY, rO, ust, cz) = sina(karisik, 3, 590, 1500, 3, True, 0, True, ad='önizleme için')
        n = len(g.iSrc) - 1
        open(sys.argv[1], 'wb').write(CizResim(ust + 10, 600, 5, 1, n, rS, rX, rY, rO))
        print('resim yazıldı:', sys.argv[1])
    sys.exit(1 if toplam else 0)
