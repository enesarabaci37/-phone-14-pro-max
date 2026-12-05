import math,json,os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F='/tmp/claude-0/s/997245153526/scratchpad/font/'
NAVY='#14213D';AMB='#C98A1B';PAPER='#F4F2EC'
def text(fontf,s,size,ls,x0,base):
    f=TTFont(F+fontf);gs=f.getGlyphSet();cm=f.getBestCmap();upm=f['head'].unitsPerEm;k=size/upm
    hm=f['hmtx'];x=x0;d='';bb=[1e9,1e9,-1e9,-1e9]
    for ch in s:
        g=cm[ord(ch)];sp=SVGPathPen(gs);tp=TransformPen(sp,(k,0,0,-k,x,base));gs[g].draw(tp);d+=sp.getCommands()
        bp=BoundsPen(gs);gs[g].draw(bp)
        if bp.bounds:
            a,b,c,e=bp.bounds;bb=[min(bb[0],x+a*k),min(bb[1],base-e*k),max(bb[2],x+c*k),max(bb[3],base-b*k)]
        x+=hm[g][0]*k+ls*size
    return d,bb
def arcband(cx,cy,r,w,n=48):
    o,i=r+w/2,r-w/2;pts=[]
    for j in range(n+1):
        a=math.pi+math.pi*j/n;pts.append((cx+o*math.cos(a),cy+o*math.sin(a)))
    for j in range(1,12):  # sağ uç yuvarlak
        a=math.pi*j/12;pts.append((cx+r+w/2*math.cos(a),cy+w/2*math.sin(a)))
    for j in range(n+1):
        a=2*math.pi-math.pi*j/n;pts.append((cx+i*math.cos(a),cy+i*math.sin(a)))
    for j in range(1,12):
        a=math.pi*j/12;pts.append((cx-r+w/2*math.cos(a),cy+w/2*math.sin(a)))
    return 'M'+'L'.join(f'{x:.3f} {y:.3f}' for x,y in pts)+'Z'
def line(x0,x1,y,w):
    pts=[(x0,y-w/2),(x1,y-w/2)]+[(x1+w/2*math.sin(math.pi*j/12),y-w/2*math.cos(math.pi*j/12)) for j in range(1,12)]+[(x1,y+w/2),(x0,y+w/2)]+[(x0-w/2*math.sin(math.pi*j/12),y+w/2*math.cos(math.pi*j/12)) for j in range(1,12)]
    return 'M'+'L'.join(f'{x:.3f} {y:.3f}' for x,y in pts)+'Z'
def isaret(ox=0,oy=0,s=1):
    W=5;sh=lambda d:d
    ds=[arcband(50,76,38,W),arcband(50,76,27,W),arcband(50,76,16,W),line(8,92,88,W)]
    return ds  # birim kutu: x 5.5..94.5, y 35.5..90.5
MB=(5.5,35.5,94.5,90.5)
def g(ds,col,tx,ty,s):return f'<g transform="translate({tx:.3f} {ty:.3f}) scale({s:.5f})" fill="{col}">'+''.join(f'<path d="{d}"/>' for d in ds)+'</g>'
def yatay(mcol,tcol,H=100):
    # işaret yüksekliği H; yazı bloğu dikey ortalı
    s=H/(MB[3]-MB[1]);mw=(MB[2]-MB[0])*s
    fs=H*1.05;wd,wb=text('outfit.woff2','velora',fs,-0.01,0,0)
    sd,sb=text('inter.woff2','STUDIO',fs*0.17,0.34,0,0)
    gap=H*0.12;bh=(wb[3]-wb[1])+gap+(sb[3]-sb[1]);top=(H-bh)/2
    tx=mw+H*0.42-wb[0];by=top-wb[1]
    sy=by+(wb[3])+gap-sb[1];sx=tx+wb[0]-sb[0]+fs*0.03
    W=tx+wb[2];body=g(isaret(),mcol,-MB[0]*s,-MB[1]*s,s)+f'<path fill="{tcol}" transform="translate({tx:.3f} {by:.3f})" d="{wd}"/><path fill="{tcol}" transform="translate({sx:.3f} {sy:.3f})" d="{sd}"/>'
    return body,W,H
def dikey(mcol,tcol,H=100):
    s=H/(MB[3]-MB[1]);mw=(MB[2]-MB[0])*s
    fs=H*0.95;wd,wb=text('outfit.woff2','velora',fs,-0.01,0,0);ww=wb[2]-wb[0]
    sd,sb=text('inter.woff2','STUDIO',fs*0.2,0.34,0,0);sw=sb[2]-sb[0]-fs*0.2*0.34
    W=max(mw,ww,sw);gap=H*0.28
    mx=(W-mw)/2;by=H+gap-wb[1];sy=by+wb[3]+H*0.14-sb[1]
    body=g(isaret(),mcol,mx-MB[0]*s,-MB[1]*s,s)+f'<path fill="{tcol}" transform="translate({(W-ww)/2-wb[0]:.3f} {by:.3f})" d="{wd}"/><path fill="{tcol}" transform="translate({(W-sw)/2-sb[0]:.3f} {sy:.3f})" d="{sd}"/>'
    return body,W,sy+sb[3]
def svgdoc(body,W,H,pad,bg=None,mm=None):
    PW,PH=W+2*pad,H+2*pad
    size=f'width="{mm:.2f}mm" height="{mm*PH/PW:.2f}mm"' if mm else f'width="{PW:.0f}" height="{PH:.0f}"'
    r=f'<rect width="{PW:.3f}" height="{PH:.3f}" fill="{bg}"/>' if bg else ''
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" {size} viewBox="0 0 {PW:.3f} {PH:.3f}">{r}<g transform="translate({pad} {pad})">{body}</g></svg>\n'
os.makedirs('out',exist_ok=True)
w=lambda n,s:open('out/'+n,'w').write(s)
# vektör logolar (renkli)
b,W,H=yatay(AMB,NAVY);w('velora-logo-yatay.svg',svgdoc(b,W,H,20))
b,W,H=yatay(PAPER,PAPER);w('velora-logo-yatay-koyu.svg',svgdoc(b,W,H,30,NAVY))
b,W,H=dikey(AMB,NAVY);w('velora-logo-dikey.svg',svgdoc(b,W,H,20))
# kesim dosyası: tek renk siyah, 300 mm genişlik, beyaz zemin yok
b,W,H=yatay('#000000','#000000');w('velora-kesim-300mm.svg',svgdoc(b,W,H,8,mm=300))
json.dump({'yatay':[W,H]},open('out/olcu.json','w'))
# etsy ikon 1000x1000
mk=isaret();s=520/89;wd,wb=text('outfit.woff2','velora',170,-0.01,0,0);th=wb[3]-wb[1];top=(1000-(55*s+70+th))/2
ik=f'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="{NAVY}"/>'+g(mk,AMB,500-50*s,top-35.5*s,s)
ik+=f'<path fill="{PAPER}" transform="translate({500-(wb[0]+wb[2])/2:.2f} {top+55*s+70-wb[1]:.2f})" d="{wd}"/></svg>'
w('velora-etsy-ikon.svg',ik)
ik2=f'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="{NAVY}"/>'+g(mk,AMB,500-50*(680/89),500-63*(680/89),680/89)+'</svg>'
w('velora-etsy-ikon-sade.svg',ik2)
# kapak 3360x840
b,W,H=yatay(AMB,NAVY,H=250)
arcs=''.join(f'<path d="M{2600-r} 1000 A{r} {r} 0 0 1 {2600+r} 1000" fill="none" stroke="{AMB}" stroke-opacity="0.18" stroke-width="22" stroke-linecap="round"/>' for r in range(160,1100,110))
td,tb=text('inter.woff2','Line art · Cut files · Digital designs',58,0.02,0,0)
kp=(f'<svg xmlns="http://www.w3.org/2000/svg" width="3360" height="840" viewBox="0 0 3360 840"><rect width="3360" height="840" fill="{PAPER}"/>{arcs}'
    f'<g transform="translate(300 {420-H/2-50:.1f})">{b}</g><path fill="{NAVY}" fill-opacity="0.75" transform="translate({300-tb[0]:.1f} {420+H/2+80:.1f})" d="{td}"/></svg>')
w('velora-etsy-kapak.svg',kp)
print('ok',W,H)
