/* StitchAnatolia — çekirdek: yardımcılar, renk bilimi, desen modeli, geçmiş */
(function () {
  'use strict';
  const SA = (window.SA = window.SA || {});

  /* ---------------- yardımcılar ---------------- */
  const U = (SA.util = {});
  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  U.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  U.hexToRgb = (hex) => {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  U.rgbToHex = (r, g, b) => '#' + [r, g, b].map((v) => U.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  U.shade = (hex, f) => {
    // f<0 koyulaştır, f>0 aç
    const [r, g, b] = U.hexToRgb(hex);
    if (f < 0) return U.rgbToHex(r * (1 + f), g * (1 + f), b * (1 + f));
    return U.rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
  };
  U.luma = (hex) => {
    const [r, g, b] = U.hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  U.download = (blobOrUrl, name) => {
    const a = document.createElement('a');
    const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  U.canvasToBlob = (c, type = 'image/png', q = 0.92) => new Promise((res) => c.toBlob(res, type, q));
  U.safeName = (s) => (s || 'desen').toLowerCase().replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİ]/g, 'i').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'desen';
  U.debounce = (fn, ms) => {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  };
  U.nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  // basit deterministik rastgele sayı (doku üretimi için)
  U.rng = (seed) => {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  };

  /* ---------------- renk bilimi (Lab + CIEDE2000) ---------------- */
  const C = (SA.color = {});
  function srgbToLin(c) {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  C.rgbToLab = (r, g, b) => {
    const R = srgbToLin(r), G = srgbToLin(g), B = srgbToLin(b);
    let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
    let y = R * 0.2126 + G * 0.7152 + B * 0.0722;
    let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  C.de2000 = (l1, l2) => {
    const [L1, a1, b1] = l1, [L2, a2, b2] = l2;
    const rad = Math.PI / 180;
    const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2);
    const Cb = (C1 + C2) / 2;
    const G = 0.5 * (1 - Math.sqrt(Math.pow(Cb, 7) / (Math.pow(Cb, 7) + 6103515625)));
    const a1p = (1 + G) * a1, a2p = (1 + G) * a2;
    const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
    let h1p = Math.atan2(b1, a1p) / rad; if (h1p < 0) h1p += 360;
    let h2p = Math.atan2(b2, a2p) / rad; if (h2p < 0) h2p += 360;
    const dLp = L2 - L1, dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) {
      dhp = h2p - h1p;
      if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360;
    }
    const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * rad) / 2);
    const Lbp = (L1 + L2) / 2, Cbp = (C1p + C2p) / 2;
    let hbp = h1p + h2p;
    if (C1p * C2p !== 0) {
      if (Math.abs(h1p - h2p) > 180) hbp = h1p + h2p < 360 ? hbp + 360 : hbp - 360;
      hbp /= 2;
    }
    const T = 1 - 0.17 * Math.cos((hbp - 30) * rad) + 0.24 * Math.cos(2 * hbp * rad) + 0.32 * Math.cos((3 * hbp + 6) * rad) - 0.2 * Math.cos((4 * hbp - 63) * rad);
    const dTh = 30 * Math.exp(-Math.pow((hbp - 275) / 25, 2));
    const Rc = 2 * Math.sqrt(Math.pow(Cbp, 7) / (Math.pow(Cbp, 7) + 6103515625));
    const Sl = 1 + (0.015 * Math.pow(Lbp - 50, 2)) / Math.sqrt(20 + Math.pow(Lbp - 50, 2));
    const Sc = 1 + 0.045 * Cbp, Sh = 1 + 0.015 * Cbp * T;
    const Rt = -Math.sin(2 * dTh * rad) * Rc;
    return Math.sqrt(Math.pow(dLp / Sl, 2) + Math.pow(dCp / Sc, 2) + Math.pow(dHp / Sh, 2) + Rt * (dCp / Sc) * (dHp / Sh));
  };

  /* ---------------- DMC veritabanı ---------------- */
  const D = (SA.dmc = {});
  D.list = (window.DMC_COLORS || []).map(([code, name, hex]) => {
    const rgb = U.hexToRgb(hex);
    return { code, name, hex, lab: C.rgbToLab(rgb[0], rgb[1], rgb[2]) };
  });
  D.byCode = new Map(D.list.map((d) => [d.code.toLowerCase(), d]));
  D.get = (code) => D.byCode.get(String(code).toLowerCase());
  D.nearest = (r, g, b, pool) => {
    const lab = C.rgbToLab(r, g, b);
    let best = null, bd = Infinity;
    for (const d of pool || D.list) {
      const e = C.de2000(lab, d.lab);
      if (e < bd) { bd = e; best = d; }
    }
    return best;
  };
  D.search = (q) => {
    q = (q || '').trim().toLowerCase();
    if (!q) return D.list;
    return D.list.filter((d) => d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q) || d.hex.toLowerCase().includes(q));
  };
  // Türkçe renk adı anahtar kelimeleri ile arama kolaylığı
  const TR = { kirmizi: 'red', kırmızı: 'red', mavi: 'blue', yesil: 'green', yeşil: 'green', sari: 'yellow', sarı: 'yellow', siyah: 'black', beyaz: 'white', kahve: 'brown', pembe: 'pink', mor: 'violet', turuncu: 'orange', gri: 'gray', krem: 'cream', altin: 'gold', altın: 'gold', lacivert: 'navy', turkuaz: 'turquoise', bej: 'beige', bordo: 'garnet' };
  const _s = D.search;
  D.search = (q) => {
    const k = (q || '').trim().toLowerCase();
    if (TR[k]) return _s(TR[k]);
    return _s(q);
  };

  /* ---------------- semboller ---------------- */
  SA.SYMBOLS = ['●', '▲', '■', '◆', '★', '♥', '✚', '✖', '▼', '◀', '▶', '○', '△', '□', '◇', '☆', '♡', '◐', '◑', '⬟', '♣', '♠', '♦', '✿', '❖', '⊕', '⊗', '⊙', '#', '@', '%', '&', 'S', 'Z', 'X', 'N', 'K', 'M', 'W', 'Y', 'T', 'V', 'H', '=', '+', '÷', '~', '∞', 'Ω', 'Σ', 'Δ', 'Φ', 'Ψ', 'λ', 'μ', '¥', '£', '§', '¶', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

  /* ---------------- Desen modeli ----------------
     cells[i]  : palet indeksi (-1 = boş)
     kind[i]   : 0 tam çarpı, 1 yarım "/", 2 yarım "\", 3 ¾ ilmek
     back      : [{x1,y1,x2,y2,c}] kenar ilmeği (ızgara düğümleri üzerinde)
     knots     : [{x,y,c}] Fransız düğümü (düğüm noktaları)                  */
  class Pattern {
    constructor(w = 80, h = 100) {
      this.name = 'Yeni Desen';
      this.w = w;
      this.h = h;
      this.cells = new Int16Array(w * h).fill(-1);
      this.kind = new Uint8Array(w * h);
      this.back = [];
      this.knots = [];
      this.palette = [];
      this.fabric = { count: 14, color: '#F3EEE2', strands: 2, name: 'Aida 14 Krem' };
    }
    idx(x, y) { return y * this.w + x; }
    inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    get(x, y) { return this.inside(x, y) ? this.cells[y * this.w + x] : -1; }
    set(x, y, c, k = 0) {
      if (!this.inside(x, y)) return false;
      const i = y * this.w + x;
      if (this.cells[i] === c && this.kind[i] === k) return false;
      this.cells[i] = c;
      this.kind[i] = c < 0 ? 0 : k;
      return true;
    }
    addColor(code) {
      const d = SA.dmc.get(code);
      if (!d) return -1;
      const ex = this.palette.findIndex((p) => p.code === d.code);
      if (ex >= 0) return ex;
      const used = new Set(this.palette.map((p) => p.symbol));
      const symbol = SA.SYMBOLS.find((s) => !used.has(s)) || '?';
      this.palette.push({ code: d.code, name: d.name, hex: d.hex, symbol });
      return this.palette.length - 1;
    }
    removeColor(i) {
      for (let k = 0; k < this.cells.length; k++) {
        const v = this.cells[k];
        if (v === i) { this.cells[k] = -1; this.kind[k] = 0; } else if (v > i) this.cells[k] = v - 1;
      }
      this.back = this.back.filter((b) => b.c !== i).map((b) => ({ ...b, c: b.c > i ? b.c - 1 : b.c }));
      this.knots = this.knots.filter((b) => b.c !== i).map((b) => ({ ...b, c: b.c > i ? b.c - 1 : b.c }));
      this.palette.splice(i, 1);
    }
    replaceColor(from, to) {
      if (from === to) return;
      for (let k = 0; k < this.cells.length; k++) if (this.cells[k] === from) this.cells[k] = to;
      this.back.forEach((b) => { if (b.c === from) b.c = to; });
      this.knots.forEach((b) => { if (b.c === from) b.c = to; });
    }
    counts() {
      const n = new Array(this.palette.length).fill(0);
      const half = new Array(this.palette.length).fill(0);
      const backLen = new Array(this.palette.length).fill(0);
      const knots = new Array(this.palette.length).fill(0);
      for (let k = 0; k < this.cells.length; k++) {
        const v = this.cells[k];
        if (v >= 0) {
          if (this.kind[k] === 0) n[v]++;
          else if (this.kind[k] === 3) n[v] += 0.75;
          else half[v]++;
        }
      }
      for (const b of this.back) if (b.c >= 0 && b.c < backLen.length) backLen[b.c] += Math.hypot(b.x2 - b.x1, b.y2 - b.y1);
      for (const b of this.knots) if (b.c >= 0 && b.c < knots.length) knots[b.c]++;
      return { full: n, half, backLen, knots };
    }
    // çile tahmini: 1 çile = 8 m, 6 tel
    skeins() {
      const { full, half, backLen, knots } = this.counts();
      const cell = 2.54 / this.fabric.count; // cm
      const s = this.fabric.strands;
      return this.palette.map((_, i) => {
        const perStitch = cell * (2 * Math.SQRT2 + 2) * 1.25; // cm, tek tel
        const cm = (full[i] * perStitch + half[i] * perStitch * 0.5 + backLen[i] * cell * 2.2 + knots[i] * 4) * s;
        return { cm, skeins: cm / (800 * 6) };
      });
    }
    stitchCount() {
      let n = 0;
      for (let k = 0; k < this.cells.length; k++) if (this.cells[k] >= 0) n++;
      return n;
    }
    bounds() {
      let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++)
          if (this.cells[y * this.w + x] >= 0) {
            if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
          }
      for (const b of this.back) {
        x0 = Math.min(x0, Math.floor(Math.min(b.x1, b.x2))); y0 = Math.min(y0, Math.floor(Math.min(b.y1, b.y2)));
        x1 = Math.max(x1, Math.ceil(Math.max(b.x1, b.x2)) - 1); y1 = Math.max(y1, Math.ceil(Math.max(b.y1, b.y2)) - 1);
      }
      if (x1 < 0) return null;
      return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }
    resize(nw, nh, ax = 0.5, ay = 0.5) {
      const dx = Math.round((nw - this.w) * ax), dy = Math.round((nh - this.h) * ay);
      const cells = new Int16Array(nw * nh).fill(-1), kind = new Uint8Array(nw * nh);
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const X = x + dx, Y = y + dy;
          if (X >= 0 && Y >= 0 && X < nw && Y < nh) {
            cells[Y * nw + X] = this.cells[y * this.w + x];
            kind[Y * nw + X] = this.kind[y * this.w + x];
          }
        }
      this.back = this.back.map((b) => ({ ...b, x1: b.x1 + dx, x2: b.x2 + dx, y1: b.y1 + dy, y2: b.y2 + dy }));
      this.knots = this.knots.map((b) => ({ ...b, x: b.x + dx, y: b.y + dy }));
      this.w = nw; this.h = nh; this.cells = cells; this.kind = kind;
    }
    clone() {
      const p = new Pattern(this.w, this.h);
      p.name = this.name;
      p.cells = this.cells.slice();
      p.kind = this.kind.slice();
      p.back = this.back.map((b) => ({ ...b }));
      p.knots = this.knots.map((b) => ({ ...b }));
      p.palette = this.palette.map((c) => ({ ...c }));
      p.fabric = { ...this.fabric };
      return p;
    }
    toJSON() {
      // sıkıştırılmış (RLE) kayıt
      const rle = [];
      let prev = null, run = 0;
      for (let i = 0; i < this.cells.length; i++) {
        const v = this.cells[i] + ':' + this.kind[i];
        if (v === prev) run++;
        else { if (prev !== null) rle.push(prev + 'x' + run); prev = v; run = 1; }
      }
      if (prev !== null) rle.push(prev + 'x' + run);
      return { app: 'StitchAnatolia', version: 1, code: this.code || undefined, name: this.name, w: this.w, h: this.h, fabric: this.fabric, palette: this.palette, cells: rle.join(','), back: this.back, knots: this.knots };
    }
    static fromJSON(o) {
      const p = new Pattern(o.w, o.h);
      p.name = o.name || 'Desen';
      if (o.code) p.code = o.code;
      p.fabric = Object.assign(p.fabric, o.fabric || {});
      p.palette = (o.palette || []).map((c) => ({ ...c }));
      let i = 0;
      for (const tok of String(o.cells || '').split(',')) {
        if (!tok) continue;
        const [vk, n] = tok.split('x');
        const [v, k] = vk.split(':').map(Number);
        for (let j = 0; j < +n && i < p.cells.length; j++, i++) { p.cells[i] = v; p.kind[i] = k || 0; }
      }
      p.back = (o.back || []).map((b) => ({ ...b }));
      p.knots = (o.knots || []).map((b) => ({ ...b }));
      return p;
    }
  }
  SA.Pattern = Pattern;

  /* ---------------- Geri al / ileri al ---------------- */
  class History {
    constructor(limit = 80) { this.undoStack = []; this.redoStack = []; this.limit = limit; }
    push(p) {
      this.undoStack.push(p.clone());
      if (this.undoStack.length > this.limit) this.undoStack.shift();
      this.redoStack = [];
    }
    undo(cur) {
      if (!this.undoStack.length) return null;
      this.redoStack.push(cur.clone());
      return this.undoStack.pop();
    }
    redo(cur) {
      if (!this.redoStack.length) return null;
      this.undoStack.push(cur.clone());
      return this.redoStack.pop();
    }
    clear() { this.undoStack = []; this.redoStack = []; }
  }
  SA.History = History;

  /* ---------------- Kumaş ön ayarları ---------------- */
  SA.FABRICS = [
    { name: 'Aida Beyaz', color: '#FBFAF6' },
    { name: 'Aida Krem', color: '#F3EEE2' },
    { name: 'Aida Ekru', color: '#E9E0CB' },
    { name: 'Keten Doğal', color: '#D9CDB4' },
    { name: 'Açık Gri', color: '#D8D8D6' },
    { name: 'Gök Mavisi', color: '#C9DCE8' },
    { name: 'Lacivert', color: '#26324D' },
    { name: 'Siyah', color: '#1E1E1E' },
  ];

  /* ---------------- basit bildirim ---------------- */
  SA.toast = (msg, ms = 2600) => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), ms);
  };
  SA.busy = (on, msg) => {
    const b = document.getElementById('busy');
    if (!b) return;
    b.style.display = on ? 'flex' : 'none';
    if (msg) b.querySelector('span').textContent = msg;
  };
})();
