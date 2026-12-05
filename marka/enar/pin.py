exec(open('marka.py').read().split("os.makedirs")[0])
W,H=1920,1080
b,lw,top,bot=lockup(ACC,BLK,GRY,H=150)
td,tb,tw=text('outfit400.woff2','Line art  ·  SVG cut files  ·  Digital designs',40,0.02)
big=mark(ACC,1480-50*6.4,540-50*6.4,6.4)
x0=170;ly=540-115
svg=(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{OFF}"/>{big}'
     f'<g transform="translate({x0} {ly})">{b}</g><path fill="#555" transform="translate({x0-tb[0]:.1f} {ly+150+95:.1f})" d="{td}"/></svg>')
open('out/enar-pinterest-kapak.svg','w').write(svg)
