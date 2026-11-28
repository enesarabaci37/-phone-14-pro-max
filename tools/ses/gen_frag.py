#!/usr/bin/env python3
"""Sayılı cümleler için parça kayıtları: sayılar (ekli hâlleri dahil) ve en sık kalıplar. Kalan hakka göre seçer.
Kullanım: python3 gen_frag.py plan | run"""
import json, re, sys, os, concurrent.futures as cf
from collections import Counter
import gen_audio as g
MARGIN=1200
K={}
for f in ['keys_main_a.json','keys_main_b.json','keys_w_a.json','keys_w_b.json']:
    for k,c in json.load(open(os.path.join(g.SP,f))):K[k]=K.get(k,0)+c
man_p=os.path.join(g.ROOT,'manifest.json');man=json.load(open(man_p))
NUM=re.compile(r"(\d+(?:'[a-zçğıöşüâîû]+)?)",re.I)
LET=re.compile(r'[0-9A-Za-zÇĞİÖŞÜçğıöşüâîû]')
nums=Counter();chunks=Counter();need={}
for k,c in K.items():
    l,t=k.split('|',1)
    if not re.search(r'\d',t) or k in man:continue
    parts=[p.strip() for p in NUM.split(t)];req=[]
    for i,p in enumerate(parts):
        if not p or not LET.search(p):continue
        key=l+'|'+p
        (nums if i%2 else chunks)[key]+=c;req.append(key)
    need[k]=req
rem=g.remaining()-MARGIN
sel=[k for k in nums if k not in man]
tot=sum(len(k.split('|',1)[1]) for k in sel)
for k,_ in chunks.most_common():
    if k in man:continue
    L=len(k.split('|',1)[1])
    if tot+L>rem:continue
    sel.append(k);tot+=L
have=set(man)|set(sel)
cov=sum(1 for k,req in need.items() if all(r in have for r in req))
print(f'kalan {rem+MARGIN}; sayı {len(nums)}, kalıp {len(chunks)}; seçilen {len(sel)} parça {tot} kr; kaydı olmayan {len(need)} sayılı cümlenin {cov} tanesi parçalarla okunabilecek')
if sys.argv[1]!='run':sys.exit()
ok=0;errs=[]
with cf.ThreadPoolExecutor(4) as ex:
    for i,(k,st) in enumerate(ex.map(g.tts,sel)):
        if st in('ok','skip'):ok+=1
        else:errs.append((k,st))
        if i%100==0:print(i,len(sel),st,flush=True)
        if len(errs)>20:print('çok hata',errs[:3]);break
man.update({k:g.fname(k) for k in sel if os.path.exists(os.path.join(g.ROOT,g.fname(k)))})
json.dump(man,open(man_p,'w'),ensure_ascii=False,separators=(',',':'))
print('bitti',ok,'hata',len(errs),errs[:3],'manifest',len(man))
