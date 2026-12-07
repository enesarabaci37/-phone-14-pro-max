"""EN-001 pilot uretimi: python3 uret.py A M S"""
import os, sys, json, subprocess
from geo import monogram, tuvale, TUVAL_W, TUVAL_H
import yaz

KOK = os.path.dirname(os.path.abspath(__file__))
URUN = os.path.join(os.path.dirname(KOK), 'ENARSTUDIO-EN001')
KLASOR = {'svg': '01-SVG', 'dxf': '02-DXF', 'eps': '03-EPS', 'pdf': '04-PDF', 'png': '05-PNG'}
AD = 'EN001-Botanical-Split-Monogram-{}'


def uret(ch):
    g = tuvale(monogram(ch))
    hk = yaz.bezier_geometri(g)
    ad = AD.format(ch); baslik = f'EnarStudio EN001 Botanical Split Monogram {ch}'
    yol = {k: os.path.join(URUN, v, f'{ad}.{k}') for k, v in KLASOR.items()}
    for v in KLASOR.values(): os.makedirs(os.path.join(URUN, v), exist_ok=True)
    open(yol['svg'], 'w').write(yaz.svg(hk, TUVAL_W, TUVAL_H, baslik))
    open(yol['eps'], 'w').write(yaz.eps(hk, TUVAL_W, TUVAL_H, baslik))
    open(yol['pdf'], 'wb').write(yaz.pdf(hk, TUVAL_W, TUVAL_H, baslik))
    open(yol['dxf'], 'w').write(yaz.dxf(hk, TUVAL_W, TUVAL_H))
    subprocess.run(['node', os.path.join(KOK, 'png.js'), yol['svg'], yol['png'], '3000'], check=True)
    # QC icin referans geometri (teslimata girmez)
    ref = os.path.join(KOK, 'referans'); os.makedirs(ref, exist_ok=True)
    open(os.path.join(ref, f'{ad}.wkt'), 'w').write(g.wkt)
    print(ch, 'tamam:', sum(len(h) for h in hk), 'Bezier segmenti')


if __name__ == '__main__':
    for ch in (sys.argv[1:] or ['A', 'M', 'S']): uret(ch.upper())
