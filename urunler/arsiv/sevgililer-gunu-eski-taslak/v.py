import math,os,json
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box
from shapely.ops import unary_union
from shapely import affinity
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
F='/tmp/claude-0/s/997245153526/scratchpad/font/'
def heart(cx,cy,s,n=200):
    pts=[(cx+s*16*math.sin(t)**3/16,cy-s*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16) for t in [2*math.pi*i/n for i in range(n)]]
    return Polygon(pts).buffer(0)
def stroke(pts,w,cap=1): return LineString(pts).buffer(w/2,cap_style=cap,join_style=1,quad_segs=16)
def ring(poly,w): return poly.difference(poly.buffer(-w))
def quad(p0,p1,p2,n=12): return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(1,n+1)]]
def cubic(p0,p1,p2,p3,n=14): return [(((1-t)**3)*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0],((1-t)**3)*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(1,n+1)]]
def text(fontf,s,size,ls=0):
    f=TTFont(F+fontf);gs=f.getGlyphSet();cm=f.getBestCmap();k=size/f['head'].unitsPerEm;x=0;out=[]
    for ch in s:
        g=cm[ord(ch)];rp=RecordingPen();gs[g].draw(rp);rings=[];cur=[];last=None
        for op,a in rp.value:
            if op=='moveTo':cur=[a[0]];last=a[0]
            elif op=='lineTo':cur.append(a[0]);last=a[0]
            elif op=='qCurveTo':
                pts=list(a);on=last
                for i in range(len(pts)-1):
                    c=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                    cur+=quad(on,c,e);on=e
                last=pts[-1]
            elif op=='curveTo':cur+=cubic(last,a[0],a[1],a[2]);last=a[2]
            elif op in('closePath','endPath'):
                if len(cur)>2:
                    P=Polygon([(x+px*k,-py*k) for px,py in cur]);sa=sum(cur[i-1][0]*cur[i][1]-cur[i][0]*cur[i-1][1] for i in range(len(cur)));rings.append((sa<0,P.buffer(0)))
                cur=[]
        pos=unary_union([r for o,r in rings if o]);neg=unary_union([r for o,r in rings if not o])
        gp=pos.difference(neg) if pos.area>=neg.area else neg.difference(pos)
        out.append(gp);x+=f['hmtx'][g][0]*k+ls*size
    return unary_union(out)
def fit(g,w=90,h=90):
    x0,y0,x1,y1=g.bounds;s=min(w/(x1-x0),h/(y1-y0));g=affinity.scale(g,s,s,origin=(x0,y0));g=affinity.translate(g,-x0,-y0)
    x0,y0,x1,y1=g.bounds;return affinity.translate(g,(100-(x1-x0))/2,(100-(y1-y0))/2)
D={}
# 1 Şeritli kalp (logomuzla akraba)
h=heart(50,52,44);D['striped-heart']=h.difference(unary_union([box(0,y,100,y+4) for y in (56,67,77)]))
# 2 Dalgalı kalp
h=heart(50,52,44);inner=h.buffer(-4.5)
waves=unary_union([stroke([(x/10,y+3.2*math.sin(x/10/6)) for x in range(0,1001,5)],2.6) for y in range(22,95,9)]).intersection(inner.buffer(-2.2))
D['wave-heart']=unary_union([ring(h,3.2),waves])
# 3 İç içe kalpler
D['nested-hearts']=unary_union([ring(heart(50,52,44),3.6),ring(heart(50,54,31),3.6),ring(heart(50,56,18),3.6),heart(50,57.5,7)])
# 4 İki kalp
a=ring(heart(38,48,30),4.2);b=ring(heart(62,56,30),4.2)
D['double-hearts']=unary_union([a,b])
# 5 Oklu kalp
h=heart(50,50,36);shaft=stroke([(8,78),(92,22)],3.2,cap=2)
head=Polygon([(92,22),(80,22),(84,30)]).buffer(0);head=Polygon([(94,20),(80,23),(91,34)])
fl=unary_union([stroke([(8+i*4,78-i*2.67),(8+i*4-6,78-i*2.67-2)],2.2) for i in range(3)]+[stroke([(8+i*4,78-i*2.67),(8+i*4-2,78-i*2.67+6)],2.2) for i in range(3)])
gap=stroke([(8,78),(92,22)],8.2,cap=2).intersection(h)
D['arrow-heart']=unary_union([h.difference(gap),shaft,head,fl])
# 6 love
t=text('pacifico.woff2','love',60);x0,y0,x1,y1=t.bounds
D['love-script']=unary_union([t,heart(x1+9,y0+12,9)])
# 7 XOXO
D['xoxo']=text('outfit700.woff2','XOXO',60,0.04)
# 8 Be mine
t=text('pacifico.woff2','Be mine',48);x0,y0,x1,y1=t.bounds
D['be-mine']=unary_union([t,heart((x0+x1)/2,y1+12,10)])
# 9 You & me
t1=text('pacifico.woff2','You',44);t2=text('outfit700.woff2','&',40);t3=text('pacifico.woff2','me',44)
b1=t1.bounds;t2=affinity.translate(t2,b1[2]+6,0);b2=t2.bounds;t3=affinity.translate(t3,b2[2]+6,0)
D['you-and-me']=unary_union([t1,t2,t3])
# 10 Kalpli zarf
env=box(10,24,90,80);flap=stroke([(13,28),(50,56),(87,28)],3.2)
D['love-letter']=unary_union([ring(env,3.4),flap,heart(50,60,12)])
# 11 Kalp atışı
ecg=[(4,58),(30,58),(36,46),(42,70),(48,30),(54,64),(58,58),(64,58)]
h=ring(heart(78,52,20),3.0)
D['heartbeat']=unary_union([stroke(ecg,3.0),h])
# 12 Kalp üçlüsü
D['three-hearts']=unary_union([heart(32,60,22),ring(heart(62,42,18),3.4),heart(78,74,10)])
out={};os.makedirs('out',exist_ok=True)
for k,g in D.items():
    g=fit(g)
    if g.geom_type=='Polygon':g=MultiPolygon([g])
    thin=g.area-g.buffer(-0.5).buffer(0.5).area   # 1 mm'den ince kısımlar
    out[k]=(g,thin)
    print(f'{k:16s} parça={len(g.geoms):3d} ince_alan={thin:6.2f} mm²')
import pickle;pickle.dump({k:v[0] for k,v in out.items()},open('geo.pkl','wb'))
