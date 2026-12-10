// EN-004 Pinterest pinleri (1000x1500, 2:3). Kupeler teslim edilen SVG dosyalarindan cizilir; mockup'lar dijitaldir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { U, META, M, C, DERI, fontCss, duz, cift, marka } = require('./ortak');
const OUT = path.join(U, 'Pinterest', '1-Pinler'); fs.mkdirSync(OUT, { recursive: true });
const css = `${fontCss}
*{margin:0;box-sizing:border-box}body{width:1000px;height:1500px;overflow:hidden;font-family:O4;color:${C.DARK}}
.gv{font-family:GV}.tag{display:inline-block;padding:9px 18px;border-radius:40px;font-family:O7;font-size:20px;letter-spacing:1.5px}
.foot{position:absolute;left:0;right:0;bottom:28px;text-align:center;font-size:16px;letter-spacing:3px;opacity:.7}
.kart{background:#fff;border-radius:18px;display:flex;align-items:center;justify-content:center}`;
const ust = (r = C.DARK) => `<div style="display:flex;justify-content:space-between;align-items:center">${marka(r, 24)}<div class="tag" style="background:${C.RED};color:#fff">INSTANT DOWNLOAD</div></div>`;
const kartlar = (nolar, renkler, y) => nolar.map(([no, x, t], i) => `
  <div style="position:absolute;left:${x}px;top:${y + t}px;width:260px;height:600px;background:linear-gradient(90deg,#d9bd9a,#e7cfae 40%,#dfc4a0);border-radius:12px;box-shadow:0 20px 30px rgba(80,40,30,.22);display:flex;flex-direction:column;align-items:center;padding-top:26px">
   <div style="width:26px;height:26px;border-radius:50%;background:#f1e6dc;box-shadow:inset 0 2px 4px rgba(0,0,0,.25)"></div>
   <div class="gv" style="font-size:40px;color:#5a3a2a;margin-top:16px">with love</div>
   <div style="margin-top:70px">${cift(M(no), renkler[i], 0, 0, { pxmm: 2.8 })}</div></div>`).join('');

const pin = {
'01-Bundle-Cover': `<div style="width:100%;height:100%;background:${C.BLUSH};padding:44px 44px;position:relative">${ust()}
  <div style="text-align:center;margin-top:14px"><div class="gv" style="font-size:118px;color:${C.RED};line-height:1.05">Valentine Earrings</div>
  <div style="font-family:O7;font-size:30px;letter-spacing:3px;margin-top:6px">SVG BUNDLE · 12 EARRING CUT FILES</div></div>
  <div style="display:grid;grid-template-columns:repeat(3,292px);gap:18px;justify-content:center;margin-top:30px">
  ${META.map((m, i) => `<div class="kart" style="height:250px">${cift(m, DERI[i % 6], 262, 220)}</div>`).join('')}</div>
  <div class="foot">FAUX LEATHER · WOOD · ACRYLIC · REAL SIZE FILES</div></div>`,
'02-Earring-Display-Cards': `<div style="width:100%;height:100%;background:linear-gradient(160deg,#F3E6E2,#E8D3CF);padding:44px;position:relative">${ust()}
  <div class="gv" style="font-size:96px;text-align:center;color:${C.RED};margin-top:30px;line-height:1.05">Easy to cut earrings</div>
  <div style="font-size:28px;text-align:center;margin-top:10px">Cricut, Silhouette or laser · faux leather earrings</div>
  ${kartlar([['05', 70, 0], ['08', 370, 40], ['12', 670, 0]], [C.RED, C.PINK, C.GOLD], 430)}
  <div class="foot">DIGITAL MOCKUP · DESIGNS 05, 08, 12</div></div>`,
'03-Leather-Colors': `<div style="width:100%;height:100%;background:${C.CREAM};padding:44px;position:relative">${ust()}
  <div class="gv" style="font-size:100px;text-align:center;color:${C.RED};margin:24px 0 30px">One design, every color</div>
  <div style="display:grid;grid-template-columns:repeat(2,420px);gap:24px;justify-content:center">
  ${[C.RED, C.PINK, C.BURG, C.ROSE, C.BLACK, C.GOLD].map(r => `<div class="kart" style="height:330px">${cift(M('08'), r, 360, 290)}</div>`).join('')}</div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 08 HEART LOCK</div></div>`,
'04-Size-Guide': (() => {
  const m = M('06'), px = 10.4, W = m.w * px;
  const cetvel = `<svg width="${W}" height="70" style="display:block;overflow:visible">${Array.from({ length: Math.floor(m.w) + 1 }, (_, i) =>
    `<line x1="${i * px}" x2="${i * px}" y1="0" y2="${i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 12}" stroke="${C.DARK}" stroke-width="${i % 10 === 0 ? 2 : 1}"/>${i % 10 === 0 ? `<text x="${i * px}" y="52" font-size="18" font-family="O7" text-anchor="middle" fill="${C.DARK}">${i / 10}</text>` : ''}`).join('')}
    <text x="${W + 10}" y="52" font-size="16" fill="${C.DARK}" font-family="O4">cm</text></svg>`;
  return `<div style="width:100%;height:100%;background:#fff;padding:44px;position:relative">${ust()}
  <div style="font-family:O7;font-size:58px;text-align:center;color:${C.RED};margin-top:40px">Real size earring files</div>
  <div style="font-size:26px;text-align:center;margin-top:10px">Each SVG is one ready-to-cut pair · 2 mm jump ring holes</div>
  <div style="display:flex;flex-direction:column;align-items:center;margin-top:120px">${cift(m, C.BURG, 0, 0, { pxmm: px })}<div style="margin-top:20px">${cetvel}</div></div>
  <div style="font-size:26px;text-align:center;margin-top:90px;line-height:1.6">Thinnest detail 1.5 mm or more<br>SVG · DXF · EPS · PDF · PNG</div>
  <div class="foot">DESIGN 06 SUNSET HEART · HOOKS ARE DIGITAL MOCKUP</div></div>`;
})(),
'05-Galentines-Gift': `<div style="width:100%;height:100%;background:radial-gradient(circle at 50% 45%,#7d2236,${C.BURG} 60%,#4c1220);color:#fff;padding:44px;position:relative">${ust('#fff')}
  <div class="gv" style="font-size:104px;text-align:center;color:#F6C7D1;margin-top:40px;line-height:1.05">Handmade Valentine gifts</div>
  <div style="display:flex;justify-content:center;margin-top:90px">${cift(M('12'), C.GOLD, 820, 760)}</div>
  <div style="font-size:28px;text-align:center;margin-top:70px;opacity:.9">Heart Hoop earrings · gold faux leather look</div>
  <div class="foot">DIGITAL MOCKUP · DESIGN 12</div></div>`,
'06-Whats-Included': `<div style="width:100%;height:100%;background:#fff;padding:44px;position:relative">${ust()}
  <div style="font-family:O7;font-size:46px;text-align:center;color:${C.RED};margin:30px 0 30px">12 Valentine earring designs</div>
  <div style="display:grid;grid-template-columns:repeat(3,290px);gap:22px 20px;justify-content:center">
  ${META.map(m => `<div><div class="kart" style="height:205px;background:${C.CREAM}">${duz(m, C.BURG, 250, 150)}</div>
   <div style="font-size:19px;margin-top:8px;text-align:center"><b style="font-family:O7">${m.no}</b> · ${m.baslik}</div></div>`).join('')}</div>
  <div class="foot">SVG DXF EPS PDF PNG · INSTANT DOWNLOAD</div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  for (const [ad, body] of Object.entries(pin)) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN004-Pin-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
