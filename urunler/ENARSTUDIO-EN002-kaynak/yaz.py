"""EN-001 dosya yazicilari: kubik Bezier uydurma (Schneider) + SVG / DXF / EPS / PDF.

Tum ciktilar ayni Bezier verisinden uretilir (DXF R12 spline tasimadigi icin
ayni Bezierlerin 0.01 mm hassasiyetle duzlestirilmis polyline halidir).
"""
import math, zlib, datetime
import numpy as np

MM2PT = 72.0 / 25.4

# ---------------------------------------------------------------- Bezier uydurma
def _b(p, t):
    u = 1 - t
    return (u**3)[:, None]*p[0] + (3*u*u*t)[:, None]*p[1] + (3*u*t*t)[:, None]*p[2] + (t**3)[:, None]*p[3]

def _b1(p, t):
    u = 1 - t
    return (3*u*u)[:, None]*(p[1]-p[0]) + (6*u*t)[:, None]*(p[2]-p[1]) + (3*t*t)[:, None]*(p[3]-p[2])

def _b2(p, t):
    u = 1 - t
    return (6*u)[:, None]*(p[2]-2*p[1]+p[0]) + (6*t)[:, None]*(p[3]-2*p[2]+p[1])

def _kord(pts):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return d / d[-1]

def _uret(pts, u, t1, t2):
    a1 = np.outer(u*0+1, t1) * (3*(1-u)**2*u)[:, None]
    a2 = np.outer(u*0+1, t2) * (3*(1-u)*u*u)[:, None]
    c = np.array([[np.sum(a1*a1), np.sum(a1*a2)], [np.sum(a1*a2), np.sum(a2*a2)]])
    p0, p3 = pts[0], pts[-1]
    tmp = pts - _b(np.array([p0, p0, p3, p3]), u)
    x = np.array([np.sum(a1*tmp), np.sum(a2*tmp)])
    det = c[0, 0]*c[1, 1] - c[0, 1]*c[1, 0]
    seg = np.linalg.norm(p3 - p0)
    if abs(det) > 1e-12:
        al1 = (x[0]*c[1, 1] - x[1]*c[0, 1]) / det
        al2 = (c[0, 0]*x[1] - c[1, 0]*x[0]) / det
    else:
        al1 = al2 = 0
    if al1 < 1e-6*seg or al2 < 1e-6*seg:
        al1 = al2 = seg / 3
    return np.array([p0, p0 + t1*al1, p3 + t2*al2, p3])

def _newton(p, pts, u):
    d = _b(p, u) - pts; d1 = _b1(p, u); d2 = _b2(p, u)
    num = np.sum(d*d1, axis=1); den = np.sum(d1*d1 + d*d2, axis=1)
    with np.errstate(divide='ignore', invalid='ignore'):
        un = np.where(np.abs(den) > 1e-12, u - num/den, u)
    un = np.clip(un, 0, 1)
    return un if np.all(np.diff(un) >= 0) else u

def _hata(p, pts, u):
    d = np.linalg.norm(_b(p, u) - pts, axis=1)
    i = int(np.argmax(d)); return d[i], i

def _fit(pts, t1, t2, tol, out):
    if len(pts) == 2:
        s = np.linalg.norm(pts[1]-pts[0]) / 3
        out.append(np.array([pts[0], pts[0]+t1*s, pts[1]+t2*s, pts[1]])); return
    u = _kord(pts); p = _uret(pts, u, t1, t2)
    e, i = _hata(p, pts, u)
    if e < tol: out.append(p); return
    if e < tol * 4:
        for _ in range(20):
            u = _newton(p, pts, u); p = _uret(pts, u, t1, t2); e, i = _hata(p, pts, u)
            if e < tol: out.append(p); return
    i = min(max(i, 1), len(pts) - 2)
    tc = pts[i-1] - pts[i+1]; tc = tc / (np.linalg.norm(tc) or 1)
    _fit(pts[:i+1], t1, tc, tol, out)
    _fit(pts[i:], -tc, t2, tol, out)

def _unit(v):
    n = np.linalg.norm(v); return v / n if n else v

def halka_bezier(coords, tol=0.025, kose_aci=40.0):
    """Kapali halka -> kubik Bezier listesi (her biri 4x2). Keskin koseler korunur,
    digerleri C1 surekli (ortak teget) birlesir."""
    p = np.array(coords[:-1] if coords[0] == coords[-1] else coords, float)
    # cok yakin noktalari ayikla
    k = [p[0]]
    for q in p[1:]:
        if np.linalg.norm(q - k[-1]) > 0.004: k.append(q)
    p = np.array(k)
    # kose tespiti (seyreltmeden once, orijinal kose noktalari uzerinde)
    n = len(p); ac0 = []
    for i in range(n):
        a = _unit(p[i] - p[i-1]); b = _unit(p[(i+1) % n] - p[i])
        ac0.append(math.degrees(math.acos(max(-1, min(1, float(a @ b))))))
    # uzun kenarlari 0.2 mm araliklarla sik orneklendir (uydurma hatasi araya kacmasin)
    yeni, aci = [], []
    for i in range(n):
        a, b = p[i], p[(i+1) % n]; L = np.linalg.norm(b - a); m = max(1, int(math.ceil(L / 0.2)))
        for j in range(m):
            yeni.append(a + (b - a) * j / m); aci.append(ac0[i] if j == 0 else 0.0)
    p = np.array(yeni); n = len(p)
    # kose tespiti
    ac = aci
    koseler = [i for i in range(n) if ac[i] > kose_aci]
    if not koseler:  # puruzsuz halka: en duz bolgeden basla, birkac parcaya bol
        bas = int(np.argmin(ac)); koseler = [(bas + j * n // 4) % n for j in range(4)]
        puruzsuz = True
    else:
        puruzsuz = False
    koseler = sorted(set(koseler)); out = []
    for j, a in enumerate(koseler):
        b = koseler[(j + 1) % len(koseler)]
        idx = list(range(a, b + 1)) if b > a else list(range(a, n)) + list(range(0, b + 1))
        seg = p[idx]
        if len(seg) < 2: continue
        if puruzsuz or ac[a] <= kose_aci:
            t1 = _unit(p[(a+1) % n] - p[a-1])
        else:
            t1 = _unit(seg[1] - seg[0])
        if puruzsuz or ac[b] <= kose_aci:
            t2 = _unit(p[b-1] - p[(b+1) % n])
        else:
            t2 = _unit(seg[-2] - seg[-1])
        _fit(seg, t1, t2, tol, out)
    return out

def bezier_geometri(g, tol=0.025):
    """MultiPolygon -> [[bezier halkasi], ...] (dis kontur + delikler)."""
    halkalar = []
    for poly in g.geoms:
        halkalar.append(halka_bezier(list(poly.exterior.coords), tol))
        for r in poly.interiors:
            halkalar.append(halka_bezier(list(r.coords), tol))
    return halkalar

def duzlestir(halka, chord=0.01):
    pts = []
    for c in halka:
        uz = sum(np.linalg.norm(c[i+1]-c[i]) for i in range(3))
        m = max(2, int(math.ceil(math.sqrt(uz / (8 * chord)) * 2)))
        t = np.linspace(0, 1, m + 1)[:-1]
        pts.extend(map(tuple, _b(c, t)))
    return pts

# ---------------------------------------------------------------- yazicilar
def f3(v): return f'{v:.3f}'.rstrip('0').rstrip('.') if '.' in f'{v:.3f}' else f'{v:.3f}'

def svg(halkalar, w, h, baslik):
    d = []
    for hk in halkalar:
        s = [f'M{f3(hk[0][0][0])} {f3(hk[0][0][1])}']
        for c in hk:
            s.append('C' + ' '.join(f'{f3(x)} {f3(y)}' for x, y in c[1:]))
        d.append(''.join(s) + 'Z')
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{f3(w)}mm" height="{f3(h)}mm" viewBox="0 0 {f3(w)} {f3(h)}">\n'
            f'<title>{baslik}</title>\n'
            f'<path fill="#000000" fill-rule="evenodd" d="{"".join(d)}"/>\n</svg>\n')

def _ps_yol(halkalar, h, ops):
    m, c, z = ops; L = []
    for hk in halkalar:
        x, y = hk[0][0]
        L.append(f'{x*MM2PT:.3f} {(h-y)*MM2PT:.3f} {m}')
        for cc in hk:
            L.append(' '.join(f'{px*MM2PT:.3f} {(h-py)*MM2PT:.3f}' for px, py in cc[1:]) + f' {c}')
        if z: L.append(z)
    return L

def eps(halkalar, w, h, baslik):
    W, H = w*MM2PT, h*MM2PT
    bas = ['%!PS-Adobe-3.0 EPSF-3.0', f'%%BoundingBox: 0 0 {math.ceil(W)} {math.ceil(H)}',
           f'%%HiResBoundingBox: 0 0 {W:.3f} {H:.3f}', f'%%Title: {baslik}', '%%Creator: EnarStudio',
           f'%%CreationDate: {datetime.date.today().isoformat()}', '%%DocumentData: Clean7Bit',
           '%%LanguageLevel: 2', '%%Pages: 1', '%%EndComments', '%%BeginProlog', '%%EndProlog',
           '%%Page: 1 1', 'gsave', '0 0 0 setrgbcolor', 'newpath']
    son = ['eofill', 'grestore', 'showpage', '%%Trailer', '%%EOF']
    return '\n'.join(bas + _ps_yol(halkalar, h, ('moveto', 'curveto', 'closepath')) + son) + '\n'

def pdf(halkalar, w, h, baslik):
    W, H = w*MM2PT, h*MM2PT
    icerik = '\n'.join(['0 0 0 rg'] + _ps_yol(halkalar, h, ('m', 'c', 'h')) + ['f*']).encode()
    sk = zlib.compress(icerik, 9)
    tarih = datetime.datetime.now(datetime.timezone.utc).strftime('D:%Y%m%d%H%M%SZ')
    objs = [b'<< /Type /Catalog /Pages 2 0 R >>',
            b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            (f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {W:.3f} {H:.3f}] '
             f'/TrimBox [0 0 {W:.3f} {H:.3f}] /Resources << >> /Contents 4 0 R >>').encode(),
            f'<< /Length {len(sk)} /Filter /FlateDecode >>\nstream\n'.encode() + sk + b'\nendstream',
            f'<< /Title ({baslik}) /Creator (EnarStudio) /Producer (EnarStudio EN001) /CreationDate ({tarih}) >>'.encode()]
    out = b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; ofs = []
    for i, o in enumerate(objs, 1):
        ofs.append(len(out)); out += f'{i} 0 obj\n'.encode() + o + b'\nendobj\n'
    x = len(out)
    out += f'xref\n0 {len(objs)+1}\n0000000000 65535 f \n'.encode()
    out += b''.join(f'{o:010d} 00000 n \n'.encode() for o in ofs)
    out += f'trailer\n<< /Size {len(objs)+1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n{x}\n%%EOF\n'.encode()
    return out

def dxf(halkalar, w, h):
    L = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009',
         '9', '$INSUNITS', '70', '4', '9', '$MEASUREMENT', '70', '1',
         '9', '$EXTMIN', '10', '0.0', '20', '0.0', '30', '0.0',
         '9', '$EXTMAX', '10', f'{w:.3f}', '20', f'{h:.3f}', '30', '0.0',
         '0', 'ENDSEC',
         '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '1',
         '0', 'LAYER', '2', 'CUT', '70', '0', '62', '7', '6', 'CONTINUOUS',
         '0', 'ENDTAB', '0', 'ENDSEC',
         '0', 'SECTION', '2', 'ENTITIES']
    for hk in halkalar:
        L += ['0', 'POLYLINE', '8', 'CUT', '66', '1', '10', '0.0', '20', '0.0', '30', '0.0', '70', '1']
        for x, y in duzlestir(hk):
            L += ['0', 'VERTEX', '8', 'CUT', '10', f'{x:.4f}', '20', f'{h - y:.4f}', '30', '0.0']
        L += ['0', 'SEQEND', '8', 'CUT']
    L += ['0', 'ENDSEC', '0', 'EOF']
    return '\n'.join(L) + '\n'
