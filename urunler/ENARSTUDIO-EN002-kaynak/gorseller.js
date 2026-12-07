// EN-002 Etsy ilan gorselleri (3000x2400). Tum tasarimlar teslim edilen SVG dosyalarindan cizilir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN002');
const OUT = path.join(U, 'Etsy', '1-Kapak-Gorselleri'); fs.mkdirSync(OUT, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const ANLAM = JSON.parse(fs.readFileSync(path.join(K, 'anlam.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const css = `@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant600-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
*{margin:0;box-sizing:border-box}body{width:3000px;height:2400px;overflow:hidden;font-family:O4;color:#3A2A22}
.h1{font-family:O7;letter-spacing:2px}.cg{font-family:CG;font-weight:600}.tag{display:inline-block;padding:18px 34px;border-radius:60px;font-family:O7;font-size:40px;letter-spacing:3px}
.foot{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:34px;letter-spacing:6px;opacity:.7}`;
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const art = (m, renk, kW, kH, extra = '') => {
  const k = Math.min(kW / m.w, kH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${extra}"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
const M = no => META.find(m => m.no === no);
const RED = '#A63A2B', NAVY = '#23365C', SAF = '#D69A2D', TEAL = '#2F6F6A', CREAM = '#F2E6CF', BROWN = '#3A2A22', LIGHT = '#FAF4E8';
const PAL = [RED, NAVY, SAF, TEAL];
const marka = (renk = BROWN) => `<div style="font-family:O7;font-size:44px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
// kilim kenar seridi (ust/alt dekor)
const serit = (renk, y) => `<svg style="position:absolute;left:0;${y}:0" width="3000" height="60" viewBox="0 0 3000 60">${Array.from({ length: 50 }, (_, i) =>
  `<path fill="${PAL[i % 4]}" d="M${i * 60} 30 L${i * 60 + 30} 0 L${i * 60 + 60} 30 L${i * 60 + 30} 60Z"/>`).join('')}</svg>`;
const grid = (renkler, kol, hucre, gap, etiket, fs_ = 38) => `<div style="display:grid;grid-template-columns:repeat(${kol},${hucre}px);gap:${gap}px;justify-content:center">
 ${META.map((m, i) => `<div style="display:flex;flex-direction:column;align-items:center">
 <div style="height:${hucre}px;display:flex;align-items:center;justify-content:center">${art(m, renkler[i % renkler.length], hucre * .86, hucre * .86)}</div>
 ${etiket ? `<div style="font-size:${fs_}px;margin-top:20px;letter-spacing:1px;text-align:center"><b style="font-family:O7">${m.no}</b> · ${m.baslik}</div>` : ''}</div>`).join('')}</div>`;

const sahne = {
'01-Cover': `<div style="width:100%;height:100%;background:${CREAM};position:relative;padding:130px 150px">${serit(0, 'top')}${serit(0, 'bottom')}
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div class="tag" style="background:${RED};color:#fff">INSTANT DOWNLOAD</div></div>
  <div style="text-align:center;margin-top:10px"><div class="cg" style="font-size:210px;color:${RED};line-height:1">Kilim Motifs</div>
  <div class="h1" style="font-size:80px;margin-top:16px">12 ANATOLIAN SYMBOL SVG CUT FILES</div></div>
  <div style="margin-top:70px">${grid(PAL, 4, 430, 90, false)}</div>
  <div style="position:absolute;bottom:130px;left:0;right:0;display:flex;gap:28px;justify-content:center">
  ${['SVG', 'DXF', 'EPS', 'PDF', 'PNG'].map(f => `<div class="tag" style="background:#fff;color:${BROWN}">${f}</div>`).join('')}
  <div class="tag" style="background:${NAVY};color:#fff">CRICUT · SILHOUETTE · LASER</div></div></div>`,
'02-Whats-Included': `<div style="width:100%;height:100%;background:${LIGHT};padding:110px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div style="font-size:40px;letter-spacing:6px">WHAT'S INCLUDED</div></div>
  <div class="h1" style="font-size:80px;text-align:center;margin:40px 0 60px">12 DESIGNS · 5 FORMATS EACH · 60 FILES</div>
  ${grid([RED], 4, 400, 90, true, 36)}</div>`,
'03-Symbol-Meanings': `<div style="width:100%;height:100%;background:${NAVY};color:${CREAM};padding:110px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka(CREAM)}<div style="font-size:40px;letter-spacing:6px">THE STORY BEHIND EACH SYMBOL</div></div>
  <div class="cg" style="font-size:140px;text-align:center;margin:20px 0 70px;color:${SAF}">What the Motifs Mean</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:150px 80px">
  ${META.map(m => `<div style="display:flex;align-items:center;gap:40px"><div style="width:270px;height:270px;flex:none;display:flex;align-items:center;justify-content:center">${art(m, CREAM, 260, 260)}</div>
   <div><div style="font-family:O7;font-size:48px;line-height:1.15">${m.baslik}</div><div style="font-size:42px;margin-top:12px;opacity:.85;line-height:1.25">${ANLAM[m.no]}</div></div></div>`).join('')}</div>
  <div class="foot">TRADITIONAL MEANINGS · INTERPRETATIONS VARY BY REGION</div></div>`,
'04-Wall-Decal-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(#E9DDCB 0 82%,#C9B59A 82% 100%);position:relative">
  <div style="position:absolute;left:0;right:0;top:1968px;height:22px;background:#B59D7F"></div>
  <div style="position:absolute;left:170px;top:240px">${art(M('05'), TEAL, 1000, 1360)}</div>
  <div style="position:absolute;left:1260px;top:220px">${art(M('12'), RED, 860, 860)}</div>
  <div style="position:absolute;left:1270px;top:1250px;display:flex;gap:100px">${art(M('01'), NAVY, 380, 380)}${art(M('08'), SAF, 380, 380)}</div>
  <div style="position:absolute;left:2230px;top:260px">${art(M('04'), RED, 640, 1600)}</div>
  <div class="foot">DIGITAL MOCKUP · VINYL WALL DECALS · DESIGNS 05, 12, 01, 08, 04</div></div>`,
'05-Mug-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(#EFE6D8 0 72%,#D8C7AE 72% 100%);position:relative;display:flex;align-items:center;justify-content:center">
  <div style="position:absolute;left:50%;top:1730px;transform:translateX(-50%);width:1500px;height:120px;border-radius:50%;background:radial-gradient(rgba(60,40,20,.28),rgba(60,40,20,0) 70%)"></div>
  <div style="position:relative;width:1250px;height:1400px;margin-left:-180px">
   <div style="position:absolute;right:-330px;top:280px;width:470px;height:640px;border:95px solid #f2f0ed;border-left:none;border-radius:0 320px 320px 0;box-shadow:inset -12px 0 18px rgba(0,0,0,.08),12px 10px 20px rgba(0,0,0,.08)"></div>
   <div style="position:absolute;inset:0;border-radius:10px 10px 60px 60px;background:linear-gradient(90deg,#d8d6d2 0%,#f7f6f4 18%,#ffffff 42%,#f3f2ef 70%,#d2d0cc 100%);box-shadow:0 30px 60px rgba(60,30,20,.18)"></div>
   <div style="position:absolute;left:0;right:0;top:-30px;height:70px;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,#cfccc7 0 55%,#f6f5f2 58%);box-shadow:0 2px 0 #e4e2de"></div>
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;mix-blend-mode:multiply">${art(M('01'), NAVY, 760, 760)}</div>
  </div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 01 EVIL EYE IN NAVY VINYL</div></div>`,
'06-Coasters-Mockup': `<div style="width:100%;height:100%;background:#E7DED2;position:relative">
  ${[['02', 520, 560], ['03', 1500, 470], ['09', 2480, 600], ['07', 1010, 1450], ['11', 1990, 1480]].map(([no, x, y]) =>
   `<div style="position:absolute;left:${x - 400}px;top:${y - 400}px;width:800px;height:800px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#E2B98A,#C9935E 60%,#B17C4B);box-shadow:0 22px 40px rgba(70,40,20,.28),inset 0 0 0 14px rgba(120,70,30,.18);display:flex;align-items:center;justify-content:center">${art(M(no), '#4A2C1A', 500, 500, 'opacity:.92')}</div>`).join('')}
  <div class="foot">DIGITAL MOCKUP · LASER ENGRAVED WOOD COASTERS · DESIGNS 02, 03, 09, 07, 11</div></div>`,
'07-Formats-And-Quality': `<div style="width:100%;height:100%;background:${LIGHT};padding:130px 160px;position:relative;display:flex;gap:120px">
  <div style="width:1250px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:40px">${art(M('12'), NAVY, 1050, 1050)}</div>
  <div style="flex:1;padding-top:40px">${marka()}
   <div class="h1" style="font-size:86px;margin:70px 0 60px;line-height:1.1">CUT-READY<br>VECTOR FILES</div>
   ${[['SVG', 'Cricut Design Space, Silhouette (Designer+), Inkscape, Illustrator'], ['DXF', 'Silhouette Studio basic edition, CAD and laser software'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign-making and laser software'], ['PNG', 'transparent background, 3000 px long side']].map(([a, b]) =>
    `<div style="margin-bottom:46px"><div class="h1" style="font-size:52px;color:${RED}">${a}</div><div style="font-size:40px;margin-top:8px;line-height:1.35">${b}</div></div>`).join('')}
   <div style="font-size:40px;line-height:1.6;margin-top:70px;border-top:3px solid #e2d6ca;padding-top:50px">· One color, single compound path<br>· Closed paths, no overlaps, no stray nodes<br>· Bold 5 to 8 mm lines at 100 mm, easy to weed<br>· Each design 100 mm wide, scale freely</div></div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3000, height: 2400 } });
  for (const [ad, body] of Object.entries(sahne)) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN002-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
