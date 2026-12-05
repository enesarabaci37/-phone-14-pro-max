#!/usr/bin/env python3
"""Cihaz JSON tanimindan 1:1 olcekli kesim dosyalari uretir (SVG, EPS, PDF + onizleme PDF).

Kullanim:
    python3 araclar/uret.py                      # cihazlar/ altindaki hepsi
    python3 araclar/uret.py cihazlar/x.json ...  # secilenler

Geometri: dis hat ve kesikler yuvarlak kose dikdortgen (en, boy, kose_r).
Daire icin en = boy = 2*kose_r, hap (pill) icin kose_r = boy/2.
Kesik konumu: cx, cy = kesik merkezinin dis hattin SOL-UST kosesine uzakligi (mm).
"""
import json
import sys
from pathlib import Path

from reportlab.lib.colors import CMYKColor, CMYKColorSep
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

KOK = Path(__file__).resolve().parent.parent
MM = 72 / 25.4          # 1 mm = 2.8346 pt
KENAR = 5.0             # kesim dosyasinda cizim etrafindaki bosluk (mm)
CIZGI_PT = 0.25         # kesim cizgisi kalinligi (hairline)

FONT = "Helvetica"
_dejavu = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
if _dejavu.exists():
    pdfmetrics.registerFont(TTFont("DejaVu", str(_dejavu)))
    FONT = "DejaVu"


def sekiller(cihaz):
    """(x, y, en, boy, r) listesi; x,y sol-ALT kose, dis hattin sol-alt kosesi = (0,0)."""
    d = cihaz["dis_hat"]
    out = [(0.0, 0.0, d["en"], d["boy"], d["kose_r"])]
    for k in cihaz.get("kesikler", []):
        r = min(k["kose_r"], k["en"] / 2, k["boy"] / 2)
        x = k["cx"] - k["en"] / 2
        y = d["boy"] - k["cy"] - k["boy"] / 2
        out.append((x, y, k["en"], k["boy"], r))
    return out


def kontrol(cihaz):
    d = cihaz["dis_hat"]
    for x, y, w, h, r in sekiller(cihaz)[1:]:
        if x < 0 or y < 0 or x + w > d["en"] or y + h > d["boy"]:
            raise ValueError(f"{cihaz['ad']}: kesik dis hattin disina tasiyor")
    if d["kose_r"] * 2 > min(d["en"], d["boy"]):
        raise ValueError(f"{cihaz['ad']}: kose yaricapi cok buyuk")


def svg_yaz(cihaz, yol):
    d = cihaz["dis_hat"]
    W, H = d["en"] + 2 * KENAR, d["boy"] + 2 * KENAR
    s = [f'<?xml version="1.0" encoding="UTF-8"?>',
         f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.3f}mm" height="{H:.3f}mm" viewBox="0 0 {W:.3f} {H:.3f}">',
         f'  <title>{cihaz["ad"]} - kesim</title>',
         f'  <g id="CutContour" fill="none" stroke="#FF00FF" stroke-width="0.0882">']
    for x, y, w, h, r in sekiller(cihaz):
        sy = H - KENAR - y - h  # SVG'de y asagi dogru
        s.append(f'    <rect x="{x + KENAR:.3f}" y="{sy:.3f}" width="{w:.3f}" height="{h:.3f}" rx="{r:.3f}" ry="{r:.3f}"/>')
    s += ['  </g>', '</svg>', '']
    yol.write_text("\n".join(s), encoding="utf-8")


def eps_yaz(cihaz, yol):
    d = cihaz["dis_hat"]
    W, H = (d["en"] + 2 * KENAR) * MM, (d["boy"] + 2 * KENAR) * MM
    p = ["%!PS-Adobe-3.0 EPSF-3.0",
         f"%%BoundingBox: 0 0 {int(W + 0.999)} {int(H + 0.999)}",
         f"%%HiResBoundingBox: 0 0 {W:.3f} {H:.3f}",
         f"%%Title: {cihaz['ad']} - kesim",
         "%%Creator: araclar/uret.py",
         "%%DocumentProcessColors: Magenta",
         "%%EndComments",
         "gsave",
         f"{MM:.6f} dup scale {KENAR} {KENAR} translate",
         f"{CIZGI_PT / MM:.5f} setlinewidth 1 setlinejoin",
         "[/Separation /CutContour /DeviceCMYK {dup 0 mul exch 1 mul 0 0}] setcolorspace 1 setcolor",
         "/rr { /r exch def /h exch def /w exch def /y exch def /x exch def",
         "  newpath x r add y moveto",
         "  x w add y x w add y h add r arct",
         "  x w add y h add x y h add r arct",
         "  x y h add x y r arct",
         "  x y x w add y r arct closepath stroke } def"]
    for x, y, w, h, r in sekiller(cihaz):
        p.append(f"{x:.3f} {y:.3f} {w:.3f} {h:.3f} {r:.3f} rr")
    p += ["grestore", "showpage", "%%EOF", ""]
    yol.write_text("\n".join(p), encoding="ascii")


def pdf_kesim_yaz(cihaz, yol):
    d = cihaz["dis_hat"]
    c = canvas.Canvas(str(yol), pagesize=((d["en"] + 2 * KENAR) * MM, (d["boy"] + 2 * KENAR) * MM))
    c.setTitle(f"{cihaz['ad']} - kesim")
    c.setStrokeColor(CMYKColorSep(0, 1, 0, 0, spotName="CutContour"))
    c.setLineWidth(CIZGI_PT)
    for x, y, w, h, r in sekiller(cihaz):
        c.roundRect((x + KENAR) * MM, (y + KENAR) * MM, w * MM, h * MM, r * MM, stroke=1, fill=0)
    c.save()


def pdf_onizleme_yaz(cihaz, yol):
    d = cihaz["dis_hat"]
    sol, alt = 35.0, 30.0
    W, H = d["en"] + sol + 45, d["boy"] + alt + 30
    c = canvas.Canvas(str(yol), pagesize=(W * MM, H * MM))
    c.setTitle(f"{cihaz['ad']} - önizleme")
    c.translate(sol * MM, alt * MM)
    sek = sekiller(cihaz)

    # folyo alani dolgu + delikler
    yol_p = c.beginPath()
    for x, y, w, h, r in sek:
        yol_p.roundRect(x * MM, y * MM, w * MM, h * MM, r * MM)
    c.setFillColor(CMYKColor(0.25, 0.05, 0, 0))
    c.setStrokeColor(CMYKColor(0, 1, 0, 0))
    c.setLineWidth(0.5)
    c.drawPath(yol_p, stroke=1, fill=1, fillMode=1)  # even-odd: kesikler bos kalir

    c.setFillColor(CMYKColor(0, 0, 0, 1))
    c.setStrokeColor(CMYKColor(0, 0, 0, 0.7))
    c.setLineWidth(0.4)

    def olcu_yatay(x1, x2, y, yazi):
        c.line(x1 * MM, y * MM, x2 * MM, y * MM)
        for xx in (x1, x2):
            c.line(xx * MM, (y - 1.5) * MM, xx * MM, (y + 1.5) * MM)
        c.setFont(FONT, 8)
        c.drawCentredString((x1 + x2) / 2 * MM, (y + 1.2) * MM, yazi)

    def olcu_dikey(y1, y2, x, yazi):
        c.line(x * MM, y1 * MM, x * MM, y2 * MM)
        for yy in (y1, y2):
            c.line((x - 1.5) * MM, yy * MM, (x + 1.5) * MM, yy * MM)
        c.saveState()
        c.translate((x - 1.2) * MM, (y1 + y2) / 2 * MM)
        c.rotate(90)
        c.setFont(FONT, 8)
        c.drawCentredString(0, 0, yazi)
        c.restoreState()

    olcu_yatay(0, d["en"], -8, f"{d['en']} mm")
    olcu_dikey(0, d["boy"], -8, f"{d['boy']} mm")
    c.setFont(FONT, 7)
    c.drawString(1 * MM, -15 * MM, f"Köşe R {d['kose_r']} mm")
    for k, (x, y, w, h, r) in zip(cihaz.get("kesikler", []), sek[1:]):
        c.drawString((d["en"] + 4) * MM, (y + h / 2 + 1) * MM, k["ad"])
        c.drawString((d["en"] + 4) * MM, (y + h / 2 - 2.5) * MM, f"{k['en']} x {k['boy']} mm, R {r:g}")
        c.drawString((d["en"] + 4) * MM, (y + h / 2 - 6) * MM, f"merkez: sol {k['cx']}, üst {k['cy']}")

    # 10 mm kalibrasyon karesi
    kx = d["en"] + 8
    c.rect(kx * MM, 0, 10 * MM, 10 * MM, stroke=1, fill=0)
    c.drawString(kx * MM, 11.5 * MM, "10 x 10 mm")
    c.drawString(kx * MM, -4 * MM, "(ölçek kontrol)")

    c.setFont(FONT, 12)
    c.drawString(0, (d["boy"] + 18) * MM, cihaz["ad"])
    c.setFont(FONT, 7)
    c.drawString(0, (d["boy"] + 13) * MM, f"Durum: {cihaz.get('durum', '-')}   |   Ölçek 1:1 - yazdırırken 'gerçek boyut' seçin")
    c.save()


def uret(json_yol):
    cihaz = json.loads(Path(json_yol).read_text(encoding="utf-8"))
    kontrol(cihaz)
    ad = Path(json_yol).stem
    hedef = KOK / "cikti" / ad
    hedef.mkdir(parents=True, exist_ok=True)
    svg_yaz(cihaz, hedef / f"{ad}_kesim.svg")
    eps_yaz(cihaz, hedef / f"{ad}_kesim.eps")
    pdf_kesim_yaz(cihaz, hedef / f"{ad}_kesim.pdf")
    pdf_onizleme_yaz(cihaz, hedef / f"{ad}_onizleme.pdf")
    print(f"✓ {cihaz['ad']} -> {hedef.relative_to(KOK)}")


if __name__ == "__main__":
    dosyalar = sys.argv[1:] or sorted(str(p) for p in (KOK / "cihazlar").glob("*.json"))
    for f in dosyalar:
        uret(f)
