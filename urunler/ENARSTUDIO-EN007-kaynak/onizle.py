import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vektor'))
import tasarim, cikti
sec = sys.argv[2:] or [n for n, _, _ in tasarim.TASARIMLAR]
ts = [fn() for n, _, fn in tasarim.TASARIMLAR if n in sec]
cikti.onizleme(ts, sys.argv[1], kolon=min(4, len(ts)), hucre=600)
