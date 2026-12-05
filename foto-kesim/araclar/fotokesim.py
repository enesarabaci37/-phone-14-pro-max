#!/usr/bin/env python3
"""Fotograftan tek renk folyo kesim dosyasi (klasik goruntu isleme, uretken yapay zeka yok).

Stiller:
  sablon  : acik/koyu ayrimi -> koyu bolgeler kesilir (potrace ile vektor)
  cizgi   : yatay seritler; koyu yerde kalin, acik yerde ince (her serit tek parca, kolay ayiklama)

Kullanim:
  python3 fotokesim.py foto.jpg cikti_klasoru --genislik 300 --stil sablon cizgi
"""
import argparse, subprocess, tempfile
from pathlib import Path
import cv2
import numpy as np


# ---------------- ortak ----------------
def kisi_maskesi(img):
    """GrabCut ile arka plani ayir. Kenarlara yakin bolge arka plan kabul edilir."""
    h, w = img.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    rect = (int(w * 0.03), int(h * 0.03), int(w * 0.94), int(h * 0.97))
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, rect, bg, fg, 6, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        en_buyuk = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        m = np.where(lab == en_buyuk, 255, 0).astype(np.uint8)
    return m


def gri_kontrast(img):
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(g)


def kucuk_parcalari_sil(bin_img, min_alan_px):
    n, lab, st, _ = cv2.connectedComponentsWithStats(bin_img)
    out = np.zeros_like(bin_img)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= min_alan_px:
            out[lab == i] = 255
    return out


# ---------------- stil: sablon ----------------
def stil_sablon(img, maske, genislik_mm, hedef, ad, esik_kaydir=-18):
    h, w = maske.shape
    px_mm = w / genislik_mm
    g = cv2.bilateralFilter(gri_kontrast(img), 9, 40, 9)
    ic = g[maske > 0]
    esik, _ = cv2.threshold(ic.reshape(-1, 1), 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    koyu = np.where((g < esik + esik_kaydir) & (maske > 0), 255, 0).astype(np.uint8)
    # ince detaylari kesilebilir yap: ~1 mm'den kucuk bosluk ve parcalar gider
    k = max(1, int(round(px_mm * 0.6)))
    koyu = cv2.morphologyEx(koyu, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    koyu = cv2.morphologyEx(koyu, cv2.MORPH_CLOSE, np.ones((k, k), np.uint8))
    koyu = kucuk_parcalari_sil(koyu, int((px_mm * 2.0) ** 2))
    delik = kucuk_parcalari_sil(255 - koyu, int((px_mm * 1.5) ** 2))
    koyu = 255 - delik
    # sac acik renkli: kafa hattini kaybetmemek icin ince dis kontur ekle
    kont = cv2.morphologyEx(maske, cv2.MORPH_GRADIENT, np.ones((int(px_mm * 1.6),) * 2, np.uint8))
    ust = np.zeros_like(maske); ust[: int(h * 0.55)] = 255
    koyu = cv2.bitwise_or(koyu, cv2.bitwise_and(kont, ust))
    parca = cv2.connectedComponents(koyu)[0] - 1
    with tempfile.TemporaryDirectory() as td:
        pbm = Path(td) / "a.pbm"
        cv2.imwrite(str(pbm), 255 - koyu)           # potrace siyahi izler
        for arka, uz in (("svg", "svg"), ("pdf", "pdf"), ("eps", "eps")):
            subprocess.run(["potrace", str(pbm), "-b", arka, "-W", f"{genislik_mm}mm",
                            "-t", "8", "-a", "1.1", "-O", "0.4", "-o", str(hedef / f"{ad}_sablon.{uz}")], check=True)
    cv2.imwrite(str(hedef / f"{ad}_sablon_onizleme.png"), 255 - koyu)
    return parca


# ---------------- stil: cizgi tarama ----------------
def stil_cizgi(img, maske, genislik_mm, hedef, ad, aralik=4.0, tmin=0.9, bosluk=1.0, gama=1.8):
    h, w = maske.shape
    olcek = genislik_mm / w                     # mm / px
    yuk_mm = h * olcek
    g = gri_kontrast(img).astype(np.float32)
    g = cv2.GaussianBlur(g, (0, 0), 2.5)
    lo, hi = np.percentile(g[maske > 0], [3, 97])          # kisi icinde kontrasti ger
    g = np.clip((g - lo) / (hi - lo), 0, 1)
    m = cv2.GaussianBlur(maske.astype(np.float32) / 255.0, (0, 0), 1.0)
    tmax = aralik - bosluk
    xs = np.arange(0, genislik_mm, 0.5)
    seritler = []
    y = aralik / 2
    while y < yuk_mm:
        py = min(h - 1, int(y / olcek))
        px = np.clip((xs / olcek).astype(int), 0, w - 1)
        koyuluk = (1 - g[py, px]) ** gama
        icinde = m[py, px] > 0.5
        t = tmin + (tmax - tmin) * koyuluk
        # icerdeki ardisik araliklar -> serit poligonlari
        i = 0
        while i < len(xs):
            if not icinde[i]:
                i += 1; continue
            j = i
            while j + 1 < len(xs) and icinde[j + 1]:
                j += 1
            if xs[j] - xs[i] >= 3.0:
                ust = [(xs[k], y - t[k] / 2) for k in range(i, j + 1)]
                alt = [(xs[k], y + t[k] / 2) for k in range(j, i - 1, -1)]
                seritler.append(ust + alt)
            i = j + 1
        y += aralik
    # SVG (mm)
    d = "".join("M" + " L".join(f"{x:.2f} {yy:.2f}" for x, yy in s) + "Z" for s in seritler)
    (hedef / f"{ad}_cizgi.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{genislik_mm}mm" height="{yuk_mm:.1f}mm" '
        f'viewBox="0 0 {genislik_mm} {yuk_mm:.1f}"><path fill="#000" d="{d}"/></svg>\n', encoding="utf-8")
    # PDF
    from reportlab.pdfgen import canvas
    MM = 72 / 25.4
    c = canvas.Canvas(str(hedef / f"{ad}_cizgi.pdf"), pagesize=(genislik_mm * MM, yuk_mm * MM))
    p = c.beginPath()
    for s in seritler:
        p.moveTo(s[0][0] * MM, (yuk_mm - s[0][1]) * MM)
        for x, yy in s[1:]:
            p.lineTo(x * MM, (yuk_mm - yy) * MM)
        p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.save()
    return len(seritler)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("foto"); ap.add_argument("hedef")
    ap.add_argument("--genislik", type=float, default=300, help="cikti genisligi (mm)")
    ap.add_argument("--stil", nargs="+", default=["sablon", "cizgi"])
    ap.add_argument("--ad", default="portre")
    a = ap.parse_args()
    hedef = Path(a.hedef); hedef.mkdir(parents=True, exist_ok=True)
    img = cv2.imread(a.foto)
    maske = kisi_maskesi(img)
    cv2.imwrite(str(hedef / "_maske.png"), maske)
    if "sablon" in a.stil:
        print("sablon parca sayisi:", stil_sablon(img, maske, a.genislik, hedef, a.ad))
    if "cizgi" in a.stil:
        print("cizgi serit sayisi:", stil_cizgi(img, maske, a.genislik, hedef, a.ad))
