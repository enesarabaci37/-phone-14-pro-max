// EN-003 Etsy ilan gorselleri (3000x2400). Tum tasarimlar teslim edilen SVG dosyalarindan cizilir.
// Mockup'lar CSS/SVG ile cizilmis dijital mockup'tir (gercek fotograf degildir).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN003');
const OUT = path.join(U, 'Etsy', '1-Kapak-Gorselleri'); fs.mkdirSync(OUT, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';
const css = `@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:${LAT}}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400-ext.woff2')});unicode-range:${EXT}}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:${LAT}}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700-ext.woff2')});unicode-range:${EXT}}
@font-face{font-family:AN;src:url(data:font/ttf;base64,${f64('anton.ttf')})}
@font-face{font-family:KS;src:url(data:font/ttf;base64,${f64('kaushanscript.ttf')})}
*{margin:0;box-sizing:border-box}body{width:3000px;height:2400px;overflow:hidden;font-family:O4;color:#1F2A44}
.an{font-family:AN;letter-spacing:4px;text-transform:uppercase}.ks{font-family:KS}.h1{font-family:O7;letter-spacing:2px}
.tag{display:inline-block;padding:18px 34px;border-radius:60px;font-family:O7;font-size:40px;letter-spacing:3px}
.foot{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:34px;letter-spacing:6px;opacity:.75}`;
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const art = (m, renk, kW, kH, extra = '') => {
  const k = Math.min(kW / m.w, kH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${extra}"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
const M = no => META.find(m => m.no === no);
const NAVY = '#1F2A44', RED = '#D7263D', GOLD = '#F2A900', TEAL = '#138A7E', PINK = '#E2457E', ROYAL = '#2453A6', LIGHT = '#F6F3EC', TURF = '#2E7D4F';
const PAL = [NAVY, RED, ROYAL, PINK, TEAL, GOLD];
const marka = (renk = NAVY) => `<div style="font-family:O7;font-size:44px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
// saha cizgisi seridi
const serit = y => `<div style="position:absolute;left:0;right:0;${y}:0;height:44px;background:repeating-linear-gradient(90deg,${NAVY} 0 120px,${RED} 120px 240px,${GOLD} 240px 360px)"></div>`;
const grid = (renkler, kol, hW, hH, gap, etiket, fs_ = 38, kutu = false) => `<div style="display:grid;grid-template-columns:repeat(${kol},${hW}px);gap:${gap}px;justify-content:center">
 ${META.map((m, i) => `<div style="display:flex;flex-direction:column;align-items:center">
 <div style="width:${hW}px;height:${hH}px;display:flex;align-items:center;justify-content:center;${kutu ? 'background:#fff;border-radius:28px;box-shadow:0 8px 24px rgba(31,42,68,.08)' : ''}">${art(m, renkler[i % renkler.length], hW * .84, hH * .82)}</div>
 ${etiket ? `<div style="font-size:${fs_}px;margin-top:16px;letter-spacing:1px;text-align:center"><b style="font-family:O7">${m.no}</b> · ${m.baslik}</div>` : ''}</div>`).join('')}</div>`;

// tisort silueti (SVG, 1000x1100 koordinat)
const TSHIRT = 'M330 40 Q500 120 670 40 L900 140 Q960 170 980 230 L1000 420 L820 470 L800 380 L800 1060 Q500 1090 200 1060 L200 380 L180 470 L0 420 L20 230 Q40 170 100 140 Z';
const tisort = (renk, w, golge = 'rgba(0,0,0,.18)') => `<svg viewBox="0 0 1000 1100" style="width:${w}px;height:${w * 1.1}px;display:block;filter:drop-shadow(0 30px 40px ${golge})">
 <defs><linearGradient id="tg${renk.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>
 <path d="${TSHIRT}" fill="${renk}"/><path d="${TSHIRT}" fill="url(#tg${renk.slice(1)})"/>
 <path d="M330 40 Q500 150 670 40" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="16"/>
 <path d="M200 380 L180 470 M800 380 L820 470" stroke="#000" stroke-opacity=".12" stroke-width="6"/></svg>`;

const sahne = {
'01-Cover': `<div style="width:100%;height:100%;background:${LIGHT};position:relative;padding:110px 140px">${serit('top')}${serit('bottom')}
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div class="tag" style="background:${RED};color:#fff">INSTANT DOWNLOAD</div></div>
  <div style="text-align:center;margin-top:-10px;position:relative">
   <div class="ks" style="font-size:250px;color:${RED};line-height:1;transform:rotate(-3deg)">Sports Mom</div>
   <div class="an" style="font-size:110px;margin-top:6px;letter-spacing:10px">SVG BUNDLE · 12 CUT FILES</div></div>
  <div style="margin-top:50px">${grid(PAL, 4, 600, 440, 40, false, 38, true)}</div>
  <div style="position:absolute;bottom:90px;left:0;right:0;display:flex;gap:28px;justify-content:center">
  ${['SOCCER', 'CHEER', 'SOFTBALL', 'VOLLEYBALL', 'BASKETBALL', 'BASEBALL'].map((f, i) => `<div class="tag" style="background:${PAL[i]};color:#fff">${f}</div>`).join('')}</div></div>`,
'02-Whats-Included': `<div style="width:100%;height:100%;background:#fff;padding:100px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div style="font-size:40px;letter-spacing:6px">WHAT'S INCLUDED</div></div>
  <div class="an" style="font-size:96px;text-align:center;margin:30px 0 50px">12 designs · 6 sports · 2 styles</div>
  ${grid([NAVY], 4, 590, 480, 44, true, 40, true)}
  <div class="foot">SCRIPT STYLE + BADGE STYLE FOR EVERY SPORT · SVG DXF EPS PDF PNG</div></div>`,
'03-Tshirt-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(160deg,#E9E4DA,#D9D2C4);position:relative">
  <div style="position:absolute;left:260px;top:330px">${tisort(NAVY, 1150)}</div>
  <div style="position:absolute;left:260px;top:330px;width:1150px;height:1265px;display:flex;justify-content:center;padding-top:400px">${art(M('02'), '#F4F1EA', 560, 520)}</div>
  <div style="position:absolute;left:1560px;top:330px">${tisort('#C9CCD1', 1150)}</div>
  <div style="position:absolute;left:1560px;top:330px;width:1150px;height:1265px;display:flex;justify-content:center;padding-top:430px">${art(M('09'), RED, 600, 360)}</div>
  <div class="foot">DIGITAL MOCKUP · HTV ON TEES · DESIGNS 02 AND 09</div></div>`,
'04-Tumbler-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(#EAF1EE 0 74%,#CFDCD6 74% 100%);position:relative">
  ${[[620, '#F7F7F5', '06', NAVY], [1500, PINK, '03', '#fff'], [2380, '#1E2A3F', '08', GOLD]].map(([x, c, no, r]) => `
  <div style="position:absolute;left:${x - 330}px;top:1720px;width:660px;height:90px;border-radius:50%;background:radial-gradient(rgba(20,40,30,.3),rgba(20,40,30,0) 70%)"></div>
  <div style="position:absolute;left:${x - 300}px;top:360px;width:600px;height:1420px;clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);background:linear-gradient(90deg,rgba(0,0,0,.22),rgba(255,255,255,.25) 28%,rgba(0,0,0,0) 50%,rgba(0,0,0,.25)),${c}"></div>
  <div style="position:absolute;left:${x - 315}px;top:300px;width:630px;height:110px;border-radius:20px;background:linear-gradient(90deg,#9aa0a6,#e9ecef 30%,#c3c8cc 60%,#8d9399)"></div>
  <div style="position:absolute;left:${x - 300}px;top:700px;width:600px;display:flex;justify-content:center;mix-blend-mode:${r === '#fff' || r === GOLD ? 'normal' : 'multiply'}">${art(M(no), r, 430, 430)}</div>`).join('')}
  <div class="foot">DIGITAL MOCKUP · PERMANENT VINYL ON TUMBLERS · DESIGNS 06, 03, 08</div></div>`,
'05-Tote-And-Tee-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(200deg,#F3EFE6,#E2DACB);position:relative">
  <div style="position:absolute;left:330px;top:250px;width:1100px;height:1750px">
   <div style="position:absolute;left:260px;top:0;width:580px;height:600px;border:46px solid #D8CBB0;border-bottom:none;border-radius:290px 290px 0 0"></div>
   <div style="position:absolute;left:0;top:480px;width:1100px;height:1270px;background:linear-gradient(90deg,#dfd3ba,#efe6d2 30%,#e9dfc9 70%,#d6c9ae);box-shadow:0 34px 60px rgba(60,40,20,.25)"></div>
   <div style="position:absolute;left:0;top:480px;width:1100px;height:1270px;display:flex;align-items:center;justify-content:center;mix-blend-mode:multiply">${art(M('05'), TURF, 860, 700)}</div></div>
  <div style="position:absolute;left:1620px;top:330px">${tisort(RED, 1050)}</div>
  <div style="position:absolute;left:1620px;top:330px;width:1050px;height:1155px;display:flex;justify-content:center;padding-top:360px">${art(M('12'), '#fff', 520, 480)}</div>
  <div class="foot">DIGITAL MOCKUP · TOTE BAG + TEE · DESIGNS 05 AND 12</div></div>`,
'06-Color-Ideas': `<div style="width:100%;height:100%;background:${NAVY};color:#fff;padding:100px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka('#fff')}<div style="font-size:40px;letter-spacing:6px">MATCH YOUR TEAM COLORS</div></div>
  <div class="ks" style="font-size:150px;text-align:center;margin:10px 0 50px;color:${GOLD}">Any Team, Any Color</div>
  <div style="display:grid;grid-template-columns:repeat(4,620px);gap:40px;justify-content:center">
  ${[['#fff', RED, '01'], [GOLD, '#111418', '04'], ['#fff', ROYAL, '07'], [NAVY, GOLD, '10'], ['#fff', TURF, '11'], [NAVY, '#fff', '02'], ['#fff', PINK, '03'], ['#fff', '#5B2C83', '08']].map(([r, bg, no]) =>
   `<div style="height:780px;border-radius:34px;background:${bg};display:flex;align-items:center;justify-content:center">${art(M(no), r, 540, 600)}</div>`).join('')}</div>
  <div class="foot" style="opacity:.8">ONE-COLOR FILES · RECOLOR IN ONE CLICK IN CRICUT, SILHOUETTE OR ANY VECTOR APP</div></div>`,
'07-Formats-And-Quality': `<div style="width:100%;height:100%;background:${LIGHT};padding:130px 160px;position:relative;display:flex;gap:120px">
  <div style="width:1250px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:40px">${art(M('10'), NAVY, 1050, 1050)}</div>
  <div style="flex:1;padding-top:30px">${marka()}
   <div class="an" style="font-size:110px;margin:60px 0 56px;line-height:1.1">Cut-ready<br>vector files</div>
   ${[['SVG', 'Cricut Design Space, Silhouette (Designer+), Inkscape, Illustrator'], ['DXF', 'Silhouette Studio basic edition, CAD and laser software'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign-making and laser software'], ['PNG', 'transparent background, 3000 px long side']].map(([a, b]) =>
    `<div style="margin-bottom:42px"><div class="h1" style="font-size:52px;color:${RED}">${a}</div><div style="font-size:40px;margin-top:8px;line-height:1.35">${b}</div></div>`).join('')}
   <div style="font-size:40px;line-height:1.6;margin-top:60px;border-top:3px solid #e2dccf;padding-top:46px">· One color, single compound path<br>· Closed paths, no overlaps, no stray nodes<br>· Thick lines, easy to weed in HTV and vinyl<br>· Each design 100 mm long side, scale freely</div></div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3000, height: 2400 } });
  const sec = process.argv.slice(2);
  for (const [ad, body] of Object.entries(sahne)) {
    if (sec.length && !sec.some(s => ad.startsWith(s))) continue;
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN003-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
