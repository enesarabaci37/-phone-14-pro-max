"""EN-003 Sports Mom SVG Bundle uretimi: python3 uret.py"""
import os, sys, json, subprocess
import tasarim, yaz, svg_oku
from shapely.geometry import MultiPolygon

KOK = os.path.dirname(os.path.abspath(__file__))
URUN = os.path.join(os.path.dirname(KOK), 'ENARSTUDIO-EN003')
KLASOR = {'svg': 'Etsy/SVG', 'dxf': 'Etsy/DXF', 'eps': 'Etsy/EPS', 'pdf': 'Etsy/PDF', 'png': 'Etsy/PNG'}
AD = 'EN003-Sports-Mom-{}-{}'


def uret(no, kisa, baslik, fn):
    # kaynak: kullanicinin elle vektorlestirdigi SVG (kullanici-svg/), degistirilmeden
    g, w, h = svg_oku.oku(os.path.join(KOK, 'kullanici-svg', f'EN003-{no}-{kisa}.svg'))
    if g.geom_type == 'Polygon': g = MultiPolygon([g])
    g = MultiPolygon([p for p in g.geoms if p.area >= 0.5])   # yalniz mikroskobik kirinti (yok)
    hk = yaz.bezier_geometri(g)
    ad = AD.format(no, kisa); tam = f'EnarStudio EN003 Sports Mom {no} {kisa}'
    yol = {k: os.path.join(URUN, v, f'{ad}.{k}') for k, v in KLASOR.items()}
    for v in KLASOR.values(): os.makedirs(os.path.join(URUN, v), exist_ok=True)
    open(yol['svg'], 'w').write(yaz.svg(hk, w, h, tam.replace('&', '&amp;')))
    open(yol['eps'], 'w').write(yaz.eps(hk, w, h, tam))
    open(yol['pdf'], 'wb').write(yaz.pdf(hk, w, h, tam.replace('(', '').replace(')', '')))
    open(yol['dxf'], 'w').write(yaz.dxf(hk, w, h))
    px = 3000 if w >= h else round(3000 * w / h)
    subprocess.run(['node', os.path.join(KOK, 'png.js'), yol['svg'], yol['png'], str(px)], check=True)
    ref = os.path.join(KOK, 'referans'); os.makedirs(ref, exist_ok=True)
    open(os.path.join(ref, f'{ad}.wkt'), 'w').write(g.wkt)
    print(no, kisa, f'{w}x{h} mm', sum(len(x) for x in hk), 'Bezier')
    return {'no': no, 'ad': ad, 'baslik': baslik, 'w': w, 'h': h}


if __name__ == '__main__':
    sec = sys.argv[1:]
    meta = [uret(*t) for t in tasarim.TASARIMLAR if not sec or t[0] in sec]
    if not sec: json.dump(meta, open(os.path.join(KOK, 'referans', 'meta.json'), 'w'), indent=1)
