"""VBA motorunun kendisini sınar.

src/frmDizme_kod.txt içindeki hesap yordamları vba_cevir.py ile Python'a çevrilir ve motor_testi.py'deki
kesin denetimlerden (çakışma, nesneler arası tam mesafe, plaka sınırı, boşta kalan nesne) geçirilir.
motor_testi.py Python karşılığını sınar; bu dosya VBA metnini sınar: ikisi aynı sonucu vermelidir.

Kullanım: python3 araclar/vba_sinama.py [hizli | tam | yuk TOHUM ADET MOD]
"""
import math, os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor_testi as T
import vba_cevir as V

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADLAR = '''Min2 Max2 SiraOlustur ZincirYuzleri ProfilCikar AyniKaynak SiniflariKur KaynakBoyut AralikCikar AlanHesapla
MaskeYerAc MaskeleriKur KonturHucre MaskeGenislet AyniMaske IzgaraSifirla SatirIsaretle Sigar YerBul SekilIsaretle SekilDiz
TipikOlcu HucreSec IzgaraDene SekilYerlesimi HucreUydur ParcalariHazirla ParcaTasi SiraYenile SiralariKur IlkAday CiftPayi
SerbestPay TabanPayi ParcaKaydir TamKaydir SureDoldu Oturt Sikistir Stadyum KaymaPayi SiraHazirla ParcaKoy SiraYukseklik
SiraSabitKur SiraToplam SiraOlc SiraKur SiraDizme'''.split()

alan, M, KOD = V.yukle(os.path.join(KOK, 'src', 'frmDizme_kod.txt'), ADLAR)
alan['_Timer'] = lambda: 0.0          # süre sınırları sınamada devreye girmesin (çevrilmiş kod yavaş çalışır)
if os.environ.get('TEK'):
    # koordinatları 32 bit saklayarak sayı yuvarlamasına dayanıklılığı sına (VBA'da Double'dır)
    M.ptX.tur = 'single'; M.ptY.tur = 'single'
g = T.g

class _Etiket:
    Caption = ''

def vbaYerlesim(n, m, allowRot, kalite, usW, usH, pBasla, pRulo, ustSinir=None):
    """motor_testi.SekilYerlesimi ile aynı arayüz; hesabı VBA kodu yapar"""
    M.pGap = float(g.pGap); M.pKontur = bool(g.pKontur); M.pBasla = pBasla; M.pRulo = bool(pRulo)
    M.durdur = False; M.sekilApiYok = False; M.lblBilgi = _Etiket()
    for ad in ('srcTamam', 'srcIlk', 'srcAdet', 'srcGW', 'srcGH', 'srcExL', 'srcExB', 'srcOW', 'srcOH', 'srcAlan'):
        d = getattr(M, ad); d.redim([(1, m + 1)])
        if ad != 'srcAlan':
            kay = getattr(g, ad)
            for i in range(1, m + 1): d[i] = kay[i]
    boy = max(g.ptN, 1)
    for ad in ('ptX', 'ptY', 'ptYeni', 'ptEgri', 'ptSol'):
        getattr(M, ad).redim([(1, boy)])
    for j in range(1, g.ptN + 1):
        M.ptX[j] = g.ptX[j]; M.ptY[j] = g.ptY[j]; M.ptYeni[j] = g.ptYeni[j]; M.ptEgri[j] = g.ptEgri[j]
    M.ptN = g.ptN
    for i in range(1, m + 1):
        if g.srcTamam[i]: alan['f_ZincirYuzleri'](i)
        M.srcAlan[i] = alan['f_AlanHesapla'](i)
    alan['f_SiniflariKur'](m)
    M.iSrc.redim([(1, n)])
    for k in range(1, n + 1): M.iSrc[k] = g.iSrc[k]
    # dikdörtgen sonucu yerine: çok plakalı, çok uzun bir sonuç (şekil sonucu her zaman daha iyi çıksın)
    if ustSinir is None:
        M.rSheets = 3000
        M.ustY.redim([(1, 3000)])
        for s in range(1, 3001): M.ustY[s] = 1e7 + M.pGap
    else:
        M.rSheets = 1
        M.ustY.redim([(1, 1)]); M.ustY[1] = ustSinir + M.pGap
    for ad in ('rS', 'rX', 'rY', 'rO'): getattr(M, ad).redim([(1, n)])
    ok = alan['f_SekilYerlesimi'](n, m, allowRot, kalite, float(usW), float(usH))
    if not ok: return None
    S = M.rSheets
    rS = [0] + [M.rS[k] for k in range(1, n + 1)]
    rX = [0.0] + [M.rX[k] for k in range(1, n + 1)]
    rY = [0.0] + [M.rY[k] for k in range(1, n + 1)]
    rO = [0] + [M.rO[k] for k in range(1, n + 1)]
    aynaY = pBasla in (3, 4)
    ust = 0.0
    for s in range(1, S + 1):
        ks = [k for k in range(1, n + 1) if rS[k] == s]
        if aynaY and not pRulo: ust += usH - min(rY[k] for k in ks)
        else: ust += max(rY[k] + T.KaynakBoyut(g.iSrc[k], rO[k])[1] for k in ks)
    g.izgaraUst = ust; g.gecisSay = 0; g.sureSikistir = 0.0; g.sureSira = 0.0
    g.siraKullanildi = None
    return S, rS, rX, rY, rO, ust, M.mCz

def elips(a, b, n=40): return [[(a + a * math.cos(2 * math.pi * t / n), b + b * math.sin(2 * math.pi * t / n)) for t in range(n + 1)]]
def igne(w, h): return T.cokgen((0, 0), (w, 0), (w / 2, h))
def okSekli(w, h): return T.cokgen((0, h * 0.3), (w * 0.6, h * 0.3), (w * 0.6, 0), (w, h / 2), (w * 0.6, h), (w * 0.6, h * 0.7), (0, h * 0.7))
def Csekil(w, h, k): return T.cokgen((0, 0), (w, 0), (w, k), (k, k), (k, h - k), (w, h - k), (w, h), (0, h))

def karsilastir(ad, sek, kop, usW, usH, gap, rot, bas, rulo, kalite=1, kontur=None, kutular=()):
    """Aynı işi önce Python karşılığıyla, sonra VBA koduyla çözer; ikisini de denetler."""
    T.SekilYerlesimi = PY
    try:
        hP, rP = T.sina(sek, kop, usW, usH, gap, rot, bas, rulo, kalite=kalite, ad=ad, kontur=kontur, kutular=kutular, sessiz=True)
    except AssertionError:
        print(f'{ad:30s} (plakaya sığmayan nesne var, atlandı)', flush=True)
        return 0, 0, True
    bosP = len(g.gevsekler)
    T.SekilYerlesimi = vbaYerlesim
    t = time.time()
    try:
        hV, rV = T.sina(sek, kop, usW, usH, gap, rot, bas, rulo, kalite=kalite, ad=ad + ' [VBA]', kontur=kontur, kutular=kutular, sessiz=True)
    except AssertionError:
        # VBA, hiçbir nesnenin şekli okunamadıysa gerçek şekil dizmeyi hiç denemez (dikdörtgen sonucu kalır)
        T.SekilYerlesimi = PY
        if len(kutular) == len(sek):
            print(f'{ad:30s} (bütün nesneler kutu: VBA şekil dizmeyi denemez, atlandı)', flush=True)
            return 0, 0, True
        raise
    bosV = len(g.gevsekler)
    T.SekilYerlesimi = PY
    ayni = (rP[0] == rV[0] and abs(rP[5] - rV[5]) < 0.02)
    print(f'{ad:30s} Python: {rP[0]} plaka {rP[5]:8.2f} mm hata {hP} boşta {bosP} | VBA: {rV[0]} plaka {rV[5]:8.2f} mm hata {hV} boşta {bosV}'
          f' ({time.time() - t:5.1f} sn)  {"AYNI" if ayni else "FARKLI"}', flush=True)
    return hV, bosV, ayni

PY = T.SekilYerlesimi

if __name__ == '__main__':
    mod = sys.argv[1] if len(sys.argv) > 1 else 'hizli'
    karisik = [T.daire(50), T.daire(50), T.daire(35), T.Lsekil(120, 120, 40), T.ucgen(140, 90), T.yildiz(60, 25),
               T.halka(45, 20), T.Tsekil(110, 90, 30), T.dikd(80, 30)]
    toplamHata = 0; toplamBos = 0; farkli = 0; isSay = 0
    def calis(*a, **k):
        global toplamHata, toplamBos, farkli, isSay
        h, b, ayni = karsilastir(*a, **k)
        toplamHata += h; toplamBos += b; isSay += 1
        if not ayni: farkli += 1
    if mod in ('hizli', 'tam'):
        g.egriIsaretle = False
        calis('karışık x2 boşluk 3', karisik, 2, 600, 1500, 3, True, 0, True)
        calis('karışık x2 boşluk 0', karisik, 2, 600, 1500, 0, True, 2, True)
        calis('karışık x2 döndürme yok', karisik, 2, 600, 1500, 3, False, 3, False)
        calis('karışık hızlı arama', karisik, 2, 600, 1500, 2, True, 4, True, kalite=0)
        calis('kontur + kutu', karisik, 2, 600, 1500, 2, True, 1, True, kontur=[0.1, 0.5, 2.0, 0.0, 1.5, 0.3, 0.8, 0.05, 1.0], kutular=(2, 8))
        g.egriIsaretle = True
        calis('60 yuvarlak (sıra dizme)', [T.daire(15.3, 32)], 60, 400, 694, 3, True, 1, True)
        calis('40 oval boşluk 0', [elips(30, 17.5)], 40, 500, 3000, 0, True, 0, True)
        calis('çok plaka yuvarlak', [T.daire(30, 32)], 40, 300, 250, 2, True, 0, False)
        g.egriIsaretle = False
        calis('20 üçgen', [T.ucgen(140, 90)], 20, 600, 3000, 2, True, 0, True)
        calis('iğne + ok + C', [igne(12, 90), okSekli(80, 50), Csekil(70, 90, 15)], 5, 500, 3000, 0, True, 0, True)
    if mod == 'tam':
        calis('karışık x3 en az fire', karisik, 3, 600, 1500, 3, True, 0, True, kalite=2)
        calis('çok plakalı karışık', karisik, 6, 600, 700, 3, True, 0, False)
        g.egriIsaretle = True
        calis('200 yuvarlak', [T.daire(15.3, 32)], 200, 1144, 694, 3, True, 1, True)
        g.egriIsaretle = False
    if mod == 'yuk':
        tohum = int(sys.argv[2]); adet = int(sys.argv[3]); tur = sys.argv[4] if len(sys.argv) > 4 else 'karisik'
        rnd = random.Random(tohum)
        def rs():
            t = rnd.choice('dksyLTueioC'); b = rnd.uniform(6, 140)
            if t == 'd': return T.daire(b / 2, rnd.choice([16, 24, 32]))
            if t == 'k': return T.dikd(b, b * rnd.uniform(0.15, 3))
            if t == 's':
                nn = rnd.randint(5, 12)
                return T.cokgen(*[(b / 2 + b / 2 * rnd.uniform(0.3, 1) * math.cos(2 * math.pi * q / nn), b / 2 + b / 2 * rnd.uniform(0.3, 1) * math.sin(2 * math.pi * q / nn)) for q in range(nn)])
            if t == 'y': return T.yildiz(b / 2, b / 2 * rnd.uniform(0.2, 0.65), rnd.randint(3, 9))
            if t == 'L': return T.Lsekil(b, b * rnd.uniform(0.5, 1.8), b * rnd.uniform(0.15, 0.5))
            if t == 'T': return T.Tsekil(b, b * rnd.uniform(0.5, 1.5), b * rnd.uniform(0.15, 0.4))
            if t == 'e': return elips(b / 2, b / 2 * rnd.uniform(0.3, 0.9), 24)
            if t == 'i': return igne(b * rnd.uniform(0.05, 0.4), b)
            if t == 'o': return okSekli(b, b * rnd.uniform(0.4, 1))
            if t == 'C': return Csekil(b, b * rnd.uniform(0.7, 1.5), b * rnd.uniform(0.12, 0.3))
            return T.ucgen(b, b * rnd.uniform(0.3, 1.8))
        for d in range(adet):
            if tur == 'tek':
                sek = [rs()]; kop = rnd.randint(6, 30)
            else:
                sek = [rs() for _ in range(rnd.randint(1, 6))]; kop = rnd.randint(1, 4)
            enB = max(max(max(p[0] for z in s for p in z), max(p[1] for z in s for p in z)) for s in sek)
            usW = rnd.uniform(enB + 2, enB * 6)
            usH = rnd.choice([9494, 9494, enB * rnd.uniform(1.2, 5)])
            gap = rnd.choice([0, 0, 0, 0.5, 1, 3, 5, 8])
            kon = [rnd.choice([0, 0.1, 0.35, 1, 2.5]) for _ in sek] if rnd.random() < 0.25 else None
            ku = tuple(i + 1 for i in range(len(sek)) if rnd.random() < 0.12)
            g.egriIsaretle = rnd.random() < 0.5
            calis(f'{tur} {tohum}/{d}', sek, kop, usW, usH, gap, rnd.random() < 0.7, rnd.randint(0, 4), rnd.random() < 0.6,
                  kalite=rnd.randint(0, 1), kontur=kon, kutular=ku)
    print(f'{isSay} iş: VBA hata {toplamHata}, boşta {toplamBos}, Python karşılığından farklı sonuç {farkli}')
    if V.YUVARLAMA: print('UYARI: tam sayı değişkene kesirli değer atandı (örtük yuvarlama):', V.YUVARLAMA[:8])
    sys.exit(1 if toplamHata else 0)
