// EN-002 Pinterest pinleri (1000x1500, 2:3). Tasarimlar teslim edilen SVG dosyalarindan cizilir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN002');
const OUT = path.join(U, 'Pinterest', '1-Pinler'); fs.mkdirSync(OUT, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const ANLAM = JSON.parse(fs.readFileSync(path.join(K, 'anlam.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const css = `@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant600-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
*{margin:0;box-sizing:border-box}body{width:1000px;height:1500px;overflow:hidden;font-family:O4;color:#3A2A22}
.h1{font-family:O7;letter-spacing:2px}.cg{font-family:CG;font-weight:600}.tag{display:inline-block;padding:9px 18px;border-radius:40px;font-family:O7;font-size:20px;letter-spacing:1.5px}
.foot{position:absolute;left:0;right:0;bottom:30px;text-align:center;font-size:16px;letter-spacing:3px;opacity:.75}`;
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const art = (m, renk, kW, kH, extra = '') => {
  const k = Math.min(kW / m.w, kH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${extra}"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
const M = no => META.find(m => m.no === no);
const RED = '#A63A2B', NAVY = '#23365C', SAF = '#D69A2D', TEAL = '#2F6F6A', CREAM = '#F2E6CF', BROWN = '#3A2A22', LIGHT = '#FAF4E8';
const PAL = [RED, NAVY, SAF, TEAL];
const marka = (renk = BROWN) => `<div style="font-family:O7;font-size:24px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
const ust = (renk = BROWN) => `<div style="display:flex;justify-content:space-between;align-items:center">${marka(renk)}<div class="tag" style="background:${RED};color:#fff">INSTANT DOWNLOAD</div></div>`;
const serit = y => `<svg style="position:absolute;left:0;${y}:0" width="1000" height="24" viewBox="0 0 1000 24">${Array.from({ length: 42 }, (_, i) =>
  `<path fill="${PAL[i % 4]}" d="M${i * 24} 12 L${i * 24 + 12} 0 L${i * 24 + 24} 12 L${i * 24 + 12} 24Z"/>`).join('')}</svg>`;
const formatlar = `<div style="display:flex;gap:10px;justify-content:center">${['SVG', 'DXF', 'EPS', 'PDF', 'PNG'].map(f => `<div class="tag" style="background:#fff;color:${BROWN}">${f}</div>`).join('')}</div>`;
const grid = (renkler, kol, hucre, gap, etiket) => `<div style="display:grid;grid-template-columns:repeat(${kol},${hucre}px);gap:${gap}px;justify-content:center">
 ${META.map((m, i) => `<div style="display:flex;flex-direction:column;align-items:center">
 <div style="height:${hucre}px;display:flex;align-items:center;justify-content:center">${art(m, renkler[i % renkler.length], hucre * .86, hucre * .86)}</div>
 ${etiket ? `<div style="font-size:17px;margin-top:8px;text-align:center"><b style="font-family:O7">${m.no}</b> · ${m.baslik}</div>` : ''}</div>`).join('')}</div>`;
const baslik = (ust, alt, renk = RED, altRenk = BROWN) => `<div style="text-align:center"><div class="cg" style="font-size:104px;color:${renk};line-height:1">${ust}</div>
 <div class="h1" style="font-size:34px;margin-top:10px;color:${altRenk}">${alt}</div></div>`;
const kutu = 'position:relative;width:100%;height:100%;padding:64px 64px';

const pin = {
'01-Bundle-Cover': `<div style="${kutu};background:${CREAM}">${serit('top')}${serit('bottom')}${ust()}
  <div style="margin-top:44px">${baslik('Kilim Motifs', '12 ANATOLIAN SYMBOL SVG FILES')}</div>
  <div style="margin-top:50px">${grid(PAL, 3, 200, 34, false)}</div>
  <div style="position:absolute;bottom:70px;left:0;right:0">${formatlar}
  <div style="text-align:center;margin-top:14px;font-family:O7;font-size:20px;letter-spacing:2px">CRICUT · SILHOUETTE · LASER</div></div></div>`,
'02-Symbol-Meanings': `<div style="${kutu};background:${LIGHT}">${serit('top')}${ust()}
  <div style="margin-top:36px">${baslik('What They Mean', 'TRADITIONAL KILIM SYMBOLISM')}</div>
  <div style="margin-top:60px;display:grid;grid-template-columns:1fr 1fr;gap:44px 26px">
  ${META.map((m, i) => `<div style="display:flex;align-items:center;gap:16px"><div style="width:110px;height:110px;display:flex;align-items:center;justify-content:center;flex:none">${art(m, PAL[i % 4], 104, 104)}</div>
   <div><div style="font-family:O7;font-size:22px">${m.baslik}</div><div style="font-size:18px;opacity:.8;margin-top:4px;line-height:1.25">${ANLAM[m.no]}</div></div></div>`).join('')}</div>
  <div class="foot">TRADITIONAL INTERPRETATIONS · MEANINGS VARY BY REGION</div></div>`,
'03-Wall-Decal-Idea': `<div style="${kutu};background:linear-gradient(#EADFCB 0 80%,#C8B399 80% 100%)">${ust()}
  <div style="margin-top:36px">${baslik('Boho Wall Decals', 'KILIM SYMBOL VINYL CUT FILES')}</div>
  <div style="position:absolute;left:70px;top:470px">${art(M('05'), TEAL, 400, 620)}</div>
  <div style="position:absolute;left:520px;top:450px">${art(M('12'), RED, 400, 400)}</div>
  <div style="position:absolute;left:540px;top:900px;display:flex;gap:50px">${art(M('01'), NAVY, 160, 160)}${art(M('08'), SAF, 160, 160)}</div>
  <div class="foot">DIGITAL MOCKUP · DESIGNS 05, 12, 01, 08</div></div>`,
'04-Mug-Idea': `<div style="${kutu};background:linear-gradient(#EFE6D8 0 70%,#D6C4AC 70% 100%)">${ust()}
  <div style="margin-top:36px">${baslik('Kilim Mug', 'DIY MUG DECAL · SVG CUT FILE')}</div>
  <div style="position:absolute;left:50%;top:1240px;transform:translateX(-50%);width:760px;height:70px;border-radius:50%;background:radial-gradient(rgba(60,30,20,.28),rgba(60,30,20,0) 70%)"></div>
  <div style="position:absolute;left:170px;top:560px;width:560px;height:660px">
   <div style="position:absolute;right:-150px;top:130px;width:220px;height:300px;border:46px solid #f2f0ed;border-left:none;border-radius:0 150px 150px 0;box-shadow:inset -6px 0 9px rgba(0,0,0,.08),6px 5px 10px rgba(0,0,0,.08)"></div>
   <div style="position:absolute;inset:0;border-radius:6px 6px 30px 30px;background:linear-gradient(90deg,#d8d6d2 0%,#f7f6f4 18%,#ffffff 42%,#f3f2ef 70%,#d2d0cc 100%);box-shadow:0 16px 30px rgba(60,30,20,.18)"></div>
   <div style="position:absolute;left:0;right:0;top:-15px;height:34px;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,#cfccc7 0 55%,#f6f5f2 58%)"></div>
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;mix-blend-mode:multiply">${art(M('04'), RED, 340, 380)}</div></div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 04 ELIBELINDE</div></div>`,
'05-Coasters-Idea': `<div style="${kutu};background:#E6D8C2">${ust()}
  <div style="margin-top:36px">${baslik('Kilim Coasters', 'WOOD · CORK · VINYL · HTV')}</div>
  <div style="margin-top:56px;display:grid;grid-template-columns:1fr 1fr;gap:40px;justify-items:center">
  ${[['01', NAVY], ['02', RED], ['08', TEAL], ['09', SAF]].map(([no, c]) =>
   `<div style="width:360px;height:360px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#d9b98f,#b98f60);box-shadow:0 12px 22px rgba(60,30,20,.25);display:flex;align-items:center;justify-content:center">${art(M(no), c, 230, 230)}</div>`).join('')}</div>
  <div class="foot">DIGITAL MOCKUP · DESIGNS 01, 02, 08, 09</div></div>`,
'06-Whats-Included': `<div style="${kutu};background:#fff">${serit('top')}${ust()}
  <div style="margin-top:36px">${baslik('12 Kilim SVGs', '5 FORMATS EACH · 60 FILES')}</div>
  <div style="margin-top:40px">${grid([RED], 3, 190, 26, true)}</div>
  <div class="foot">+ USER GUIDE · + COMMERCIAL LICENSE</div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  for (const [ad, body] of Object.entries(pin)) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN002-Pin-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
