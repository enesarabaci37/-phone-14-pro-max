// Pilot onizleme + ornek isimli uygulama gorselleri (yalnizca tanitim; kesim dosyalarinda isim YOK)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN001');
const OUT = path.join(U, '11-Quality-Control', 'pilot-onizleme'); fs.mkdirSync(OUT, { recursive: true });
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const css = `@font-face{font-family:GV;src:url(data:font/woff2;base64,${f64('greatvibes.woff2')})}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')})}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')})}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')})}
*{margin:0;box-sizing:border-box}body{width:var(--w);height:var(--h);overflow:hidden}`;
const d = ch => fs.readFileSync(path.join(U, '01-SVG', `EN001-Botanical-Split-Monogram-${ch}.svg`), 'utf8').match(/ d="([^"]+)"/)[1];
const mono = (ch, renk, isim, w) => `<svg viewBox="0 0 100 72" style="width:${w}px;display:block">
 <path fill="${renk}" fill-rule="evenodd" d="${d(ch)}"/>
 ${isim ? `<text class="isim" x="50" y="36" fill="${renk}" text-anchor="middle" dominant-baseline="central" style="font-family:GV;font-size:10.5px">${isim}</text>` : ''}</svg>`;
const fit = `for(const t of document.querySelectorAll('text.isim')){let s=10.5;while(s>4){t.style.fontSize=s+'px';const b=t.getBBox();if(b.width<=52&&b.height<=13.5)break;s-=0.25}}`;
const wood = `<svg width="100%" height="100%" style="position:absolute;inset:0"><filter id="w" x="0" y="0" width="100%" height="100%">
 <feTurbulence type="fractalNoise" baseFrequency="0.0018 0.045" numOctaves="4" seed="7"/>
 <feColorMatrix values="0 0 0 0 0.72  0 0 0 0 0.55  0 0 0 0 0.37  0 0 0 -1.1 1.05"/></filter>
 <rect width="100%" height="100%" fill="#c9a27a"/><rect width="100%" height="100%" filter="url(#w)" opacity=".55"/>
 <linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
 <rect width="100%" height="100%" fill="url(#v)"/></svg>`;
const sahneler = [
 ['EN001-Pilot-Onizleme-A-M-S', 3000, 1260, `<div style="background:#F4F3F0;width:100%;height:100%;padding:110px 120px;font-family:O4;color:#111">
  <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-family:O7;font-size:44px;letter-spacing:.5px">enar<span style="font-family:O4">studio</span></div>
  <div style="font-size:30px;color:#8A8A8A;letter-spacing:3px">EN-001 · BOTANICAL SPLIT MONOGRAM · PILOT A · M · S</div></div>
  <div style="display:flex;gap:90px;margin-top:120px">${['A','M','S'].map(c=>`<div>${mono(c,'#111111','',880)}<div style="text-align:center;margin-top:60px;font-size:30px;color:#8A8A8A;letter-spacing:4px">${c} · 100 × 72 mm · cut file</div></div>`).join('')}</div></div>`],
 ['EN001-Uygulama-A-Ahsap-Tabela', 2400, 1800, `<div style="position:relative;width:100%;height:100%;background:#6d5a48;display:flex;align-items:center;justify-content:center">
  <div style="position:relative;width:1900px;height:1380px;border-radius:14px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.35)">${wood}
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">${mono('A','#151515','Anderson',1450)}
  <div style="font-family:CG;font-size:50px;letter-spacing:12px;color:#151515;margin-top:40px">EST. 2026</div></div></div>
  <div style="position:absolute;bottom:28px;right:40px;font-family:O4;font-size:26px;color:rgba(255,255,255,.75)">Sample name · digital mockup · names are not included in the cut file</div></div>`],
 ['EN001-Uygulama-M-Siyah-Akrilik', 2400, 1800, `<div style="width:100%;height:100%;background:#d9d4cc;display:flex;align-items:center;justify-content:center;position:relative">
  <div style="width:1800px;height:1360px;border-radius:24px;background:linear-gradient(135deg,#1d1d1d,#0c0c0c 60%,#1a1a1a);box-shadow:0 30px 70px rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;justify-content:center">
  ${mono('M','#F4F3F0','Mitchell',1400)}<div style="font-family:CG;font-size:46px;letter-spacing:10px;color:#F4F3F0;margin-top:44px">06 · 14 · 2027</div></div>
  <div style="position:absolute;bottom:28px;right:40px;font-family:O4;font-size:26px;color:#555">Sample name · digital mockup · names are not included in the cut file</div></div>`],
 ['EN001-Uygulama-S-Petrol-Bej', 2400, 1800, `<div style="width:100%;height:100%;background:#E9DFD0;display:flex;align-items:center;justify-content:center;position:relative">
  <div style="width:1700px;height:1300px;background:#F6F1E8;box-shadow:0 22px 50px rgba(80,60,30,.22);border:28px solid #fff;display:flex;align-items:center;justify-content:center">
  ${mono('S','#1F5F61','Sullivan',1280)}</div>
  <div style="position:absolute;bottom:28px;right:40px;font-family:O4;font-size:26px;color:#7b6f60">Sample name · digital mockup · names are not included in the cut file</div></div>`],
];
(async () => {
  const b = await chromium.launch();
  for (const [ad, w, h, body] of sahneler) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<html><head><style>${css}</style></head><body style="--w:${w}px;--h:${h}px">${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.evaluate(fit);
    await p.screenshot({ path: path.join(OUT, ad + '.png') }); await p.close(); console.log(ad);
  }
  await b.close();
})();
