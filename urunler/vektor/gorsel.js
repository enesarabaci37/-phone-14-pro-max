// Ortak ilan gorseli / pin yardimcilari. Tasarimlar teslim edilen SVG dosyalarindan <img> olarak cizilir.
// Tisort, canta ve kupa CSS/SVG ile cizilmis DIJITAL mockup'tir (gercek fotograf degildir).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const F = path.join(__dirname, 'font');
const ff = (ad, dosya) => `@font-face{font-family:${ad};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(F, dosya)).toString('base64')})}`;
const fontCss = [ff('O4', 'Outfit-Regular.ttf'), ff('O7', 'Outfit-Bold.ttf'), ff('SH', 'Shrikhand-Regular.ttf'),
  ff('PA', 'Pacifico-Regular.ttf'), ff('AS', 'AlfaSlabOne-Regular.ttf'), ff('FR', 'Fredoka-Bold.ttf'), ff('LI', 'LilitaOne-Regular.ttf')].join('\n');

function urun(klasor) {
  const META = JSON.parse(fs.readFileSync(path.join(klasor.kaynak, 'meta.json')));
  const svgYol = m => path.join(klasor.urun, 'Etsy', 'SVG', m.ad + '.svg');
  const uri = m => 'data:image/svg+xml;base64,' + fs.readFileSync(svgYol(m)).toString('base64');
  const M = no => META.find(m => m.no === no);
  // tasarimi w x h kutuya sigdir
  const img = (no, w, h, st = '') => { const m = M(no); const k = Math.min(w / m.w, h / m.h);
    return `<img src="${uri(m)}" style="width:${m.w * k}px;height:${m.h * k}px;display:block;${st}">`; };
  return { META, M, img, uri };
}

// Tisort (on yuz), 1000 x 1100 birimlik cizim; baski alani x 300-700, y 230-700
const TISORT = 'M322 50 C362 92 432 112 500 112 C568 112 638 92 678 50 L852 112 C898 128 926 156 944 200 L1000 334 L862 402 L826 350 C822 560 828 820 842 1062 C843 1084 828 1098 806 1098 L194 1098 C172 1098 157 1084 158 1062 C172 820 178 560 174 350 L138 402 L0 334 L56 200 C74 156 102 128 148 112 Z';
const tisort = (renk, icerik, w, opt = {}) => {
  const k = w / 1000, koyu = opt.koyu;
  return `<div style="position:relative;width:${w}px;height:${1100 * k}px;${opt.st || ''}">
  <svg viewBox="0 0 1000 1100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">
   <defs><linearGradient id="tg${w}${renk.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".10"/><stop offset=".2" stop-color="#000" stop-opacity="0"/>
   <stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
   <filter id="ts${w}" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-opacity=".18"/></filter></defs>
   <path d="${TISORT}" fill="${renk}" filter="url(#ts${w})"/>
   <path d="${TISORT}" fill="url(#tg${w}${renk.slice(1)})"/>
   <path d="M318 52 C360 92 430 112 500 112 C570 112 640 92 682 52 C650 120 580 150 500 150 C420 150 350 120 318 52Z" fill="#000" opacity="${koyu ? .25 : .08}"/>
   <path d="M330 60 C380 128 620 128 670 60" fill="none" stroke="${koyu ? '#fff' : '#000'}" stroke-opacity=".12" stroke-width="5"/>
   <path d="M170 348 L170 330 M830 348 L830 330" stroke="#000" stroke-opacity=".1" stroke-width="4"/>
  </svg>
  <div style="position:absolute;left:${300 * k}px;top:${220 * k}px;width:${400 * k}px;height:${470 * k}px;display:flex;align-items:flex-start;justify-content:center">${icerik(400 * k, 470 * k)}</div></div>`;
};

// Bez canta
const canta = (renk, icerik, w) => {
  const k = w / 800;
  return `<div style="position:relative;width:${w}px;height:${1060 * k}px">
  <svg viewBox="0 0 800 1060" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">
   <filter id="cs${w}"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-opacity=".18"/></filter>
   <path d="M240 280 C240 60 560 60 560 280" fill="none" stroke="${renk}" stroke-width="44" filter="url(#cs${w})"/>
   <path d="M240 280 C240 60 560 60 560 280" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="44"/>
   <rect x="40" y="260" width="720" height="790" rx="10" fill="${renk}" filter="url(#cs${w})"/>
   <rect x="40" y="260" width="720" height="40" fill="#000" opacity=".06"/></svg>
  <div style="position:absolute;left:${130 * k}px;top:${360 * k}px;width:${540 * k}px;height:${600 * k}px;display:flex;align-items:center;justify-content:center">${icerik(540 * k, 600 * k)}</div></div>`;
};

const marka = (renk = '#2B1640', px = 44) => `<div style="font-family:O7;font-size:${px}px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;

async function ciz(sahneler, css, W, H, olcek, cikisKlasor, onEk, sec = []) {
  fs.mkdirSync(cikisKlasor, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: olcek });
  for (const [ad, body] of Object.entries(sahneler)) {
    if (sec.length && !sec.some(s => ad.startsWith(s))) continue;
    await p.setContent(`<html><head><style>${fontCss}\n*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;font-family:O4}${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(cikisKlasor, `${onEk}${ad}.jpg`), type: 'jpeg', quality: 90 }); console.log(ad);
  }
  await b.close();
}

async function pdf(sayfalar, css, cikis) {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [html, dosya] of sayfalar) {
    await p.setContent(`<html><head><style>${fontCss}\n${css}</style></head><body>${html}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: dosya, format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log(dosya);
  }
  await b.close();
}

module.exports = { urun, tisort, canta, marka, ciz, pdf, fontCss };
