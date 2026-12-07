"""500x380 mm tek sayfa deneme kesim dosyasi (12 tasarim, her biri 100 mm)."""
import json
from shapely import wkt, affinity
from shapely.geometry import MultiPolygon
import yaz
meta = json.load(open('referans/meta.json')); polys = []
W, H = 500, 380
for i, m in enumerate(meta):
    g = wkt.loads(open(f"referans/{m['ad']}.wkt").read())
    cx = 20 + (i % 4) * 120 + 60; cy = 12 + (i // 4) * 122 + 61
    polys += list(affinity.translate(g, cx - m['w'] / 2, cy - m['h'] / 2).geoms)
G = MultiPolygon(polys); assert G.is_valid
hk = yaz.bezier_geometri(G); out = '../ENARSTUDIO-EN001/11-Quality-Control/EN001-Deneme-Kesim-500x380mm'
open(out + '.pdf', 'wb').write(yaz.pdf(hk, W, H, 'EN001 Deneme Kesim 500x380mm'))
open(out + '.svg', 'w').write(yaz.svg(hk, W, H, 'EN001 Deneme Kesim 500x380mm'))
print('deneme sayfasi:', len(polys), 'parca')
