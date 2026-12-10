// EN-004 gorsel yardimcilari: kupeler teslim edilen SVG dosyalarindan cizilir.
// Kanca, halka ve deri dokusu CSS/SVG ile cizilmis DIJITAL mockup ogeleridir (gercek fotograf degildir).
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN004');
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const fontCss = `@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:${LAT}}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:${LAT}}
@font-face{font-family:GV;src:url(data:font/woff2;base64,${f64('greatvibes.woff2')})}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')})}`;
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const M = no => META.find(m => m.no === no);

const C = { CREAM: '#FBF4EE', BLUSH: '#F6DCE0', RED: '#B8192F', PINK: '#E5718F', ROSE: '#EBB3BD', BURG: '#6B1A2C',
  DARK: '#3B1E25', GOLD: '#C9A04B', KRAFT: '#C9A27A', WHITE: '#F4EFE9', BLACK: '#211C1D' };
const DERI = [C.RED, C.PINK, C.BURG, C.ROSE, C.WHITE, C.BLACK, C.GOLD];

let _id = 0;
// Deri dokusu + hafif golge filtresi (dijital)
const filtre = (id, doku) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="125%">
 ${doku ? `<feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="7" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0" result="na"/>
 <feComposite in="na" in2="SourceAlpha" operator="in" result="nd"/>
 <feMerge result="d"><feMergeNode in="SourceGraphic"/><feMergeNode in="nd"/></feMerge>` : `<feMerge result="d"><feMergeNode in="SourceGraphic"/></feMerge>`}
 <feDropShadow in="d" dx="0" dy=".5" stdDeviation=".45" flood-color="#2a1015" flood-opacity=".28"/></filter>`;

// Altin kanca + halka (mm biriminde, delik merkezi kx,ky)
const kanca = (kx, ky, renk = C.GOLD) => {
  const rc = 2.4, cy = ky - 1.3;
  return `<g fill="none" stroke="${renk}" stroke-linecap="round">
  <circle cx="${kx}" cy="${cy}" r="${rc}" stroke-width=".62"/>
  <path d="M${kx} ${cy - rc} L${kx} ${cy - rc - 2.2}" stroke-width=".7"/>
  <circle cx="${kx}" cy="${cy - rc - 2.9}" r=".95" fill="${renk}" stroke="none"/>
  <path d="M${kx} ${cy - rc - 3.6} C${kx} ${cy - rc - 15} ${kx + 10} ${cy - rc - 15} ${kx + 10} ${cy - rc - 6} L${kx + 10} ${cy - rc - 1.5}" stroke-width=".7"/></g>`;
};
const ara_halka = (a, b, renk = C.GOLD) => {
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, r = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + .15;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r * .62}" ry="${r}" fill="none" stroke="${renk}" stroke-width=".62"/>`;
};
const UST = 17;   // kanca icin ust bosluk (mm)

// Tek renk duz cizim (cift)
const duz = (m, renk, kW, kH) => {
  const k = Math.min(kW / m.w, kH / m.h);
  return `<svg viewBox="0 0 ${m.w} ${m.h}" style="width:${m.w * k}px;height:${m.h * k}px;display:block"><path fill="${renk}" fill-rule="evenodd" d="${dOf(m)}"/></svg>`;
};
// Kupe cifti: deri dokulu, kancali. pxmm verilirse gercek olcek (px/mm), yoksa kutuya sigdirir.
const cift = (m, renk, kW, kH, o = {}) => {
  const id = 'f' + (_id++), hook = o.kanca !== false, doku = o.doku !== false;
  const top = hook ? UST : 0, W = m.w, H = m.h + top;
  const k = o.pxmm || Math.min(kW / W, kH / H);
  const b = m.sol_w + 6;   // ikinci kupenin kaymasi (KENAR + sol_w + CIFT_ARA)
  const x2 = x => m.ayna ? 2 + m.sol_w + 6 + (2 + m.sol_w - x) : x + b;
  let hw = '';
  if (hook) {
    for (const X of [x => x, x2]) {
      hw += kanca(X(m.kanca[0]), m.kanca[1]);
      if (m.delikler.length >= 3) hw += ara_halka([X(m.delikler[1][0]), m.delikler[1][1]], [X(m.delikler[2][0]), m.delikler[2][1]]);
    }
  }
  return `<svg viewBox="0 ${-top} ${W} ${H}" style="width:${W * k}px;height:${H * k}px;display:block;overflow:visible">
  <defs>${filtre(id, doku)}</defs><path fill="${renk}" fill-rule="evenodd" filter="url(#${id})" d="${dOf(m)}"/>${hw}</svg>`;
};
const marka = (renk = C.DARK, px = 44) => `<div style="font-family:O7;font-size:${px}px;color:${renk}">enar<span style="font-family:O4">studio</span></div>`;
module.exports = { K, U, META, M, C, DERI, fontCss, dOf, duz, cift, marka };
