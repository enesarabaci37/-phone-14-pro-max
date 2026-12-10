"""EN-007 Teacher Valentine SVG Bundle uretimi: python3 uret.py [no...]"""
import os, sys
KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(KOK, '..', 'vektor'))
import tasarim, paket
URUN = dict(kod='EN007', ad='Teacher-Valentine', baslik="Teacher Valentine", kaynak=KOK,
            klasor=os.path.join(KOK, '..', 'ENARSTUDIO-EN007'), tasarimlar=tasarim.TASARIMLAR, uzun=254)
if __name__ == '__main__':
    paket.uret(URUN, sys.argv[1:] or None)
    if not sys.argv[1:]: paket.qc(URUN)
    if not sys.argv[1:]:
        E = os.path.join(URUN['klasor'], 'Etsy')
        paket.musteri_zip(URUN, [os.path.join(E, 'EN007-Teacher-Valentine-User-Guide.pdf'), os.path.join(E, 'EN007-Teacher-Valentine-Commercial-License.pdf')])
