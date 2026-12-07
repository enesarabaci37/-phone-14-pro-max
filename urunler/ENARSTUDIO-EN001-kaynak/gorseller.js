// EN-001 Etsy ilan gorselleri (3000x2400). Tum tasarimlar teslim edilen SVG dosyalarindan cizilir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN001');
const OUT = path.join(U, 'Etsy', '1-Kapak-Gorselleri'); fs.mkdirSync(OUT, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const css = `@font-face{font-family:GV;src:url(data:font/woff2;base64,${f64('greatvibes.woff2')})}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')})}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')})}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')})}
*{margin:0;box-sizing:border-box}body{width:3000px;height:2400px;overflow:hidden;font-family:O4;color:#3A1F24}
.h1{font-family:O7;letter-spacing:2px}.gv{font-family:GV}.tag{display:inline-block;padding:18px 34px;border-radius:60px;font-family:O7;font-size:40px;letter-spacing:3px}
.foot{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:34px;letter-spacing:6px;opacity:.7}`;
const svgOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8');
const dOf = m => svgOf(m).match(/ d="([^"]+)"/)[1];
// tasarimi kutuya sigdir (kutu px), renk
const art = (m, renk, kutuW, kutuH, extra = '') => {
  const k = Math.min(kutuW / m.w, kutuH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${extra}"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
const M = no => META.find(m => m.no === no);
const RED = '#C2303A', PINK = '#E79AA4', BLUSH = '#F8E8E4', CREAM = '#F7F1EA', DEEP = '#3A1F24', GOLD = '#B8894A';
const marka = (renk = DEEP) => `<div style="font-family:O7;font-size:44px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
const grid = (renkler, hucre, gap, etiket) => `<div style="display:grid;grid-template-columns:repeat(4,${hucre}px);gap:${gap}px;justify-content:center">
 ${META.map((m, i) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:${hucre + (etiket ? 80 : 0)}px">
 <div style="height:${hucre}px;display:flex;align-items:center;justify-content:center">${art(m, renkler[i % renkler.length], hucre * .86, hucre * .86)}</div>
 ${etiket ? `<div style="font-size:38px;margin-top:22px;letter-spacing:1px"><b style="font-family:O7">${m.no}</b> · ${m.baslik.replace('&', '&amp;')}</div>` : ''}</div>`).join('')}</div>`;

const sahne = {
'01-Cover': `<div style="width:100%;height:100%;background:${BLUSH};position:relative;padding:120px 150px">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div class="tag" style="background:${RED};color:#fff">INSTANT DOWNLOAD</div></div>
  <div style="text-align:center;margin-top:40px"><div class="gv" style="font-size:190px;color:${RED};line-height:1">Valentine Hearts</div>
  <div class="h1" style="font-size:96px;margin-top:10px">12 SVG CUT FILES BUNDLE</div></div>
  <div style="margin-top:70px">${grid([RED, DEEP, PINK], 440, 80, false)}</div>
  <div style="position:absolute;bottom:90px;left:0;right:0;display:flex;gap:28px;justify-content:center">
  ${['SVG', 'DXF', 'EPS', 'PDF', 'PNG'].map(f => `<div class="tag" style="background:#fff;color:${DEEP}">${f}</div>`).join('')}
  <div class="tag" style="background:${DEEP};color:#fff">CRICUT · SILHOUETTE · LASER</div></div></div>`,
'02-Whats-Included': `<div style="width:100%;height:100%;background:${CREAM};padding:110px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div style="font-size:40px;letter-spacing:6px">WHAT'S INCLUDED</div></div>
  <div class="h1" style="font-size:84px;text-align:center;margin:40px 0 70px">12 DESIGNS · 5 FORMATS EACH · 60 FILES</div>
  ${grid([RED], 430, 80, true)}</div>`,
'03-Mug-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(#EFE3DC 0 72%,#D9C6BA 72% 100%);position:relative;display:flex;align-items:center;justify-content:center">
  <div style="position:absolute;left:50%;top:1730px;transform:translateX(-50%);width:1500px;height:120px;border-radius:50%;background:radial-gradient(rgba(60,30,20,.28),rgba(60,30,20,0) 70%)"></div>
  <div style="position:relative;width:1250px;height:1400px;margin-left:-180px">
   <div style="position:absolute;right:-330px;top:280px;width:470px;height:640px;border:95px solid #f2f0ed;border-left:none;border-radius:0 320px 320px 0;box-shadow:inset -12px 0 18px rgba(0,0,0,.08),12px 10px 20px rgba(0,0,0,.08)"></div>
   <div style="position:absolute;inset:0;border-radius:10px 10px 60px 60px;background:linear-gradient(90deg,#d8d6d2 0%,#f7f6f4 18%,#ffffff 42%,#f3f2ef 70%,#d2d0cc 100%);box-shadow:0 30px 60px rgba(60,30,20,.18)"></div>
   <div style="position:absolute;left:0;right:0;top:-30px;height:70px;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,#cfccc7 0 55%,#f6f5f2 58%);box-shadow:0 2px 0 #e4e2de"></div>
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;mix-blend-mode:multiply">${art(M('06'), RED, 900, 700)}</div>
  </div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 06 "LOVE" IN RED VINYL</div></div>`,
'04-Cards-Mockup': `<div style="width:100%;height:100%;background:#E9DCCF;position:relative">
  ${[['08', '#F4D6D4', -6, 260, 560], ['04', '#FBF7F2', 3, 1080, 470], ['10', '#C9A98A', -2, 1890, 590]].map(([no, bg, rot, x, y]) =>
   `<div style="position:absolute;left:${x}px;top:${y}px;width:820px;height:1150px;background:${bg};transform:rotate(${rot}deg);box-shadow:0 24px 40px rgba(70,40,20,.22);display:flex;align-items:center;justify-content:center">${art(M(no), no === '10' ? '#FBF7F2' : RED, 640, 640)}</div>`).join('')}
  <div class="foot" style="bottom:120px">DIGITAL MOCKUP · GREETING CARDS · DESIGNS 08, 04, 10</div></div>`,
'05-Window-Decal-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(160deg,#cfd9dc,#9fb3b9);position:relative;display:flex;align-items:center;justify-content:center">
  <div style="width:2500px;height:1900px;border:60px solid #f4f2ee;background:linear-gradient(135deg,rgba(255,255,255,.35),rgba(255,255,255,.08) 45%,rgba(255,255,255,.28));box-shadow:0 30px 60px rgba(0,0,0,.2);position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:90px">
   ${art(M('07'), '#ffffff', 1500, 500, 'filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))')}
   <div style="display:flex;gap:120px;align-items:center">${art(M('12'), '#ffffff', 560, 560, 'filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))')}${art(M('03'), '#ffffff', 560, 560, 'filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))')}</div></div>
  <div class="foot" style="color:#fff">DIGITAL MOCKUP · WHITE VINYL WINDOW DECALS · DESIGNS 07, 12, 03</div></div>`,
'06-Formats-And-Quality': `<div style="width:100%;height:100%;background:${CREAM};padding:130px 160px;position:relative;display:flex;gap:120px">
  <div style="width:1250px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:40px">${art(M('02'), DEEP, 1050, 1050)}</div>
  <div style="flex:1;padding-top:40px">${marka()}
   <div class="h1" style="font-size:86px;margin:70px 0 60px;line-height:1.1">CUT-READY<br>VECTOR FILES</div>
   ${[['SVG', 'Cricut Design Space, Silhouette (Designer+), Inkscape, Illustrator'], ['DXF', 'Silhouette Studio basic edition, CAD and laser software'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign-making and laser software'], ['PNG', 'transparent background, 3000 px long side']].map(([a, b]) =>
    `<div style="margin-bottom:46px"><div class="h1" style="font-size:52px;color:${RED}">${a}</div><div style="font-size:40px;margin-top:8px;line-height:1.35">${b}</div></div>`).join('')}
   <div style="font-size:40px;line-height:1.6;margin-top:70px;border-top:3px solid #e2d6ca;padding-top:50px">· One color, single compound path<br>· Closed paths, no overlaps, no stray nodes<br>· Details ≥ 1.2 mm at 100 mm (4") width<br>· Each design 100 mm wide, scale freely</div></div></div>`,
'07-Color-Ideas': `<div style="width:100%;height:100%;background:#fff;position:relative;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr">
  ${[['#F8E1E3', RED, '01'], ['#3A1F24', '#F2C9CF', '05'], ['#F5EFE6', GOLD, '11'], ['#C2303A', '#FFFFFF', '09']].map(([bg, c, no]) =>
   `<div style="background:${bg};display:flex;align-items:center;justify-content:center">${art(M(no), c, 1000, 820)}</div>`).join('')}
  <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fff;padding:50px 80px;border-radius:30px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.12)">
  <div class="h1" style="font-size:60px">ANY COLOR · ANY MATERIAL</div><div style="font-size:38px;margin-top:14px">vinyl · HTV · cardstock · wood · acrylic · glass</div></div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3000, height: 2400 } });
  for (const [ad, body] of Object.entries(sahne)) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN001-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
