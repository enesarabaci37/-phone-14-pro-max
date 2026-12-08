"""Vektore cevirmek (Image Trace / PowerTRACE) icin yuksek cozunurluklu siyah-beyaz PNG'ler.
Yumusatma YOK: fontlarin ve ikonlarin ham konturlari. python3 png_vektor.py"""
import os, json, subprocess, tempfile
import yazi
yazi.ADIM_C, yazi.ADIM_Q = 64, 48           # egriler cok ince bolunur, kenarlar puruzsuz
import tasarim

KOK = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(KOK, 'vektor-icin-png'); os.makedirs(OUT, exist_ok=True)
PX = 6000


def yol(g):
    d = []
    for p in getattr(g, 'geoms', [g]):
        for r in [p.exterior] + list(p.interiors):
            c = list(r.coords)
            d.append('M' + ' L'.join(f'{x:.4f} {y:.4f}' for x, y in c) + 'Z')
    return ' '.join(d)


for no, kisa, baslik, fn in tasarim.TASARIMLAR:
    g, w, h = tasarim.olcekle(fn().buffer(0))           # yalniz olcek, yumusatma yok
    s = PX / max(w, h)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{round(w*s)}" height="{round(h*s)}" viewBox="0 0 {w} {h}">'
           f'<rect width="100%" height="100%" fill="#fff"/><path fill="#000" fill-rule="evenodd" d="{yol(g)}"/></svg>')
    t = tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False); t.write(svg); t.close()
    hedef = os.path.join(OUT, f'EN003-{no}-{kisa}.png')
    subprocess.run(['node', os.path.join(KOK, 'png.js'), t.name, hedef, str(round(w * s))], check=True)
    os.unlink(t.name)
    print(no, kisa, f'{round(w*s)}x{round(h*s)} px')
