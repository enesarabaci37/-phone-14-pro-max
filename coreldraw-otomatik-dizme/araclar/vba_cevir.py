"""VBA motor yordamlarını Python'a çevirir (yalnızca sınama için).

Amaç: src/frmDizme_kod.txt içindeki hesap yordamlarını (CorelDRAW ya da pencere kullanmayanları)
olduğu gibi çalıştırıp araclar/motor_testi.py'deki kesin denetimlerden geçirmek. Böylece VBA metnindeki
aktarım hataları (yanlış indis, eksik satır, yanlış parametre) CorelDRAW olmadan yakalanır.

VBA davranışları taklit edilir:
  - diziler alt/üst sınırlıdır, sınır dışı erişim hata verir; ReDim / ReDim Preserve; dizi ataması kopyalar
  - And / Or iki yanını da hesaplar (kısa devre yok)
  - ByRef parametreler; Long'a atamada yuvarlama; Single diziler 32 bit duyarlıktadır
  - Int() aşağı yuvarlar, \\ ve Mod tam sayı işlemleridir
Desteklenmeyen bir yapı görülürse çeviri hata verir (sessizce yanlış çevirmez).
"""
import math, re, struct, time, random

# ------------------------------------------------------------------ çalışma zamanı
class VbaHata(Exception):
    pass

def _varsayilan(tur):
    t = (tur or 'variant').lower()
    if t == 'boolean': return False
    if t == 'string': return ''
    if t in ('long', 'integer', 'byte'): return 0
    return 0.0

def _tek(v):
    return struct.unpack('f', struct.pack('f', v))[0]

class Dizi:
    """VBA dizisi: her boyut için (alt, üst) sınır."""
    def __init__(self, tur):
        self.tur = (tur or 'variant').lower()
        self.sinir = None
        self.veri = []

    def _boyut(self):
        b = 1
        for lo, hi in self.sinir: b *= (hi - lo + 1)
        return b

    def redim(self, sinir, koru=False):
        sinir = [(int(lo), int(hi)) for lo, hi in sinir]
        for lo, hi in sinir:
            if hi < lo - 1: raise VbaHata('ReDim: geçersiz sınır %r' % (sinir,))
        if koru and self.sinir is not None:
            if len(sinir) != len(self.sinir) or sinir[:-1] != self.sinir[:-1] or sinir[-1][0] != self.sinir[-1][0]:
                raise VbaHata('ReDim Preserve yalnızca son boyutun üst sınırını değiştirebilir')
            if len(sinir) != 1: raise VbaHata('çok boyutlu ReDim Preserve desteklenmiyor')
            eski = self.veri
            self.sinir = sinir
            yeni = [_varsayilan(self.tur)] * self._boyut()
            for q in range(min(len(eski), len(yeni))): yeni[q] = eski[q]
            self.veri = yeni
        else:
            self.sinir = sinir
            self.veri = [_varsayilan(self.tur)] * self._boyut()

    def _yer(self, idx):
        if self.sinir is None: raise VbaHata('dizi boyutlandırılmamış (Subscript out of range)')
        if not isinstance(idx, tuple): idx = (idx,)
        if len(idx) != len(self.sinir): raise VbaHata('boyut sayısı yanlış: %r / %r' % (idx, self.sinir))
        # VBA'da ilk indis en hızlı değişir; burada sıra önemsiz, yalnızca tutarlı olmalı
        yer = 0; carpan = 1
        for q, (lo, hi) in zip(idx, self.sinir):
            if isinstance(q, float):
                if q != int(q): raise VbaHata('tam sayı olmayan indis: %r' % (q,))
                q = int(q)
            if q < lo or q > hi: raise VbaHata('Subscript out of range: %r, sınır %r' % (idx, self.sinir))
            yer += (q - lo) * carpan
            carpan *= (hi - lo + 1)
        return yer

    def __getitem__(self, idx):
        return self.veri[self._yer(idx)]

    def __setitem__(self, idx, v):
        self.veri[self._yer(idx)] = _donustur(v, self.tur)

    def ata(self, oteki):
        """dizi = dizi (VBA kopyalar)"""
        if oteki.sinir is None: raise VbaHata('boyutlandırılmamış dizi atanıyor')
        self.sinir = list(oteki.sinir); self.veri = list(oteki.veri)

def _donustur(v, tur):
    if tur in ('long', 'integer', 'byte'):
        if isinstance(v, bool): return -1 if v else 0
        if isinstance(v, float):
            if v != v or abs(v) > 2147483647: raise VbaHata('Overflow: %r' % (v,))
            r = round(v)        # VBA da yarımı çifte yuvarlar
            if r != v and len(YUVARLAMA) < 50: YUVARLAMA.append(v)   # tam sayıya örtük yuvarlama: gözden geçirilmeli
            return int(r)
        return v
    if tur == 'single':
        if isinstance(v, bool): return -1.0 if v else 0.0
        return _tek(float(v))
    if tur == 'double':
        if isinstance(v, bool): return -1.0 if v else 0.0
        return float(v)
    if tur == 'boolean':
        return bool(v)
    return v

YUVARLAMA = []

class Kutu:
    """ByRef geçen sayı için"""
    __slots__ = ('v',)
    def __init__(self, v): self.v = v

class Modul:
    pass

def _and(a, b):
    if isinstance(a, bool) and isinstance(b, bool): return a and b
    return int(a) & int(b)
def _or(a, b):
    if isinstance(a, bool) and isinstance(b, bool): return a or b
    return int(a) | int(b)
def _not(a):
    if isinstance(a, bool): return not a
    return ~int(a)
def _idiv(a, b):
    a = int(round(a)); b = int(round(b))
    if b == 0: raise VbaHata('Division by zero')
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b >= 0) else -q
def _mod(a, b):
    a = int(round(a)); b = int(round(b))
    if b == 0: raise VbaHata('Division by zero')
    r = abs(a) % abs(b)
    return r if a >= 0 else -r
def _bol(a, b):
    if b == 0: raise VbaHata('Division by zero')
    return a / b
def _Int(v): return math.floor(v)
def _Sqr(v):
    if v < 0: raise VbaHata('Sqr: negatif sayı %r' % (v,))
    return math.sqrt(v)
def _UBound(d, boyut=1):
    if d.sinir is None: raise VbaHata('UBound: boyutlandırılmamış dizi')
    return d.sinir[boyut - 1][1]
_rast = random.Random(1)
def _Rnd(v=None):
    if v is not None and v < 0: _rast.seed(int(v))
    return _rast.random()
def _Randomize(v=None): _rast.seed(v)
def _Timer(): return time.time() % 86400.0

CALISMA = dict(Dizi=Dizi, Kutu=Kutu, VbaHata=VbaHata, _and=_and, _or=_or, _not=_not, _idiv=_idiv, _mod=_mod,
               _bol=_bol, _Int=_Int, _Sqr=_Sqr, _UBound=_UBound, _Rnd=_Rnd, _Randomize=_Randomize, _Timer=_Timer,
               _donustur=_donustur, math=math, abs=abs)

# ------------------------------------------------------------------ sözcüklere ayırma
SOZCUK = re.compile(r'''\s*(?:
    (?P<sayi>(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?[#&!@]?) |
    (?P<yazi>"(?:[^"]|"")*") |
    (?P<ad>[A-Za-z_][A-Za-z_0-9]*) |
    (?P<is><>|<=|>=|[-+*/\\^=<>(),.&:])
)''', re.X)

def sozcukler(metin):
    out = []; i = 0
    metin = metin.rstrip()
    while i < len(metin):
        m = SOZCUK.match(metin, i)
        if not m or m.end() == i:
            if metin[i:].strip() == '': break
            raise VbaHata('sözcük ayrılamadı: %r' % metin[i:])
        if m.group('sayi'): out.append(('sayi', m.group('sayi')))
        elif m.group('yazi'): out.append(('yazi', m.group('yazi')))
        elif m.group('ad'): out.append(('ad', m.group('ad')))
        else: out.append(('is', m.group('is')))
        i = m.end()
    return out

def yorumsuz(satir):
    out = ''; ic = False
    for ch in satir:
        if ch == '"': ic = not ic
        if ch == "'" and not ic: break
        out += ch
    return out.rstrip()

# ------------------------------------------------------------------ çevirici
class KutuGerek(Exception):
    """çağıranda bu yerel sayı ByRef değiştirildiği için kutulanmalı"""
    pass

class Yordam:
    def __init__(self, ad, tur, donus, parametreler, govde, donusDizi=False):
        self.ad = ad; self.tur = tur; self.donus = donus; self.donusDizi = donusDizi
        self.parametreler = parametreler      # [(ad, byval, dizi, tur)]
        self.govde = govde
        self.byref = set()                    # atanan ByRef sayı parametreleri (küçük harf)

class Cevirici:
    def __init__(self, kaynak, yordamAdlari):
        self.kaynak = re.sub(r' _\r?\n\s*', ' ', kaynak)
        self.istenen = [a.lower() for a in yordamAdlari]
        self.modulDeg = {}       # küçük ad -> (ad, dizi mi, tür)
        self.modulSabit = {}     # küçük ad -> (ad, değer metni)
        self.yordamlar = {}      # küçük ad -> Yordam
        self._oku()

    # ---------- kaynak okuma
    def _bildirim(self, metin):
        """'a As Long, b() As Double, c(1 To 3) As Long' -> [(ad, dizi, sınır metni ya da None, tür)]"""
        out = []
        for parca in self._virgul(metin):
            parca = parca.strip()
            m = re.match(r'(?:WithEvents\s+)?([A-Za-z_]\w*)\s*(\((.*)\))?\s*(?:As\s+([\w.]+))?$', parca)
            if not m: raise VbaHata('bildirim anlaşılamadı: %r' % parca)
            ad, par, sinir, tur = m.group(1), m.group(2), m.group(3), m.group(4)
            out.append((ad, par is not None, (sinir if par and sinir.strip() else None), tur or 'Variant'))
        return out

    def _virgul(self, metin):
        out = []; d = 0; cur = ''; ic = False
        for ch in metin:
            if ch == '"': ic = not ic
            if not ic:
                if ch == '(': d += 1
                elif ch == ')': d -= 1
                elif ch == ',' and d == 0:
                    out.append(cur); cur = ''; continue
            cur += ch
        if cur.strip(): out.append(cur)
        return out

    def _oku(self):
        satirlar = [yorumsuz(l) for l in self.kaynak.split('\n')]
        i = 0
        while i < len(satirlar):
            t = satirlar[i].strip()
            donusDizi = False
            md = re.match(r'((?:Private|Public)\s+Function\s+.*\))\s*As\s+(\w+)\(\)$', t)
            if md:
                t = md.group(1) + ' As ' + md.group(2); donusDizi = True
            m = re.match(r'(?:Private|Public)\s+(Sub|Function)\s+(\w+)\s*\((.*)\)\s*(?:As\s+(\w+))?$', t)
            if m:
                tur, ad, par, donus = m.group(1), m.group(2), m.group(3), m.group(4)
                j = i + 1
                while not re.match(r'End (Sub|Function)\b', satirlar[j].strip()): j += 1
                govde = satirlar[i + 1:j]
                ps = []
                for parca in self._virgul(par):
                    parca = parca.strip()
                    mm = re.match(r'(Optional\s+)?(ByVal\s+|ByRef\s+)?([A-Za-z_]\w*)\s*(\(\))?\s*(?:As\s+(\w+))?', parca)
                    if not mm: raise VbaHata('parametre anlaşılamadı: %r' % parca)
                    ps.append((mm.group(3), (mm.group(2) or '').strip().lower() == 'byval', mm.group(4) is not None, mm.group(5) or 'Variant'))
                self.yordamlar[ad.lower()] = Yordam(ad, tur, donus, ps, govde, donusDizi)
                i = j + 1
                continue
            m = re.match(r'(?:Private|Public)\s+Const\s+(\w+)\s*(?:As\s+\w+)?\s*=\s*(.*)$', t)
            if m:
                self.modulSabit[m.group(1).lower()] = (m.group(1), m.group(2))
            else:
                m = re.match(r'(?:Private|Public)\s+(?!Sub|Function|Const|Declare|Type|Enum)(.*)$', t)
                if m:
                    for ad, dizi, sinir, tur in self._bildirim(m.group(1)):
                        self.modulDeg[ad.lower()] = (ad, dizi, tur, sinir)
            i += 1

    # ---------- ifade çözümleme (öncelik sırası VBA'daki gibi)
    def _ifade(self, soz, yer, bag):
        return self._or(soz, yer, bag)

    def _or(self, soz, yer, bag):
        sol, yer = self._andi(soz, yer, bag)
        while yer < len(soz) and soz[yer] == ('ad', 'Or'):
            sag, yer = self._andi(soz, yer + 1, bag)
            sol = '_or(%s, %s)' % (sol, sag)
        return sol, yer

    def _andi(self, soz, yer, bag):
        sol, yer = self._degil(soz, yer, bag)
        while yer < len(soz) and soz[yer] == ('ad', 'And'):
            sag, yer = self._degil(soz, yer + 1, bag)
            sol = '_and(%s, %s)' % (sol, sag)
        return sol, yer

    def _degil(self, soz, yer, bag):
        if yer < len(soz) and soz[yer] == ('ad', 'Not'):
            ic, yer = self._degil(soz, yer + 1, bag)
            return '_not(%s)' % ic, yer
        return self._kiyas(soz, yer, bag)

    def _kiyas(self, soz, yer, bag):
        sol, yer = self._birlestir(soz, yer, bag)
        while yer < len(soz) and soz[yer][0] == 'is' and soz[yer][1] in ('=', '<>', '<', '>', '<=', '>='):
            isl = {'=': '==', '<>': '!='}.get(soz[yer][1], soz[yer][1])
            sag, yer = self._birlestir(soz, yer + 1, bag)
            sol = '(%s %s %s)' % (sol, isl, sag)
        return sol, yer

    def _birlestir(self, soz, yer, bag):
        sol, yer = self._topla(soz, yer, bag)
        if yer < len(soz) and soz[yer] == ('is', '&'):
            raise VbaHata('yazı birleştirme (&) desteklenmiyor')
        return sol, yer

    def _topla(self, soz, yer, bag):
        sol, yer = self._kalan(soz, yer, bag)
        while yer < len(soz) and soz[yer][0] == 'is' and soz[yer][1] in ('+', '-'):
            isl = soz[yer][1]
            sag, yer = self._kalan(soz, yer + 1, bag)
            sol = '(%s %s %s)' % (sol, isl, sag)
        return sol, yer

    def _kalan(self, soz, yer, bag):
        sol, yer = self._tamBol(soz, yer, bag)
        while yer < len(soz) and soz[yer] == ('ad', 'Mod'):
            sag, yer = self._tamBol(soz, yer + 1, bag)
            sol = '_mod(%s, %s)' % (sol, sag)
        return sol, yer

    def _tamBol(self, soz, yer, bag):
        sol, yer = self._carp(soz, yer, bag)
        while yer < len(soz) and soz[yer] == ('is', '\\'):
            sag, yer = self._carp(soz, yer + 1, bag)
            sol = '_idiv(%s, %s)' % (sol, sag)
        return sol, yer

    def _carp(self, soz, yer, bag):
        sol, yer = self._tekli(soz, yer, bag)
        while yer < len(soz) and soz[yer][0] == 'is' and soz[yer][1] in ('*', '/'):
            isl = soz[yer][1]
            sag, yer = self._tekli(soz, yer + 1, bag)
            sol = '(%s * %s)' % (sol, sag) if isl == '*' else '_bol(%s, %s)' % (sol, sag)
        return sol, yer

    def _tekli(self, soz, yer, bag):
        if yer < len(soz) and soz[yer] == ('is', '-'):
            ic, yer = self._tekli(soz, yer + 1, bag)
            return '(-%s)' % ic, yer
        if yer < len(soz) and soz[yer] == ('is', '+'):
            return self._tekli(soz, yer + 1, bag)
        return self._us(soz, yer, bag)

    def _us(self, soz, yer, bag):
        sol, yer = self._temel(soz, yer, bag)
        if yer < len(soz) and soz[yer] == ('is', '^'):
            sag, yer = self._tekli(soz, yer + 1, bag)
            sol = '(%s ** %s)' % (sol, sag)
        return sol, yer

    def _argumanlar(self, soz, yer, bag):
        """'(' sonrası: virgülle ayrılmış ifadeler; ')' sonrasına döner. Her biri (kod, yalın ad ya da None)."""
        args = []
        if soz[yer] == ('is', ')'): return args, yer + 1
        while True:
            bas = yer
            kod, yer = self._ifade(soz, yer, bag)
            yalin = soz[bas][1] if (yer == bas + 1 and soz[bas][0] == 'ad') else None
            args.append((kod, yalin))
            if soz[yer] == ('is', ','): yer += 1; continue
            if soz[yer] == ('is', ')'): return args, yer + 1
            raise VbaHata('argüman listesi bozuk: %r' % (soz[yer:],))

    def _temel(self, soz, yer, bag):
        if yer >= len(soz): raise VbaHata('ifade eksik')
        tur, deger = soz[yer]
        if tur == 'sayi':
            d = deger.rstrip('#&!@')
            return d, yer + 1
        if tur == 'yazi':
            return repr(deger[1:-1].replace('""', '"')), yer + 1
        if tur == 'is' and deger == '(':
            ic, yer = self._ifade(soz, yer + 1, bag)
            if soz[yer] != ('is', ')'): raise VbaHata('parantez kapanmadı')
            return '(%s)' % ic, yer + 1
        if tur != 'ad': raise VbaHata('beklenmeyen sözcük: %r' % (deger,))
        ad = deger; kucuk = ad.lower()
        if kucuk == 'true': return 'True', yer + 1
        if kucuk == 'false': return 'False', yer + 1
        cagri = yer + 1 < len(soz) and soz[yer + 1] == ('is', '(')
        # yerleşik işlevler
        yerlesik = {'int': '_Int', 'abs': 'abs', 'sqr': '_Sqr', 'ubound': '_UBound', 'rnd': '_Rnd', 'cdbl': 'float', 'timer': '_Timer'}
        if kucuk in yerlesik and kucuk not in bag['yerel'] and kucuk not in self.modulDeg:
            if cagri:
                args, yer2 = self._argumanlar(soz, yer + 2, bag)
                if kucuk == 'ubound':
                    # ilk argüman dizi
                    return '_UBound(%s)' % ', '.join(a for a, _ in args), yer2
                return '%s(%s)' % (yerlesik[kucuk], ', '.join(a for a, _ in args)), yer2
            if kucuk in ('rnd', 'timer'): return '%s()' % yerlesik[kucuk], yer + 1
            raise VbaHata('%s parantezsiz kullanılmış' % ad)
        # yordam çağrısı
        if kucuk in self.yordamlar and kucuk not in bag['yerel']:
            y = self.yordamlar[kucuk]
            if kucuk not in self.istenen and kucuk != bag['yordam'].ad.lower():
                raise VbaHata('%s: çevrilmeyen yordam çağrılıyor: %s' % (bag['yordam'].ad, y.ad))
            if cagri:
                args, yer2 = self._argumanlar(soz, yer + 2, bag)
                return self._cagri(y, args, bag), yer2
            if kucuk == bag['yordam'].ad.lower():
                return '_donus', yer + 1          # işlev adının değer olarak okunması
            if not y.parametreler:
                return self._cagri(y, [], bag), yer + 1
            raise VbaHata('%s argümansız çağrılmış' % ad)
        # değişken
        kod = self._degisken(ad, bag)
        if cagri:
            if not self._diziMi(ad, bag): raise VbaHata('%s dizi değil ama indislenmiş (ya da çevrilmeyen bir yordam)' % ad)
            args, yer2 = self._argumanlar(soz, yer + 2, bag)
            return '%s[%s]' % (kod, ', '.join(a for a, _ in args)), yer2
        return kod, yer + 1

    def _diziMi(self, ad, bag):
        k = ad.lower()
        if k in bag['yerel']: return bag['yerel'][k][1]
        if k in self.modulDeg: return self.modulDeg[k][1]
        return False

    def _degisken(self, ad, bag):
        k = ad.lower()
        if k in bag['yerel']:
            asil, dizi, tur, kutu = bag['yerel'][k]
            return ('v_%s.v' % asil) if kutu else ('v_%s' % asil)
        if k in self.modulDeg: return 'M.%s' % self.modulDeg[k][0]
        if k in self.modulSabit: return 'M.%s' % self.modulSabit[k][0]
        raise VbaHata('%s: tanımsız ad %r' % (bag['yordam'].ad, ad))

    def _cagri(self, y, args, bag):
        if len(args) != len(y.parametreler):
            raise VbaHata('%s: %d argüman bekler, %d verilmiş' % (y.ad, len(y.parametreler), len(args)))
        kodlar = []
        for (kod, yalin), (pad, byval, pdizi, ptur) in zip(args, y.parametreler):
            if pdizi:
                if yalin is None or not self._diziMi(yalin, bag): raise VbaHata('%s: %s parametresine dizi verilmeli' % (y.ad, pad))
                kodlar.append(kod)
            elif pad.lower() in y.byref:
                if yalin is not None and yalin.lower() in bag['yerel'] and bag['yerel'][yalin.lower()][3]:
                    kodlar.append('v_%s' % bag['yerel'][yalin.lower()][0])       # kutunun kendisi
                elif yalin is not None and yalin.lower() in bag['yerel'] and not self._diziMi(yalin, bag):
                    raise KutuGerek(yalin.lower())
                elif yalin is not None and yalin.lower() in self.modulDeg and not self._diziMi(yalin, bag):
                    raise VbaHata('%s: modül değişkeni %s ByRef değiştirilen parametreye veriliyor (%s içinde)' % (y.ad, yalin, bag['yordam'].ad))
                else:
                    kodlar.append('Kutu(%s)' % kod)
            else:
                kodlar.append('_donustur(%s, %r)' % (kod, ptur.lower()))
        return 'f_%s(%s)' % (y.ad, ', '.join(kodlar))

    # ---------- deyimler
    def _iki_nokta(self, metin):
        out = []; d = 0; cur = ''; ic = False
        for ch in metin:
            if ch == '"': ic = not ic
            if not ic:
                if ch == '(': d += 1
                elif ch == ')': d -= 1
                elif ch == ':' and d == 0:
                    out.append(cur.strip()); cur = ''; continue
            cur += ch
        if cur.strip(): out.append(cur.strip())
        return out

    def _atanan_byref(self, y):
        """yordam gövdesinde atanan ByRef sayı parametreleri"""
        adaylar = {p[0].lower() for p in y.parametreler if not p[1] and not p[2]}
        bulunan = set()
        for satir in y.govde:
            for dey in self._iki_nokta(satir):
                dey = re.sub(r'^If\b.*?\bThen\s+', '', dey)
                dey = re.sub(r'^Else\s+', '', dey)
                m = re.match(r'([A-Za-z_]\w*)\s*=', dey)
                if m and m.group(1).lower() in adaylar: bulunan.add(m.group(1).lower())
        return bulunan

    def cevir(self):
        # 1) hangi ByRef parametreler değiştiriliyor (dolaylı olanlar için sabit noktaya dek)
        for k in self.istenen:
            if k not in self.yordamlar: raise VbaHata('yordam bulunamadı: %s' % k)
            self.yordamlar[k].byref = self._atanan_byref(self.yordamlar[k])
        # 2) çevir; dolaylı ByRef bulunursa (bkz. _yordam) baştan
        while True:
            self._degisti = False
            cikti = ['# VBA kaynağından üretilmiştir (araclar/vba_cevir.py)', '']
            for k in self.istenen:
                cikti += self._yordam(self.yordamlar[k]) + ['']
            if not self._degisti: break
        return '\n'.join(cikti)

    def _yordam(self, y):
        kutulu = set(y.byref)
        while True:
            try:
                return self._yordamCevir(y, kutulu)
            except KutuGerek as e:
                ad = e.args[0]
                if ad in kutulu: raise VbaHata('%s: kutulama döngüsü: %s' % (y.ad, ad))
                kutulu.add(ad)
                # ByRef parametre başka bir yordama ByRef aktarılıyor ve orada değişiyorsa, bu yordamı
                # çağıranlar da kutu vermelidir: bütün çeviri yeniden yapılır
                for pad, byval, pdizi, ptur in y.parametreler:
                    if pad.lower() == ad and not byval and not pdizi and ad not in y.byref:
                        y.byref.add(ad); self._degisti = True

    def _yordamCevir(self, y, kutulu):
        yerel = {}        # küçük ad -> (ad, dizi, tür, kutu)
        for pad, byval, pdizi, ptur in y.parametreler:
            yerel[pad.lower()] = (pad, pdizi, ptur, (pad.lower() in kutulu) and not pdizi)
        dimler = []
        for satir in y.govde:
            for dey in self._iki_nokta(satir):
                m = re.match(r'Dim\s+(.*)$', dey)
                if m:
                    for ad, dizi, sinir, tur in self._bildirim(m.group(1)):
                        if ad.lower() in yerel: raise VbaHata('%s: %s iki kez bildirilmiş' % (y.ad, ad))
                        yerel[ad.lower()] = (ad, dizi, tur, (ad.lower() in kutulu) and not dizi)
                        dimler.append((ad, dizi, sinir, tur))
                m = re.match(r'Const\s+(\w+)\s*(?:As\s+(\w+))?\s*=\s*(.*)$', dey)
                if m:
                    yerel[m.group(1).lower()] = (m.group(1), False, m.group(2) or 'Double', False)
        bag = {'yordam': y, 'yerel': yerel}
        out = []
        ps = ', '.join('v_%s' % p[0] if (p[2] or p[0].lower() in y.byref) else 'p_%s' % p[0] for p in y.parametreler)
        out.append('def f_%s(%s):' % (y.ad, ps))
        g = '    '
        for pad, byval, pdizi, ptur in y.parametreler:
            if pdizi or pad.lower() in y.byref: continue
            if yerel[pad.lower()][3]: out.append(g + 'v_%s = Kutu(p_%s)' % (pad, pad))
            else: out.append(g + 'v_%s = p_%s' % (pad, pad))
        if y.tur == 'Function':
            out.append(g + '_donus = %r' % (None if y.donusDizi else _varsayilan(y.donus),))
        derinlik = 1
        yigin = []          # açık bloklar
        for satir in y.govde:
            t = satir.strip()
            if not t: continue
            deyimler = self._iki_nokta(t)
            q = 0
            while q < len(deyimler):
                dey = deyimler[q]
                # tek satırlık If: satırın kalanı Then dalına aittir
                m = re.match(r'If\s+(.*?)\s+Then\s+(\S.*)$', dey)
                if m:
                    kosul = self._ifk(m.group(1), bag)
                    kalan = [m.group(2)] + deyimler[q + 1:]
                    thenler = []; elseler = None
                    for dd in kalan:
                        mm = re.match(r'(.*?)\s+Else\s+(.*)$', dd)
                        if mm and elseler is None and not dd.startswith('If '):
                            thenler.append(mm.group(1)); elseler = [mm.group(2)]
                        elif elseler is not None: elseler.append(dd)
                        else: thenler.append(dd)
                    out.append(g * derinlik + 'if %s:' % kosul)
                    for dd in thenler: out += self._basit(dd, bag, derinlik + 1, yigin)
                    if elseler:
                        out.append(g * derinlik + 'else:')
                        for dd in elseler: out += self._basit(dd, bag, derinlik + 1, yigin)
                    break
                m = re.match(r'If\s+(.*?)\s+Then$', dey)
                if m:
                    out.append(g * derinlik + 'if %s:' % self._ifk(m.group(1), bag)); yigin.append('if'); derinlik += 1; q += 1; continue
                m = re.match(r'ElseIf\s+(.*?)\s+Then$', dey)
                if m:
                    if yigin[-1] != 'if': raise VbaHata('%s: beklenmeyen ElseIf' % y.ad)
                    out.append(g * (derinlik - 1) + 'elif %s:' % self._ifk(m.group(1), bag)); out.append(g * derinlik + 'pass'); q += 1; continue
                if dey == 'Else':
                    if yigin[-1] != 'if': raise VbaHata('%s: beklenmeyen Else' % y.ad)
                    out.append(g * (derinlik - 1) + 'else:'); out.append(g * derinlik + 'pass')
                    q += 1; continue
                if dey == 'End If':
                    if yigin.pop() != 'if': raise VbaHata('%s: End If eşleşmedi' % y.ad)
                    out.append(g * derinlik + 'pass'); derinlik -= 1; q += 1; continue
                m = re.match(r'For\s+(\w+)\s*=\s*(.*?)\s+To\s+(.*?)(?:\s+Step\s+(.*))?$', dey)
                if m:
                    deg = self._degisken(m.group(1), bag)
                    bas = self._ifk(m.group(2), bag); son = self._ifk(m.group(3), bag)
                    adim = self._ifk(m.group(4), bag) if m.group(4) else '1'
                    # VBA: sınırlar bir kez hesaplanır; döngü bitince değişken son + adım olur
                    sayac = '_s%d' % len(out)
                    out.append(g * derinlik + '%s_son = %s; %s_adim = %s; %s = %s' % (sayac, son, sayac, adim, deg, bas))
                    out.append(g * derinlik + 'while ((%s <= %s_son) if %s_adim > 0 else (%s >= %s_son)):' % (deg, sayac, sayac, deg, sayac))
                    yigin.append(('for', deg, sayac)); derinlik += 1; q += 1; continue
                m = re.match(r'Next(\s+\w+)?$', dey)
                if m:
                    b = yigin.pop()
                    if not (isinstance(b, tuple) and b[0] == 'for'): raise VbaHata('%s: Next eşleşmedi' % y.ad)
                    out.append(g * derinlik + '%s = %s + %s_adim' % (b[1], b[1], b[2])); derinlik -= 1; q += 1; continue
                m = re.match(r'Do While\s+(.*)$', dey)
                if m:
                    out.append(g * derinlik + 'while %s:' % self._ifk(m.group(1), bag)); yigin.append('do'); derinlik += 1; q += 1; continue
                if dey == 'Loop':
                    if yigin.pop() != 'do': raise VbaHata('%s: Loop eşleşmedi' % y.ad)
                    out.append(g * derinlik + 'pass'); derinlik -= 1; q += 1; continue
                m = re.match(r'Select Case\s+(.*)$', dey)
                if m:
                    out.append(g * derinlik + '_sec%d = %s' % (derinlik, self._ifk(m.group(1), bag)))
                    out.append(g * derinlik + 'if False:'); out.append(g * (derinlik + 1) + 'pass')
                    yigin.append(('sec', derinlik)); derinlik += 1; q += 1; continue
                m = re.match(r'Case\s+(.*)$', dey)
                if m:
                    b = yigin[-1]
                    if not (isinstance(b, tuple) and b[0] == 'sec'): raise VbaHata('%s: Case yeri yanlış' % y.ad)
                    if m.group(1).strip() == 'Else': out.append(g * (derinlik - 1) + 'else:')
                    else:
                        degerler = [self._ifk(x, bag) for x in self._virgul(m.group(1))]
                        out.append(g * (derinlik - 1) + 'elif _sec%d in (%s,):' % (b[1], ', '.join(degerler)))
                    out.append(g * derinlik + 'pass'); q += 1; continue
                if dey == 'End Select':
                    b = yigin.pop()
                    if not (isinstance(b, tuple) and b[0] == 'sec'): raise VbaHata('%s: End Select eşleşmedi' % y.ad)
                    derinlik -= 1; q += 1; continue
                out += self._basit(dey, bag, derinlik, yigin)
                q += 1
        if yigin: raise VbaHata('%s: kapanmamış blok %r' % (y.ad, yigin))
        out.append(g + ('return _donus' if y.tur == 'Function' else 'return None'))
        # Dim başlangıç değerleri: def satırından hemen sonra
        bas = []
        for ad, dizi, sinir, tur in dimler:
            if dizi:
                bas.append(g + 'v_%s = Dizi(%r)' % (ad, tur))
                if sinir: bas.append(g + 'v_%s.redim(%s)' % (ad, self._sinirlar(sinir, bag)))
            elif yerel[ad.lower()][3]: bas.append(g + 'v_%s = Kutu(%r)' % (ad, _varsayilan(tur)))
            else: bas.append(g + 'v_%s = %r' % (ad, _varsayilan(tur)))
        return out[:1] + bas + out[1:]

    def _sinirlar(self, metin, bag):
        parcalar = []
        for b in self._virgul(metin):
            m = re.match(r'\s*(.*?)\s+To\s+(.*)$', b)
            if m: parcalar.append('(%s, %s)' % (self._ifk(m.group(1), bag), self._ifk(m.group(2), bag)))
            else: parcalar.append('(0, %s)' % self._ifk(b, bag))
        return '[%s]' % ', '.join(parcalar)

    def _ifk(self, metin, bag):
        soz = sozcukler(metin)
        kod, yer = self._ifade(soz, 0, bag)
        if yer != len(soz): raise VbaHata('%s: ifadenin sonu anlaşılamadı: %r' % (bag['yordam'].ad, metin))
        return kod

    def _kosul(self, metin, bag):
        return self._ifk(metin, bag)

    def _basit(self, dey, bag, derinlik, yigin):
        g = '    ' * derinlik
        y = bag['yordam']
        if re.match(r'(Dim|Const)\b', dey):
            m = re.match(r'Const\s+(\w+)\s*(?:As\s+\w+)?\s*=\s*(.*)$', dey)
            if m: return [g + 'v_%s = %s' % (m.group(1), self._ifk(m.group(2), bag))]
            return []
        if dey == 'DoEvents': return [g + 'pass']
        if dey in ('Exit Function', 'Exit Sub'):
            return [g + ('return _donus' if y.tur == 'Function' else 'return None')]
        if dey == 'Exit For' or dey == 'Exit Do':
            # Python'da break en içteki döngüden çıkar; VBA'da Exit For en içteki For'dan, Exit Do en içteki Do'dan
            for blk in reversed(yigin):
                tur = blk[0] if isinstance(blk, tuple) else blk
                if tur in ('for', 'do'):
                    if (tur == 'for') != (dey == 'Exit For'):
                        raise VbaHata('%s: %s en içteki döngüyle eşleşmiyor (çevirici desteklemiyor)' % (y.ad, dey))
                    return [g + 'break']
            raise VbaHata('%s: döngü dışında %s' % (y.ad, dey))
        m = re.match(r'ReDim\s+(Preserve\s+)?(\w+)\s*\((.*)\)$', dey)
        if m:
            return [g + '%s.redim(%s, %s)' % (self._degisken(m.group(2), bag), self._sinirlar(m.group(3), bag), 'True' if m.group(1) else 'False')]
        m = re.match(r'Randomize\s*(.*)$', dey)
        if m: return [g + '_Randomize(%s)' % (self._ifk(m.group(1), bag) if m.group(1) else '')]
        if re.match(r'(lblBilgi\.|sekilNot\s*=)', dey):
            return [g + 'pass']
        # atama
        soz = sozcukler(dey)
        esit = None; d = 0
        for q, (tur, deger) in enumerate(soz):
            if tur == 'is':
                if deger == '(': d += 1
                elif deger == ')': d -= 1
                elif deger == '=' and d == 0: esit = q; break
        if esit is not None and soz[0][0] == 'ad':
            sol = soz[:esit]; sag = soz[esit + 1:]
            ad = sol[0][1]; k = ad.lower()
            sagKod, yer = self._ifade(sag, 0, bag)
            if yer != len(sag): raise VbaHata('%s: atamanın sağı anlaşılamadı: %r' % (y.ad, dey))
            if len(sol) == 1:
                if k == y.ad.lower() and k not in bag['yerel']:
                    if y.donusDizi: return [g + '_donus = %s' % sagKod]
                    return [g + '_donus = _donustur(%s, %r)' % (sagKod, (y.donus or 'variant').lower())]
                if self._diziMi(ad, bag):
                    return [g + '%s.ata(%s)' % (self._degisken(ad, bag), sagKod)]
                tur = bag['yerel'][k][2] if k in bag['yerel'] else (self.modulDeg[k][2] if k in self.modulDeg else None)
                if tur is None: raise VbaHata('%s: atanan ad tanımsız: %s' % (y.ad, ad))
                return [g + '%s = _donustur(%s, %r)' % (self._degisken(ad, bag), sagKod, tur.lower())]
            # dizi öğesi
            if sol[1] == ('is', '(') and self._diziMi(ad, bag):
                args, yer = self._argumanlar(sol, 2, bag)
                if yer != len(sol): raise VbaHata('%s: atamanın solu anlaşılamadı: %r' % (y.ad, dey))
                return [g + '%s[%s] = %s' % (self._degisken(ad, bag), ', '.join(a for a, _ in args), sagKod)]
            raise VbaHata('%s: atama anlaşılamadı: %r' % (y.ad, dey))
        # yordam çağrısı (parantezsiz)
        if soz and soz[0][0] == 'ad' and soz[0][1].lower() in self.yordamlar:
            yy = self.yordamlar[soz[0][1].lower()]
            if soz[0][1].lower() not in self.istenen: raise VbaHata('%s: çevrilmeyen yordam çağrılıyor: %s' % (y.ad, yy.ad))
            args = []
            if len(soz) > 1:
                yer = 1
                while True:
                    bas = yer
                    kod, yer = self._ifade(soz, yer, bag)
                    yalin = soz[bas][1] if (yer == bas + 1 and soz[bas][0] == 'ad') else None
                    args.append((kod, yalin))
                    if yer < len(soz) and soz[yer] == ('is', ','): yer += 1; continue
                    break
                if yer != len(soz): raise VbaHata('%s: çağrı anlaşılamadı: %r' % (y.ad, dey))
            return [g + self._cagri(yy, args, bag)]
        raise VbaHata('%s: deyim anlaşılamadı: %r' % (y.ad, dey))


def yukle(kaynakYolu, yordamAdlari):
    """VBA kaynağını çevirir ve çalıştırılabilir bir ad alanı döndürür: (alan, M, python kodu)"""
    kaynak = open(kaynakYolu, encoding='utf-8').read()
    c = Cevirici(kaynak, yordamAdlari)
    kod = c.cevir()
    M = Modul()
    for k, (ad, dizi, tur, sinir) in c.modulDeg.items():
        if dizi:
            d = Dizi(tur)
            setattr(M, ad, d)
        else:
            setattr(M, ad, _varsayilan(tur) if tur.lower() in ('long', 'integer', 'double', 'single', 'boolean', 'string', 'byte') else None)
    alan = dict(CALISMA); alan['M'] = M
    for k, (ad, deger) in c.modulSabit.items():
        try: setattr(M, ad, eval(deger.rstrip('#'), {}, {}))
        except Exception: setattr(M, ad, None)
    # sabit boyutlu modül dizileri
    for k, (ad, dizi, tur, sinir) in c.modulDeg.items():
        if dizi and sinir:
            m = re.match(r'\s*(\d+)\s+To\s+(\d+)\s*$', sinir)
            if m: getattr(M, ad).redim([(int(m.group(1)), int(m.group(2)))])
    exec(compile(kod, '<vba>', 'exec'), alan)
    return alan, M, kod
