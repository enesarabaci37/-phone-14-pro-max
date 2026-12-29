"""Kurulumun kod yazma adımını (kurulum_sablon.bas: KodYaz, SatirSay) sınar.

CorelDRAW burada çalışmadığı için kod düzenleyicisi taklit edilir ve içine arıza konur: çağrı hata
verir, hata verip yine de işi yapar, nesneyle bağlantı kopar (yeniden alınana kadar her çağrı hata
verir) ya da modül hiç yazdırmaz. Her durumda modül şu üç hâlden birinde kalmalıdır:
  - yeni kodun tamamı (dönüş True),
  - eski kodun tamamı (dönüş False: silinemedi ya da geri kondu),
  - boş (dönüş False: yazma kalıcı olarak reddedildi; pencere için kurulum yedek ada geçer).
Yarım yazılmış ya da eskiyle yeninin karıştığı bir modül, ancak silme çağrısı üst üste üç kez
reddedildiyse (temizlemenin mümkün olmadığı durum) kabul edilir ve asla "kuruldu" diye bildirilmez.

Aşağıdaki iki işlev VBA'dakilerin satır satır karşılığıdır; VBA tarafı değişirse burası da değişmeli.
Kullanım: python3 araclar/kurulum_sinama.py
"""
import os, random, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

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
        self.silHata = 0          # hata veren silme çağrısı sayısı

class Baglanti:
    """Kurulumun elindeki CodeModule nesnesi"""
    def __init__(self, m):
        self.m = m; self.surum = m.surum
    def _kopuk(self):
        if self.surum != self.m.surum: raise Hata('nesneyle bağlantı koptu')
    def _ariza(self, tur):
        """Dönüş: 'yok' | 'once' (iş yapılmadan hata) | 'sonra' (iş yapılır, yine de hata) | 'yarim'"""
        m = self.m; m.cagri += 1
        a = m.ariza
        if a.get('hep_' + tur): return 'once'
        if m.cagri in a.get('kop', ()):            # bu çağrıda proje sıfırlanır: nesne kopar
            m.surum += 1
            return 'sonra' if a.get('kop_is', True) else 'once'
        p = a.get('olasilik', 0)
        if tur == 'sil': p = p / 5            # silme, yazmaya göre çok daha seyrek arıza verir
        if p and m.r.random() < p:
            if m.r.random() < 0.3:             # proje sıfırlanır: iş yapılır, nesne kopar
                m.surum += 1
                return 'sonra'
            return m.r.choice(['once', 'sonra', 'yarim'])
        return 'yok'
    @property
    def CountOfLines(self):
        self._kopuk()
        return len(self.m.satir)
    def Lines(self, ilk, adet):
        self._kopuk()
        return '\r\n'.join(self.m.satir[ilk - 1:ilk - 1 + adet])
    def DeleteLines(self, ilk, adet):
        self._kopuk()
        d = self._ariza('sil')
        if d != 'yok': self.m.silHata += 1
        if d in ('once', 'yarim'): raise Hata('DeleteLines failed')
        del self.m.satir[ilk - 1:ilk - 1 + adet]
        if d == 'sonra': raise Hata('DeleteLines failed')
    def AddFromString(self, metin):
        self._kopuk()
        d = self._ariza('ekle')
        if d == 'once': raise Hata('AddFromString failed')
        t = metin.split('\r\n')
        while t and t[-1] == '': t.pop()
        if d == 'yarim': t = t[:self.m.r.randrange(1, max(2, len(t)))]
        self.m.satir[0:0] = t
        if d in ('sonra', 'yarim'): raise Hata('AddFromString failed')

def KodModulu(m):
    return Baglanti(m)

def SatirSay(m, kutu):
    try:
        return kutu[0].CountOfLines
    except Hata:
        kutu[0] = KodModulu(m)
        try: return kutu[0].CountOfLines
        except Hata: return -1

def DoluSatir(metin):
    if len(metin) == 0: return 0
    satir = metin.split('\r\n')
    n = len(satir)
    while n > 0:
        if len(satir[n - 1].strip()) > 0: break
        n -= 1
    return n

def Bosalt(m, kutu):
    for deneme in range(3):
        v = SatirSay(m, kutu)
        if v <= 0: break
        try:
            kutu[0].DeleteLines(1, v)
        except Hata:
            kutu[0] = KodModulu(m)
    return SatirSay(m, kutu) == 0

def KodYaz(m, kod):
    n = DoluSatir(kod)
    if n == 0: return False
    kutu = [KodModulu(m)]
    eski = SatirSay(m, kutu)
    if eski < 0: return False
    eskiKod = ''
    if eski > 0:
        eskiKod = kutu[0].Lines(1, eski)
        if not Bosalt(m, kutu): return False
    for deneme in range(3):
        try:
            kutu[0].AddFromString(kod)
            return True
        except Hata:
            pass
        kutu[0] = KodModulu(m)
        v = SatirSay(m, kutu)
        if v >= n: return True
        if not Bosalt(m, kutu): break
    if len(eskiKod) > 0:
        if SatirSay(m, kutu) == 0:
            try:
                kutu[0].AddFromString(eskiKod)
            except Hata:
                kutu[0] = KodModulu(m)
                if SatirSay(m, kutu) < DoluSatir(eskiKod): Bosalt(m, kutu)
    return False

def kaynak(ad):
    t = open(os.path.join(KOK, 'src', ad), encoding='utf-8').read()
    t = t[t.index('Option Explicit'):]
    return [l for l in t.split('\n') if not l.startswith('Attribute ')]

def vba_ile_ayni_mi():
    """Bu dosyadaki karşılıklar eskimesin: VBA'daki ölçütler yerinde mi?"""
    t = open(os.path.join(KOK, 'src', 'kurulum_sablon.bas'), encoding='utf-8').read()
    for parca in ('eskiKod = cm.Lines(1, eski)', 'If Not Bosalt(prj, adi, cm) Then', 'For deneme = 1 To 3',
                  'cm.AddFromString kod', 'If v >= n Then', 'If Not Bosalt(prj, adi, cm) Then Exit For',
                  'If Len(eskiKod) > 0 Then', 'If SatirSay(prj, adi, cm) = 0 Then', 'cm.AddFromString eskiKod',
                  'If SatirSay(prj, adi, cm) < DoluSatir(eskiKod) Then Bosalt prj, adi, cm',
                  'If v <= 0 Then Exit For', 'cm.DeleteLines 1, v', 'Bosalt = (SatirSay(prj, adi, cm) = 0)'):
        assert parca in t, 'kurulum_sablon.bas değişmiş, sınama eskidi: ' + parca
    # Önceki sürümde kurulumu kilitleyen adımlar geri gelmesin
    for yasak in ('InsertLines', 'PencereleriKapat'):
        assert yasak not in t, 'kurulum_sablon.bas içinde olmamalı: ' + yasak

def kirp(l):
    l = list(l)
    while l and not l[-1].strip(): l.pop()
    return l

if __name__ == '__main__':
    vba_ile_ayni_mi()
    hata = 0
    bilesen = {ad: kaynak(dosya) for ad, dosya in
               (('clsOlay', 'clsOlay.cls'), ('modAtolye', 'modAtolye.bas'), ('frmDizme', 'frmDizme_kod.txt'))}
    eskiKod = ['Option Explicit', "' eski sürüm", 'Private Sub Eski()', '    MsgBox "eski"', 'End Sub']
    durumlar = [('arıza yok', {}), ('ilk çağrıda bağlantı kopar', {'kop': (1,)}),
                ('ilk çağrıda kopar, iş yapılmaz', {'kop': (1,), 'kop_is': False}),
                ('ikinci çağrıda kopar', {'kop': (2,)}), ('silme hep reddedilir', {'hep_sil': True}),
                ('yazma hep reddedilir', {'hep_ekle': True})]
    durumlar += [('rastgele arıza %%%d, tohum %d' % (p * 100, t), {'olasilik': p}) for p in (0.05, 0.2, 0.5) for t in range(60)]
    sayac = {'yazıldı': 0, 'eski kaldı': 0, 'boş kaldı': 0, 'temizlenemedi': 0}
    for ad, satirlar in bilesen.items():
        kod = ''.join(l + '\r\n' for l in satirlar)          # kurulumdaki gibi: her satırın sonunda vbCrLf
        beklenen = kirp(satirlar)
        for baslangic in (eskiKod, [], list(satirlar)):
            for q, (anlatim, ariza) in enumerate(durumlar):
                m = Modul(baslangic, ariza, tohum=q)
                ok = KodYaz(m, kod)
                son = kirp(m.satir)
                if ok and son == beklenen: sayac['yazıldı'] += 1
                elif not ok and son == kirp(baslangic): sayac['eski kaldı'] += 1
                elif not ok and son == []: sayac['boş kaldı'] += 1
                elif not ok and m.silHata >= 3: sayac['temizlenemedi'] += 1     # silme üst üste reddedildi
                else:
                    hata += 1
                    print('HATA: %s, başlangıç %d satır, %s -> dönüş %s, modülde %d satır (yeni %d, eski %d)' %
                          (ad, len(baslangic), anlatim, ok, len(son), len(beklenen), len(baslangic)))
            # Arıza yokken ve tek bir bağlantı kopmasında sonuç mutlaka yeni kod olmalı
            for anlatim, ariza in durumlar[:4]:
                m = Modul(baslangic, ariza)
                if not (KodYaz(m, kod) and kirp(m.satir) == beklenen):
                    hata += 1
                    print('HATA: %s, %s -> yeni kod yazılmalıydı' % (ad, anlatim))
    print('Kurulum yazma sınaması: %d durumda yeni kod eksiksiz yazıldı, %d durumda eski kod aynen kaldı, '
          '%d durumda modül boş kaldı (yazma reddedildi), %d durumda silme üst üste reddedildiği için '
          'temizlenemedi, %d HATA'
          % (sayac['yazıldı'], sayac['eski kaldı'], sayac['boş kaldı'], sayac['temizlenemedi'], hata))
    sys.exit(1 if hata else 0)
