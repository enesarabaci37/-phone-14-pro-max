#!/usr/bin/env python3
"""Desen 01 - Anadolu kilim madalyonu. Dokuma mantigiyla kare izgara uzerinde tasarlanir.
Desen merkeze gore 8 yonlu simetrik; karolar yan yana gelince kose ve kenar motifleri birlesir."""
N = 40  # izgara: 40 x 40 hucre

RENK = {
    "krem": "#F2E6CF", "kirmizi": "#A63A2B", "lacivert": "#23365C",
    "safran": "#D69A2D", "kahve": "#3A2A22", "yesil": "#2F6F6A",
}


def hucre(i, j):
    h = N // 2 - 1                      # 19
    u = abs(i - (N - 1) / 2) - 0.5      # 0..19 merkezden
    v = abs(j - (N - 1) / 2) - 0.5
    u, v = int(u), int(v)
    d = u + v                           # merkez elmasi
    cu, cv = h - u, h - v
    cd = cu + cv                        # kose elmasi
    e = min(u + cv, v + cu)             # kenar ortasi elmasi
    g = abs(u - 9) + abs(v - 9)         # capraz "goz" motifleri

    # --- merkez madalyon ---
    if d <= 1: return "safran"
    if d <= 3: return "kirmizi"
    if d <= 4: return "krem"
    if d <= 6: return "lacivert"
    if d == 7: return "safran"
    if d <= 11:
        if (u == 0 or v == 0) and d >= 9: return "safran"     # hac kollari
        return "kirmizi"
    if d <= 12: return "kahve"
    if d == 13:
        return "safran" if (u - v) % 4 == 0 else "krem"         # ince safran disler
    if d == 14: return "kahve"                                  # cift cerceve
    # --- kose motifi (4 karo birlesince tam elmas) ---
    if cd <= 1: return "kirmizi"
    if cd <= 3: return "safran"
    if cd <= 5: return "yesil"
    if cd == 6: return "krem"
    if cd <= 8: return "lacivert"
    # --- kenar ortasi motifi (2 karo birlesince tam elmas) ---
    if e <= 1: return "safran"
    if e <= 3: return "kirmizi"
    # --- capraz gozler ---
    if g == 0: return "kirmizi"
    if g <= 2: return "yesil"
    if g == 3: return "safran"
    return "krem"


def izgara():
    return [[hucre(i, j) for i in range(N)] for j in range(N)]


def svg_ic(izg, x0=0.0, y0=0.0, boyut=1.0):
    """Her renk tek bir path: ayni renk hucreler arasinda ince cizgi (seam) olusmaz."""
    c = boyut / N
    yollar = {}
    for j, satir in enumerate(izg):
        i = 0
        while i < N:
            k = i
            while k + 1 < N and satir[k + 1] == satir[i]:
                k += 1
            ad = satir[i]
            if ad != "krem":
                yollar.setdefault(ad, []).append(
                    f"M{x0 + i * c:.4f} {y0 + j * c:.4f}h{(k - i + 1) * c:.4f}v{c:.4f}h{-(k - i + 1) * c:.4f}z")
            i = k + 1
    parcalar = [f'<rect x="{x0}" y="{y0}" width="{boyut}" height="{boyut}" fill="{RENK["krem"]}"/>']
    for ad, p in yollar.items():
        parcalar.append(f'<path fill="{RENK[ad]}" d="{"".join(p)}"/>')
    return "".join(parcalar)
