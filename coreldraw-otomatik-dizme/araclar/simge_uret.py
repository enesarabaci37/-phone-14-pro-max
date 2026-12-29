"""Araç düğmelerinin simgelerini çizer ve modAtolye.bas içine gömer.

Her aracın kendi simgesi vardır. Simgeler 16, 20, 24 ve 32 piksel için ayrı ayrı, piksel hizalı
çizilir (küçültme yok: kenarlar net kalır) ve CorelDRAW'da çalıştığı bilinen yapıda (.ico, 32 bit
BMP girişleri) yazılır. Yeni bir araç için: aşağıya bir çizim işlevi ekleyin, SIMGELER listesine
(dosya adı, VBA işlev adı, çizim işlevi) yazın ve bu betiği çalıştırın.

Kullanım: python3 araclar/simge_uret.py
"""
import io, os, re
from PIL import Image, ImageDraw

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOYUTLAR = [16, 20, 24, 32]
# Marka renkleri (logodan)
KIRMIZI = (240, 84, 92, 255); YESIL = (170, 196, 30, 255); TURKUAZ = (20, 178, 166, 255)
CERCEVE = (70, 82, 96, 255); BEYAZ = (255, 255, 255, 255)

def uc_serit(W, g):
    """W pikseli, aralarında g boşluk olan üç şeride böler (artan ortadaki şeride verilir).
    Döner: [x0..x5]; q. şerit x(2q) .. x(2q+1)-1 arasıdır."""
    u = (W - 2 * g) // 3; art = (W - 2 * g) - 3 * u
    en = [u, u + art, u]
    x = [0]
    for q in range(3):
        x.append(x[-1] + en[q])
        if q < 2: x.append(x[-1] + g)
    return x

def dizme(n):
    """Otomatik Dizme: levhada birbirine geçen parçalar (iki L ve iki kare), aralarında ince boşluk"""
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = max(1, round(n / 16)); g = max(1, round(n / 16))
    d.rectangle([0, 0, n - 1, n - 1], fill=BEYAZ, outline=CERCEVE, width=c)
    a = c + g
    X = [a + v for v in uc_serit(n - 2 * a, g)]; Y = X
    d.rectangle([X[0], Y[0], X[1] - 1, Y[5] - 1], fill=TURKUAZ); d.rectangle([X[0], Y[4], X[3] - 1, Y[5] - 1], fill=TURKUAZ)
    d.rectangle([X[2], Y[0], X[5] - 1, Y[1] - 1], fill=YESIL); d.rectangle([X[4], Y[0], X[5] - 1, Y[3] - 1], fill=YESIL)
    d.rectangle([X[2], Y[2], X[3] - 1, Y[3] - 1], fill=KIRMIZI)
    d.rectangle([X[4], Y[4], X[5] - 1, Y[5] - 1], fill=KIRMIZI)
    return im

# (dosya adı, modAtolye.bas içindeki işlev, çizim işlevi)
SIMGELER = [('simge_dizme.ico', 'IkonDizme', dizme)]

def ico_yaz(ciz):
    resimler = {n: ciz(n) for n in BOYUTLAR}
    buf = io.BytesIO()
    enBuyuk = BOYUTLAR[-1]
    resimler[enBuyuk].save(buf, format='ICO', sizes=[(n, n) for n in BOYUTLAR], bitmap_format='bmp',
                           append_images=[resimler[n] for n in BOYUTLAR[:-1]])
    return buf.getvalue()

def vba_islevi(ad, veri):
    hx = veri.hex().upper()
    satirlar = ['Private Function %s() As String' % ad, '    Dim s As String']
    for q in range(0, len(hx), 240):
        satirlar.append('    s = s & "%s"' % hx[q:q + 240])
    satirlar += ['    %s = s' % ad, 'End Function']
    return '\n'.join(satirlar) + '\n'

if __name__ == '__main__':
    yol = os.path.join(KOK, 'src', 'modAtolye.bas')
    kaynak = open(yol, encoding='utf-8').read()
    for dosya, islev, ciz in SIMGELER:
        veri = ico_yaz(ciz)
        open(os.path.join(KOK, 'src', 'ikon', dosya), 'wb').write(veri)
        ciz(256).save(os.path.join(KOK, 'src', 'ikon', dosya.replace('.ico', '_256.png')))
        m = re.search(r'^Private Function %s\(\) As String\n.*?^End Function\n' % islev, kaynak, re.S | re.M)
        yeni = vba_islevi(islev, veri)
        if m: kaynak = kaynak[:m.start()] + yeni + kaynak[m.end():]
        else: kaynak = kaynak.rstrip('\n') + '\n\n' + yeni
        print('%s: %d bayt, %s güncellendi' % (dosya, len(veri), islev))
    open(yol, 'w', encoding='utf-8').write(kaynak)
