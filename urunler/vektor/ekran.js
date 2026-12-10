// Kullanim: node ekran.js sayfa.html cikis.png genislik yukseklik
const { chromium } = require('playwright');
(async () => {
  const [, , inp, out, w, h] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.goto('file://' + require('path').resolve(inp)); await p.waitForTimeout(150);
  await p.screenshot({ path: out }); await b.close();
})();
