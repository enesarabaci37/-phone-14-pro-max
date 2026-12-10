"""Bir urunun musteri dosyalarini uretir: 5 bicim, QC raporu, musteri ZIP'i.

Kullanim (urun kaynak klasorunden):  paket.uret(URUN)  -> meta listesi
URUN = dict(kod='EN005', ad='Mardi-Gras', baslik='Mardi Gras', klasor=..., tasarimlar=[(no, baslik, fn)], uzun=254)
"""
import os, sys, json, zipfile, glob, re, math, struct
import numpy as np
import cikti, vek
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union


def dosya_adi(urun, no, baslik):
    return f'{urun["kod"]}-{urun["ad"]}-{no}-' + re.sub(r'[^A-Za-z0-9]+', '-', baslik).strip('-')


def uret(urun, sec=None):
    meta = []
    for no, baslik, fn in urun['tasarimlar']:
        if sec and no not in sec: continue
        t = fn(); ad = dosya_adi(urun, no, baslik)
        m = cikti.hepsi(t, os.path.join(urun['klasor'], 'Etsy'), ad,
                        f'EnarStudio {urun["kod"]} {urun["baslik"]} {no} {baslik}', uzun=urun.get('uzun', 254))
        m.update(no=no, baslik=baslik, clipart=baslik.startswith('Clipart')); del m['yol']
        meta.append(m); print(no, baslik, f'{m["w"]:.0f}x{m["h"]:.0f} mm', len(m['renkler']), 'renk')
    if not sec:
        json.dump(meta, open(os.path.join(urun['kaynak'], 'meta.json'), 'w'), indent=1)
    return meta


# ------------------------------------------------------------------ kalite kontrol
def _svg_katman(yol):
    s = open(yol).read()
    vb = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s)
    return float(vb.group(1)), float(vb.group(2)), re.findall(r'<path id="([^"]+)" fill="([^"]+)" fill-rule="nonzero" d="([^"]+)"', s)


def _poligon(d):
    """SVG d -> shapely (nonzero), egriler ince bolunur."""
    p = vek.P(); from fontTools.svgLib.path import parse_path; parse_path(d, p.getPen())
    kons = cikti._duzlestir(p, 0.01)
    parca = []
    for k in kons:
        if len(k) < 3: continue
        a = sum(k[i][0] * k[(i + 1) % len(k)][1] - k[(i + 1) % len(k)][0] * k[i][1] for i in range(len(k))) / 2
        parca.append((Polygon(k).buffer(0), a))
    # pathops ciktisi: dis ve ic konturlar ters yonlu (nonzero = evenodd bu durumda)
    g = None
    for poly, a in sorted(parca, key=lambda x: -abs(x[1])):
        g = poly if g is None else g.symmetric_difference(poly)
    return g if g is not None else Polygon()


def qc(urun, ince=0.5, bosluk=0.4):
    """Dosyalari bagimsiz geri okur. ince: en ince pozitif detay (mm), bosluk: en dar negatif."""
    E = os.path.join(urun['klasor'], 'Etsy'); rapor = [f'# {urun["kod"]} {urun["baslik"]} · Kalite kontrol raporu', '',
        'Dosyalar uretimden bagimsiz olarak geri okundu. Fiziksel kesim testi yapilmadi.',
        f'Esik (gercek boyutta): en ince detay {ince} mm, en dar bosluk {bosluk} mm (tisort vinili icin).', '']
    hata = 0
    for svgp in sorted(glob.glob(os.path.join(E, 'SVG', '*.svg'))):
        ad = os.path.splitext(os.path.basename(svgp))[0]; satir = []
        w, h, kat = _svg_katman(svgp)
        # 5 bicim var mi
        for u in ('dxf', 'eps', 'pdf', 'png'):
            if not os.path.exists(os.path.join(E, u.upper(), f'{ad}.{u}')): satir.append(f'EKSIK {u}'); hata += 1
        pngb = open(os.path.join(E, 'PNG', f'{ad}.png'), 'rb').read()
        pw, ph = struct.unpack('>II', pngb[16:24]); dpi = 'pHYs' in str(pngb[:200])
        beklenen = round(w / 25.4 * 300)
        if abs(pw - beklenen) > 2 or not dpi: satir.append(f'PNG olcu/dpi hatasi {pw}x{ph}'); hata += 1
        dx = open(os.path.join(E, 'DXF', f'{ad}.dxf')).read()
        if 'AC1009' not in dx or dx.count('POLYLINE') == 0: satir.append('DXF hatali'); hata += 1
        pdfb = open(os.path.join(E, 'PDF', f'{ad}.pdf'), 'rb').read()
        if not pdfb.startswith(b'%PDF-1.4') or b'/Font' in pdfb or b'/Image' in pdfb: satir.append('PDF hatali'); hata += 1
        eps = open(os.path.join(E, 'EPS', f'{ad}.eps')).read()
        if not eps.startswith('%!PS-Adobe-3.0 EPSF-3.0'): satir.append('EPS hatali'); hata += 1
        uyar = []
        for kid, renk, d in kat:
            g = _poligon(d)
            if not g.is_valid: satir.append(f'{kid}: gecersiz geometri'); hata += 1
            ac = g.buffer(-ince / 2, join_style=1).buffer(ince / 2, join_style=1)
            kayip = g.difference(ac).buffer(-0.02).area
            ka = g.buffer(bosluk / 2, join_style=1).buffer(-bosluk / 2, join_style=1)
            dolan = ka.difference(g).buffer(-0.02).area
            if kayip > 0.5: uyar.append(f'{kid}: {kayip:.1f} mm² ince uc/detay')
            if dolan > 0.5: uyar.append(f'{kid}: {dolan:.1f} mm² dar bosluk')
        rapor.append(f'## {ad}')
        rapor.append(f'- Tuval {w:.1f} x {h:.1f} mm ({w / 25.4:.2f} x {h / 25.4:.2f} in), PNG {pw} x {ph} px @300 dpi, {len(kat)} renk katmani')
        rapor.append('- 5 bicim: ' + ('TAMAM' if not satir else ', '.join(satir)))
        rapor.append('- Detay kontrolu: ' + ('TAMAM' if not uyar else 'UYARI · ' + '; '.join(uyar)))
        rapor.append('')
    d = os.path.join(urun['kaynak'], 'kontrol'); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, f'{urun["kod"]}-QC-Raporu.md'), 'w').write('\n'.join(rapor) + f'\nToplam hata: {hata}\n')
    print('QC hata:', hata); return hata


def musteri_zip(urun, ek=()):
    E = os.path.join(urun['klasor'], 'Etsy'); kok = f'{urun["kod"]}-{urun["ad"]}-SVG-Bundle'
    hedef = os.path.join(E, '3-Etsy-Yuklenecek-Dosya'); os.makedirs(hedef, exist_ok=True)
    for f in glob.glob(os.path.join(hedef, '*.zip')): os.remove(f)
    z = os.path.join(hedef, kok + '.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for u in ('SVG', 'DXF', 'EPS', 'PDF', 'PNG'):
            for f in sorted(glob.glob(os.path.join(E, u, '*'))):
                zf.write(f, f'{kok}/{u}/{os.path.basename(f)}')
        for f in ek: zf.write(f, f'{kok}/{os.path.basename(f)}')
    print(z, os.path.getsize(z) // 1024, 'KB'); return z
