"""Kaynaklardan frmDizme.frm, Kurulum.bas ve dist/AtolyeAraclari.zip üretir.
Kullanım: python3 araclar/paketle.py   (coreldraw-otomatik-dizme klasöründe)"""
import os, shutil, zipfile

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Paketlemeden önce kaynak denetimi (tanımsız ad, yanlış parametre sayısı vb.)
import subprocess, sys
if subprocess.call([sys.executable, os.path.join(KOK, 'araclar', 'denetle.py')]) != 0:
    sys.exit('Denetim hata verdi; paket üretilmedi.')
if subprocess.call([sys.executable, os.path.join(KOK, 'araclar', 'kurulum_sinama.py')]) != 0:
    sys.exit('Kurulum sınaması hata verdi; paket üretilmedi.')
SRC = os.path.join(KOK, 'src')

def oku(ad):
    return open(os.path.join(SRC, ad), encoding='utf-8').read()

def kod(ad):
    t = oku(ad)
    t = t[t.index('Option Explicit'):]
    return [l for l in t.split('\n') if not l.startswith('Attribute ')]

# 1) frmDizme.frm (başlıklı kopya, elle içe aktarma için değil, arşiv için)
FRM_BASLIK = '''VERSION 5.00
Begin {C62A69F0-16DC-11CE-9E98-00AA00574A4F} frmDizme 
   Caption         =   "Atölye Araçları"
   ClientHeight    =   9600
   ClientLeft      =   45
   ClientTop       =   390
   ClientWidth     =   12900
   StartUpPosition =   1  'CenterOwner
End
Attribute VB_Name = "frmDizme"
Attribute VB_GlobalNameSpace = False
Attribute VB_Creatable = False
Attribute VB_PredeclaredId = True
Attribute VB_Exposed = False
'''
open(os.path.join(SRC, 'frmDizme.frm'), 'w', encoding='utf-8').write(FRM_BASLIK + oku('frmDizme_kod.txt'))

# 2) Kurulum.bas
bilesen = [('clsOlay', kod('clsOlay.cls')), ('modAtolye', kod('modAtolye.bas')), ('frmDizme', kod('frmDizme_kod.txt'))]
fonks, harita = [], {}

def parcala(ad, satirlar):
    adlar, cur, boyut = [], [], 0
    def bitir():
        nonlocal cur, boyut
        fn = f'K_{ad}_{len(adlar) + 1}'
        adlar.append(fn)
        fonks.append(f'Private Function {fn}() As String\n    Dim s As String\n' + '\n'.join(cur) +
                     f'\n    {fn} = s\nEnd Function\n')
        cur, boyut = [], 0
    for l in satirlar:
        e = '    s = s & "' + l.replace('"', '""') + '" & vbCrLf'
        assert len(e) < 1000, (ad, len(e))
        if boyut + len(e) > 40000:
            bitir()
        cur.append(e)
        boyut += len(e) + 2
    if cur:
        bitir()
    harita[ad] = adlar

for ad, satirlar in bilesen:
    parcala(ad, satirlar)
parcala('baslangic', oku('baslangic.txt').split('\n'))
birlestir = lambda ad: ' & '.join(f'{f}()' for f in harita[ad])

sablon = oku('kurulum_sablon.bas')
for ad in harita:
    sablon = sablon.replace('{{' + ad + '}}', birlestir(ad))
assert '{{' not in sablon
kurulum = sablon + '\n'.join(fonks)
open(os.path.join(SRC, 'Kurulum.bas'), 'w', encoding='utf-8').write(kurulum)

# 3) dist paketi (Windows-1254, CRLF)
DIST = os.path.join(KOK, 'dist')
shutil.rmtree(DIST, ignore_errors=True)
paket = os.path.join(DIST, 'AtolyeAraclari')
os.makedirs(paket)
open(os.path.join(paket, 'Kurulum.bas'), 'w', encoding='cp1254', newline='\r\n').write(kurulum)
open(os.path.join(paket, 'OKUBENI.txt'), 'w', encoding='utf-8-sig', newline='\r\n').write(oku('OKUBENI.txt'))
with zipfile.ZipFile(os.path.join(DIST, 'AtolyeAraclari.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    for ad in sorted(os.listdir(paket)):
        z.write(os.path.join(paket, ad), 'AtolyeAraclari/' + ad)
print('Kurulum.bas', len(kurulum), 'karakter;', {k: len(v) for k, v in harita.items()})
