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
def kaynaklari_kur(sekiller, pKontur=False):
    """sekiller: [(noktalar[(x,y)..] zincir listesi)] sayfa koordinatında çokgen zincirleri"""
    m = len(sekiller)
    g.srcTamam = [False] * (m + 2); g.srcIlk = [0] * (m + 2); g.srcAdet = [0] * (m + 2)
    g.srcGW = [0.0] * (m + 2); g.srcGH = [0.0] * (m + 2)
    g.srcExL = [0.0] * (m + 2); g.srcExB = [0.0] * (m + 2)
    g.srcOW = [0.0] * (m + 2); g.srcOH = [0.0] * (m + 2); g.srcAlan = [0.0] * (m + 2)
    g.ptX = [0.0]; g.ptY = [0.0]; g.ptYeni = [False]; g.ptN = 0
    g.pKontur = pKontur
    for i, zincirler in enumerate(sekiller, 1):
        if zincirler is None:   # şekli okunamayan nesne: (w, h) kutu
            continue
        xs = [p[0] for z in zincirler for p in z]; ys = [p[1] for z in zincirler for p in z]
        gx, gy = min(xs), min(ys)
        g.srcGW[i] = max(xs) - gx; g.srcGH[i] = max(ys) - gy
        g.srcOW[i] = g.srcGW[i]; g.srcOH[i] = g.srcGH[i]
        g.srcIlk[i] = g.ptN + 1
        for z in zincirler:
            for j, (x, y) in enumerate(z):
                g.ptX.append(x - gx); g.ptY.append(y - gy); g.ptYeni.append(j == 0); g.ptN += 1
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

def AyniMaske(i, o1, o2):
    if g.mNx[i][o1] != g.mNx[i][o2] or g.mNy[i][o1] != g.mNy[i][o2]: return False
    f1, f2 = g.mOff[i][o1], g.mOff[i][o2]
    return all(g.mL[f1 + s] == g.mL[f2 + s] and g.mR[f1 + s] == g.mR[f2 + s] for s in range(g.mNy[i][o1]))

# ------------------------------------------------------------------ ızgara
def IzgaraSifirla():
    g.gRun = [None] * g.gRows          # satır başına liste (VBA: gRun(c, yy))
    g.gKirli = [False] * g.gRows
    g.gBosMaks = [0] * g.gRows

def SatirKosulari(yy):
    row = g.gRun[yy]; onceki = 0; k = 0; enBos = 0
    for c in range(g.gCols - 1, -1, -1):
        if row[c] < 0:
            k = k + 1 if onceki == -1 else 1
            row[c] = -k; onceki = -1
        else:
            k = k + 1 if onceki == 1 else 1
            row[c] = k; onceki = 1
            if k > enBos: enBos = k
    g.gBosMaks[yy] = enBos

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
        eleme = g.gKirli[yy] and g.gBosMaks[yy] < gen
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
            yy = y + satir
            if not g.gKirli[yy]:
                g.gRun[yy] = [1] * g.gCols
                g.gKirli[yy] = True
            for c in range(x + a, x + b + 1): g.gRun[yy][c] = -1
            SatirKosulari(yy)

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

def SekilYerlesimi(n, m, allowRot, kalite, usW, usH, pBasla, pRulo):
    hedef = (120, 200, 320)[kalite]
    minBoyut = min(min(KaynakBoyut(i, 0)) for i in range(1, m + 1))
    cz = usW / hedef
    if minBoyut / 6 < cz: cz = minBoyut / 6
    if cz < usW / 600: cz = usW / 600
    if cz < 0.5: cz = 0.5
    if ((usW + g.pGap) / cz) * ((usH + g.pGap) / cz) > 3000000.0:
        cz = math.sqrt((usW + g.pGap) * (usH + g.pGap) / 3000000.0)
    cz = HucreUydur(m, cz)
    g.gUsW = usW; g.gUsH = usH
    g.gCols = -math.floor(-((usW + g.pGap) / cz)) + 1
    g.gRows = -math.floor(-((usH + g.pGap) / cz)) + 1
    aynaX = pBasla in (2, 4); aynaY = pBasla in (3, 4)
    MaskeleriKur(m, cz, allowRot, aynaX, aynaY, usW, usH)
    rnd = random.Random(11)
    best = None
    kuralSay = 4 if allowRot else 2
    maksGecis = (kuralSay, kuralSay * 6, kuralSay * (6 + 40 // 2))[kalite]
    for gecis in range(1, maksGecis + 1):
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
            best = (s, pS, pCX, pCY, pO, ust)
    if best is None: return None
    bestS, bS, bCX, bCY, bO, bestUst = best
    topE = [0.0] * (bestS + 1)
    for k in range(1, n + 1):
        ye = bCY[k] * cz + g.mHo[g.iSrc[k]][bO[k]]
        if ye > topE[bS[k]]: topE[bS[k]] = ye
    rS = [0] * (n + 1); rX = [0.0] * (n + 1); rY = [0.0] * (n + 1); rO = [0] * (n + 1)
    for k in range(1, n + 1):
        i = g.iSrc[k]
        xe = bCX[k] * cz; ye = bCY[k] * cz
        if aynaX: xe = usW - xe - g.mWo[i][bO[k]]
        if aynaY:
            ye = (topE[bS[k]] if pRulo else usH) - ye - g.mHo[i][bO[k]]
        rS[k] = bS[k]; rX[k] = xe; rY[k] = ye; rO[k] = bO[k]
    return bestS, rS, rX, rY, rO, bestUst, cz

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

def sina(sekiller, kopya, usW, usH, gap, allowRot, pBasla, pRulo, kalite=1, ad=''):
    m = len(sekiller)
    g.pGap = gap
    kaynaklari_kur(sekiller)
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
        yer[k] = uygula_gercek(sekiller[g.iSrc[k] - 1], rO[k], rX[k], rY[k])
    hata = 0; enAzAra = 1e9
    for s in range(1, S + 1):
        ks = [k for k in range(1, n + 1) if rS[k] == s]
        kutu = {}
        for k in ks:
            xs = [p[0] for z in yer[k] for p in z]; ys = [p[1] for z in yer[k] for p in z]
            kutu[k] = (min(xs), min(ys), max(xs), max(ys))
            if kutu[k][0] < -1e-6 or kutu[k][1] < -1e-6 or kutu[k][2] > usW + 1e-6 or kutu[k][3] > usH + 1e-6:
                hata += 1; print('  PLAKA DIŞI', k, kutu[k])
        kn = {k: kenar_noktalari(yer[k], 0.5) for k in ks}
        for a in ks:
            for b in ks:
                if a >= b: continue
                A, B = kutu[a], kutu[b]
                if A[0] > B[2] + gap + 1 or B[0] > A[2] + gap + 1 or A[1] > B[3] + gap + 1 or B[1] > A[3] + gap + 1: continue
                # üst üste binme: birinin kenar noktası diğerinin içinde mi
                if any(icinde(yer[b], x, y) for x, y in kn[a]) or any(icinde(yer[a], x, y) for x, y in kn[b]):
                    hata += 1; print('  ÇAKIŞMA', a, b)
                    continue
                d = min(max(abs(x1 - x2), abs(y1 - y2)) for x1, y1 in kn[a] for x2, y2 in kn[b])
                enAzAra = min(enAzAra, d)
                if d < gap - 0.5: hata += 1; print('  BOŞLUK AZ', a, b, round(d, 2))
    alan = sum(g.srcAlan[g.iSrc[k]] for k in range(1, n + 1))
    print(f'{ad:34s} baş={pBasla} rulo={int(pRulo)} | {n:3d} nesne {S} plaka  boy {ust:7.1f} mm  ızgara {cz:4.2f}  '
          f'doluluk %{100 * alan / (usW * ust):4.1f}  en az ara {enAzAra if enAzAra < 1e8 else 0:5.2f}  {sure:4.1f} sn  '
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
    print('TOPLAM HATA:', toplam)
    if len(sys.argv) > 1:
        # önizleme resmini üret (karışık şekiller, 600 mm en, kenar 5, rulo)
        h, (S, rS, rX, rY, rO, ust, cz) = sina(karisik, 3, 590, 1500, 3, True, 0, True, ad='önizleme için')
        n = len(g.iSrc) - 1
        open(sys.argv[1], 'wb').write(CizResim(ust + 10, 600, 5, 1, n, rS, rX, rY, rO))
        print('resim yazıldı:', sys.argv[1])
    sys.exit(1 if toplam else 0)
