"""Tasarim katmanlarini SVG / PDF / EPS / DXF / PNG olarak yazar.

Hepsi ayni Bezier verisinden uretilir. SVG/PDF/EPS egrileri aynen tasir; DXF R12 egri tasimadigi icin
ayni egriler 0.02 mm hassasiyetle kapali polyline'a cevrilir. Birim mm.
"""
import os, io, zlib, math, struct, subprocess, datetime, json
from fontTools.pens.basePen import BasePen
import vek

MM2PT = 72 / 25.4
KOK = os.path.dirname(os.path.abspath(__file__))


class _KubikPen(BasePen):
    """Butun egrileri kubik Bezier'e cevirerek kontur listesi toplar: [('M',p),('L',p),('C',p1,p2,p3),('Z',)]"""
    def __init__(self):
        super().__init__(None); self.ops = []
    def _moveTo(self, p): self.ops.append(('M', p))
    def _lineTo(self, p): self.ops.append(('L', p))
    def _curveToOne(self, a, b, c): self.ops.append(('C', a, b, c))
    def _qCurveToOne(self, a, b):
        p0 = self._getCurrentPoint()
        c1 = (p0[0] + 2 / 3 * (a[0] - p0[0]), p0[1] + 2 / 3 * (a[1] - p0[1]))
        c2 = (b[0] + 2 / 3 * (a[0] - b[0]), b[1] + 2 / 3 * (a[1] - b[1]))
        self.ops.append(('C', c1, c2, b))
    def _closePath(self): self.ops.append(('Z',))
    def _endPath(self): self.ops.append(('Z',))


def ops(p):
    pen = _KubikPen(); p.draw(pen); return pen.ops


def f(v): return f'{v:.3f}'.rstrip('0').rstrip('.')


def svg_d(p):
    s = []
    for o in ops(p):
        if o[0] == 'M': s.append(f'M{f(o[1][0])} {f(o[1][1])}')
        elif o[0] == 'L': s.append(f'L{f(o[1][0])} {f(o[1][1])}')
        elif o[0] == 'C': s.append('C' + ' '.join(f'{f(a[0])} {f(a[1])}' for a in o[1:]))
        else: s.append('Z')
    return ''.join(s)


def _yerlestir(katman, kenar):
    """Butun katmanlari (0,0)'a tasir; tuval = sinir kutusu + kenar."""
    x0 = min(p.bounds[0] for _, _, p in katman); y0 = min(p.bounds[1] for _, _, p in katman)
    x1 = max(p.bounds[2] for _, _, p in katman); y1 = max(p.bounds[3] for _, _, p in katman)
    k = [(a, r, vek.tasi(p, kenar - x0, kenar - y0)) for a, r, p in katman]
    return k, round(x1 - x0 + 2 * kenar, 3), round(y1 - y0 + 2 * kenar, 3)


def svg(katman, w, h, baslik):
    g = '\n'.join(f'  <path id="{a}" fill="{r}" fill-rule="nonzero" d="{svg_d(p)}"/>' for a, r, p in katman)
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{f(w)}mm" height="{f(h)}mm" viewBox="0 0 {f(w)} {f(h)}">\n'
            f'  <title>{baslik}</title>\n{g}\n</svg>\n')


def _rgb(hexs):
    h = hexs.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _ps_yol(p, h, k=MM2PT):
    s = []
    X = lambda q: f'{q[0] * k:.3f} {(h - q[1]) * k:.3f}'
    for o in ops(p):
        if o[0] == 'M': s.append(f'{X(o[1])} m')
        elif o[0] == 'L': s.append(f'{X(o[1])} l')
        elif o[0] == 'C': s.append(f'{X(o[1])} {X(o[2])} {X(o[3])} c')
        else: s.append('h')
    return '\n'.join(s)


def pdf(katman, w, h, baslik):
    st = []
    for a, r, p in katman:
        st.append('{:.4f} {:.4f} {:.4f} rg'.format(*_rgb(r)))
        st.append(_ps_yol(p, h)); st.append('f')
    icerik = zlib.compress('\n'.join(st).encode())
    W, H = w * MM2PT, h * MM2PT
    nes = [b'<< /Type /Catalog /Pages 2 0 R >>',
           b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
           f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {W:.3f} {H:.3f}] /Contents 4 0 R /Resources << >> >>'.encode(),
           f'<< /Length {len(icerik)} /Filter /FlateDecode >>\nstream\n'.encode() + icerik + b'\nendstream',
           f'<< /Title ({baslik}) /Producer (EnarStudio) /CreationDate (D:{datetime.date.today():%Y%m%d}000000Z) >>'.encode()]
    out = io.BytesIO(); out.write(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); ofs = []
    for i, n in enumerate(nes, 1):
        ofs.append(out.tell()); out.write(f'{i} 0 obj\n'.encode() + n + b'\nendobj\n')
    x = out.tell()
    out.write(f'xref\n0 {len(nes) + 1}\n0000000000 65535 f \n'.encode())
    for o in ofs: out.write(f'{o:010d} 00000 n \n'.encode())
    out.write(f'trailer\n<< /Size {len(nes) + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n{x}\n%%EOF\n'.encode())
    return out.getvalue()


def eps(katman, w, h, baslik):
    W, H = w * MM2PT, h * MM2PT
    s = ['%!PS-Adobe-3.0 EPSF-3.0', f'%%BoundingBox: 0 0 {math.ceil(W)} {math.ceil(H)}',
         f'%%HiResBoundingBox: 0 0 {W:.3f} {H:.3f}', f'%%Title: {baslik}', '%%Creator: EnarStudio', '%%EndComments',
         '/m {moveto} bind def /l {lineto} bind def /c {curveto} bind def /h {closepath} bind def']
    for a, r, p in katman:
        s.append('{:.4f} {:.4f} {:.4f} setrgbcolor'.format(*_rgb(r)))
        s.append('newpath'); s.append(_ps_yol(p, h)); s.append('fill')
    s += ['showpage', '%%EOF']
    return '\n'.join(s) + '\n'


def _duzlestir(p, tol=0.02):
    """Konturlari polyline listesine cevirir (kubik egriler tol mm sapma ile bolunur)."""
    out, cur = [], []
    for o in ops(p):
        if o[0] == 'M':
            if len(cur) > 2: out.append(cur)
            cur = [o[1]]
        elif o[0] == 'L': cur.append(o[1])
        elif o[0] == 'C':
            p0 = cur[-1]; a, b, c = o[1:]
            uz = math.dist(p0, a) + math.dist(a, b) + math.dist(b, c)
            n = max(2, min(200, int(math.ceil(math.sqrt(uz / (8 * tol)) * 1.2))))
            for i in range(1, n + 1):
                t = i / n; u = 1 - t
                cur.append((u**3 * p0[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t**3 * c[0],
                            u**3 * p0[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t**3 * c[1]))
        else:
            if len(cur) > 2:
                if math.dist(cur[0], cur[-1]) < 1e-6: cur = cur[:-1]
                out.append(cur)
            cur = []
    if len(cur) > 2: out.append(cur)
    return out


ACI = {'#000000': 7}


def dxf(katman, w, h):
    s = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4',
         '9', '$EXTMIN', '10', '0', '20', '0', '9', '$EXTMAX', '10', f(w), '20', f(h), '0', 'ENDSEC',
         '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', str(len(katman))]
    for i, (a, r, p) in enumerate(katman):
        s += ['0', 'LAYER', '2', a.upper(), '70', '0', '62', str(i + 1), '6', 'CONTINUOUS']
    s += ['0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES']
    for a, r, p in katman:
        for kon in _duzlestir(p):
            s += ['0', 'POLYLINE', '8', a.upper(), '66', '1', '70', '1', '10', '0', '20', '0', '30', '0']
            for x, y in kon:
                s += ['0', 'VERTEX', '8', a.upper(), '10', f'{x:.4f}', '20', f'{h - y:.4f}', '30', '0']
            s += ['0', 'SEQEND', '8', a.upper()]
    s += ['0', 'ENDSEC', '0', 'EOF']
    return '\n'.join(s) + '\n'


def png_dpi(yol, dpi=300):
    """PNG'ye pHYs (dpi) parcasi ekler."""
    b = open(yol, 'rb').read()
    ppm = round(dpi / 0.0254)
    veri = struct.pack('>IIB', ppm, ppm, 1)
    chunk = struct.pack('>I', 9) + b'pHYs' + veri + struct.pack('>I', zlib.crc32(b'pHYs' + veri) & 0xffffffff)
    i = b.index(b'IDAT') - 4
    b = b[:i] + chunk + b[i:] if b'pHYs' not in b[:i] else b
    open(yol, 'wb').write(b)


def png(svg_yolu, png_yolu, w_mm, dpi=300):
    px = round(w_mm / 25.4 * dpi)
    subprocess.run(['node', os.path.join(KOK, 'png.js'), svg_yolu, png_yolu, str(px)], check=True)
    png_dpi(png_yolu, dpi)


def hepsi(tas, kok_klasor, dosya_adi, baslik, kenar=0.0, uzun=254.0, dpi=300, kac='all'):
    """Tasarim -> 5 bicim. Tasarim uzun kenari `uzun` mm olacak sekilde olceklenir."""
    katman = tas.katmanlar()
    x0 = min(p.bounds[0] for _, _, p in katman); y0 = min(p.bounds[1] for _, _, p in katman)
    x1 = max(p.bounds[2] for _, _, p in katman); y1 = max(p.bounds[3] for _, _, p in katman)
    s = uzun / max(x1 - x0, y1 - y0)
    katman = [(a, r, vek.olcek(p, s)) for a, r, p in katman]
    katman, w, h = _yerlestir(katman, kenar)
    yol = {}
    for u in ('svg', 'dxf', 'eps', 'pdf', 'png'):
        d = os.path.join(kok_klasor, u.upper()); os.makedirs(d, exist_ok=True)
        yol[u] = os.path.join(d, f'{dosya_adi}.{u}')
    open(yol['svg'], 'w').write(svg(katman, w, h, baslik))
    open(yol['pdf'], 'wb').write(pdf(katman, w, h, baslik))
    open(yol['eps'], 'w').write(eps(katman, w, h, baslik))
    open(yol['dxf'], 'w').write(dxf(katman, w, h))
    png(yol['svg'], yol['png'], w, dpi)
    return {'ad': dosya_adi, 'w': w, 'h': h, 'renkler': [r for _, r, _ in katman],
            'katman': [a for a, _, _ in katman], 'yol': yol}


def onizleme(tasarimlar, cikis, kolon=4, hucre=700, zemin='#ffffff'):
    """Hizli kontrol icin tasarimlari tek PNG'de toplar (yalniz kontrol)."""
    parcalar = []
    for t in tasarimlar:
        k, w, h = _yerlestir(t.katmanlar(), 2)
        parcalar.append((t.ad, svg(k, w, h, t.ad)))
    html = ''.join(f'<div style="width:{hucre}px;height:{hucre}px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid #ddd;background:{zemin}">'
                   f'<img style="max-width:{hucre-40}px;max-height:{hucre-70}px" src="data:image/svg+xml;base64,'
                   + __import__('base64').b64encode(s.encode()).decode() + f'"><div style="font:22px sans-serif;margin-top:8px">{a}</div></div>'
                   for a, s in parcalar)
    sat = math.ceil(len(parcalar) / kolon)
    tmp = cikis + '.html'
    open(tmp, 'w').write(f'<html><body style="margin:0;display:grid;grid-template-columns:repeat({kolon},{hucre}px)">{html}</body></html>')
    subprocess.run(['node', os.path.join(KOK, 'ekran.js'), tmp, cikis, str(kolon * hucre), str(sat * hucre)], check=True)
    os.remove(tmp)
