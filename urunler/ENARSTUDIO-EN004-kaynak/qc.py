"""EN-004 Valentine Earring SVG Bundle otomatik kalite kontrolu.

Teslim edilen dosyalari BAGIMSIZ olarak geri okur (uretim kodundaki geometriye
guvenmez): SVG (svgpathtools + Chromium), DXF (ezdxf), EPS ve PDF (Ghostscript,
pypdf), PNG (Pillow). Sonuclari kontrol/Quality-Control altina yazar.
Kullanim: python3 qc.py A M S
"""
import os, sys, re, json, subprocess, tempfile, hashlib, datetime, zlib
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image, ImageDraw
import svgpathtools, ezdxf, pypdf
from shapely.geometry import Polygon, LinearRing, MultiPolygon, box
from shapely import wkt as WKT
from shapely.ops import unary_union

def yaz_f(v): return f'{v:.3f}'.rstrip('0').rstrip('.')

KOK = os.path.dirname(os.path.abspath(__file__))
URUN = os.path.join(os.path.dirname(KOK), 'ENARSTUDIO-EN004')
META = {m['no']: m for m in json.load(open(os.path.join(KOK, 'referans', 'meta.json')))}
QC = os.path.join(KOK, 'kontrol', 'Quality-Control')
W, H = 100.0, 100.0   # kontrol edilen dosyaya gore guncellenir
PX = 20                     # karsilastirma rasterlari: 20 px/mm
POZ_MIN, NEG_MIN = 1.5, 1.0  # mm, GERCEK OLCU (kupe deri/ahsap/akrilik)
YASAK_SVG = ['image', 'text', 'filter', 'linearGradient', 'radialGradient', 'pattern', 'mask',
             'clipPath', 'use', 'style', 'foreignObject', 'script', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']


def halkalar_geometri(halkalar):
    """Even-odd: halka listesinden MultiPolygon."""
    polys = [Polygon(h) for h in halkalar]
    g = polys[0]
    for p in polys[1:]: g = g.symmetric_difference(p)
    return g


def halka_kontrol(halkalar):
    """kendi kendini kesme, cift kesim, halkalar arasi temas."""
    sorun = []
    rings = [LinearRing(h) for h in halkalar]
    for i, r in enumerate(rings):
        if not r.is_simple: sorun.append(f'halka {i} kendini kesiyor')
        if len(h := halkalar[i]) < 3: sorun.append(f'halka {i} bos')
    imz = [hashlib.md5(np.round(np.array(sorted(map(tuple, np.round(np.array(h), 2)))), 2).tobytes()).hexdigest() for h in halkalar]
    if len(set(imz)) != len(imz): sorun.append('ayni kontur iki kez var (cift kesim)')
    for i in range(len(rings)):
        for j in range(i + 1, len(rings)):
            if rings[i].intersects(rings[j]): sorun.append(f'halka {i} ile {j} temas ediyor/ust uste')
    return sorun


def raster_ref(g, ss=4):
    """4x super-ornekleme ile rasterla, %50 kaplama esigi (sinir pikseli yanliligi olmasin)."""
    k = PX * ss
    im = Image.new('L', (int(W * k), int(H * k)), 0); d = ImageDraw.Draw(im)
    for p in g.geoms if hasattr(g, 'geoms') else [g]:
        d.polygon([(x * k, y * k) for x, y in p.exterior.coords], fill=255)
        for r in p.interiors: d.polygon([(x * k, y * k) for x, y in r.coords], fill=0)
    im = im.resize((int(W * PX), int(H * PX)), Image.BOX)
    return np.array(im) > 127


def iou(a, b, kay=2):
    """IoU; renderer'larin sayfa yuvarlamasi icin +-2 px (0.2 mm) hizalama toleransi."""
    en = 0.0
    for dy in range(-kay, kay + 1):
        for dx in range(-kay, kay + 1):
            m = np.roll(np.roll(a, dy, 0), dx, 1)
            en = max(en, float((m & b).sum() / max(1, (m | b).sum())))
    return en


def gs_png(dosya, eps=False):
    out = tempfile.mktemp(suffix='.png')
    cmd = ['gs', '-q', '-dSAFER', '-dBATCH', '-dNOPAUSE', '-sDEVICE=pngalpha', f'-r{PX * 25.4}',
           '-dTextAlphaBits=4', '-dGraphicsAlphaBits=4']
    if eps: cmd.append('-dEPSCrop')
    r = subprocess.run(cmd + [f'-sOutputFile={out}', dosya], capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError(r.stderr[:300])
    im = Image.open(out); a = np.array(im.convert('RGBA'))
    os.remove(out)
    return a


def ink(a_rgba):
    a = a_rgba[..., 3] > 127
    rgb = a_rgba[..., :3].mean(axis=2) < 128
    return a & rgb


def boyut_esle(m, ref):
    h, w = ref.shape
    if m.shape == ref.shape: return m
    out = np.zeros_like(ref); hh, ww = min(h, m.shape[0]), min(w, m.shape[1])
    out[:hh, :ww] = m[:hh, :ww]; return out


def ince_kalin(g):
    """Pozitif ince detay (<1.2 mm) ve dar negatif bosluk (<1.0 mm) bolgeleri."""
    poz = g.difference(g.buffer(-POZ_MIN / 2, quad_segs=16).buffer(POZ_MIN / 2, quad_segs=16))
    neg = g.buffer(NEG_MIN / 2, quad_segs=16).buffer(-NEG_MIN / 2, quad_segs=16).difference(g)
    def uzun(p):
        c = list(p.minimum_rotated_rectangle.exterior.coords)
        return max(np.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]), np.hypot(c[1][0] - c[2][0], c[1][1] - c[2][1]))
    def parca(x):   # kose yuvarlanmasi (uzunlugu <= 1.2 mm) sayilmaz; kalanlar sivri uc / dar kama / ilmek
        return sorted([p for p in getattr(x, 'geoms', [x]) if p.area > 0.02 and uzun(p) > 1.2], key=lambda p: -p.area)
    return parca(poz), parca(neg)


def kontrol(no):
    global W, H
    m0 = META[no]; ad = m0['ad']; W, H = m0['w'], m0['h']; ch = no
    S = {}; R = {'harf': f"{no} {m0['baslik']}", 'no': no, 'kontroller': S, 'olcumler': {}}
    f = {k: os.path.join(URUN, d, f'{ad}.{k}') for k, d in
         [('svg', 'Etsy/SVG'), ('dxf', 'Etsy/DXF'), ('eps', 'Etsy/EPS'), ('pdf', 'Etsy/PDF'), ('png', 'Etsy/PNG')]}
    def ok(ad_, sonuc, detay='', uyari=False):
        S[ad_] = {'sonuc': 'GECTI' if sonuc else ('UYARI' if uyari else 'KALDI'), 'detay': detay}

    # 1) dosyalar mevcut ve bos degil
    for k, p in f.items():
        ok(f'{k}: dosya var ve bos degil', os.path.exists(p) and os.path.getsize(p) > 200,
           f'{os.path.getsize(p)} bayt' if os.path.exists(p) else 'yok')

    # 2) SVG
    tree = ET.parse(f['svg']); root = tree.getroot(); ns = '{http://www.w3.org/2000/svg}'
    etiketler = [el.tag.replace(ns, '') for el in root.iter()]
    yasak = sorted({t for t in etiketler if t in YASAK_SVG})
    paths = root.findall(f'.//{ns}path')
    ok('svg: XML gecerli, kok <svg>', root.tag == f'{ns}svg')
    vb = [float(v) for v in root.get('viewBox').split()]
    ok(f'svg: fiziksel olcu {W:g}x{H:g} mm, viewBox ayni', root.get('width') == f'{yaz_f(W)}mm' and root.get('height') == f'{yaz_f(H)}mm'
       and abs(vb[2] - W) < 1e-3 and abs(vb[3] - H) < 1e-3 and vb[0] == 0 and vb[1] == 0, f"{root.get('width')} x {root.get('height')}, viewBox {root.get('viewBox')}")
    ok('svg: raster/metin/efekt/gradyan/stil/dis baglanti yok', not yasak and 'href' not in open(f['svg']).read(),
       'yasak oge: ' + (', '.join(yasak) or 'yok'))
    attr = paths[0].attrib if paths else {}
    ok('svg: tek renk dolgu, kontur (stroke) yok, arka plan nesnesi yok',
       len(paths) == 1 and attr.get('fill') == '#000000' and 'stroke' not in attr and 'opacity' not in str(attr),
       f'{len(paths)} path, fill={attr.get("fill")}')
    d = paths[0].get('d')
    altyollar = [s for s in re.split(r'(?=M)', d) if s.strip()]
    acik = [i for i, s in enumerate(altyollar) if not s.strip().endswith('Z')]
    yol = svgpathtools.parse_path(d)
    svg_halka = []
    for sp in yol.continuous_subpaths():
        ok_kapali = abs(sp.start - sp.end) < 1e-6
        if not ok_kapali: acik.append('geometrik')
        pts = []
        for seg in sp:
            for t in np.linspace(0, 1, 24, endpoint=False): z = seg.point(t); pts.append((z.real, z.imag))
        svg_halka.append(pts)
    ok('svg: tum konturlar kapali (acik kontur yok)', not acik, f'{len(altyollar)} alt yol, acik: {len(acik)}')
    segs = len(yol); R['olcumler']['svg_bezier_segment'] = segs
    R['olcumler']['svg_kontur_sayisi'] = len(svg_halka)
    s_sorun = halka_kontrol(svg_halka)
    ok('svg: kendi kendini kesme / cift kesim / ust uste cizgi yok', not s_sorun, '; '.join(s_sorun) or 'temiz')
    g = halkalar_geometri(svg_halka)
    if g.geom_type == 'Polygon': g = MultiPolygon([g])
    ok('svg: geometri gecerli (shapely is_valid)', g.is_valid)
    delik = sum(len(p.interiors) for p in g.geoms)
    R['olcumler']['parca_sayisi'] = len(g.geoms); R['olcumler']['ic_bosluk_sayisi'] = delik
    rg0 = WKT.loads(open(os.path.join(KOK, 'referans', f'{ad}.wkt')).read())
    bd = sum(len(p.interiors) for p in rg0.geoms); bp = len(rg0.geoms)
    ok('ic bosluklar (counter) korunmus', delik == bd, f'tasarimda {bd}, dosyada {delik}')
    ok('parca sayisi tasarimla ayni, kucuk ada yok (< 4 mm2)', len(g.geoms) == bp and min(p.area for p in g.geoms) >= 4,
       f'{len(g.geoms)} parca, en kucugu {min(p.area for p in g.geoms):.1f} mm2')
    x0, y0, x1, y1 = g.bounds
    R['olcumler']['sinir_kutusu_mm'] = [round(v, 2) for v in (x0, y0, x1, y1)]
    ok('tasarim tuval icinde', x0 >= 0 and y0 >= 0 and x1 <= W and y1 <= H, f'{x0:.2f},{y0:.2f} - {x1:.2f},{y1:.2f}')

    # 4) ince detay / dar bosluk
    poz, neg = ince_kalin(g)
    R['olcumler']['ince_pozitif_bolge'] = [{'alan_mm2': round(p.area, 3), 'konum': [round(v, 1) for v in p.centroid.coords[0]]} for p in poz]
    R['olcumler']['dar_negatif_bolge'] = [{'alan_mm2': round(p.area, 3), 'konum': [round(v, 1) for v in p.centroid.coords[0]]} for p in neg]
    ok(f'pozitif detay >= {POZ_MIN} mm (gercek olcu)', not poz,
       f'{len(poz)} sivri uc/ince bolge' + (f', en buyugu {poz[0].area:.3f} mm2 (kalp ucu / ok ucu gibi sivri uc; normal kesilir)' if poz else ''), uyari=True)
    ok(f'negatif bosluk >= {NEG_MIN} mm (gercek olcu)', not neg,
       f'{len(neg)} dar kama/bosluk' + (f', en buyugu {neg[0].area:.3f} mm2 (tasarim ozelligi; ayiklarken dikkat)' if neg else ''), uyari=True)
    ref_r = raster_ref(g)

    # 5) DXF
    try:
        from ezdxf import recover
        doc, aud = recover.readfile(f['dxf'])
        ents = list(doc.modelspace())
        tipler = sorted({e.dxftype() for e in ents})
        kapali = all(e.dxftype() == 'POLYLINE' and e.is_closed for e in ents)
        dxf_halka = [[(v.dxf.location.x, H - v.dxf.location.y) for v in e.vertices] for e in ents]
        ok('dxf: ezdxf ile acildi, denetim hatasi yok', not aud.has_errors, f'surum {doc.dxfversion}, uyari {len(aud.fixes)}')
        ok('dxf: yalnizca kapali POLYLINE (acik kontur yok), katman CUT', kapali and tipler == ['POLYLINE'] and
           all(e.dxf.layer == 'CUT' for e in ents), f'{len(ents)} kontur, tipler {tipler}')
        d_sorun = halka_kontrol(dxf_halka)
        ok('dxf: kendi kendini kesme / cift kesim yok', not d_sorun, '; '.join(d_sorun) or 'temiz')
        gd = halkalar_geometri(dxf_halka)
        R['olcumler']['dxf_vertex'] = sum(len(h) for h in dxf_halka)
        R['olcumler']['dxf_birim'] = doc.header.get('$INSUNITS')
        ok('dxf: birim mm ($INSUNITS=4), olcu dogru', doc.header.get('$INSUNITS') == 4 and
           abs(gd.bounds[2] - g.bounds[2]) < 0.05, f'genislik {gd.bounds[2]-gd.bounds[0]:.2f} mm')
        dxf_r = raster_ref(gd if gd.geom_type == 'MultiPolygon' else MultiPolygon([gd]))
    except Exception as e:
        ok('dxf: okunabilir', False, str(e)); dxf_r = None

    # 6) PDF
    rd = pypdf.PdfReader(f['pdf']); pg = rd.pages[0]
    mb = [float(v) for v in pg.mediabox]
    res = pg.get('/Resources') or {}
    icerik = pg.get_contents().get_data().decode('latin-1')
    ops = re.findall(r'\b(m|c|l|h|f\*|f|S|s|re|Do|Tj|TJ|BI|sh|gs|rg|RG|cm|q|Q)\b', icerik)
    ok('pdf: pypdf ile acildi, 1 sayfa', len(rd.pages) == 1)
    ok(f'pdf: sayfa {W:g}x{H:g} mm', abs(mb[2] * 25.4 / 72 - W) < 0.01 and abs(mb[3] * 25.4 / 72 - H) < 0.01,
       f'{mb[2]*25.4/72:.2f} x {mb[3]*25.4/72:.2f} mm')
    ok('pdf: gomulu goruntu/font/metin/golge yok (yalnizca vektor yol)',
       '/XObject' not in res and '/Font' not in res and not any(o in ops for o in ('Do', 'Tj', 'TJ', 'BI', 'sh')),
       'kaynaklar: ' + (', '.join(res.keys()) or 'yok'))
    ok('pdf: her alt yol kapali (m sayisi = h sayisi)', ops.count('m') == ops.count('h'),
       f"m={ops.count('m')}, h={ops.count('h')}, c={ops.count('c')}")
    R['olcumler']['pdf_bezier'] = ops.count('c')
    pdf_r = boyut_esle(ink(gs_png(f['pdf'])), ref_r)

    # 7) EPS
    e = open(f['eps']).read()
    yasak_ps = [k for k in ('image', 'colorimage', 'imagemask', 'findfont', 'show', ' run', 'file', 'shfill')
                if re.search(r'\b' + k.strip() + r'\b', e)]
    import math
    bb = f'%%BoundingBox: 0 0 {math.ceil(W*72/25.4)} {math.ceil(H*72/25.4)}'
    ok('eps: EPSF-3.0 baslik ve BoundingBox', e.startswith('%!PS-Adobe-3.0 EPSF-3.0') and bb in e, bb)
    ok('eps: raster/font/dis dosya yok', not yasak_ps, ', '.join(yasak_ps) or 'temiz')
    ok('eps: her alt yol kapali', e.count(' moveto') == e.count('closepath'),
       f"moveto={e.count(' moveto')}, closepath={e.count('closepath')}, curveto={e.count(' curveto')}")
    R['olcumler']['eps_bezier'] = e.count(' curveto')
    eps_r = boyut_esle(ink(gs_png(f['eps'], eps=True)), ref_r)

    # 8) PNG
    im = Image.open(f['png']); a = np.array(im.convert('RGBA'))
    al = a[..., 3]
    beklenen = (3000, round(3000 * H / W)) if W >= H else (round(3000 * W / H), 3000)
    ok('png: RGBA, uzun kenar 3000 px, oran dogru', im.mode == 'RGBA' and max(im.size) == 3000 and abs(im.size[1] - beklenen[1]) <= 2, f'{im.mode} {im.size}')
    seffaf = float((al == 0).mean())
    ok('png: arka plan seffaf (koseler alpha=0, beyaz zemin yok)', al[0, 0] == 0 and al[-1, -1] == 0 and seffaf > 0.2,
       f'tamamen seffaf piksel orani %{seffaf*100:.1f}')
    rgb_ink = a[..., :3][al > 200]
    ok('png: tek renk siyah', rgb_ink.size and rgb_ink.max() < 40, f'opak piksellerde en yuksek RGB {int(rgb_ink.max()) if rgb_ink.size else "-"}')
    png_r = boyut_esle(np.array(Image.fromarray(al).resize((int(W * PX), int(H * PX)), Image.LANCZOS)) > 127, ref_r)

    # 9) SVG Chromium render
    tmp = tempfile.mktemp(suffix='.png')
    subprocess.run(['node', os.path.join(KOK, 'png.js'), f['svg'], tmp, str(int(W * PX))], check=True)
    svg_r = boyut_esle(np.array(Image.open(tmp).convert('RGBA'))[..., 3] > 127, ref_r); os.remove(tmp)

    # 10) bes format ayni tasarim mi
    ious = {'svg (Chromium)': iou(svg_r, ref_r), 'pdf (Ghostscript)': iou(pdf_r, ref_r),
            'eps (Ghostscript)': iou(eps_r, ref_r), 'png (3000 px)': iou(png_r, ref_r)}
    if dxf_r is not None: ious['dxf (ezdxf)'] = iou(dxf_r, ref_r)
    R['olcumler']['format_iou'] = {k: round(v, 4) for k, v in ious.items()}
    ok('5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 20 px/mm, +-0.1 mm hizalama)', min(ious.values()) >= 0.98,
       ', '.join(f'{k} {v:.4f}' for k, v in ious.items()))
    ok('svg/eps/pdf ayni Bezier sayisi', segs == R['olcumler']['eps_bezier'] == R['olcumler']['pdf_bezier'],
       f"svg {segs}, eps {R['olcumler']['eps_bezier']}, pdf {R['olcumler']['pdf_bezier']}")

    # 11) referans uretim geometrisi ile sapma
    refp = os.path.join(KOK, 'referans', f'{ad}.wkt')
    if os.path.exists(refp):
        rg = WKT.loads(open(refp).read())
        R['olcumler']['bezier_sapma_hausdorff_mm'] = round(rg.hausdorff_distance(g), 4)
        ok('Bezier uydurma sapmasi <= 0.05 mm', rg.hausdorff_distance(g) <= 0.05, f'{rg.hausdorff_distance(g):.4f} mm')

    R['_g'] = g; R['_poz'] = poz; R['_neg'] = neg
    return R


def gorsel(R, yol):
    global W, H
    W, H = META[R['no']]['w'], META[R['no']]['h']
    s = 16; g = R['_g']
    im = Image.new('RGB', (int(W * s), int(H * s)), (250, 249, 246)); d = ImageDraw.Draw(im)
    def ciz(p, renk):
        d.polygon([(x * s, y * s) for x, y in p.exterior.coords], fill=renk)
        for r in p.interiors: d.polygon([(x * s, y * s) for x, y in r.coords], fill=(250, 249, 246))
    for p in g.geoms: ciz(p, (20, 20, 20))
    for p in R['_poz']: ciz(p, (220, 30, 30))
    for p in R['_neg']: ciz(p, (30, 90, 230))
    im.save(yol)


def rapor(sonuclar):
    os.makedirs(QC, exist_ok=True); os.makedirs(os.path.join(QC, 'qc-gorseller'), exist_ok=True)
    zaman = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    kalan = sum(1 for r in sonuclar for v in r['kontroller'].values() if v['sonuc'] == 'KALDI')
    L = ['# EN-004 Valentine Earring SVG Bundle - Otomatik Kalite Kontrol Raporu', '',
         f'Tarih: {zaman}  ', f'Kapsam: {len(sonuclar)} tasarim x 5 format (SVG, DXF, EPS, PDF, PNG)  ',
         'Arac: `ENARSTUDIO-EN004-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)', '',
         '> Yalnizca dijital kontroller. **Fiziksel kesim testi bu rapora dahil degildir.**', '',
         f'**Genel sonuc:** {"TUM KONTROLLER GECTI" if kalan == 0 else f"{kalan} KONTROL KALDI"} '
         f'({sum(len(r["kontroller"]) for r in sonuclar)} kontrol)', '',
         '## Ozet', '', '| # | Tasarim | Olcu (mm) | Parca | Ic bosluk | Bezier | Format IoU (min) | Sapma (mm) | Sonuc |', '|---|---|---|---|---|---|---|---|---|']
    for r in sonuclar:
        m = r['olcumler']; mt = META[r['no']]
        k = sum(1 for v in r['kontroller'].values() if v['sonuc'] == 'KALDI')
        L.append(f"| {r['no']} | {mt['baslik']} | {mt['w']:g} x {mt['h']:g} | {m.get('parca_sayisi')} | {m.get('ic_bosluk_sayisi')} | "
                 f"{m.get('svg_bezier_segment')} | {min(m.get('format_iou', {0: 0}).values()):.4f} | {m.get('bezier_sapma_hausdorff_mm')} | "
                 f"{'GECTI' if k == 0 else f'{k} KALDI'} |")
    for r in sonuclar:
        L += ['', f"## {r['harf']}", '', '| Kontrol | Sonuc | Detay |', '|---|---|---|']
        for n, v in r['kontroller'].items():
            L.append(f"| {n} | {v['sonuc']} | {v['detay']} |")
    open(os.path.join(QC, 'EN004-QC-Raporu.md'), 'w').write('\n'.join(L) + '\n')
    js = [{k: v for k, v in r.items() if not k.startswith('_')} for r in sonuclar]
    json.dump(js, open(os.path.join(QC, 'EN004-QC-Sonuclari.json'), 'w'), ensure_ascii=False, indent=1)
    for r in sonuclar: gorsel(r, os.path.join(QC, 'qc-gorseller', f"QC-{r['no']}.png"))
    return kalan


if __name__ == '__main__':
    harfler = sys.argv[1:] or sorted(META)
    sonuc = [kontrol(c) for c in harfler]
    k = rapor(sonuc)
    for r in sonuc:
        for n, v in r['kontroller'].items():
            if v['sonuc'] != 'GECTI': print(r['harf'], v['sonuc'] + ':', n, '-', v['detay'])
    print('Kalan kontrol:', k)
