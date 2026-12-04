/* StitchAnatolia — ana desen verisi (master) okuma/yazma, istatistik, OXS/SVG/CSV.
   Tarayıcıda window.SA.io, Node'da require('./pattern-io.js') olarak çalışır.
   Bu dosya desenin TEK doğruluk kaynağı biçimini tanımlar. Hiçbir işlem ölçek/renk değiştirmez. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.SA = root.SA || {}; root.SA.io = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const FORMAT = 'stitchanatolia.pattern';
  const VERSION = 2;
  const ALPH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const KIND_CH = ['.', '/', '\\', '3']; // 0 tam, 1 yarım /, 2 yarım \, 3 ¾
  const KIND_NAME = ['full', 'half/', 'half\\', 'three-quarter'];

  /* ---------- SHA-256 (eşzamanlı, bağımlılıksız) ---------- */
  function sha256(str) {
    const utf8 = unescape(encodeURIComponent(str));
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const l = utf8.length, words = [];
    for (let i = 0; i < l; i++) words[i >> 2] |= utf8.charCodeAt(i) << (24 - (i % 4) * 8);
    words[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    const n = (((l + 8) >> 6) + 1) * 16;
    for (let i = (l >> 2) + 1; i < n; i++) words[i] = words[i] | 0;
    words[n - 1] = l * 8;
    const w = new Array(64);
    const r = (x, c) => (x >>> c) | (x << (32 - c));
    for (let i = 0; i < n; i += 16) {
      let [a, b, c, d, e, f, g, h] = H;
      for (let j = 0; j < 64; j++) {
        if (j < 16) w[j] = words[i + j] | 0;
        else {
          const s0 = r(w[j - 15], 7) ^ r(w[j - 15], 18) ^ (w[j - 15] >>> 3);
          const s1 = r(w[j - 2], 17) ^ r(w[j - 2], 19) ^ (w[j - 2] >>> 10);
          w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
        }
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  /* ---------- model ----------
     model = { code, name, w, h, cells:Int16Array(-1 boş), kind:Uint8Array, palette:[{code,name,hex,symbol}],
               back:[{x1,y1,x2,y2,c}], knots:[{x,y,c}], fabric:{count,label,color,strands}, meta:{} } */
  function emptyModel(w, h) {
    return { code: '', name: '', w, h, cells: new Int16Array(w * h).fill(-1), kind: new Uint8Array(w * h), palette: [], back: [], knots: [], fabric: { count: 14, label: '14 CT', color: '#F3EEE2', strands: 2 }, meta: {} };
  }

  function gridRows(m) {
    if (m.palette.length > ALPH.length) throw new Error(`En fazla ${ALPH.length} renk desteklenir (${m.palette.length})`);
    const rows = [];
    for (let y = 0; y < m.h; y++) {
      let s = '';
      for (let x = 0; x < m.w; x++) { const v = m.cells[y * m.w + x]; s += v < 0 ? '.' : ALPH[v]; }
      rows.push(s);
    }
    return rows;
  }
  function kindRows(m) {
    let any = false;
    const rows = [];
    for (let y = 0; y < m.h; y++) {
      let s = '';
      for (let x = 0; x < m.w; x++) { const i = y * m.w + x; const k = m.cells[i] < 0 ? 0 : m.kind[i]; if (k) any = true; s += KIND_CH[k]; }
      rows.push(s);
    }
    return any ? rows : null;
  }
  // değişmez içerik özeti: ölçü + renk kodları + hücreler + türler + kenar ilmeği + düğüm
  function checksum(m) {
    const pal = m.palette.map((p) => p.code).join(',');
    const kr = kindRows(m);
    const back = m.back.map((b) => `${b.x1},${b.y1},${b.x2},${b.y2},${b.c}`).join(';');
    const knots = m.knots.map((k) => `${k.x},${k.y},${k.c}`).join(';');
    return sha256(`${m.w}x${m.h}|${pal}|${gridRows(m).join('/')}|${kr ? kr.join('/') : ''}|${back}|${knots}`);
  }

  function toMaster(m, extra = {}) {
    const st = stats(m);
    const out = {
      format: FORMAT,
      version: VERSION,
      code: m.code || '',
      name: m.name || '',
      width: m.w,
      height: m.h,
      fabric: { ...m.fabric },
      palette: m.palette.map((p, i) => ({ index: i, dmc: p.code, name: p.name, hex: p.hex, symbol: p.symbol, ...(p.verified !== undefined ? { verified: p.verified } : {}) })),
      grid: gridRows(m),
    };
    const kr = kindRows(m);
    if (kr) out.kinds = kr;
    if (m.back.length) out.backstitch = m.back.map((b) => ({ ...b }));
    if (m.knots.length) out.knots = m.knots.map((k) => ({ ...k }));
    out.computed = { stitches: st.stitches, empty: st.empty, colors: st.colorsUsed, perColor: st.perColorTotal };
    if (m.expected) out.expected = m.expected;
    if (m.meta && Object.keys(m.meta).length) out.meta = m.meta;
    Object.assign(out, extra);
    out.checksum = checksum(m);
    return out;
  }

  function fromMaster(j) {
    if (!j || j.format !== FORMAT) throw new Error('Desen dosyası biçimi tanınmadı (format alanı yok)');
    if (j.version > VERSION) throw new Error(`Bu desen dosyası daha yeni bir sürümle yazılmış (v${j.version})`);
    const w = j.width, h = j.height;
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1) throw new Error('Geçersiz ölçü');
    if (!Array.isArray(j.grid) || j.grid.length !== h) throw new Error(`grid satır sayısı ${j.grid && j.grid.length} ≠ yükseklik ${h}`);
    const m = emptyModel(w, h);
    m.code = j.code || ''; m.name = j.name || '';
    m.fabric = { ...m.fabric, ...(j.fabric || {}) };
    m.palette = (j.palette || []).map((p) => ({ code: String(p.dmc), name: p.name, hex: p.hex, symbol: p.symbol, ...(p.verified !== undefined ? { verified: p.verified } : {}) }));
    j.grid.forEach((row, y) => {
      if (row.length !== w) throw new Error(`grid satır ${y + 1} uzunluğu ${row.length} ≠ genişlik ${w}`);
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const v = ALPH.indexOf(ch);
        if (v < 0 || v >= m.palette.length) throw new Error(`grid (${x + 1},${y + 1}) geçersiz renk karakteri "${ch}"`);
        m.cells[y * w + x] = v;
      }
    });
    if (j.kinds) {
      if (j.kinds.length !== h) throw new Error('kinds satır sayısı hatalı');
      j.kinds.forEach((row, y) => {
        for (let x = 0; x < w; x++) {
          const k = KIND_CH.indexOf(row[x]);
          if (k < 0) throw new Error(`kinds (${x + 1},${y + 1}) geçersiz "${row[x]}"`);
          m.kind[y * w + x] = k;
        }
      });
    }
    m.back = (j.backstitch || []).map((b) => ({ x1: +b.x1, y1: +b.y1, x2: +b.x2, y2: +b.y2, c: +b.c }));
    m.knots = (j.knots || []).map((k) => ({ x: +k.x, y: +k.y, c: +k.c }));
    m.expected = j.expected || null;
    m.meta = j.meta || {};
    if (j.checksum && j.checksum !== checksum(m)) throw new Error('Desen dosyası bozulmuş ya da elle değiştirilmiş: checksum eşleşmiyor');
    return m;
  }

  /* ---------- istatistik (tek tanım) ---------- */
  function stats(m) {
    const n = m.palette.length;
    const full = new Array(n).fill(0), half = new Array(n).fill(0), tq = new Array(n).fill(0);
    let stitches = 0, empty = 0;
    for (let i = 0; i < m.cells.length; i++) {
      const v = m.cells[i];
      if (v < 0) { empty++; continue; }
      stitches++;
      const k = m.kind[i];
      if (k === 0) full[v]++; else if (k === 3) tq[v]++; else half[v]++;
    }
    const back = new Array(n).fill(0), knots = new Array(n).fill(0);
    for (const b of m.back) back[b.c] += Math.hypot(b.x2 - b.x1, b.y2 - b.y1);
    for (const k of m.knots) knots[k.c]++;
    const perColor = {}, perColorTotal = {};
    let colorsUsed = 0;
    m.palette.forEach((p, i) => {
      const tot = full[i] + half[i] + tq[i];
      perColor[p.code] = { full: full[i], half: half[i], threeQuarter: tq[i], total: tot, backstitchLen: +back[i].toFixed(2), knots: knots[i] };
      perColorTotal[p.code] = tot;
      if (tot || back[i] || knots[i]) colorsUsed++;
    });
    return { width: m.w, height: m.h, cells: m.w * m.h, stitches, empty, full: full.reduce((a, b) => a + b, 0), half: half.reduce((a, b) => a + b, 0), threeQuarter: tq.reduce((a, b) => a + b, 0), backstitches: m.back.length, knots: m.knots.length, colorsUsed, paletteSize: n, perColor, perColorTotal };
  }

  /* ---------- ilmek listesi (CSV) ---------- */
  function stitchesCsv(m) {
    const L = ['x,y,filled,kind,dmc,hex,symbol,name'];
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const i = y * m.w + x, v = m.cells[i];
        if (v < 0) { L.push(`${x + 1},${y + 1},0,,,,,`); continue; }
        const p = m.palette[v];
        L.push(`${x + 1},${y + 1},1,${KIND_NAME[m.kind[i]]},${p.code},${p.hex},${p.symbol},"${String(p.name).replace(/"/g, '""')}"`);
      }
    return L.join('\n') + '\n';
  }

  /* ---------- SVG (1 hücre = 1 kare, renkler birebir) ---------- */
  function toSVG(m, cell = 10) {
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${m.w * cell}" height="${m.h * cell}" viewBox="0 0 ${m.w} ${m.h}" shape-rendering="crispEdges">`, `<title>${esc(m.code + ' ' + m.name)}</title>`];
    m.palette.forEach((p, i) => {
      const rects = [];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.cells[y * m.w + x] === i) rects.push(`M${x} ${y}h1v1h-1z`);
      if (rects.length) out.push(`<path data-dmc="${esc(p.code)}" fill="${p.hex}" d="${rects.join('')}"/>`);
    });
    for (const b of m.back) out.push(`<line data-dmc="${esc(m.palette[b.c].code)}" x1="${b.x1}" y1="${b.y1}" x2="${b.x2}" y2="${b.y2}" stroke="${m.palette[b.c].hex}" stroke-width="0.15" stroke-linecap="round"/>`);
    for (const k of m.knots) out.push(`<circle data-dmc="${esc(m.palette[k.c].code)}" cx="${k.x}" cy="${k.y}" r="0.25" fill="${m.palette[k.c].hex}"/>`);
    out.push('</svg>');
    return out.join('\n');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- OXS (Open Cross Stitch, XML) ----------
     palindex 0 = kumaş; renkler 1'den başlar. Yarım ilmekler partstitch olarak yazılır. */
  function toOXS(m, info = {}) {
    const hx = (h) => h.replace('#', '').toUpperCase();
    const L = ['<?xml version="1.0" encoding="UTF-8"?>', '<chart>', '<format comments01="Designed to allow interchange of basic pattern data between any cross stitch style software" comments02="the \'properties\' section establishes size, copyright, authorship and software used" />'];
    L.push(`<properties oxsversion="1.0" software="StitchAnatolia" software_version="2" chartheight="${m.h}" chartwidth="${m.w}" charttitle="${esc((m.code ? m.code + ' ' : '') + m.name)}" author="${esc(info.author || '')}" copyright="${esc(info.copyright || '')}" instructions="" stitchesperinch="${m.fabric.count}" stitchesperinch_y="${m.fabric.count}" palettecount="${m.palette.length}" />`);
    L.push('<palette>');
    L.push(`<palette_item index="0" number="cloth" name="cloth" color="${hx(m.fabric.color)}" printcolor="FFFFFF" blendcolor="nil" comments="aida" strands="${m.fabric.strands}" symbol="0" dashpattern="" bsstrands="${m.fabric.strands}" bscolor="000000" />`);
    m.palette.forEach((p, i) => L.push(`<palette_item index="${i + 1}" number="DMC ${esc(p.code)}" name="${esc(p.name)}" color="${hx(p.hex)}" printcolor="${hx(p.hex)}" blendcolor="nil" comments="" strands="${m.fabric.strands}" symbol="${esc(p.symbol)}" dashpattern="" bsstrands="1" bscolor="${hx(p.hex)}" />`));
    L.push('</palette>', '<fullstitches>');
    const part = [];
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const i = y * m.w + x, v = m.cells[i];
        if (v < 0) continue;
        const k = m.kind[i];
        if (k === 0) L.push(`<stitch x="${x}" y="${y}" palindex="${v + 1}" />`);
        else part.push(`<partstitch x="${x}" y="${y}" palindex1="${v + 1}" palindex2="0" direction="${k === 1 ? 4 : k === 2 ? 3 : 1}" sa_kind="${k}" />`);
      }
    L.push('</fullstitches>', '<partstitches>', ...part, '</partstitches>', '<backstitches>');
    m.back.forEach((b, s) => L.push(`<backstitch x1="${b.x1}" y1="${b.y1}" x2="${b.x2}" y2="${b.y2}" palindex="${b.c + 1}" objecttype="backstitch" sequence="${s}" />`));
    L.push('</backstitches>', '<ornaments_inc_knots_and_beads>');
    m.knots.forEach((k) => L.push(`<object x1="${k.x}" y1="${k.y}" palindex="${k.c + 1}" objecttype="knot" />`));
    L.push('</ornaments_inc_knots_and_beads>', '<commentboxes />', '</chart>');
    return L.join('\n') + '\n';
  }
  function attrs(tag) {
    const o = {};
    tag.replace(/([\w:]+)="([^"]*)"/g, (_, k, v) => { o[k] = v.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return ''; });
    return o;
  }
  function fromOXS(xml) {
    const prop = attrs((xml.match(/<properties\b[^>]*>/) || [''])[0]);
    const w = +prop.chartwidth, h = +prop.chartheight;
    if (!w || !h) throw new Error('OXS: chartwidth/chartheight yok');
    const m = emptyModel(w, h);
    m.name = prop.charttitle || '';
    if (+prop.stitchesperinch) m.fabric.count = +prop.stitchesperinch;
    const items = (xml.match(/<palette_item\b[^>]*>/g) || []).map(attrs);
    const map = new Map();
    for (const it of items) {
      if (it.index === '0' || /^cloth$/i.test(it.number)) { if (it.color) m.fabric.color = '#' + it.color; continue; }
      const code = String(it.number || '').replace(/^\s*DMC\s*/i, '').trim();
      map.set(+it.index, m.palette.length);
      m.palette.push({ code, name: it.name || '', hex: '#' + (it.color || '000000').toUpperCase(), symbol: it.symbol || '?' });
    }
    for (const a of (xml.match(/<stitch\b[^>]*>/g) || []).map(attrs)) {
      const c = map.get(+a.palindex); if (c === undefined) continue;
      m.cells[+a.y * w + +a.x] = c; m.kind[+a.y * w + +a.x] = 0;
    }
    for (const a of (xml.match(/<partstitch\b[^>]*>/g) || []).map(attrs)) {
      const c = map.get(+a.palindex1); if (c === undefined) continue;
      const k = a.sa_kind !== undefined ? +a.sa_kind : (+a.direction === 4 ? 1 : +a.direction === 3 ? 2 : 3);
      m.cells[+a.y * w + +a.x] = c; m.kind[+a.y * w + +a.x] = k;
    }
    for (const a of (xml.match(/<backstitch\b[^>]*>/g) || []).map(attrs)) {
      const c = map.get(+a.palindex); if (c === undefined) continue;
      m.back.push({ x1: +a.x1, y1: +a.y1, x2: +a.x2, y2: +a.y2, c });
    }
    for (const a of (xml.match(/<object\b[^>]*>/g) || []).map(attrs)) {
      if (!/knot/i.test(a.objecttype || '')) continue;
      const c = map.get(+a.palindex); if (c === undefined) continue;
      m.knots.push({ x: +a.x1, y: +a.y1, c });
    }
    return m;
  }

  /* ---------- karşılaştırma (hücre bazında) ---------- */
  function diff(a, b, limit = 20) {
    const issues = [];
    if (a.w !== b.w || a.h !== b.h) return { equal: false, issues: [`ölçü ${a.w}×${a.h} ≠ ${b.w}×${b.h}`], mismatches: -1 };
    let mism = 0;
    for (let i = 0; i < a.cells.length; i++) {
      const va = a.cells[i], vb = b.cells[i];
      const ca = va < 0 ? null : a.palette[va].code, cb = vb < 0 ? null : b.palette[vb].code;
      const ka = va < 0 ? 0 : a.kind[i], kb = vb < 0 ? 0 : b.kind[i];
      if (ca !== cb || ka !== kb) {
        mism++;
        if (issues.length < limit) issues.push(`(${(i % a.w) + 1},${Math.floor(i / a.w) + 1}): ${ca || 'boş'}${ka ? '/' + KIND_NAME[ka] : ''} ≠ ${cb || 'boş'}${kb ? '/' + KIND_NAME[kb] : ''}`);
      }
    }
    return { equal: mism === 0, mismatches: mism, issues };
  }

  /* ---------- tarayıcı Pattern nesnesi ile dönüşüm ---------- */
  function toPattern(m, SA) {
    const p = new SA.Pattern(m.w, m.h);
    p.name = m.name;
    p.code = m.code;
    p.cells = Int16Array.from(m.cells);
    p.kind = Uint8Array.from(m.kind);
    p.palette = m.palette.map((c) => ({ code: c.code, name: c.name, hex: c.hex, symbol: c.symbol }));
    p.back = m.back.map((b) => ({ ...b }));
    p.knots = m.knots.map((k) => ({ ...k }));
    p.fabric = { count: m.fabric.count, color: m.fabric.color, strands: m.fabric.strands, name: m.fabric.name || '', countLabel: m.fabric.label || '' };
    return p;
  }
  function fromPattern(p) {
    const m = emptyModel(p.w, p.h);
    m.code = p.code || ''; m.name = p.name || '';
    m.cells = Int16Array.from(p.cells); m.kind = Uint8Array.from(p.kind);
    m.palette = p.palette.map((c) => ({ code: c.code, name: c.name, hex: c.hex, symbol: c.symbol }));
    m.back = p.back.map((b) => ({ ...b })); m.knots = p.knots.map((k) => ({ ...k }));
    m.fabric = { count: p.fabric.count, label: p.fabric.countLabel || `${p.fabric.count} CT`, color: p.fabric.color, strands: p.fabric.strands };
    return m;
  }

  return { FORMAT, VERSION, ALPH, KIND_NAME, sha256, emptyModel, checksum, toMaster, fromMaster, stats, stitchesCsv, toSVG, toOXS, fromOXS, diff, toPattern, fromPattern, gridRows };
});
