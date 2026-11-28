#!/usr/bin/env python3
"""Yeni taramada çıkan, tam kaydı da parça karşılığı da olmayan cümleleri üretir. Kullanım: plan | run"""
import json, re, sys, os, concurrent.futures as cf
import gen_audio as g
RESERVE=20000
man_p=os.path.join(g.ROOT,'manifest.json');man=json.load(open(man_p))
NUM=re.compile(r"(\d+(?:'[a-zçğıöşüâîû]+)?)",re.I);LET=re.compile(r'[0-9A-Za-zÇĞİÖŞÜçğıöşüâîû]')
def can(k):
    if k in man:return True
    l,t=k.split('|',1)
    if not re.search(r'\d',t):return False
    for p in NUM.split(t):
        p=p.strip()
        if p and LET.search(p) and (l+'|'+p) not in man:return False
    return True
K={}
for f in ['keys_w_c.json','keys_main_a.json','keys_main_b.json','keys_w_a.json','keys_w_b.json']:
    p=os.path.join(g.SP,f)
    if os.path.exists(p):
        for k,c in json.load(open(p)):K[k]=K.get(k,0)+c
miss=[k for k in K if not can(k)]
# önce sayısızlar, sonra sayılıların parçaları (kalıp olarak) sıklık sırasıyla
nod=[k for k in miss if not re.search(r'\d',k)]
parts={}
for k in miss:
    if not re.search(r'\d',k):continue
    l,t=k.split('|',1)
    for p in NUM.split(t):
        p=p.strip()
        if p and LET.search(p) and (l+'|'+p) not in man:parts[l+'|'+p]=parts.get(l+'|'+p,0)+K[k]
budget=g.remaining()-RESERVE
sel=[];tot=0
for k in sorted(nod,key=lambda k:-K[k])+sorted(parts,key=lambda k:-parts[k]):
    L=len(k.split('|',1)[1])
    if tot+L>budget or k in sel:continue
    sel.append(k);tot+=L
print(f'eksik {len(miss)} (sayısız {len(nod)}, eksik parça {len(parts)}); seçilen {len(sel)} = {tot} kr; bütçe {budget}')
if sys.argv[1]!='run':sys.exit()
errs=[]
with cf.ThreadPoolExecutor(4) as ex:
    for i,(k,st) in enumerate(ex.map(g.tts,sel)):
        if st not in('ok','skip'):errs.append((k,st))
        if len(errs)>20:break
man.update({k:g.fname(k) for k in sel if os.path.exists(os.path.join(g.ROOT,g.fname(k)))})
json.dump(man,open(man_p,'w'),ensure_ascii=False,separators=(',',':'))
print('bitti hata',len(errs),errs[:3],'manifest',len(man))
