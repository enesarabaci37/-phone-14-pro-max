"""320x230 mm tek sayfa deneme kesim dosyasi (12 cift kupe, gercek olcu)."""
import json
from shapely import wkt, affinity
from shapely.geometry import MultiPolygon
import yaz
meta = json.load(open('referans/meta.json')); polys = []
W, H = 320, 230
for i, m in enumerate(meta):
    g = wkt.loads(open(f"referans/{m['ad']}.wkt").read())
    cx = 10 + (i % 3) * 100 + 50; cy = 8 + (i // 3) * 54 + 27
    polys += list(affinity.translate(g, cx - m['w'] / 2, cy - m['h'] / 2).geoms)
G = MultiPolygon(polys); assert G.is_valid
hk = yaz.bezier_geometri(G); out = 'kontrol/Quality-Control/EN004-Deneme-Kesim-320x230mm'
open(out + '.pdf', 'wb').write(yaz.pdf(hk, W, H, 'EN004 Deneme Kesim 320x230mm'))
open(out + '.svg', 'w').write(yaz.svg(hk, W, H, 'EN004 Deneme Kesim 320x230mm'))
print('deneme sayfasi:', len(polys), 'parca')
