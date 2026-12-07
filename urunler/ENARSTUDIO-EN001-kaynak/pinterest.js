// EN-001 Pinterest pinleri (1000x1500, 2:3). Tasarimlar teslim edilen SVG dosyalarindan cizilir.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN001');
const OUT = path.join(U, 'Pinterest', '1-Pinler'); fs.mkdirSync(OUT, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const css = `@font-face{font-family:GV;src:url(data:font/woff2;base64,${f64('greatvibes.woff2')})}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')})}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1000px;height:1500px;overflow:hidden;font-family:O4;color:#3A1F24}
.h1{font-family:O7;letter-spacing:1px}.gv{font-family:GV}
.tag{display:inline-block;padding:9px 18px;border-radius:40px;font-family:O7;font-size:21px;letter-spacing:1.5px}
.foot{position:absolute;left:0;right:0;bottom:26px;text-align:center;font-size:17px;letter-spacing:3px;opacity:.75}`;
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const art = (m, renk, kW, kH, extra = '') => {
  const k = Math.min(kW / m.w, kH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${extra}"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
const M = no => META.find(m => m.no === no);
const RED = '#C2303A', PINK = '#E79AA4', BLUSH = '#F8E8E4', CREAM = '#F7F1EA', DEEP = '#3A1F24', GOLD = '#B8894A';
const marka = (renk = DEEP) => `<div style="font-family:O7;font-size:26px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
const ust = (renk = DEEP) => `<div style="display:flex;justify-content:space-between;align-items:center">${marka(renk)}<div class="tag" style="background:${RED};color:#fff">INSTANT DOWNLOAD</div></div>`;
const formatlar = `<div style="display:flex;gap:10px;justify-content:center">${['SVG', 'DXF', 'EPS', 'PDF', 'PNG'].map(f => `<div class="tag" style="background:#fff;color:${DEEP}">${f}</div>`).join('')}</div>`;
const grid = (renkler, kol, hucre, gap, etiket) => `<div style="display:grid;grid-template-columns:repeat(${kol},${hucre}px);gap:${gap}px;justify-content:center">
 ${META.map((m, i) => `<div style="display:flex;flex-direction:column;align-items:center">
 <div style="height:${hucre}px;display:flex;align-items:center;justify-content:center">${art(m, renkler[i % renkler.length], hucre * .88, hucre * .88)}</div>
 ${etiket ? `<div style="font-size:19px;margin-top:8px"><b style="font-family:O7">${m.no}</b> · ${m.baslik.replace('&', '&amp;')}</div>` : ''}</div>`).join('')}</div>`;
const baslik = (ust, alt, renk = RED) => `<div style="text-align:center"><div class="gv" style="font-size:104px;color:${renk};line-height:1.05">${ust}</div>
 <div class="h1" style="font-size:40px;margin-top:4px">${alt}</div></div>`;

const pin = {
'01-Bundle-Cover': `<div style="width:100%;height:100%;background:${BLUSH};position:relative;padding:60px 64px">${ust()}
  <div style="margin-top:46px">${baslik('Valentine Hearts', '12 SVG CUT FILES BUNDLE')}</div>
  <div style="margin-top:56px">${grid([RED, DEEP, PINK], 3, 200, 30, false)}</div>
  <div style="position:absolute;bottom:64px;left:0;right:0">${formatlar}
  <div style="text-align:center;margin-top:16px;font-family:O7;font-size:22px;letter-spacing:2px">CRICUT · SILHOUETTE · LASER</div></div></div>`,
'02-Mug-Idea': `<div style="width:100%;height:100%;background:linear-gradient(#EFE3DC 0 70%,#D9C6BA 70% 100%);position:relative;padding:60px 64px">${ust()}
  <div style="margin-top:40px">${baslik('Valentine Mug', 'DIY MUG DECAL · SVG CUT FILE')}</div>
  <div style="position:absolute;left:50%;top:1240px;transform:translateX(-50%);width:760px;height:70px;border-radius:50%;background:radial-gradient(rgba(60,30,20,.28),rgba(60,30,20,0) 70%)"></div>
  <div style="position:absolute;left:170px;top:560px;width:560px;height:660px">
   <div style="position:absolute;right:-150px;top:130px;width:220px;height:300px;border:46px solid #f2f0ed;border-left:none;border-radius:0 150px 150px 0;box-shadow:inset -6px 0 9px rgba(0,0,0,.08),6px 5px 10px rgba(0,0,0,.08)"></div>
   <div style="position:absolute;inset:0;border-radius:6px 6px 30px 30px;background:linear-gradient(90deg,#d8d6d2 0%,#f7f6f4 18%,#ffffff 42%,#f3f2ef 70%,#d2d0cc 100%);box-shadow:0 16px 30px rgba(60,30,20,.18)"></div>
   <div style="position:absolute;left:0;right:0;top:-15px;height:34px;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,#cfccc7 0 55%,#f6f5f2 58%)"></div>
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;mix-blend-mode:multiply">${art(M('06'), RED, 400, 320)}</div></div>
  <div class="foot">DIGITAL MOCKUP · 12 DESIGNS IN THE BUNDLE</div></div>`,
'03-Card-Idea': `<div style="width:100%;height:100%;background:#E9DCCF;position:relative;padding:60px 64px">${ust()}
  <div style="margin-top:40px">${baslik('Valentine Cards', 'HANDMADE CARD SVG CUT FILES')}</div>
  ${[['08', '#F4D6D4', -6, 70, 580], ['04', '#FBF7F2', 5, 500, 740]].map(([no, bg, rot, x, y]) =>
   `<div style="position:absolute;left:${x}px;top:${y}px;width:440px;height:620px;background:${bg};transform:rotate(${rot}deg);box-shadow:0 14px 24px rgba(70,40,20,.22);display:flex;align-items:center;justify-content:center">${art(M(no), RED, 320, 320)}</div>`).join('')}
  <div class="foot">DIGITAL MOCKUP · DESIGNS 08 AND 04</div></div>`,
'04-Window-Decal-Idea': `<div style="width:100%;height:100%;background:linear-gradient(160deg,#cfd9dc,#9fb3b9);position:relative;padding:60px 64px">${ust('#fff')}
  <div style="margin-top:40px">${baslik('Window Decals', 'VALENTINE VINYL SVG FILES', '#fff')}</div>
  <div style="position:absolute;left:90px;top:520px;width:820px;height:860px;border:30px solid #f4f2ee;background:linear-gradient(135deg,rgba(255,255,255,.35),rgba(255,255,255,.08) 45%,rgba(255,255,255,.28));box-shadow:0 16px 30px rgba(0,0,0,.2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:50px">
   ${art(M('07'), '#fff', 600, 200, 'filter:drop-shadow(0 2px 3px rgba(0,0,0,.15))')}
   <div style="display:flex;gap:60px">${art(M('12'), '#fff', 260, 260, 'filter:drop-shadow(0 2px 3px rgba(0,0,0,.15))')}${art(M('03'), '#fff', 260, 260, 'filter:drop-shadow(0 2px 3px rgba(0,0,0,.15))')}</div></div>
  <div class="foot" style="color:#fff">DIGITAL MOCKUP · DESIGNS 07, 12, 03</div></div>`,
'05-Color-Ideas': `<div style="width:100%;height:100%;background:${CREAM};position:relative;padding:60px 64px">${ust()}
  <div style="margin-top:40px">${baslik('Any Color', 'VINYL · HTV · WOOD · ACRYLIC · GLASS')}</div>
  <div style="margin-top:44px;display:grid;grid-template-columns:1fr 1fr;gap:18px">
  ${[['#F8E1E3', RED, '01'], ['#3A1F24', '#F2C9CF', '05'], ['#EFE5D6', GOLD, '11'], [RED, '#fff', '09']].map(([bg, c, no]) =>
   `<div style="background:${bg};height:430px;border-radius:18px;display:flex;align-items:center;justify-content:center">${art(M(no), c, 340, 300)}</div>`).join('')}</div>
  <div class="foot">12 ONE-COLOR DESIGNS · SVG DXF EPS PDF PNG</div></div>`,
'06-Whats-Included': `<div style="width:100%;height:100%;background:#fff;position:relative;padding:60px 64px">${ust()}
  <div style="margin-top:40px">${baslik('12 Heart SVGs', '5 FORMATS EACH · 60 FILES')}</div>
  <div style="margin-top:40px">${grid([RED], 3, 205, 28, true)}</div>
  <div class="foot">+ USER GUIDE · + COMMERCIAL LICENSE</div></div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  for (const [ad, body] of Object.entries(pin)) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `EN001-Pin-${ad}.jpg`), type: 'jpeg', quality: 92 }); console.log(ad);
  }
  await b.close();
})();
