import math,os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F='/tmp/claude-0/s/997245153526/scratchpad/font/'
BLK='#111111';WHT='#FFFFFF';ACC='#E0662B';GRY='#8A8A8A';OFF='#F4F3F0'
def text(fontf,s,size,ls=0):
    f=TTFont(F+fontf);gs=f.getGlyphSet();cm=f.getBestCmap();k=size/f['head'].unitsPerEm;hm=f['hmtx'];x=0;d='';bb=[1e9,1e9,-1e9,-1e9]
    for ch in s:
        g=cm[ord(ch)];sp=SVGPathPen(gs);gs[g].draw(TransformPen(sp,(k,0,0,-k,x,0)));d+=sp.getCommands()
        bp=BoundsPen(gs);gs[g].draw(bp)
        if bp.bounds:a,b,c,e=bp.bounds;bb=[min(bb[0],x+a*k),min(bb[1],-e*k),max(bb[2],x+c*k),max(bb[3],-b*k)]
        x+=hm[g][0]*k+ls*size
    return d,bb,x
R=44;BANDS=[(6,52),(57,65),(71,79),(86,94)]
def slab(y0,y1,n=60):
    L=[];Rr=[]
    for j in range(n+1):
        p0,p1=math.asin(max(-1,(y0-50)/R)),math.asin(min(1,(y1-50)/R));y=50+R*math.sin(p0+(p1-p0)*j/n);h=math.sqrt(max(0,R*R-(y-50)**2));L.append((50-h,y));Rr.append((50+h,y))
    pts=L+Rr[::-1];return 'M'+'L'.join(f'{x:.3f} {y:.3f}' for x,y in pts)+'Z'
MARK=''.join(f'<path d="{slab(a,b)}"/>' for a,b in BANDS)   # kutu 6..94
def mark(col,tx,ty,s): return f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.5f})" fill="{col}">{MARK}</g>'
def lockup(mc,c1,c2,H=100):
    s=H/88;ed,eb,ew=text('outfit700.woff2','enar',H*0.78,-0.02);sd,sb,_=text('outfit400.woff2','studio',H*0.78,-0.02)
    gap=H*0.28;tx=H+gap-eb[0];base=H/2+(eb[3]-eb[1])/2*0  # yazı x-yüksekliği ortası = işaret ortası
    xh=-eb[1]  # 'enar' yüksekliği (ascender yok: x-height)
    base=H/2+xh/2;sx=tx+ew+H*0.2
    body=mark(mc,-6*s,-6*s,s)+f'<path fill="{c1}" transform="translate({tx:.2f} {base:.2f})" d="{ed}"/><path fill="{c2}" transform="translate({sx:.2f} {base:.2f})" d="{sd}"/>'
    top=min(0,base+sb[1]);bot=max(H,base+sb[3]);W=sx+sb[2]
    return body,W,top,bot
def doc(body,W,top,bot,pad,bg=None,mm=None):
    PW,PH=W+2*pad,bot-top+2*pad;size=f'width="{mm:.2f}mm" height="{mm*PH/PW:.2f}mm"' if mm else f'width="{PW:.0f}" height="{PH:.0f}"'
    r=f'<rect width="{PW:.2f}" height="{PH:.2f}" fill="{bg}"/>' if bg else ''
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" {size} viewBox="0 0 {PW:.2f} {PH:.2f}">{r}<g transform="translate({pad} {pad-top:.2f})">{body}</g></svg>\n'
os.makedirs('out',exist_ok=True);w=lambda n,s:open('out/'+n,'w').write(s)
w('enar-logo-yatay.svg',doc(*lockup(BLK,BLK,GRY),20))
w('enar-logo-yatay-koyu.svg',doc(*lockup(WHT,WHT,'#BDBDBD'),30,BLK))
w('enar-logo-turuncu.svg',doc(*lockup(ACC,BLK,GRY),20))
w('enar-isaret.svg',f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 100 100">'+mark(BLK,0,0,1)+'</svg>\n')
w('enar-kesim-300mm.svg',doc(*lockup('#000','#000','#000'),8,mm=300))
w('enar-isaret-kesim-100mm.svg',f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="100mm" viewBox="2 2 96 96">'+mark('#000',0,0,1)+'</svg>\n')
# Etsy ikon: turuncu zemin, beyaz güneş
w('enar-etsy-ikon.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">'+f'<rect width="1000" height="1000" fill="{ACC}"/>'+mark(WHT,500-50*6.2,500-50*6.2,6.2)+'</svg>')
w('enar-etsy-ikon-siyah.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">'+f'<rect width="1000" height="1000" fill="{BLK}"/>'+mark(WHT,500-50*6.2,500-50*6.2,6.2)+'</svg>')
# kapak 3360x840
b,W,top,bot=lockup(BLK,BLK,GRY,H=230);td,tb,_=text('outfit400.woff2','Line art  ·  Cut files  ·  Digital designs',56,0.02)
big=mark(ACC,2700-50*9,420-50*9,9)
kp=(f'<svg xmlns="http://www.w3.org/2000/svg" width="3360" height="840" viewBox="0 0 3360 840"><rect width="3360" height="840" fill="{OFF}"/>{big}'
    f'<g transform="translate(300 {330-115:.1f})">{b}</g><path fill="#555" transform="translate({300-tb[0]:.1f} {600:.1f})" d="{td}"/></svg>')
w('enar-etsy-kapak.svg',kp);print('ok',W)
