"""EN-006 100 Days of School SVG Bundle uretimi: python3 uret.py [no...]"""
import os, sys
KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(KOK, '..', 'vektor'))
import tasarim, paket
URUN = dict(kod='EN006', ad='100-Days-Of-School', baslik="100 Days of School", kaynak=KOK,
            klasor=os.path.join(KOK, '..', 'ENARSTUDIO-EN006'), tasarimlar=tasarim.TASARIMLAR, uzun=254)
if __name__ == '__main__':
    paket.uret(URUN, sys.argv[1:] or None)
    if not sys.argv[1:]: paket.qc(URUN)
    if not sys.argv[1:]:
        E = os.path.join(URUN['klasor'], 'Etsy')
        paket.musteri_zip(URUN, [os.path.join(E, 'EN006-100-Days-Of-School-User-Guide.pdf'), os.path.join(E, 'EN006-100-Days-Of-School-Commercial-License.pdf')])
