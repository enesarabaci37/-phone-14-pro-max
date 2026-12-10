// EN-004 Etsy ilan gorselleri (3000x2400). Kupeler teslim edilen SVG dosyalarindan cizilir.
// Tum mockup'lar dijitaldir (deri dokusu, kanca, kart CSS/SVG ile cizildi; gercek fotograf degil).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { U, META, M, C, DERI, fontCss, duz, cift, marka } = require('./ortak');
const OUT = path.join(U, 'Etsy', '1-Kapak-Gorselleri'); fs.mkdirSync(OUT, { recursive: true });
const css = `${fontCss}
*{margin:0;box-sizing:border-box}body{width:3000px;height:2400px;overflow:hidden;font-family:O4;color:${C.DARK}}
.gv{font-family:GV;font-weight:normal}.h{font-family:O7;letter-spacing:6px}
.tag{display:inline-block;padding:18px 34px;border-radius:60px;font-family:O7;font-size:40px;letter-spacing:3px}
.foot{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:34px;letter-spacing:6px;opacity:.7}
.kart{background:#fff;border-radius:30px;box-shadow:0 10px 30px rgba(107,26,44,.08);display:flex;align-items:center;justify-content:center}`;
const kalpler = (renk, op) => `<svg style="position:absolute;inset:0" width="3000" height="2400">${[[140, 300, 60], [2860, 260, 48], [210, 2140, 44], [2800, 2120, 70], [1500, 120, 30]].map(([x, y, s]) =>
  `<path transform="translate(${x} ${y}) scale(${s / 32})" d="M0 10 C-16 -2 -14 -18 0 -9 C14 -18 16 -2 0 10Z" fill="${renk}" opacity="${op}"/>`).join('')}</svg>`;
const ust = (r = C.DARK) => `<div style="display:flex;justify-content:space-between;align-items:center">${marka(r)}<div class="tag" style="background:${C.RED};color:#fff">INSTANT DOWNLOAD</div></div>`;

const sahne = {
'01-Cover': `<div style="width:100%;height:100%;background:${C.BLUSH};position:relative;padding:100px 140px">${kalpler(C.PINK, .25)}
  ${ust()}
  <div style="text-align:center;margin-top:-40px"><div class="gv" style="font-size:240px;color:${C.RED};line-height:1.05">Valentine Earrings</div>
  <div class="h" style="font-size:72px;margin-top:4px">SVG BUNDLE · 12 EARRING CUT FILES</div></div>
  <div style="display:grid;grid-template-columns:repeat(4,640px);gap:36px;justify-content:center;margin-top:46px">
  ${META.map((m, i) => `<div class="kart" style="height:470px">${cift(m, DERI[i % 6], 580, 410)}</div>`).join('')}</div>
  <div style="position:absolute;bottom:80px;left:0;right:0;display:flex;gap:26px;justify-content:center">
  ${['FAUX LEATHER', 'WOOD', 'ACRYLIC', 'CORK', 'REAL SIZE + 2 MM HOLES'].map((f, i) => `<div class="tag" style="background:${[C.RED, C.BURG, C.PINK, C.DARK, '#fff'][i]};color:${i === 4 ? C.DARK : '#fff'}">${f}</div>`).join('')}</div></div>`,

'02-Whats-Included': `<div style="width:100%;height:100%;background:#fff;padding:100px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div style="font-size:40px;letter-spacing:6px">WHAT'S INCLUDED</div></div>
  <div style="font-family:O7;font-size:90px;text-align:center;margin:30px 0 50px;color:${C.RED}">12 earring designs · ready to cut pairs</div>
  <div style="display:grid;grid-template-columns:repeat(4,600px);gap:40px 44px;justify-content:center">
  ${META.map(m => `<div><div class="kart" style="height:390px;background:${C.CREAM};box-shadow:none">${duz(m, C.BURG, 500, 300)}</div>
   <div style="font-size:40px;margin-top:14px;text-align:center"><b style="font-family:O7">${m.no}</b> · ${m.baslik}</div></div>`).join('')}</div>
  <div class="foot">EACH FILE = ONE PAIR AT REAL SIZE · SVG DXF EPS PDF PNG</div></div>`,

'03-Display-Card-Mockup': `<div style="width:100%;height:100%;background:linear-gradient(160deg,#F3E6E2,#E8D3CF);position:relative">${kalpler('#fff', .5)}
  ${[['05', C.RED, 290], ['08', C.PINK, 1150], ['12', C.GOLD, 2010]].map(([no, r, x], i) => `
  <div style="position:absolute;left:${x}px;top:${330 + (i % 2) * 70}px;width:700px;height:1500px;background:linear-gradient(90deg,#d9bd9a,#e7cfae 40%,#dfc4a0);border-radius:22px;box-shadow:0 40px 60px rgba(80,40,30,.22);display:flex;flex-direction:column;align-items:center;padding-top:60px">
   <div style="width:70px;height:70px;border-radius:50%;background:#f1e6dc;box-shadow:inset 0 4px 8px rgba(0,0,0,.25)"></div>
   <div class="gv" style="font-size:96px;color:#5a3a2a;margin-top:40px">with love</div>
   <div style="margin-top:150px">${cift(M(no), r, 0, 0, { pxmm: 7.4 })}</div>
   <div style="position:absolute;bottom:60px;font-family:O7;font-size:28px;letter-spacing:8px;color:#6b4a38">HANDMADE</div></div>`).join('')}
  <div class="foot">DIGITAL MOCKUP · EARRING DISPLAY CARDS · DESIGNS 05, 08, 12</div></div>`,

'04-Leather-Colors': `<div style="width:100%;height:100%;background:${C.CREAM};padding:110px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div style="font-size:40px;letter-spacing:6px">MIX & MATCH COLORS</div></div>
  <div class="gv" style="font-size:180px;text-align:center;color:${C.RED};margin:0 0 40px">One design, every color</div>
  <div style="display:grid;grid-template-columns:repeat(3,820px);gap:50px;justify-content:center">
  ${[C.RED, C.PINK, C.BURG, C.ROSE, C.BLACK, C.GOLD].map((r, i) => `<div class="kart" style="height:780px">${cift(M(['08', '08', '08', '06', '06', '06'][i]), r, 680, 600)}</div>`).join('')}</div>
  <div class="foot">DIGITAL MOCKUP · FAUX LEATHER LOOK · DESIGNS 08 AND 06</div></div>`,

'05-Size-Guide': (() => {
  const m = M('05'), px = 26;   // 26 px = 1 mm
  const W = m.w * px;
  const cetvel = `<svg width="${W}" height="150" style="display:block;overflow:visible">${Array.from({ length: Math.floor(m.w) + 1 }, (_, i) =>
    `<line x1="${i * px}" x2="${i * px}" y1="0" y2="${i % 10 === 0 ? 70 : i % 5 === 0 ? 48 : 30}" stroke="${C.DARK}" stroke-width="${i % 10 === 0 ? 4 : 2}"/>${i % 10 === 0 ? `<text x="${i * px}" y="112" font-size="40" font-family="O7" text-anchor="middle" fill="${C.DARK}">${i / 10}</text>` : ''}`).join('')}
    <text x="${W}" y="146" font-size="32" text-anchor="end" fill="${C.DARK}" font-family="O4">cm</text></svg>`;
  return `<div style="width:100%;height:100%;background:#fff;padding:110px 150px;position:relative">
  <div style="display:flex;justify-content:space-between;align-items:center">${marka()}<div style="font-size:40px;letter-spacing:6px">SIZE GUIDE</div></div>
  <div style="font-family:O7;font-size:100px;text-align:center;margin:20px 0 10px;color:${C.RED}">Ready at real size</div>
  <div style="font-size:48px;text-align:center;margin-bottom:70px">Most earrings are about 1.3 to 1.7 in (34 to 44 mm) wide or tall</div>
  <div style="display:flex;flex-direction:column;align-items:center">${cift(m, C.RED, 0, 0, { pxmm: px })}<div style="margin-top:30px;padding:0 30px">${cetvel}</div></div>
  <div style="display:flex;justify-content:center;gap:80px;margin-top:70px;font-size:44px">
   <div><b style="font-family:O7">2.0 mm</b> holes for jump rings</div><div><b style="font-family:O7">≥ 1.5 mm</b> thinnest detail</div><div><b style="font-family:O7">Resize</b> freely if you like</div></div>
  <div class="foot">DESIGN 05 CONFETTI HEART SHOWN WITH A CM SCALE · HOOKS ARE DIGITAL MOCKUP</div></div>`;
})(),

'06-Gift-Idea': `<div style="width:100%;height:100%;background:radial-gradient(circle at 50% 40%,#7d2236,${C.BURG} 60%,#4c1220);color:#fff;position:relative;padding:110px 150px">${kalpler('#fff', .08)}
  <div style="display:flex;justify-content:space-between;align-items:center">${marka('#fff')}<div style="font-size:40px;letter-spacing:6px">VALENTINE'S DAY · GALENTINE'S</div></div>
  <div style="display:flex;align-items:center;gap:100px;margin-top:150px">
   <div style="width:1500px;display:flex;justify-content:center">${cift(M('12'), C.GOLD, 1400, 1450)}</div>
   <div style="flex:1"><div class="gv" style="font-size:190px;line-height:1.05;color:#F6C7D1">Handmade gifts she will love</div>
    <div style="font-size:52px;line-height:1.5;margin-top:50px;opacity:.92">Cut a pair from faux leather, wood, cork or acrylic. Sell them at markets or gift them to friends.</div></div></div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 12 HEART HOOP IN GOLD FAUX LEATHER LOOK</div></div>`,

'07-Formats-And-Quality': `<div style="width:100%;height:100%;background:${C.CREAM};padding:130px 160px;position:relative;display:flex;gap:120px">
  <div style="width:1250px;background:#fff;border-radius:40px;display:flex;flex-direction:column;gap:140px;align-items:center;justify-content:center">${duz(M('07'), C.RED, 1060, 600)}${duz(M('03'), C.BURG, 900, 700)}</div>
  <div style="flex:1;padding-top:20px">${marka()}
   <div style="font-family:O7;font-size:104px;margin:50px 0 50px;line-height:1.1;color:${C.RED}">Cut-ready<br>vector files</div>
   ${[['SVG', 'Cricut Design Space, Silhouette (Designer+), Inkscape, Illustrator'], ['DXF', 'Silhouette Studio basic edition, laser software (Glowforge, xTool, LightBurn)'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign-making and laser software'], ['PNG', 'transparent background, 3000 px long side']].map(([a, b]) =>
    `<div style="margin-bottom:38px"><div style="font-family:O7;font-size:52px;color:${C.BURG}">${a}</div><div style="font-size:40px;margin-top:8px;line-height:1.35">${b}</div></div>`).join('')}
   <div style="font-size:40px;line-height:1.6;margin-top:46px;border-top:3px solid #ead9d1;padding-top:40px">· Each file is one pair at real size (mm)<br>· 2.0 mm holes for jump rings<br>· Thinnest detail at least 1.5 mm<br>· One color, closed paths, no overlaps</div></div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 3000, height: 2400 } });
  const sec = process.argv.slice(2);
  for (const [ad, body] of Object.entries(sahne)) {
    if (sec.length && !sec.some(s => ad.startsWith(s))) continue;
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN004-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
