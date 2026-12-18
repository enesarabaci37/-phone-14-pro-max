import json,re,sys,os,time,urllib.request,concurrent.futures as cf
BASE='/tmp/claude-0/s/067835217439/scratchpad/vo/'
VOICE='Xen0soH4tcGo78ododZU'
ONES=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'];TENS=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan']
def card(n):
    n=int(n)
    if n==0:return 'sıfır'
    if n==100:return 'yüz'
    return ' '.join(w for w in [TENS[n//10],ONES[n%10]] if w)
ORDS={'bir':'birinci','iki':'ikinci','üç':'üçüncü','dört':'dördüncü','beş':'beşinci','altı':'altıncı','yedi':'yedinci','sekiz':'sekizinci','dokuz':'dokuzuncu','on':'onuncu','yirmi':'yirminci','otuz':'otuzuncu','kırk':'kırkıncı','elli':'ellinci','altmış':'altmışıncı','yetmiş':'yetmişinci','seksen':'sekseninci','doksan':'doksanıncı','yüz':'yüzüncü'}
def ordn(n):
    w=card(n).split(' ');w[-1]=ORDS[w[-1]];return ' '.join(w)
def speakable(t):
    t=re.sub(r'(\d+)-(\d+)\.\s*soru',lambda m:f'{card(m.group(1))} ile {card(m.group(2))} arasındaki soru',t)
    t=re.sub(r"(\d+)\.(?=\s+[a-zçğıöşü])",lambda m:ordn(m.group(1)),t)
    t=re.sub(r"(\d+)'",lambda m:card(m.group(1)),t)
    t=re.sub(r'\d+',lambda m:card(m.group(0)),t)
    t=t.replace(' + ',' artı ').replace(' = ',' eşittir ').replace(' − ',' eksi ')
    up=lambda c:{'i':'İ','ı':'I'}.get(c,c.upper())
    t=re.sub(r'(^|[.!?:]\s+)([a-zçğıöşü])',lambda m:m.group(1)+up(m.group(2)),t)
    return t
def gen(item):
    k,t=item['k'],item['t'];out=BASE+'out/'+k+'.mp3'
    if os.path.exists(out) and os.path.getsize(out)>2000:return k,'skip'
    body=json.dumps({'text':speakable(t),'model_id':'eleven_multilingual_v2','language_code':'tr',
      'voice_settings':{'stability':0.5,'similarity_boost':0.8,'style':0.25,'use_speaker_boost':True,'speed':0.95}}).encode()
    for a in range(4):
        try:
            req=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_64',data=body,method='POST',headers={'xi-api-key':'dummy','Content-Type':'application/json'})
            with urllib.request.urlopen(req,timeout=120) as r:data=r.read()
            open(out,'wb').write(data);return k,'ok'
        except urllib.error.HTTPError as e:
            msg=e.read()[:300]
            if e.code in (429,500,502,503):time.sleep(3*(a+1));continue
            return k,f'ERR {e.code} {msg}'
        except Exception as e:time.sleep(3*(a+1));err=str(e)
    return k,'ERR retries'
if __name__=='__main__':
    L=json.load(open(BASE+'catalog.json'))
    if len(sys.argv)>1 and sys.argv[1]=='one':
        L=L[:1];print(speakable(L[0]['t']))
    if len(sys.argv)>1 and sys.argv[1]=='show':
        for x in L:
            s=speakable(x['t'])
            if s!=x['t']:print(s)
        sys.exit()
    with cf.ThreadPoolExecutor(4) as ex:
        res=list(ex.map(gen,L))
    bad=[r for r in res if not r[1] in('ok','skip')]
    print('done',len(res),'bad',len(bad));[print(b) for b in bad[:10]]
