// EN-003 Pinterest pinleri (1000x1500, 2:3). Tasarimlar teslim edilen SVG dosyalarindan cizilir.
// Mockup'lar CSS/SVG ile cizilmis dijital mockup'tir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN003');
const OUT = path.join(U, 'Pinterest', '1-Pinler'); fs.mkdirSync(OUT, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const css = `@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:${LAT}}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:${LAT}}
@font-face{font-family:AN;src:url(data:font/ttf;base64,${f64('anton.ttf')})}
@font-face{font-family:KS;src:url(data:font/ttf;base64,${f64('kaushanscript.ttf')})}
*{margin:0;box-sizing:border-box}body{width:1000px;height:1500px;overflow:hidden;font-family:O4;color:#1F2A44}
.an{font-family:AN;letter-spacing:2px;text-transform:uppercase}.ks{font-family:KS}
.tag{display:inline-block;padding:9px 18px;border-radius:40px;font-family:O7;font-size:20px;letter-spacing:1.5px}
.foot{position:absolute;left:0;right:0;bottom:30px;text-align:center;font-size:16px;letter-spacing:3px;opacity:.75}`;
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const art = (m, renk, kW, kH, extra = '') => {
  const k = Math.min(kW / m.w, kH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${extra}"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
const M = no => META.find(m => m.no === no);
const NAVY = '#1F2A44', RED = '#D7263D', GOLD = '#F2A900', TEAL = '#138A7E', PINK = '#E2457E', ROYAL = '#2453A6', LIGHT = '#F6F3EC', TURF = '#2E7D4F';
const PAL = [NAVY, RED, ROYAL, PINK, TEAL, GOLD];
const marka = (renk = NAVY) => `<div style="font-family:O7;font-size:24px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
const ust = (renk = NAVY) => `<div style="display:flex;justify-content:space-between;align-items:center">${marka(renk)}<div class="tag" style="background:${RED};color:#fff">INSTANT DOWNLOAD</div></div>`;
const serit = y => `<div style="position:absolute;left:0;right:0;${y}:0;height:20px;background:repeating-linear-gradient(90deg,${NAVY} 0 60px,${RED} 60px 120px,${GOLD} 120px 180px)"></div>`;
const grid = (renkler, kol, hW, hH, gap, etiket, kutu = false) => `<div style="display:grid;grid-template-columns:repeat(${kol},${hW}px);gap:${gap}px;justify-content:center">
 ${META.map((m, i) => `<div style="display:flex;flex-direction:column;align-items:center">
 <div style="width:${hW}px;height:${hH}px;display:flex;align-items:center;justify-content:center;${kutu ? 'background:#fff;border-radius:16px;box-shadow:0 4px 12px rgba(31,42,68,.08)' : ''}">${art(m, renkler[i % renkler.length], hW * .84, hH * .82)}</div>
 ${etiket ? `<div style="font-size:17px;margin-top:8px;text-align:center"><b style="font-family:O7">${m.no}</b> · ${m.baslik}</div>` : ''}</div>`).join('')}</div>`;
const baslik = (ks, an, renk = RED, altRenk = NAVY) => `<div style="text-align:center"><div class="ks" style="font-size:112px;color:${renk};line-height:1.05;transform:rotate(-3deg)">${ks}</div>
 <div class="an" style="font-size:48px;margin-top:6px;color:${altRenk}">${an}</div></div>`;
const TSHIRT = 'M330 40 Q500 120 670 40 L900 140 Q960 170 980 230 L1000 420 L820 470 L800 380 L800 1060 Q500 1090 200 1060 L200 380 L180 470 L0 420 L20 230 Q40 170 100 140 Z';
const tisort = (renk, w) => `<svg viewBox="0 0 1000 1100" style="width:${w}px;height:${w * 1.1}px;display:block;filter:drop-shadow(0 16px 22px rgba(0,0,0,.18))">
 <defs><linearGradient id="tg${renk.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>
 <path d="${TSHIRT}" fill="${renk}"/><path d="${TSHIRT}" fill="url(#tg${renk.slice(1)})"/><path d="M330 40 Q500 150 670 40" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="16"/></svg>`;
const tumbler = (x, y, c, no, r, w = 300) => `<div style="position:absolute;left:${x - w * .55}px;top:${y + w * 2.3}px;width:${w * 1.1}px;height:46px;border-radius:50%;background:radial-gradient(rgba(20,40,30,.3),rgba(20,40,30,0) 70%)"></div>
 <div style="position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px;height:${w * 2.35}px;clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);background:linear-gradient(90deg,rgba(0,0,0,.22),rgba(255,255,255,.25) 28%,rgba(0,0,0,0) 50%,rgba(0,0,0,.25)),${c}"></div>
 <div style="position:absolute;left:${x - w * .525}px;top:${y - w * .1}px;width:${w * 1.05}px;height:${w * .18}px;border-radius:10px;background:linear-gradient(90deg,#9aa0a6,#e9ecef 30%,#c3c8cc 60%,#8d9399)"></div>
 <div style="position:absolute;left:${x - w / 2}px;top:${y + w * .55}px;width:${w}px;display:flex;justify-content:center">${art(M(no), r, w * .72, w * .72)}</div>`;
const kutu = 'position:relative;width:100%;height:100%;padding:60px 60px';

const pin = {
'01-Bundle-Cover': `<div style="${kutu};background:${LIGHT}">${serit('top')}${serit('bottom')}${ust()}
  <div style="margin-top:40px">${baslik('Sports Mom', 'SVG bundle · 12 cut files')}</div>
  <div style="margin-top:44px">${grid(PAL, 3, 270, 190, 22, false, true)}</div>
  <div style="position:absolute;bottom:60px;left:0;right:0;text-align:center;font-family:O7;font-size:22px;letter-spacing:2px">SOCCER · CHEER · SOFTBALL · VOLLEYBALL · BASKETBALL · BASEBALL</div></div>`,
'02-Soccer-Mom-Shirt': `<div style="${kutu};background:linear-gradient(160deg,#E9E4DA,#D9D2C4)">${ust()}
  <div style="margin-top:36px">${baslik('Soccer Mom Shirt', 'DIY game day tee · SVG')}</div>
  <div style="position:absolute;left:100px;top:470px">${tisort(NAVY, 800)}</div>
  <div style="position:absolute;left:100px;top:470px;width:800px;height:880px;display:flex;justify-content:center;padding-top:270px">${art(M('02'), '#F4F1EA', 400, 370)}</div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 02 SOCCER MOM BADGE</div></div>`,
'03-Cheer-Mom-Tumbler': `<div style="${kutu};background:linear-gradient(#EAF1EE 0 78%,#CFDCD6 78% 100%)">${ust()}
  <div style="margin-top:36px">${baslik('Cheer Mom Tumbler', 'permanent vinyl decal · SVG', PINK)}</div>
  ${tumbler(300, 520, PINK, '03', '#fff', 300)}${tumbler(700, 520, '#F7F7F5', '04', PINK, 300)}
  <div class="foot">DIGITAL MOCKUP · DESIGNS 03 AND 04</div></div>`,
'04-Team-Colors': `<div style="${kutu};background:${NAVY};color:#fff">${ust('#fff')}
  <div style="margin-top:36px">${baslik('Any Team Color', 'one-color SVG · easy recolor', GOLD, '#fff')}</div>
  <div style="margin-top:50px;display:grid;grid-template-columns:repeat(2,420px);gap:24px;justify-content:center">
  ${[['#fff', RED, '09'], [GOLD, '#111418', '10'], ['#fff', ROYAL, '07'], ['#fff', TURF, '05']].map(([r, bg, no]) =>
   `<div style="height:420px;border-radius:22px;background:${bg};display:flex;align-items:center;justify-content:center">${art(M(no), r, 340, 340)}</div>`).join('')}</div>
  <div class="foot" style="opacity:.8">SVG · DXF · EPS · PDF · PNG</div></div>`,
'05-Baseball-Softball-Mom': `<div style="${kutu};background:linear-gradient(200deg,#F3EFE6,#E2DACB)">${ust()}
  <div style="margin-top:36px">${baslik('Baseball Mom', 'and softball mom · SVG', RED)}</div>
  <div style="position:absolute;left:70px;top:560px">${tisort(RED, 500)}</div>
  <div style="position:absolute;left:70px;top:560px;width:500px;height:550px;display:flex;justify-content:center;padding-top:170px">${art(M('12'), '#fff', 250, 230)}</div>
  <div style="position:absolute;left:560px;top:600px;width:380px;height:720px">
   <div style="position:absolute;left:90px;top:0;width:200px;height:220px;border:20px solid #D8CBB0;border-bottom:none;border-radius:100px 100px 0 0"></div>
   <div style="position:absolute;left:0;top:180px;width:380px;height:480px;background:linear-gradient(90deg,#dfd3ba,#efe6d2 30%,#e9dfc9 70%,#d6c9ae);box-shadow:0 16px 30px rgba(60,40,20,.25);display:flex;align-items:center;justify-content:center">${art(M('05'), TURF, 310, 260)}</div></div>
  <div class="foot">DIGITAL MOCKUP · DESIGNS 12 AND 05</div></div>`,
'06-Whats-Included': `<div style="${kutu};background:#fff">${serit('top')}${ust()}
  <div style="margin-top:36px">${baslik('12 Sports Mom SVGs', '6 sports · 2 styles · 60 files')}</div>
  <div style="margin-top:36px">${grid([NAVY], 3, 270, 180, 18, true, true)}</div>
  <div class="foot">+ USER GUIDE · + COMMERCIAL LICENSE</div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  for (const [ad, body] of Object.entries(pin)) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN003-Pin-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
