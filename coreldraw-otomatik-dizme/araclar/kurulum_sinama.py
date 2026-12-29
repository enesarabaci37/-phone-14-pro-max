"""Kurulumun kod yazma adımını (kurulum_sablon.bas: KodYaz, SatirSil, SatirSay) sınar.

CorelDRAW burada çalışmadığı için kod düzenleyicisi taklit edilir ve içine arıza konur: çağrı hata
verir, hata verip yine de işi yapar, nesneyle bağlantı kopar (yeniden alınana kadar her çağrı hata
verir) ya da modül hiç yazdırmaz. Her durumda beklenen: ya yeni kodun tamamı yazılmış ve eskisi
silinmiştir, ya da eski kod aynen yerindedir. Yarım kalmış bir modül asla kabul edilmez.

Aşağıdaki üç işlev VBA'dakilerin satır satır karşılığıdır; VBA tarafı değişirse burası da değişmeli.
Kullanım: python3 araclar/kurulum_sinama.py
"""
import os, random, re, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOK = 100
DENEME = "' kurulum denemesi"

class Hata(Exception):
    pass

class Modul:
    """Bir bileşenin kod modülü: satırları ve arıza kuralları"""
    def __init__(self, satirlar, ariza=None, tohum=0):
        self.satir = list(satirlar)
        self.ariza = ariza or {}
        self.r = random.Random(tohum)
        self.surum = 0            # bağlantı sürümü: değişince eski nesneler kopar
        self.cagri = 0

class Baglanti:
    """Kurulumun elindeki CodeModule nesnesi"""
    def __init__(self, m):
        self.m = m; self.surum = m.surum
    def _kopuk(self):
        if self.surum != self.m.surum: raise Hata('nesneyle bağlantı koptu')
    def _ariza(self, tur):
        """Dönüş: 'yok' | 'once' (iş yapılmadan hata) | 'sonra' (iş yapılır, yine de hata)"""
        m = self.m; m.cagri += 1
        a = m.ariza
        if a.get('hep_' + tur): return 'once'
        if m.cagri in a.get('kop', ()):            # bu çağrıda proje sıfırlanır: iş yapılır, nesne kopar
            m.surum += 1
            return 'sonra' if a.get('kop_is', True) else 'once'
        p = a.get('olasilik', 0)
        if p and m.r.random() < p:
            return m.r.choice(['once', 'sonra'])
        return 'yok'
    @property
    def CountOfLines(self):
        self._kopuk()
        return len(self.m.satir)
    def InsertLines(self, satirNo, metin):
        self._kopuk()
        d = self._ariza('yaz')
        if d == 'once': raise Hata('InsertLines failed')
        yeni = metin.split('\r\n')
        self.m.satir[satirNo - 1:satirNo - 1] = yeni
        if d == 'sonra': raise Hata('InsertLines failed')
    def DeleteLines(self, ilk, adet):
        self._kopuk()
        d = self._ariza('sil')
        if d == 'once': raise Hata('DeleteLines failed')
        del self.m.satir[ilk - 1:ilk - 1 + adet]
        if d == 'sonra': raise Hata('DeleteLines failed')
    def AddFromString(self, metin):
        self._kopuk()
        d = self._ariza('ekle')
        if d == 'once': raise Hata('AddFromString failed')
        t = metin.split('\r\n')
        if t and t[-1] == '': t.pop()
        self.m.satir[0:0] = t
        if d == 'sonra': raise Hata('AddFromString failed')

def KodModulu(m):
    return Baglanti(m)

def SatirSay(m, kutu):
    try:
        return kutu[0].CountOfLines
    except Hata:
        kutu[0] = KodModulu(m)
        try: return kutu[0].CountOfLines
        except Hata: return -1

def SatirSil(m, kutu, ilk, adet):
    if adet <= 0: return True
    once = SatirSay(m, kutu)
    if once < 0: return False
    for deneme in range(3):
        try:
            kutu[0].DeleteLines(ilk, adet)
            return True
        except Hata:
            pass
        kutu[0] = KodModulu(m)
        v = SatirSay(m, kutu)
        if v == once - adet: return True
        if v != once: return False
    return False

def SatirEkle(m, kutu, metin, adet):
    once = SatirSay(m, kutu)
    if once < 0: return False
    for deneme in range(4):
        try:
            kutu[0].InsertLines(once + 1, metin)
            return True
        except Hata:
            pass
        kutu[0] = KodModulu(m)
        v = SatirSay(m, kutu)
        if v == once + adet: return True
        if v != once: return False
    return False

def KodYaz(m, kod):
    satir = kod.split('\r\n')
    n = len(satir)
    while n > 0:
        if len(satir[n - 1].strip()) > 0: break
        n -= 1
    if n == 0: return False
    kutu = [KodModulu(m)]
    eski = SatirSay(m, kutu)
    if eski < 0: return False
    yazilir = SatirEkle(m, kutu, DENEME, 1)
    if yazilir: yazilir = SatirSil(m, kutu, eski + 1, 1)
    i = 0
    while yazilir and i < n:
        j = i + BLOK
        if j > n: j = n
        while j < n:
            if satir[j - 1][-2:] != ' _' and len(satir[j - 1].strip()) > 0: break
            j += 1
        blok = '\r\n'.join(satir[i:j])
        if SatirEkle(m, kutu, blok, j - i): i = j
        else: yazilir = False
    if i < n:
        kutu[0] = KodModulu(m)
        v = SatirSay(m, kutu)
        if v > eski: SatirSil(m, kutu, eski + 1, v - eski)
        if eski == 0:
            if SatirSay(m, kutu) == 0:
                try:
                    kutu[0].AddFromString(kod)
                    return True
                except Hata:
                    v = SatirSay(m, kutu)
                    if v > 0: SatirSil(m, kutu, 1, v)
        return False
    if eski > 0:
        if not SatirSil(m, kutu, 1, eski):
            v = SatirSay(m, kutu)
            if v == eski + n: SatirSil(m, kutu, eski + 1, n)
            return False
    return True

def kaynak(ad):
    t = open(os.path.join(KOK, 'src', ad), encoding='utf-8').read()
    t = t[t.index('Option Explicit'):]
    return [l for l in t.split('\n') if not l.startswith('Attribute ')]

def vba_ile_ayni_mi():
    """Bu dosyadaki karşılıklar eskimesin: VBA'daki ölçütler yerinde mi?"""
    t = open(os.path.join(KOK, 'src', 'kurulum_sablon.bas'), encoding='utf-8').read()
    for parca in ('Private Const BLOK As Long = %d' % BLOK,
                  'If Right$(satir(j - 1), 2) <> " _" And Len(Trim$(satir(j - 1))) > 0 Then Exit Do',
                  'yazilir = SatirEkle(prj, adi, cm, "%s", 1, ' % DENEME, 'cm.InsertLines once + 1, metin',
                  'If yazilir Then yazilir = SatirSil(prj, adi, cm, eski + 1, 1)',
                  'If SatirEkle(prj, adi, cm, blok, j - i, ', 'For deneme = 1 To 4',
                  'If v = once + adet Then',
                  'If v > eski Then SatirSil prj, adi, cm, eski + 1, v - eski',
                  'If Not SatirSil(prj, adi, cm, 1, eski) Then',
                  'If v = eski + n Then SatirSil prj, adi, cm, eski + 1, n',
                  'If v = once - adet Then', 'If v <> once Then Exit Function'):
        assert parca in t, 'kurulum_sablon.bas değişmiş, sınama eskidi: ' + parca

if __name__ == '__main__':
    vba_ile_ayni_mi()
    hata = 0
    bilesen = {ad: kaynak(dosya) for ad, dosya in
               (('clsOlay', 'clsOlay.cls'), ('modAtolye', 'modAtolye.bas'), ('frmDizme', 'frmDizme_kod.txt'))}
    eskiKod = ['Option Explicit', "' eski sürüm", 'Private Sub Eski()', '    MsgBox "eski"', 'End Sub']
    durumlar = [('arıza yok', {}), ('ilk çağrıda bağlantı kopar', {'kop': (1,)}),
                ('ilk çağrıda kopar, iş yapılmaz', {'kop': (1,), 'kop_is': False}),
                ('üç ayrı yerde kopar', {'kop': (2, 9, 23)}), ('yazma hep reddedilir', {'hep_yaz': True}),
                ('silme hep reddedilir', {'hep_sil': True}),
                ('yazma ve tek parça ekleme reddedilir', {'hep_yaz': True, 'hep_ekle': True})]
    durumlar += [('rastgele arıza %%%d, tohum %d' % (p * 100, t), {'olasilik': p}) for p in (0.05, 0.2, 0.5) for t in range(40)]
    sayac = {'yazıldı': 0, 'eski kaldı': 0}
    for ad, satirlar in bilesen.items():
        kod = ''.join(l + '\r\n' for l in satirlar)          # kurulumdaki gibi: her satırın sonunda vbCrLf
        beklenen = list(satirlar)
        while beklenen and not beklenen[-1].strip(): beklenen.pop()
        # Parçalar satır devamının ortasında ya da boş satırla bitmemeli
        n = len(beklenen); i = 0
        while i < n:
            j = min(i + BLOK, n)
            while j < n and (beklenen[j - 1][-2:] == ' _' or not beklenen[j - 1].strip()): j += 1
            assert beklenen[j - 1][-2:] != ' _' and beklenen[j - 1].strip(), (ad, j)
            i = j
        for baslangic in (eskiKod, [], list(satirlar)):
            for q, (anlatim, ariza) in enumerate(durumlar):
                m = Modul(baslangic, ariza, tohum=q)
                ok = KodYaz(m, kod)
                son = list(m.satir)
                while son and not son[-1].strip(): son.pop()          # sondaki boş satır fark sayılmaz
                eskiHal = list(baslangic)
                while eskiHal and not eskiHal[-1].strip(): eskiHal.pop()
                # Silme reddedildiyse eski kodun altında zararsız deneme satırı kalabilir
                if not ok and son and son[-1] == DENEME: son.pop()
                while son and not son[-1].strip(): son.pop()
                if ok and son == beklenen: sayac['yazıldı'] += 1
                elif not ok and son == eskiHal: sayac['eski kaldı'] += 1
                else:
                    hata += 1
                    print('HATA: %s, başlangıç %d satır, %s -> dönüş %s, modülde %d satır (beklenen %d ya da %d)' %
                          (ad, len(baslangic), anlatim, ok, len(m.satir), len(beklenen), len(baslangic)))
    print('Kurulum yazma sınaması: %d durumda yeni kod eksiksiz yazıldı, %d durumda eski kod aynen kaldı, %d HATA'
          % (sayac['yazıldı'], sayac['eski kaldı'], hata))
    sys.exit(1 if hata else 0)
