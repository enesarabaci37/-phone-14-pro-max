/* PDF geri okuma doğrulayıcısı.
   Üretilen şema PDF'ini pdf.js ile AÇAR, sayfalardaki sembol karakterlerinin konumlarından ve
   kenardaki 10'luk koordinat numaralarından deseni hücre hücre YENİDEN KURAR, sonra ana veriyle
   karşılaştırır. PDF üreticisinin iç hesaplarını kullanmaz: yalnızca PDF'in içinde ne varsa onu okur. */
'use strict';
const path = require('path');

let pdfjsP = null;
const pdfjs = () => (pdfjsP = pdfjsP || import(path.join(__dirname, '..', 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs').replace(/\\/g, '/').replace(/^([A-Za-z]):/, 'file:///$1:')));

const CODE_RE = /^(?:DMC\s*)?(\d{1,4}|B5200|BLANC|Blanc|ECRU|Ecru|White)$/;

async function readPdf(buf) {
  const lib = await pdfjs();
  const OPS = lib.OPS;
  const doc = await lib.getDocument({ data: new Uint8Array(buf), verbosity: 0, isEvalSupported: false }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const pg = await doc.getPage(i);
    // Metin öğeleri işlem listesinden (pdf.js'in getTextContent birleştirmesi olmadan, her yazı ayrı)
    const ol = await pg.getOperatorList();
    const items = [];
    let ctm = [1, 0, 0, 1, 0, 0], tm = [1, 0, 0, 1, 0, 0], lm = [1, 0, 0, 1, 0, 0], fs = 10;
    const stack = [];
    const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
    for (let k = 0; k < ol.fnArray.length; k++) {
      const fn = ol.fnArray[k], a = ol.argsArray[k];
      if (fn === OPS.save) stack.push(ctm.slice());
      else if (fn === OPS.restore) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
      else if (fn === OPS.transform) ctm = mul(a, ctm);
      else if (fn === OPS.beginText) { tm = [1, 0, 0, 1, 0, 0]; lm = tm.slice(); }
      else if (fn === OPS.setFont) fs = a[1];
      else if (fn === OPS.moveText) { lm = mul([1, 0, 0, 1, a[0], a[1]], lm); tm = lm.slice(); }
      else if (fn === OPS.setTextMatrix) { lm = a.slice(0, 6); tm = lm.slice(); }
      else if (fn === OPS.showText) {
        const glyphs = a[0];
        let str = '', adv = 0;
        for (const g of glyphs) { if (typeof g === 'number') { adv -= g / 1000 * fs; continue; } str += g.unicode || ''; adv += (g.width || 0) / 1000 * fs; }
        const m = mul(tm, ctm);
        const sc = Math.hypot(m[0], m[1]);
        if (str.trim()) items.push({ s: str.trim(), x: m[4], y: m[5], w: adv * sc, fs: fs * sc });
        tm = mul([1, 0, 0, 1, adv, 0], tm);
      }
    }
    pages.push({ n: i, view: pg.view, items, text: items.map((t) => t.s).join(' ') });
  }
  return { numPages: doc.numPages, pages };
}

const groupBy = (arr, keyFn) => { const m = new Map(); for (const a of arr) { const k = keyFn(a); if (!m.has(k)) m.set(k, []); m.get(k).push(a); } return m; };

/* PDF'teki anahtardan sembol → DMC eşlemesi (aynı satırda sembol + DMC kodu) */
function keyFromPdf(pages, symbols) {
  const map = new Map(), conflicts = [];
  for (const pg of pages) {
    const codes = [];
    pg.items.forEach((t, i) => {
      let s = t.s;
      if (s === 'DMC' && pg.items[i + 1]) s = 'DMC ' + pg.items[i + 1].s;
      const m = /DMC/.test(s) && CODE_RE.exec(s.replace(/\s+/g, ' '));
      if (m) codes.push({ ...t, code: m[1] });
    });
    for (const sym of pg.items) {
      if (!symbols.has(sym.s)) continue;
      // aynı satırda (dikey yakın), sembolün hemen sağındaki ilk DMC kodu
      let best = null, bd = 1e9;
      for (const c of codes) {
        const dx = c.x - (sym.x + sym.w), dy = Math.abs((c.y + c.fs * 0.35) - (sym.y + sym.fs * 0.35));
        if (dx < -1 || dx > 40 || dy > Math.max(sym.fs, c.fs) * 0.6) continue;
        if (dx < bd) { bd = dx; best = c; }
      }
      if (!best) continue;
      const prev = map.get(sym.s);
      if (prev && prev !== best.code) conflicts.push(`${sym.s}: ${prev} / ${best.code} (sayfa ${pg.n})`);
      map.set(sym.s, best.code);
    }
  }
  return { map, conflicts };
}

/* Bir şema sayfasından hücreleri çıkar */
function chartFromPage(pg, symbols) {
  const mc = /(?:Columns|Sütun)\s+(\d+)\s*[–-]\s*(\d+)/.exec(pg.text);
  const mr = /(?:Rows|Satır)\s+(\d+)\s*[–-]\s*(\d+)/.exec(pg.text);
  if (!mc || !mr) return null;
  const x0 = +mc[1] - 1, x1 = +mc[2], y0 = +mr[1] - 1, y1 = +mr[2];
  // koordinat numaraları (10'un katları)
  const nums = pg.items.filter((t) => /^\d+$/.test(t.s) && +t.s % 10 === 0 && Math.abs(t.fs - 6.5) < 0.3);
  const byY = [...groupBy(nums, (t) => Math.round(t.y * 2)).values()].sort((a, b) => b.length - a.length || b[0].y - a[0].y);
  const colL = (byY[0] || []).filter((t) => +t.s >= x0 && +t.s <= x1);
  const rest = nums.filter((t) => !colL.includes(t));
  const byR = [...groupBy(rest, (t) => Math.round((t.x + t.w) * 2)).values()].sort((a, b) => b.length - a.length);
  const rowL = (byR[0] || []).filter((t) => +t.s >= y0 && +t.s <= y1);
  const pitchOf = (L, f) => {
    if (L.length < 2) return null;
    const s = [...L].sort((a, b) => +a.s - +b.s);
    return Math.abs(f(s[s.length - 1]) - f(s[0])) / (+s[s.length - 1].s - +s[0].s);
  };
  const cx = (t) => t.x + t.w / 2;
  const pitch = pitchOf(colL, cx) || pitchOf(rowL, (t) => t.y);
  const problems = [];
  if (!pitch || !colL.length || !rowL.length) return { x0, x1, y0, y1, cells: null, problems: ['Koordinat numaraları okunamadı (ızgara konumu belirlenemedi)'] };
  // kolon çizgisi v: X(v) = cx(label) ; satır çizgisi v: Y(v) = baseline + k*fs (orta hizalı)
  const K = 0.35; // jsPDF 'middle' taban çizgisi kayması / punto (yaklaşık; hata payı hücre içinde kalır)
  const cRef = colL[0], rRef = rowL[0];
  const Xv = (c) => cx(cRef) + (c - +cRef.s) * pitch;
  const Yv = (r) => rRef.y + K * rRef.fs - (r - +rRef.s) * pitch;
  const gx0 = Xv(x0), gx1 = Xv(x1), gyTop = Yv(y0), gyBot = Yv(y1);
  const glyphs = pg.items.filter((t) => symbols.has(t.s) && cx(t) > gx0 && cx(t) < gx1 && t.y < gyTop && t.y > gyBot - pitch);
  const fsMed = glyphs.map((g) => g.fs).sort((a, b) => a - b)[Math.floor(glyphs.length / 2)] || 1;
  const cells = new Map();
  let maxDev = 0;
  for (const g of glyphs) {
    const colF = x0 + (cx(g) - gx0) / pitch;
    const rowF = y0 + (gyTop - (g.y + K * g.fs)) / pitch;
    const col = Math.floor(colF), row = Math.floor(rowF);
    if (col < x0 || col >= x1 || row < y0 || row >= y1) continue;
    const ratio = g.fs / fsMed, fx = colF - col;
    let kind = 0;
    if (ratio < 0.65) kind = fx > 0.5 ? 1 : 2; else if (ratio < 0.85) kind = 3;
    if (kind === 0 || kind === 3) maxDev = Math.max(maxDev, Math.abs(fx - 0.5), Math.abs(rowF - row - 0.5));
    const k = row * 100000 + col;
    if (cells.has(k)) problems.push(`Hücre (${col + 1},${row + 1}) iki sembol içeriyor`);
    cells.set(k, { x: col, y: row, s: g.s, kind });
  }
  if (maxDev > 0.3) problems.push(`Sembol hizası şüpheli (en büyük sapma ${maxDev.toFixed(2)} hücre)`);
  return { x0, x1, y0, y1, cells, pitch, maxDev, problems };
}

/* Ana veriyle karşılaştır. model: pattern-io modeli */
async function verifyPdf(buf, model, o = {}) {
  const res = { pages: 0, chartPages: 0, coverage: 0, mismatches: [], problems: [], key: {} };
  const doc = await readPdf(buf);
  res.pages = doc.numPages;
  const symbols = new Set(model.palette.map((c) => c.symbol));
  const masterSym = new Map(model.palette.map((c) => [c.symbol, String(c.code)]));
  // anahtar
  const { map: key, conflicts } = keyFromPdf(doc.pages, symbols);
  res.key = Object.fromEntries(key);
  res.problems.push(...conflicts.map((c) => 'Anahtarda çelişki: ' + c));
  for (const [s, code] of masterSym) {
    if (!key.has(s)) res.problems.push(`Anahtarda ${s} (DMC ${code}) bulunamadı`);
    else if (key.get(s) !== code) res.problems.push(`Anahtar hatalı: ${s} → DMC ${key.get(s)} (ana veri: DMC ${code})`);
  }
  // şema sayfaları
  const seen = new Int8Array(model.w * model.h);
  const got = new Map();
  for (const pg of doc.pages) {
    const ch = chartFromPage(pg, symbols);
    if (!ch) continue;
    res.chartPages++;
    res.problems.push(...ch.problems.map((p) => `Sayfa ${pg.n}: ${p}`));
    if (!ch.cells) continue;
    if (ch.x1 > model.w || ch.y1 > model.h) { res.problems.push(`Sayfa ${pg.n}: aralık desen dışında (${ch.x1}×${ch.y1})`); continue; }
    for (let y = ch.y0; y < ch.y1; y++) for (let x = ch.x0; x < ch.x1; x++) seen[y * model.w + x] = 1;
    for (const c of ch.cells.values()) {
      const i = c.y * model.w + c.x;
      if (got.has(i) && (got.get(i).s !== c.s)) res.problems.push(`Hücre (${c.x + 1},${c.y + 1}) sayfalar arasında farklı`);
      got.set(i, c);
    }
  }
  // karşılaştır
  let covered = 0;
  const symOf = (v) => (v >= 0 ? model.palette[v].symbol : null);
  for (let i = 0; i < model.w * model.h; i++) {
    if (!seen[i]) continue;
    covered++;
    const want = symOf(model.cells[i]);
    const g = got.get(i);
    const have = g ? g.s : null;
    const x = i % model.w, y = Math.floor(i / model.w);
    if (want !== have) res.mismatches.push({ x: x + 1, y: y + 1, expected: want ? `${want} DMC ${masterSym.get(want)}` : 'boş', found: have ? `${have} DMC ${key.get(have) || '?'}` : 'boş' });
    else if (g && !o.ignoreKind && g.kind !== model.kind[i]) res.mismatches.push({ x: x + 1, y: y + 1, expected: `tür ${model.kind[i]}`, found: `tür ${g.kind}` });
  }
  res.coverage = covered / (model.w * model.h);
  res.stitchesFound = got.size;
  if (res.chartPages && res.coverage < 1) res.problems.push(`Şema sayfaları desenin %${(res.coverage * 100).toFixed(1)}'ini kapsıyor (eksik hücre var)`);
  res.ok = res.chartPages > 0 && res.coverage === 1 && res.mismatches.length === 0 && res.problems.length === 0;
  return res;
}

module.exports = { readPdf, verifyPdf, keyFromPdf, chartFromPage };
