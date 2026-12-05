#!/usr/bin/env python3
"""Desen 01 icin test/baski dosyalari: vektor PDF (CutContour kesim hatli), SVG, onizleme PNG."""
from pathlib import Path
from reportlab.lib.colors import HexColor, CMYKColorSep
from reportlab.pdfgen import canvas
from desen01 import N, RENK, hucre

MM = 72 / 25.4
TASMA = 3.0  # mm
CIKTI = Path(__file__).resolve().parent.parent / "desen-01"
CIKTI.mkdir(parents=True, exist_ok=True)


def renk_yollari(c, x0, y0, karo_mm, kolon, satir, pay_hucre):
    """Kesintisiz bolgeyi (kolon x satir karo + tasma) her renk tek path olacak sekilde ciz. y asagi->yukari."""
    hc = karo_mm / N
    I0, J0 = -pay_hucre, -pay_hucre
    I1, J1 = kolon * N + pay_hucre, satir * N + pay_hucre
    c.setFillColor(HexColor(RENK["krem"]))
    c.rect((x0 + I0 * hc) * MM, (y0 + I0 * hc) * MM, (I1 - I0) * hc * MM, (J1 - J0) * hc * MM, stroke=0, fill=1)
    yollar = {}
    for J in range(J0, J1):
        I = I0
        while I < I1:
            ad = hucre(I % N, J % N)
            K = I
            while K + 1 < I1 and hucre((K + 1) % N, J % N) == ad:
                K += 1
            if ad != "krem":
                p = yollar.setdefault(ad, c.beginPath())
                # J: ustten asagi; PDF'de y yukari -> ters cevir
                y = y0 + (satir * N - J - 1) * hc
                p.rect((x0 + I * hc) * MM, y * MM, (K - I + 1) * hc * MM, hc * MM)
            I = K + 1
    for ad, p in yollar.items():
        c.setFillColor(HexColor(RENK[ad]))
        c.drawPath(p, stroke=0, fill=1)


def kesim_izgarasi(c, x0, y0, karo_mm, kolon, satir):
    c.setStrokeColor(CMYKColorSep(0, 1, 0, 0, spotName="CutContour"))
    c.setLineWidth(0.25)
    W, H = kolon * karo_mm, satir * karo_mm
    for k in range(kolon + 1):
        c.line((x0 + k * karo_mm) * MM, y0 * MM, (x0 + k * karo_mm) * MM, (y0 + H) * MM)
    for s in range(satir + 1):
        c.line(x0 * MM, (y0 + s * karo_mm) * MM, (x0 + W) * MM, (y0 + s * karo_mm) * MM)


def baski_pdf(ad, karo_mm, kolon, satir, kesim=True):
    W, H = kolon * karo_mm + 2 * TASMA, satir * karo_mm + 2 * TASMA
    c = canvas.Canvas(str(CIKTI / ad), pagesize=(W * MM, H * MM))
    c.setTitle(f"Desen 01 - {kolon}x{satir} karo {karo_mm:g} mm")
    pay = int(TASMA / (karo_mm / N)) + 1
    c.saveState()
    p = c.beginPath(); p.rect(0, 0, W * MM, H * MM); c.clipPath(p, stroke=0, fill=0)
    renk_yollari(c, TASMA, TASMA, karo_mm, kolon, satir, pay)
    c.restoreState()
    if kesim:
        kesim_izgarasi(c, TASMA, TASMA, karo_mm, kolon, satir)
    c.save()


def svg_ana():
    from desen01 import izgara, svg_ic
    (CIKTI / "desen-01_vektor.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="150mm" viewBox="0 0 150 150">'
        f'{svg_ic(izgara(), 0, 0, 150)}</svg>\n', encoding="utf-8")


if __name__ == "__main__":
    baski_pdf("desen-01_tek-karo_15cm.pdf", 150, 1, 1)
    baski_pdf("desen-01_baski-sayfasi_4x3_15cm.pdf", 150, 4, 3)
    import subprocess
    tmp = CIKTI / "_onizleme.pdf"
    baski_pdf(tmp.name, 50, 4, 4, kesim=False)
    subprocess.run(["pdftoppm", "-r", "200", "-png", "-singlefile", str(tmp), str(CIKTI / "desen-01_onizleme_4x4")], check=True)
    tmp.unlink()
    svg_ana()
    print("ok")
