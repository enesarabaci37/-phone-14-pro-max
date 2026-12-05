import pickle,os
from shapely.geometry import MultiPolygon
G=pickle.load(open('geo.pkl','rb'))
AD={'striped-heart':'Striped heart','wave-heart':'Wave heart','nested-hearts':'Nested hearts','double-hearts':'Double hearts','arrow-heart':'Arrow heart','love-script':'Love','xoxo':'XOXO','be-mine':'Be mine','you-and-me':'You & me','love-letter':'Love letter','heartbeat':'Heartbeat','three-hearts':'Three hearts'}
def d(g):
    s=''
    for p in g.geoms:
        for r in [p.exterior,*p.interiors]:
            c=list(r.coords);s+='M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in c[:-1])+'Z'
    return s
def dxf(g):
    L=['0','SECTION','2','ENTITIES']
    for p in g.geoms:
        for r in [p.exterior,*p.interiors]:
            L+=['0','POLYLINE','8','CUT','66','1','70','1']
            for x,y in list(r.coords)[:-1]:L+=['0','VERTEX','8','CUT','10',f'{x:.3f}','20',f'{100-y:.3f}']
            L+=['0','SEQEND']
    return '\n'.join(L+['0','ENDSEC','0','EOF'])+'\n'
os.makedirs('dosya',exist_ok=True)
for i,(k,g) in enumerate(G.items(),1):
    n=f'{i:02d}-{k}'
    open(f'dosya/{n}.svg','w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="100mm" viewBox="0 0 100 100"><path fill="#000000" fill-rule="evenodd" d="{d(g)}"/></svg>\n')
    open(f'dosya/{n}.dxf','w').write(dxf(g))
# önizleme sayfası 3x4
cells=''
for i,(k,g) in enumerate(G.items()):
    cx,cy=(i%4)*330+30,(i//4)*370+30
    cells+=f'<g transform="translate({cx} {cy}) scale(2.9)"><path fill="#1F5F61" fill-rule="evenodd" d="{d(g)}"/></g><text x="{cx+145}" y="{cy+330}" text-anchor="middle" font-family="Outfit,sans-serif" font-size="22" fill="#333">{i+1:02d} · {AD[k].replace("&","&amp;")}</text>'
open('onizleme.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1340" height="1140" viewBox="0 0 1340 1140"><rect width="1340" height="1140" fill="#F4F3F0"/>{cells}</svg>')
json=__import__('json');json.dump(AD,open('adlar.json','w'))
