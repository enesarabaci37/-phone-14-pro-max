// Kullanim: node png.js giris.svg cikis.png genislik_px  (seffaf arka plan)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [, , inp, out, wpx] = process.argv;
  const svg = fs.readFileSync(inp, 'utf8');
  const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const W = +wpx, H = Math.round(W * (+m[2]) / (+m[1]));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  const src = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
  await p.setContent(`<html><body style="margin:0;background:transparent"><img src="${src}" style="display:block;width:${W}px;height:${H}px"></body></html>`);
  await p.waitForFunction(() => document.images[0].complete);
  await p.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  await b.close();
})();
