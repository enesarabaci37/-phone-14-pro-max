#!/usr/bin/env python3
"""Toplanan cümleleri seçip ElevenLabs ile seslendirir; ses/k/xx/<hash>.mp3 ve ses/manifest.json yazar.
Kullanım: python3 gen_audio.py plan     -> seçimi ve karakter toplamını gösterir
          python3 gen_audio.py run      -> üretir (kaldığı yerden devam eder)"""
import json, re, sys, os, hashlib, time, urllib.request, urllib.error, concurrent.futures as cf
SP='/tmp/claude-0/-home-user/d5f36704-6746-5dca-bb1e-252291f3eef4/scratchpad'
ROOT='/home/user/ders-bahcesi/ses'
VOICE={'tr':'oPC5I9GKjMReiaM29gjY',   # Gökçe Deniz
       'en':'cgSgspJ2msm6clMCkdW9'}   # Jessica (Amerikan İngilizcesi)
SPEED={'tr':0.95,'en':0.9}
MARGIN=18000

def load(name):
    p=os.path.join(SP,name)
    return dict(json.load(open(p))) if os.path.exists(p) else {}

def plan(budget):
    ma,mb,wa,wb=load('keys_main_a.json'),load('keys_main_b.json'),load('keys_w_a.json'),load('keys_w_b.json')
    allk=set(ma)|set(mb)|set(wa)|set(wb)
    dig=lambda k:bool(re.search(r'\d',k))
    chosen=[k for k in allk if not dig(k)]
    cnt=lambda k:ma.get(k,0)+mb.get(k,0)+wa.get(k,0)+wb.get(k,0)
    rep=[k for k in allk if dig(k) and ((k in ma and k in mb) or (k in wa and k in wb))]
    rep.sort(key=lambda k:(-cnt(k),len(k)))
    c=lambda ks:sum(len(k.split('|',1)[1]) for k in ks)
    base=c(chosen);extra=[];tot=base
    for k in rep:
        L=len(k.split('|',1)[1])
        if tot+L>budget:continue
        extra.append(k);tot+=L
    return chosen,extra,base,tot,rep

def fname(k):
    h=hashlib.sha1(k.encode('utf-8')).hexdigest()[:16]
    return f'k/{h[:2]}/{h}.mp3'

def tts(k):
    lang,text=k.split('|',1)
    out=os.path.join(ROOT,fname(k))
    if os.path.exists(out) and os.path.getsize(out)>500:return k,'skip'
    body=json.dumps({'text':text,'model_id':'eleven_multilingual_v2','language_code':lang,
        'voice_settings':{'stability':0.55,'similarity_boost':0.75,'style':0.15,'use_speaker_boost':True,'speed':SPEED[lang]}}).encode()
    url=f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[lang]}?output_format=mp3_44100_64'
    for attempt in range(6):
        req=urllib.request.Request(url,data=body,headers={'xi-api-key':os.environ.get('ELEVEN_KEY','dummy'),'Content-Type':'application/json','Accept':'audio/mpeg'})
        try:
            with urllib.request.urlopen(req,timeout=90) as r:data=r.read()
            os.makedirs(os.path.dirname(out),exist_ok=True)
            with open(out,'wb') as f:f.write(data)
            return k,'ok'
        except urllib.error.HTTPError as e:
            msg=e.read()[:200].decode('utf-8','ignore')
            if e.code in (429,500,502,503):time.sleep(3*(attempt+1));continue
            return k,f'ERR {e.code} {msg}'
        except Exception as e:
            time.sleep(3*(attempt+1))
    return k,'ERR retries'

def remaining():
    req=urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription',headers={'xi-api-key':os.environ.get('ELEVEN_KEY','dummy')})
    d=json.load(urllib.request.urlopen(req))
    return d['character_limit']-d['character_count']

if __name__=='__main__':
    mode=sys.argv[1]
    rem=remaining()
    # zaten üretilmiş dosyaların karakterleri bütçeden düşülmüş olarak sayılmaz; plan bütün seçimi kapsar
    done_chars=0
    man_p=os.path.join(ROOT,'manifest.json')
    old=json.load(open(man_p)) if os.path.exists(man_p) else {}
    chosen,extra,base,tot,rep=plan(rem-MARGIN+sum(len(k.split('|',1)[1]) for k in old))
    sel=chosen+extra
    todo=[k for k in sel if not (os.path.exists(os.path.join(ROOT,fname(k))))]
    print(f'kalan hak {rem}; sayısız {len(chosen)} ({base} kr); sayılı tekrar eden {len(rep)}, seçilen {len(extra)}; toplam {len(sel)} cümle {tot} kr; üretilecek {len(todo)} ({sum(len(k.split("|",1)[1]) for k in todo)} kr)')
    if mode!='run':sys.exit()
    ok=0;errs=[]
    with cf.ThreadPoolExecutor(4) as ex:
        for i,(k,st) in enumerate(ex.map(tts,todo)):
            if st in('ok','skip'):ok+=1
            else:errs.append((k,st))
            if i%100==0:print(i,len(todo),st,flush=True)
            if len(errs)>20:print('çok hata',errs[:3]);break
    man={k:fname(k) for k in sel if os.path.exists(os.path.join(ROOT,fname(k)))}
    man.update({k:v for k,v in old.items() if os.path.exists(os.path.join(ROOT,v))})
    json.dump(man,open(man_p,'w'),ensure_ascii=False,separators=(',',':'))
    print('bitti',ok,'hata',len(errs),errs[:3],'manifest',len(man))
