"""VBA kaynakları için kaba derleme öncesi denetim (Option Explicit hatalarını yakalamak için).
- tanımsız ad, aynı kapsamda tekrarlı tanım, kendi yordamlarına yanlış sayıda parametre
Kullanım: python3 araclar/denetle.py"""
import re, sys, os

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSYALAR = ['src/frmDizme_kod.txt', 'src/modAtolye.bas', 'src/clsOlay.cls', 'src/kurulum_sablon.bas']

ANAHTAR = set('''option explicit private public dim const static as sub function end if then else elseif for to step next each in
do loop while wend until select case exit with set new nothing true false and or not xor mod is on error resume goto
byval byref optional paramarray call redim preserve erase me let get property type withevents open close put binary access
write output input append random lock read kill mkdir rmdir like debug print stop gosub return attribute version begin
boolean byte integer long single double string variant object date currency collection any lbound ubound len mid'''.split())
YERLESIK = set('''abs int fix sqr round sgn rnd randomize timer now date time format cstr clng cint cdbl csng cbool cbyte cvar val str
trim ltrim rtrim left right mid instr instrrev replace split join lcase ucase len space string chr chrw asc ascw
isarray isempty isnull isnumeric isobject ismissing iif msgbox inputbox doevents err unload load loadpicture rgb
getsetting savesetting deletesetting getallsettings environ dir filelen freefile strcomp userforms lbound ubound array createobject getobject
application msforms vba typename vartype hex shape userform'''.split())
# yalnızca izin verilen kitaplık sabitleri (tek tek elle doğrulanmış olmalı)
SABIT = set('''vbcrlf vbmodeless vbexclamation vbinformation vbquestion vbyesno vbyes vbokcancel vbok vbdirectory vbtextcompare
fmbackstyleopaque fmbackstyletransparent fmtextalignright fmtextaligncenter fmspecialeffectflat fmspecialeffectsunken
fmborderstylesingle fmborderstylenone fmstyledropdownlist fmpicturesizemodezoom fmpicturesizemodestretch
cdrmillimeter cdrgroupshape'''.split())
OLAY_EKI = ('_click', '_change', '_initialize', '_queryclose', '_activate', '_spinup', '_spindown', '_start')

def temizle(satir):
    # dizgileri ve yorumları at
    out, i, ic = [], 0, False
    while i < len(satir):
        ch = satir[i]
        if ic:
            if ch == '"':
                if i + 1 < len(satir) and satir[i + 1] == '"': i += 2; continue
                ic = False
            i += 1; continue
        if ch == '"': ic = True; out.append('""'); i += 1; continue
        if ch == "'": break
        out.append(ch); i += 1
    return re.sub(r'&H[0-9A-Fa-f]+&?', '0', re.sub(r'\{\{\w+\}\}', '""', ''.join(out)))

def ayir(args):
    # üst düzey virgüllere göre böl
    parca, d, cur = [], 0, ''
    for ch in args:
        if ch == '(': d += 1
        elif ch == ')': d -= 1
        if ch == ',' and d == 0: parca.append(cur); cur = ''
        else: cur += ch
    parca.append(cur)
    return parca

def adlar(bildirim):
    b = re.sub(r'\([^()]*\)', '()', bildirim)
    r = []
    for p in ayir(b):
        p = p.strip()
        p = re.sub(r'^(Private|Public|Dim|Static|Const)\s+', '', p)
        p = re.sub(r'^(Const|WithEvents)\s+', '', p)
        m = re.match(r'([A-Za-z_]\w*)', p)
        if m: r.append(m.group(1).lower())
    return r

sorun = 0
tum = {}
for dosya in DOSYALAR:
    ham = open(os.path.join(KOK, dosya), encoding='utf-8').read()
    ham = re.sub(r' _\n\s*', ' ', ham)
    satirlar = [temizle(l) for l in ham.split('\n')]
    modul, yordam = {}, {}
    # 1. geçiş: modül düzeyi adlar ve yordam imzaları
    ic = None
    for no, l in enumerate(satirlar, 1):
        t = l.strip()
        m = re.match(r'(?:(Private|Public)\s+)?(Sub|Function)\s+(\w+)\s*\((.*)\)', t)
        if m:
            ad = m.group(3).lower()
            if ad in yordam: print(f'{dosya}:{no}: TEKRAR yordam {ad}'); sorun += 1
            prm = [x.strip() for x in ayir(m.group(4)) if x.strip()]
            zorunlu = sum(1 for x in prm if not x.lower().startswith('optional'))
            yordam[ad] = (zorunlu, len(prm), no)
            ic = ad; continue
        if re.match(r'End (Sub|Function)', t): ic = None; continue
        if ic is None and re.match(r'(Private|Public|Dim|Const)\s', t):
            for a in adlar(t):
                if a in modul: print(f'{dosya}:{no}: TEKRAR modül adı {a}'); sorun += 1
                modul[a] = no
    tum[dosya] = (modul, yordam)
    for a in modul:
        if a in yordam: print(f'{dosya}: modül adı = yordam adı {a}'); sorun += 1

disAdlar = set()
for dosya, (modul, yordam) in tum.items():
    disAdlar |= set(yordam)
    disAdlar |= {os.path.splitext(os.path.basename(dosya))[0].lower().replace('_kod', '')}
disAdlar |= {'frmdizme', 'modatolye', 'clsolay'}

for dosya in DOSYALAR:
    modul, yordam = tum[dosya]
    ham = open(os.path.join(KOK, dosya), encoding='utf-8').read()
    ham = re.sub(r' _\n\s*', ' ', ham)
    satirlar = [temizle(l) for l in ham.split('\n')]
    ic, yerel, etiket, govde = None, {}, set(), []
    def bitir():
        global sorun
        for no, t in govde:
            # etiket satırı
            if re.match(r'^\w+:$', t.strip()): continue
            for m in re.finditer(r'(?<![\.\w])([A-Za-z_]\w*)[\$#&!%]?', t):
                ad = m.group(1); k = ad.lower()
                if t[m.end():m.end() + 2] == ':=': continue
                if k in ANAHTAR or k in YERLESIK or k in SABIT: continue
                if k in yerel or k in modul or k in yordam or k in etiket or k in disAdlar: continue
                print(f'{dosya}:{no}: TANIMSIZ "{ad}"   | {t.strip()[:90]}'); sorun += 1
            # kendi yordamlarına çağrılarda parametre sayısı
            for ad, (zor, top, _) in yordam.items():
                for m in re.finditer(r'(?<![\.\w])' + re.escape(ad) + r'\(', t, re.I):
                    # dengeli parantez içini al
                    i = m.end(); d = 1; j = i
                    while j < len(t) and d:
                        if t[j] == '(': d += 1
                        elif t[j] == ')': d -= 1
                        j += 1
                    icerik = t[i:j - 1]
                    n = 0 if not icerik.strip() else len(ayir(icerik))
                    if re.match(r'\s*(?:(Private|Public)\s+)?(Sub|Function)\s', t): continue
                    if ad in yerel or ad in modul: continue
                    if not (zor <= n <= top):
                        print(f'{dosya}:{no}: PARAMETRE {ad}: {n} verildi, {zor}..{top} bekleniyor | {t.strip()[:80]}'); sorun += 1
                # deyim biçimi: satır başında (If..Then / Else / : sonrası) "Ad a, b"
                for parca in re.split(r':(?!=)|\bThen\b|\bElse\b', t):
                    mm = re.match(r'\s*' + re.escape(ad) + r'(?:\s+(.*))?$', parca, re.I)
                    if mm and not re.match(r'\s*' + re.escape(ad) + r'\s*=', parca, re.I):
                        arg = (mm.group(1) or '').strip()
                        if arg.startswith('='): continue
                        n = 0 if not arg else len(ayir(arg))
                        if not (zor <= n <= top):
                            print(f'{dosya}:{no}: PARAMETRE {ad}: {n} verildi, {zor}..{top} bekleniyor | {t.strip()[:80]}'); sorun += 1
    for no, l in enumerate(satirlar, 1):
        t = l
        m = re.match(r'\s*(?:(Private|Public)\s+)?(Sub|Function)\s+(\w+)\s*\((.*)\)', t)
        if m:
            ic = m.group(3).lower(); yerel, etiket, govde = {}, set(), []
            for x in ayir(m.group(4)):
                x = re.sub(r'^\s*(Optional\s+)?(ByVal\s+|ByRef\s+)?', '', x)
                mm = re.match(r'([A-Za-z_]\w*)', x)
                if mm:
                    if mm.group(1).lower() in yerel: print(f'{dosya}:{no}: TEKRAR parametre'); sorun += 1
                    yerel[mm.group(1).lower()] = no
            yerel[ic] = no
            continue
        if ic is None: continue
        if re.match(r'\s*End (Sub|Function)', t): bitir(); ic = None; continue
        if re.match(r'\s*(Dim|Const|Static)\s', t):
            for a in adlar(t.strip()):
                if a in yerel: print(f'{dosya}:{no}: TEKRAR yerel {a} (ilk: {yerel[a]})'); sorun += 1
                yerel[a] = no
            # tür adları için gövdeye ekleme
            continue
        me = re.match(r'^(\w+):\s*$', t)
        if me: etiket.add(me.group(1).lower())
        govde.append((no, t))
    # kullanılan cdr/fm/vb sabitleri
print('SORUN SAYISI:', sorun)
sys.exit(1 if sorun else 0)
