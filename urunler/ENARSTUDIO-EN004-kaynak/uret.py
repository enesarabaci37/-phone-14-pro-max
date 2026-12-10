"""EN-004 Valentine Earring SVG Bundle uretimi: python3 uret.py  (gercek olcu, mm)"""
import os, sys, json, subprocess
import tasarim, yaz

KOK = os.path.dirname(os.path.abspath(__file__))
URUN = os.path.join(os.path.dirname(KOK), 'ENARSTUDIO-EN004')
KLASOR = {'svg': 'Etsy/SVG', 'dxf': 'Etsy/DXF', 'eps': 'Etsy/EPS', 'pdf': 'Etsy/PDF', 'png': 'Etsy/PNG'}
KENAR_ = 2.0
AD = 'EN004-Valentine-Earring-{}-{}'


def uret(no, kisa, baslik, fn, ayna):
    g, w, h = tasarim.uret(fn, ayna)
    hk = yaz.bezier_geometri(g)
    ad = AD.format(no, kisa); tam = f'EnarStudio EN004 Valentine Earring {no} {kisa}'
    yol = {k: os.path.join(URUN, v, f'{ad}.{k}') for k, v in KLASOR.items()}
    for v in KLASOR.values(): os.makedirs(os.path.join(URUN, v), exist_ok=True)
    open(yol['svg'], 'w').write(yaz.svg(hk, w, h, tam))
    open(yol['eps'], 'w').write(yaz.eps(hk, w, h, tam))
    open(yol['pdf'], 'wb').write(yaz.pdf(hk, w, h, tam))
    open(yol['dxf'], 'w').write(yaz.dxf(hk, w, h))
    px = 3000 if w >= h else round(3000 * w / h)
    subprocess.run(['node', os.path.join(KOK, 'png.js'), yol['svg'], yol['png'], str(px)], check=True)
    ref = os.path.join(KOK, 'referans'); os.makedirs(ref, exist_ok=True)
    open(os.path.join(ref, f'{ad}.wkt'), 'w').write(g.wkt)
    print(no, kisa, f'{w}x{h} mm', sum(len(x) for x in hk), 'Bezier')
    # mockup icin delik merkezleri (sol kupe): 2 mm takma delikleri
    from shapely.geometry import Polygon
    sol = [p for p in g.geoms if p.centroid.x < w / 2]
    del_ = sorted([(round(Polygon(r).centroid.x, 3), round(Polygon(r).centroid.y, 3)) for p in sol for r in p.interiors
                   if 2.5 < Polygon(r).area < 3.6], key=lambda c: c[1])
    if del_: kanca = del_[0]
    else:
        x0, y0, x1, y1 = sol[0].bounds; kanca = (round((x0 + x1) / 2, 3), round(y0 + 1.6, 3))
    return {'no': no, 'ad': ad, 'baslik': baslik, 'w': w, 'h': h, 'delikler': del_, 'kanca': kanca,
            'ayna': ayna, 'sol_w': round(max(p.bounds[2] for p in sol) - KENAR_, 3)}


if __name__ == '__main__':
    meta = [uret(*t) for t in tasarim.TASARIMLAR]
    json.dump(meta, open(os.path.join(KOK, 'referans', 'meta.json'), 'w'), indent=1)
