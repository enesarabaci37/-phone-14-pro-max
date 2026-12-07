"""EN-001 otomatik kalite kontrolu.

Teslim edilen dosyalari BAGIMSIZ olarak geri okur (uretim kodundaki geometriye
guvenmez): SVG (svgpathtools + Chromium), DXF (ezdxf), EPS ve PDF (Ghostscript,
pypdf), PNG (Pillow). Sonuclari 11-Quality-Control altina yazar.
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

KOK = os.path.dirname(os.path.abspath(__file__))
URUN = os.path.join(os.path.dirname(KOK), 'ENARSTUDIO-EN001')
QC = os.path.join(URUN, '11-Quality-Control')
AD = 'EN001-Botanical-Split-Monogram-{}'
W, H = 100.0, 72.0
PX = 10                     # karsilastirma rasterlari: 10 px/mm
ISIM = box(50 - 27.0, 36 - 6.4, 50 + 27.0, 36 + 6.4)       # bos isim alani (tuval koord.)
RAYLAR = [box(1.5, 26.2, 98.5, 27.6), box(1.5, 44.4, 98.5, 45.8)]  # her harfte bulunmasi gereken raylar
BEKLENEN_DELIK = {'A': 1, 'M': 2, 'S': 1}   # tasarim spesifikasyonu: korunmasi gereken ic bosluklar
POZ_MIN, NEG_MIN = 1.2, 1.0  # mm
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


def iou(a, b):
    return float((a & b).sum() / max(1, (a | b).sum()))


def gs_png(dosya, eps=False):
    out = tempfile.mktemp(suffix='.png')
    cmd = ['gs', '-q', '-dSAFER', '-dBATCH', '-dNOPAUSE', '-sDEVICE=pngalpha', f'-r{PX * 25.4}',
           '-dTextAlphaBits=1', '-dGraphicsAlphaBits=1']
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
    def parca(x):
        return sorted([p for p in getattr(x, 'geoms', [x]) if p.area > 0.02], key=lambda p: -p.area)
    return parca(poz), parca(neg)


def kontrol(ch):
    ad = AD.format(ch); S = {}; R = {'harf': ch, 'kontroller': S, 'olcumler': {}}
    f = {k: os.path.join(URUN, d, f'{ad}.{k}') for k, d in
         [('svg', '01-SVG'), ('dxf', '02-DXF'), ('eps', '03-EPS'), ('pdf', '04-PDF'), ('png', '05-PNG')]}
    def ok(ad_, sonuc, detay=''):
        S[ad_] = {'sonuc': 'GECTI' if sonuc else 'KALDI', 'detay': detay}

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
    ok('svg: fiziksel olcu 100x72 mm ve viewBox', root.get('width') == '100mm' and root.get('height') == '72mm'
       and root.get('viewBox') == '0 0 100 72', f"{root.get('width')} x {root.get('height')}, viewBox {root.get('viewBox')}")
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
    ok('ic bosluklar (counter) korunmus', delik == BEKLENEN_DELIK[ch], f'beklenen {BEKLENEN_DELIK[ch]}, bulunan {delik}')
    ok('parca sayisi: 2 (ust yarim + alt yarim, havada parca yok)', len(g.geoms) == 2, f'{len(g.geoms)} parca, alanlar ' +
       ', '.join(f'{p.area:.0f} mm2' for p in g.geoms))
    x0, y0, x1, y1 = g.bounds
    R['olcumler']['sinir_kutusu_mm'] = [round(v, 2) for v in (x0, y0, x1, y1)]
    ok('tasarim tuval icinde (100x72 mm)', x0 >= 0 and y0 >= 0 and x1 <= W and y1 <= H, f'{x0:.2f},{y0:.2f} - {x1:.2f},{y1:.2f}')

    # 3) isim alani
    kes = g.intersection(ISIM).area; mes = g.distance(ISIM)
    ok('isim alani bos (54 x 12.8 mm, tum harflerde ayni konum)', kes == 0 and mes >= 1.0,
       f'kesisim {kes:.3f} mm2, en yakin cizime mesafe {mes:.2f} mm')
    R['olcumler']['isim_alani_mesafe_mm'] = round(mes, 2)
    ray = all(g.buffer(1e-6).contains(r) for r in RAYLAR)
    ok('standart raylar ayni konumda (y=26.2-27.6 / 44.4-45.8 mm)', ray)

    # 4) ince detay / dar bosluk
    poz, neg = ince_kalin(g)
    R['olcumler']['ince_pozitif_bolge'] = [{'alan_mm2': round(p.area, 3), 'konum': [round(v, 1) for v in p.centroid.coords[0]]} for p in poz]
    R['olcumler']['dar_negatif_bolge'] = [{'alan_mm2': round(p.area, 3), 'konum': [round(v, 1) for v in p.centroid.coords[0]]} for p in neg]
    ok(f'pozitif detay >= {POZ_MIN} mm (100 mm referans genislikte)', not poz,
       f'{len(poz)} ince bolge' + (f', en buyugu {poz[0].area:.3f} mm2' if poz else ''))
    ok(f'negatif bosluk >= {NEG_MIN} mm (100 mm referans genislikte)', not neg,
       f'{len(neg)} dar bolge' + (f', en buyugu {neg[0].area:.3f} mm2' if neg else ''))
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
        ok('dxf: birim mm ($INSUNITS=4), olcu 100x72', doc.header.get('$INSUNITS') == 4 and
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
    ok('pdf: sayfa 100x72 mm', abs(mb[2] * 25.4 / 72 - W) < 0.01 and abs(mb[3] * 25.4 / 72 - H) < 0.01,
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
    ok('eps: EPSF-3.0 baslik ve BoundingBox', e.startswith('%!PS-Adobe-3.0 EPSF-3.0') and '%%BoundingBox: 0 0 284 205' in e)
    ok('eps: raster/font/dis dosya yok', not yasak_ps, ', '.join(yasak_ps) or 'temiz')
    ok('eps: her alt yol kapali', e.count(' moveto') == e.count('closepath'),
       f"moveto={e.count(' moveto')}, closepath={e.count('closepath')}, curveto={e.count(' curveto')}")
    R['olcumler']['eps_bezier'] = e.count(' curveto')
    eps_r = boyut_esle(ink(gs_png(f['eps'], eps=True)), ref_r)

    # 8) PNG
    im = Image.open(f['png']); a = np.array(im.convert('RGBA'))
    al = a[..., 3]
    ok('png: RGBA, uzun kenar 3000 px, oran 100:72', im.mode == 'RGBA' and im.size == (3000, 2160), f'{im.mode} {im.size}')
    seffaf = float((al == 0).mean())
    ok('png: arka plan seffaf (koseler alpha=0, beyaz zemin yok)', al[0, 0] == 0 and al[-1, -1] == 0 and seffaf > 0.4,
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
    ok('5 format ayni tasarimi iceriyor (piksel IoU >= 0.98, 10 px/mm)', min(ious.values()) >= 0.98,
       ', '.join(f'{k} {v:.4f}' for k, v in ious.items()))
    ok('svg/eps/pdf ayni Bezier sayisi', segs == R['olcumler']['eps_bezier'] == R['olcumler']['pdf_bezier'],
       f"svg {segs}, eps {R['olcumler']['eps_bezier']}, pdf {R['olcumler']['pdf_bezier']}")

    # 11) referans uretim geometrisi ile sapma
    refp = os.path.join(KOK, 'referans', f'{ad}.wkt')
    if os.path.exists(refp):
        rg = WKT.loads(open(refp).read())
        R['olcumler']['bezier_sapma_hausdorff_mm'] = round(rg.hausdorff_distance(g), 4)
        ok('Bezier uydurma sapmasi <= 0.05 mm', rg.hausdorff_distance(g) <= 0.05, f'{rg.hausdorff_distance(g):.4f} mm')

    # 12) olcumler (tutarlilik icin)
    harf = g.difference(box(0, 36 - 10.2, 100, 36 + 10.2))
    R['olcumler']['harf_murekkep_alani_mm2'] = round(harf.area, 1)
    R['olcumler']['harf_yukseklik_mm'] = round(y1 - y0, 2)
    try:
        import shapely
        R['olcumler']['en_kalin_govde_mm'] = round(2 * shapely.maximum_inscribed_circle(harf.buffer(0)).length, 2)
    except Exception:
        pass
    R['_g'] = g; R['_poz'] = poz; R['_neg'] = neg
    return R


def gorsel(R, yol):
    s = 16; g = R['_g']
    im = Image.new('RGB', (int(W * s), int(H * s)), (250, 249, 246)); d = ImageDraw.Draw(im)
    def ciz(p, renk):
        d.polygon([(x * s, y * s) for x, y in p.exterior.coords], fill=renk)
        for r in p.interiors: d.polygon([(x * s, y * s) for x, y in r.coords], fill=(250, 249, 246))
    for p in g.geoms: ciz(p, (20, 20, 20))
    x0, y0, x1, y1 = ISIM.bounds
    d.rectangle([x0 * s, y0 * s, x1 * s, y1 * s], outline=(31, 95, 97), width=3)
    for p in R['_poz']: ciz(p, (220, 30, 30))
    for p in R['_neg']: ciz(p, (30, 90, 230))
    im.save(yol)


def rapor(sonuclar):
    os.makedirs(QC, exist_ok=True); os.makedirs(os.path.join(QC, 'qc-gorseller'), exist_ok=True)
    zaman = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    L = ['# EN-001 Pilot - Otomatik Kalite Kontrol Raporu', '',
         f'Tarih: {zaman}  ', 'Kapsam: pilot harfler ' + ', '.join(r['harf'] for r in sonuclar) +
         ' (SVG, DXF, EPS, PDF, PNG)  ', 'Arac: `ENARSTUDIO-EN001-kaynak/qc.py` (dosyalari bagimsiz olarak geri okur)', '',
         '> Bu rapor yalnizca dijital kontrolleri kapsar. **Fiziksel kesim testi yapilmadi.** '
         'Kesilebilirlik, gercek bicak/malzeme ile deneme kesimi yapilmadan garanti edilmez.', '']
    toplam_k = sum(1 for r in sonuclar for v in r['kontroller'].values() if v['sonuc'] == 'KALDI')
    L += [f'**Genel sonuc:** {"TUM KONTROLLER GECTI" if toplam_k == 0 else f"{toplam_k} KONTROL KALDI"}', '']
    for r in sonuclar:
        L += [f'## Harf {r["harf"]}', '', '| Kontrol | Sonuc | Detay |', '|---|---|---|']
        for k, v in r['kontroller'].items():
            L.append(f'| {k} | {"✅ GECTI" if v["sonuc"] == "GECTI" else "❌ KALDI"} | {v["detay"]} |')
        m = r['olcumler']
        L += ['', '**Olcumler**', '',
              f'- Bezier segmenti (SVG/EPS/PDF): {m.get("svg_bezier_segment")} | DXF vertex: {m.get("dxf_vertex")}',
              f'- Parca: {m.get("parca_sayisi")}, ic bosluk: {m.get("ic_bosluk_sayisi")}, sinir kutusu (mm): {m.get("sinir_kutusu_mm")}',
              f'- Harf yuksekligi: {m.get("harf_yukseklik_mm")} mm, en kalin govde: {m.get("en_kalin_govde_mm")} mm, harf murekkep alani: {m.get("harf_murekkep_alani_mm2")} mm2',
              f'- Isim alanina en yakin cizim: {m.get("isim_alani_mesafe_mm")} mm',
              f'- Format IoU: {m.get("format_iou")}',
              f'- Bezier sapmasi (Hausdorff): {m.get("bezier_sapma_hausdorff_mm")} mm',
              f'- QC gorseli: `qc-gorseller/QC-{r["harf"]}.png` (kirmizi: <1.2 mm pozitif, mavi: <1.0 mm negatif, petrol: isim alani)', '']
    # tutarlilik
    L += ['## Harfler arasi tutarlilik', '', '| Harf | Yukseklik (mm) | Sinir kutusu | Murekkep alani (mm2) | En kalin govde (mm) | Isim alani |', '|---|---|---|---|---|---|']
    for r in sonuclar:
        m = r['olcumler']
        L.append(f'| {r["harf"]} | {m.get("harf_yukseklik_mm")} | {m.get("sinir_kutusu_mm")} | {m.get("harf_murekkep_alani_mm2")} | {m.get("en_kalin_govde_mm")} | {r["kontroller"]["isim alani bos (54 x 12.8 mm, tum harflerde ayni konum)"]["sonuc"]} |')
    L += ['', 'Not: S harfindeki ~1.3 mm fazla yukseklik, yuvarlak harflerin optik tasmasidir (overshoot); tasarim geregidir.', '']
    open(os.path.join(QC, 'EN001-QC-Raporu.md'), 'w').write('\n'.join(L) + '\n')
    js = [{k: v for k, v in r.items() if not k.startswith('_')} for r in sonuclar]
    json.dump(js, open(os.path.join(QC, 'EN001-QC-Sonuclari.json'), 'w'), ensure_ascii=False, indent=1)
    for r in sonuclar: gorsel(r, os.path.join(QC, 'qc-gorseller', f'QC-{r["harf"]}.png'))
    return toplam_k


if __name__ == '__main__':
    harfler = [c.upper() for c in (sys.argv[1:] or ['A', 'M', 'S'])]
    sonuc = [kontrol(c) for c in harfler]
    k = rapor(sonuc)
    for r in sonuc:
        for n, v in r['kontroller'].items():
            if v['sonuc'] != 'GECTI': print(r['harf'], 'KALDI:', n, '-', v['detay'])
    print('Kalan kontrol:', k)
