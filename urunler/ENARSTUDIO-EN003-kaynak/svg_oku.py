"""Kullanicinin cizdigi SVG'leri (siyah dolgu path, evenodd, mutlak M/L/C/Z) shapely geometrisine cevirir.
Koordinatlar mm'ye olceklenir: uzun kenar = 100 mm (tasarim cercevesi kenar paylari dahil)."""
import re
from shapely.geometry import Polygon
from shapely.ops import unary_union

TOK = re.compile(r'[MLCZHVQSTAmlczhvqsta]|-?\d*\.?\d+(?:e-?\d+)?')


def _halkalar(d, adim=24):
    t = TOK.findall(d); i = 0; halkalar = []; cur = []; cmd = None; p = (0, 0)
    def num():
        nonlocal i; v = float(t[i]); i += 1; return v
    while i < len(t):
        if t[i].isalpha():
            cmd = t[i]; i += 1
            if cmd not in 'MLCZ':
                raise ValueError('desteklenmeyen komut ' + cmd)
            if cmd == 'Z':
                if len(cur) >= 3: halkalar.append(cur)
                cur = []; continue
        if cmd == 'M':
            if len(cur) >= 3: halkalar.append(cur)
            p = (num(), num()); cur = [p]; cmd = 'L'
        elif cmd == 'L':
            p = (num(), num()); cur.append(p)
        elif cmd == 'C':
            a, b, c = (num(), num()), (num(), num()), (num(), num())
            p0 = p
            for k in range(1, adim + 1):
                s = k / adim; u = 1 - s
                cur.append((u**3*p0[0] + 3*u*u*s*a[0] + 3*u*s*s*b[0] + s**3*c[0],
                            u**3*p0[1] + 3*u*u*s*a[1] + 3*u*s*s*b[1] + s**3*c[1]))
            p = c
    if len(cur) >= 3: halkalar.append(cur)
    return halkalar


def oku(yol):
    s = open(yol, encoding='utf-8').read()
    vb = [float(x) for x in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    siyah = [m.group(2) for m in re.finditer(r'<path([^>]*?)d="([^"]*)"', s) if 'fill="#000000"' in m.group(1)]
    assert len(siyah) == 1, (yol, len(siyah))
    g = Polygon()
    for h in _halkalar(siyah[0]):
        g = g.symmetric_difference(Polygon(h).buffer(0))        # evenodd
    k = 100.0 / max(vb[2], vb[3])
    from shapely import affinity
    g = affinity.scale(g, k, k, origin=(0, 0))
    return g.buffer(0), round(vb[2] * k, 3), round(vb[3] * k, 3)
