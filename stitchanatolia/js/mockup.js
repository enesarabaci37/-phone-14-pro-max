/* StitchAnatolia — Mockup Stüdyosu
   - Hazır sahneler (kasnak, çerçeve, masa üstü, yastık)
   - Kendi PSD mockup'larınız: akıllı nesne (Smart Object) otomatik bulunur, desen içine yerleşir,
     katmanlar blend modları, opaklık, maskeler ve kırpma maskeleriyle yeniden birleştirilir
   - PNG/JPG mockup'lar: 4 köşeyi sürükleyerek perspektif yerleşim + doku/gölge aktarımı
   - Toplu dışa aktarma (ZIP), filigran                                                        */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const R = SA.render;
  const M = (SA.mockup = {});

  /* ================= IndexedDB ================= */
  const DB_NAME = 'stitchanatolia', STORE = 'templates';
  function db() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function dbAll() {
    const d = await db();
    return new Promise((res, rej) => {
      const q = d.transaction(STORE).objectStore(STORE).getAll();
      q.onsuccess = () => res(q.result || []);
      q.onerror = () => rej(q.error);
    });
  }
  async function dbPut(o) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(STORE, 'readwrite');
      t.objectStore(STORE).put(o);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
  }
  async function dbDel(id) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(STORE, 'readwrite');
      t.objectStore(STORE).delete(id);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
  }

  /* ================= Perspektif ================= */
  function squareToQuad(q) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = q; // TL, TR, BR, BL
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    let a, b, c, d, e, f, g, h;
    if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) {
      a = x1 - x0; b = x3 - x0; c = x0; d = y1 - y0; e = y3 - y0; f = y0; g = 0; h = 0;
    } else {
      const den = dx1 * dy2 - dx2 * dy1;
      g = (dx3 * dy2 - dx2 * dy3) / den;
      h = (dx1 * dy3 - dx3 * dy1) / den;
      a = x1 - x0 + g * x1; b = x3 - x0 + h * x3; c = x0;
      d = y1 - y0 + g * y1; e = y3 - y0 + h * y3; f = y0;
    }
    const map = (u, v) => { const w = g * u + h * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w]; };
    map.affine = g === 0 && h === 0;
    return map;
  }
  function drawTri(ctx, img, s0, s1, s2, d0, d1, d2) {
    // kenar boşluklarını önlemek için hedef üçgeni hafif büyüt
    const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3;
    const grow = (p) => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * 0.7, p[1] + (dy / l) * 0.7]; };
    const D0 = grow(d0), D1 = grow(d1), D2 = grow(d2);
    const den = s0[0] * (s1[1] - s2[1]) + s1[0] * (s2[1] - s0[1]) + s2[0] * (s0[1] - s1[1]);
    if (Math.abs(den) < 1e-9) return;
    const a = (d0[0] * (s1[1] - s2[1]) + d1[0] * (s2[1] - s0[1]) + d2[0] * (s0[1] - s1[1])) / den;
    const b = (d0[1] * (s1[1] - s2[1]) + d1[1] * (s2[1] - s0[1]) + d2[1] * (s0[1] - s1[1])) / den;
    const c = (d0[0] * (s2[0] - s1[0]) + d1[0] * (s0[0] - s2[0]) + d2[0] * (s1[0] - s0[0])) / den;
    const d = (d0[1] * (s2[0] - s1[0]) + d1[1] * (s0[0] - s2[0]) + d2[1] * (s1[0] - s0[0])) / den;
    const e = (d0[0] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[0] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[0] * (s0[0] * s1[1] - s1[0] * s0[1])) / den;
    const f = (d0[1] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[1] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[1] * (s0[0] * s1[1] - s1[0] * s0[1])) / den;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(D0[0], D0[1]); ctx.lineTo(D1[0], D1[1]); ctx.lineTo(D2[0], D2[1]);
    ctx.closePath();
    ctx.clip();
    ctx.transform(a, b, c, d, e, f);
    const minX = Math.max(0, Math.floor(Math.min(s0[0], s1[0], s2[0])) - 2), minY = Math.max(0, Math.floor(Math.min(s0[1], s1[1], s2[1])) - 2);
    const maxX = Math.min(img.width, Math.ceil(Math.max(s0[0], s1[0], s2[0])) + 2), maxY = Math.min(img.height, Math.ceil(Math.max(s0[1], s1[1], s2[1])) + 2);
    if (maxX > minX && maxY > minY) ctx.drawImage(img, minX, minY, maxX - minX, maxY - minY, minX, minY, maxX - minX, maxY - minY);
    ctx.restore();
  }
  /* img'yi quad'a (hedef ctx koordinatlarında) çiz */
  M.warp = (ctx, img, quad) => {
    const map = squareToQuad(quad);
    const N = map.affine ? 1 : 18;
    const W = img.width, H = img.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (map.affine) {
      // tek dönüşüm (en net sonuç)
      const [x0, y0, x1, y1, , , x3, y3] = quad;
      ctx.save();
      ctx.transform((x1 - x0) / W, (y1 - y0) / W, (x3 - x0) / H, (y3 - y0) / H, x0, y0);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
      return;
    }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const u0 = i / N, u1 = (i + 1) / N, v0 = j / N, v1 = (j + 1) / N;
        const p00 = map(u0, v0), p10 = map(u1, v0), p11 = map(u1, v1), p01 = map(u0, v1);
        const s00 = [u0 * W, v0 * H], s10 = [u1 * W, v0 * H], s11 = [u1 * W, v1 * H], s01 = [u0 * W, v1 * H];
        drawTri(ctx, img, s00, s10, s11, p00, p10, p11);
        drawTri(ctx, img, s00, s11, s01, p00, p11, p01);
      }
  };

  /* ================= PSD birleştirme ================= */
  const BLEND = {
    normal: 'source-over', multiply: 'multiply', screen: 'screen', overlay: 'overlay', darken: 'darken', lighten: 'lighten',
    'color dodge': 'color-dodge', 'color burn': 'color-burn', 'hard light': 'hard-light', 'soft light': 'soft-light',
    difference: 'difference', exclusion: 'exclusion', hue: 'hue', saturation: 'saturation', color: 'color', luminosity: 'luminosity',
    'linear dodge': 'lighter', 'linear burn': 'multiply', 'darker color': 'darken', 'lighter color': 'lighten', 'pass through': 'source-over',
  };
  const blendOf = (m) => BLEND[m] || 'source-over';

  // raster: {c, x, y, s}  c'nin pikseli = s × belge birimi, belge koordinatında (x,y)
  function drawRaster(tctx, t, r) {
    tctx.drawImage(r.c, (r.x - t.x) * t.s, (r.y - t.y) * t.s, (r.c.width / r.s) * t.s, (r.c.height / r.s) * t.s);
  }
  function applyMask(r, mask) {
    const c = U.canvas(r.c.width, r.c.height), x = c.getContext('2d');
    const dv = mask.defaultColor || 0;
    x.fillStyle = `rgb(${dv},${dv},${dv})`;
    x.fillRect(0, 0, c.width, c.height);
    if (mask.canvas) drawRaster(x, r, { c: mask.canvas, x: mask.left || 0, y: mask.top || 0, s: 1 });
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; d[i] = d[i + 1] = d[i + 2] = 0; }
    x.putImageData(id, 0, 0);
    const out = U.canvas(r.c.width, r.c.height), o = out.getContext('2d');
    o.drawImage(r.c, 0, 0);
    o.globalCompositeOperation = 'destination-in';
    o.drawImage(c, 0, 0);
    return { c: out, x: r.x, y: r.y, s: r.s };
  }
  /* ---------- Akıllı nesne geometrisi: perspektif + Photoshop warp (Bezier / quilt ızgarası) ---------- */
  const unitVal = (v) => (v && typeof v === 'object' ? v.value : +v || 0);
  function bern(t) { const m = 1 - t; return [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]; }
  /* L: akıllı nesne katmanı, quadOverride: elle düzenlenmiş köşeler
     Dönüş: F(u,v) -> [x,y] belge koordinatı (u,v ∈ [0,1] akıllı nesne içeriği) */
  M.soMapping = (L, quadOverride) => {
    const quad = quadOverride || M.soQuad(L);
    const H = squareToQuad(quad);
    const w = L.placedLayer.warp, e = w && w.customEnvelopeWarp;
    const plain = { F: H, affine: H.affine, warped: false };
    if (!w || w.style !== 'custom' || !e || !e.meshPoints) return plain;
    const pts = e.meshPoints;
    const rows = w.deformNumRows || 4, cols = w.deformNumCols || 4;
    if (pts.length !== rows * cols || (rows - 1) % 3 || (cols - 1) % 3) return plain;
    const b = w.bounds || {};
    const bl = unitVal(b.left), bt = unitVal(b.top), br = unitVal(b.right), bb = unitVal(b.bottom);
    const sx = e.quiltSliceX && e.quiltSliceX.length === (cols - 1) / 3 + 1 ? e.quiltSliceX : null;
    const sy = e.quiltSliceY && e.quiltSliceY.length === (rows - 1) / 3 + 1 ? e.quiltSliceY : null;
    const slX = sx || Array.from({ length: (cols - 1) / 3 + 1 }, (_, i) => bl + ((br - bl) * i * 3) / (cols - 1));
    const slY = sy || Array.from({ length: (rows - 1) / 3 + 1 }, (_, i) => bt + ((bb - bt) * i * 3) / (rows - 1));
    const x0 = slX[0], xn = slX[slX.length - 1], y0 = slY[0], yn = slY[slY.length - 1];
    if (!(xn > x0) || !(yn > y0)) return plain;
    const seg = (sl, v) => {
      let i = 0;
      while (i < sl.length - 2 && v > sl[i + 1]) i++;
      return [i, U.clamp((v - sl[i]) / (sl[i + 1] - sl[i] || 1), 0, 1)];
    };
    const F = (u, v) => {
      const [pi, s] = seg(slX, x0 + u * (xn - x0));
      const [pj, t] = seg(slY, y0 + v * (yn - y0));
      const bu = bern(s), bv = bern(t);
      let X = 0, Y = 0;
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) {
          const p = pts[(pj * 3 + r) * cols + pi * 3 + c], k = bu[c] * bv[r];
          X += p.x * k; Y += p.y * k;
        }
      return H((X - x0) / (xn - x0), (Y - y0) / (yn - y0));
    };
    return { F, affine: false, warped: true };
  };
  /* img'yi F eşlemesiyle (u,v → hedef) çiz */
  M.warpFn = (ctx, img, F, N = 28) => {
    const W = img.width, H = img.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const grid = [];
    for (let j = 0; j <= N; j++) { const row = []; for (let i = 0; i <= N; i++) row.push(F(i / N, j / N)); grid.push(row); }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const s00 = [(i / N) * W, (j / N) * H], s10 = [((i + 1) / N) * W, (j / N) * H], s11 = [((i + 1) / N) * W, ((j + 1) / N) * H], s01 = [(i / N) * W, ((j + 1) / N) * H];
        drawTri(ctx, img, s00, s10, s11, grid[j][i], grid[j][i + 1], grid[j + 1][i + 1]);
        drawTri(ctx, img, s00, s11, s01, grid[j][i], grid[j + 1][i + 1], grid[j + 1][i]);
      }
  };

  /* ---------- Ayar katmanları (Curves, Levels, Parlaklık/Kontrast) ---------- */
  function monoSpline(points) {
    const P = [...points].sort((a, b) => a.input - b.input);
    const lut = new Uint8ClampedArray(256);
    if (P.length < 2) { for (let i = 0; i < 256; i++) lut[i] = i; return lut; }
    const n = P.length, xs = P.map((p) => p.input), ys = P.map((p) => p.output);
    const d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i] || 1));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    for (let x = 0; x < 256; x++) {
      if (x <= xs[0]) { lut[x] = ys[0]; continue; }
      if (x >= xs[n - 1]) { lut[x] = ys[n - 1]; continue; }
      let i = 0;
      while (x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      lut[x] = (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    }
    return lut;
  }
  function adjustmentLuts(a) {
    const id = () => { const l = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) l[i] = i; return l; };
    const compose = (outer, inner) => { const l = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) l[i] = outer[inner[i]]; return l; };
    if (a.type === 'curves' && a.channels && a.channels.length) {
      const all = monoSpline(a.channels[0] || []);
      const ch = [1, 2, 3].map((k) => (a.channels[k] && a.channels[k].length ? monoSpline(a.channels[k]) : id()));
      return ch.map((c) => compose(c, all));
    }
    if (a.type === 'levels' && a.channels && a.channels.length) {
      const lv = (c) => {
        if (!c) return id();
        const l = new Uint8ClampedArray(256);
        let g = c.midtoneInput || 1; if (g > 9.99) g /= 100;
        const si = c.shadowInput || 0, hi = c.highlightInput ?? 255, so = c.shadowOutput || 0, ho = c.highlightOutput ?? 255;
        for (let i = 0; i < 256; i++) { const v = U.clamp((i - si) / (hi - si || 1), 0, 1); l[i] = so + Math.pow(v, 1 / g) * (ho - so); }
        return l;
      };
      const all = lv(a.channels[0]);
      return [1, 2, 3].map((k) => compose(lv(a.channels[k]), all));
    }
    if (a.type === 'brightness/contrast') {
      const b = a.brightness || 0, c = (a.contrast || 0) / 100;
      const l = new Uint8ClampedArray(256);
      for (let i = 0; i < 256; i++) { let v = i + b * 1.1; v = (v - 128) * (1 + c) + 128; l[i] = v; }
      return [l, l, l];
    }
    return null; // desteklenmeyen ayar: yok sayılır
  }
  function applyAdjustment(out, s, L) {
    if (!L._saLut) L._saLut = adjustmentLuts(L.adjustment) || 'none';
    if (L._saLut === 'none') return;
    const [lr, lg, lb] = L._saLut;
    const ctx = out.getContext('2d');
    const img = ctx.getImageData(0, 0, out.width, out.height), d = img.data;
    let mk = null;
    if (L.mask && !L.mask.disabled && (L.mask.canvas || (L.mask.defaultColor ?? 255) < 255)) {
      const mc = U.canvas(out.width, out.height), mx = mc.getContext('2d');
      const dv = L.mask.defaultColor ?? 255;
      mx.fillStyle = `rgb(${dv},${dv},${dv})`; mx.fillRect(0, 0, mc.width, mc.height);
      if (L.mask.canvas) drawRaster(mx, { x: 0, y: 0, s }, { c: L.mask.canvas, x: L.mask.left || 0, y: L.mask.top || 0, s: 1 });
      mk = mx.getImageData(0, 0, mc.width, mc.height).data;
    }
    const op = (L.opacity ?? 1) * (L.fillOpacity ?? 1);
    for (let i = 0; i < d.length; i += 4) {
      const k = mk ? (op * mk[i]) / 255 : op;
      if (k <= 0) continue;
      d[i] += (lr[d[i]] - d[i]) * k; d[i + 1] += (lg[d[i + 1]] - d[i + 1]) * k; d[i + 2] += (lb[d[i + 2]] - d[i + 2]) * k;
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ---------- Katman ağacı yardımcıları ---------- */
  // Her katmana kalıcı bir yol kimliği ver ("0/2/1")
  M.indexLayers = (psd) => {
    const walk = (list, pre, parent) => (list || []).forEach((L, i) => { L._saPath = pre + i; L._saParent = parent; if (L.children) walk(L.children, pre + i + '/', L); });
    walk(psd.children, '', null);
  };
  // Mockup üreticilerinin "silin" diye bıraktığı katmanlar
  M.isJunkLayer = (L) => !L.placedLayer && !L.children && /^(delete|sil|remove|hide)( me)?\b|image not included|your (design|logo|image|text) here|fully editable|place your/i.test(L.name || '');
  M.findSmartObjects = (psd) => {
    const out = [];
    const walk = (list, path, hiddenParent) => (list || []).forEach((L) => {
      if (L.placedLayer) out.push({ layer: L, name: (path ? path + ' / ' : '') + (L.name || 'Akıllı Nesne'), hidden: !!(L.hidden || hiddenParent) });
      if (L.children) walk(L.children, (path ? path + ' / ' : '') + (L.name || 'Grup'), hiddenParent || L.hidden);
    });
    walk(psd.children, '', false);
    return out;
  };
  /* Akıllı nesne (veya üst grubu) maskeliyse — ör. yuvarlak kasnak — desenin maskeden taşmayacağı en büyük ölçeği bul */
  M.autoScale = (L, aspect) => {
    const masks = [];
    for (let n = L; n; n = n._saParent) if (n.mask && n.mask.canvas && !n.mask.disabled) masks.push(n.mask);
    if (!masks.length) return 0.92;
    const data = masks.map((m) => {
      const c = m.canvas;
      return { m, d: c.getContext('2d').getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
    });
    const inside = (x, y) => data.every(({ m, d, w, h }) => {
      const px = Math.round(x - (m.left || 0)), py = Math.round(y - (m.top || 0));
      if (px < 0 || py < 0 || px >= w || py >= h) return (m.defaultColor || 0) > 128;
      return d[(py * w + px) * 4] > 128;
    });
    const { F } = M.soMapping(L);
    const [sw, sh] = M.soSize(L);
    const boxA = sw / sh;
    const rw = aspect > boxA ? 1 : aspect / boxA, rh = aspect > boxA ? boxA / aspect : 1;
    for (let k = 1.0; k >= 0.3; k -= 0.02) {
      let ok = true;
      for (let i = 0; i <= 10 && ok; i++) {
        const q = i / 10;
        for (const [a, b] of [[q, 0], [q, 1], [0, q], [1, q]]) {
          const [x, y] = F(0.5 + (a - 0.5) * rw * k, 0.5 + (b - 0.5) * rh * k);
          if (!inside(x, y)) { ok = false; break; }
        }
      }
      if (ok) return Math.max(0.3, Math.round((k - 0.04) * 100) / 100);
    }
    return 0.6;
  };
  M.designAspect = () => {
    const p = SA.state.pattern, D = st.design;
    let w = p.w, h = p.h;
    if (D.area === 'crop') { const b = p.bounds(); if (b) { w = b.w + D.margin * 2; h = b.h + D.margin * 2; } }
    return w / h;
  };
  M.soQuad = (L) => {
    const t = L.placedLayer.nonAffineTransform || L.placedLayer.transform;
    if (t && t.length === 8) return t.slice();
    return [L.left, L.top, L.right, L.top, L.right, L.bottom, L.left, L.bottom];
  };
  M.soSize = (L) => {
    const pl = L.placedLayer, q = M.soQuad(L);
    if (pl.width && pl.height) return [pl.width, pl.height];
    return [Math.hypot(q[2] - q[0], q[3] - q[1]), Math.hypot(q[6] - q[0], q[7] - q[1])];
  };

  /* psd: ag-psd belgesi
     soMap: Map(katman -> {F, design, blend})  F: (u,v) -> belge koordinatı
     s: ölçek, visible(L): görünürlük kararı (kullanıcı ayarları)                  */
  M.composePsd = (psd, soMap, s, visible) => {
    const W = psd.width, H = psd.height;
    const isVis = (L) => (soMap.has(L) ? true : visible ? visible(L) : !L.hidden);
    const hasMask = (L) => L.mask && !L.mask.disabled && (L.mask.canvas || L.mask.defaultColor === 0);
    function soRaster(L) {
      const { F, design } = soMap.get(L);
      let bx = Infinity, by = Infinity, ex = -Infinity, ey = -Infinity;
      for (let j = 0; j <= 12; j++) for (let i = 0; i <= 12; i++) {
        const [x, y] = F(i / 12, j / 12);
        bx = Math.min(bx, x); by = Math.min(by, y); ex = Math.max(ex, x); ey = Math.max(ey, y);
      }
      bx = Math.floor(bx) - 4; by = Math.floor(by) - 4;
      const bw = Math.ceil(ex) - bx + 8, bh = Math.ceil(ey) - by + 8;
      const c = U.canvas(bw * s, bh * s), x = c.getContext('2d');
      M.warpFn(x, design, (u, v) => { const p = F(u, v); return [(p[0] - bx) * s, (p[1] - by) * s]; }, soMap.get(L).affine ? 1 : 28);
      return { c, x: bx, y: by, s };
    }
    function layerRaster(L) {
      let r = null;
      if (soMap.has(L)) r = soRaster(L);
      else if (L.children) r = { c: composeInto(L.children, U.canvas(W * s, H * s)), x: 0, y: 0, s };
      else if (L.canvas) {
        if (L._saRaster) return L._saRaster;
        r = { c: L.canvas, x: L.left || 0, y: L.top || 0, s: 1 };
        if (hasMask(L)) r = applyMask(r, L.mask);
        L._saRaster = r;
        return r;
      } else return null;
      if (r && hasMask(L)) r = applyMask(r, L.mask);
      return r;
    }
    function composeInto(list, out) {
      const octx = out.getContext('2d');
      const root = { x: 0, y: 0, s };
      for (let i = 0; i < list.length; i++) {
        const L = list[i];
        if (L.clipping) continue;
        const clips = [];
        for (let j = i + 1; j < list.length && list[j].clipping; j++) clips.push(list[j]);
        if (!isVis(L)) continue;
        const vis = clips.filter(isVis);
        if (L.adjustment) { applyAdjustment(out, s, L); continue; }
        // geçişli (pass through) grup: içerik doğrudan alttakilerle birleşir
        if (L.children && L.blendMode === 'pass through' && (L.opacity ?? 1) === 1 && !hasMask(L) && !vis.length) { composeInto(L.children, out); continue; }
        let r = layerRaster(L);
        if (!r) continue;
        if (vis.length) {
          const t = U.canvas(r.c.width, r.c.height), tx = t.getContext('2d');
          tx.drawImage(r.c, 0, 0);
          for (const cl of vis) {
            if (cl.adjustment) {
              // kırpılmış ayar katmanı: sadece alttaki katmana uygula
              applyAdjustment(t, r.s, Object.assign(Object.create(cl), { mask: null }));
              continue;
            }
            const cr = layerRaster(cl);
            if (!cr) continue;
            tx.globalAlpha = (cl.opacity ?? 1) * (cl.fillOpacity ?? 1);
            tx.globalCompositeOperation = blendOf(cl.blendMode);
            drawRaster(tx, r, cr);
          }
          tx.globalAlpha = 1;
          tx.globalCompositeOperation = 'destination-in';
          tx.drawImage(r.c, 0, 0);
          r = { c: t, x: r.x, y: r.y, s: r.s };
        }
        const so = soMap.get(L);
        let fill = L.children ? 1 : L.fillOpacity ?? 1;
        if (so && fill === 0) fill = 1; // efektlerle görünen akıllı nesne: deseni yine de göster
        octx.globalAlpha = (L.opacity ?? 1) * fill;
        const bm = so && so.blend ? so.blend : L.children && L.blendMode === 'pass through' ? 'normal' : L.blendMode;
        octx.globalCompositeOperation = blendOf(bm);
        drawRaster(octx, root, r);
        octx.globalAlpha = 1;
        octx.globalCompositeOperation = 'source-over';
      }
      return out;
    }
    return composeInto(psd.children || [], U.canvas(W * s, H * s));
  };

  /* ================= Hazır sahneler ================= */
  function linen(ctx, W, H, base, seed) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    const rnd = U.rng(seed);
    ctx.globalAlpha = 0.07;
    for (let i = 0; i < W * 0.9; i++) {
      ctx.fillStyle = rnd() > 0.5 ? '#fff' : '#000';
      ctx.fillRect(0, rnd() * H, W, 1 + rnd() * 1.5);
      ctx.fillRect(rnd() * W, 0, 1 + rnd() * 1.5, H);
    }
    ctx.globalAlpha = 1;
  }
  function wood(ctx, x, y, w, h, base, seed, vertical = false) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);
    const rnd = U.rng(seed);
    const L = vertical ? h : w, T = vertical ? w : h;
    for (let i = 0; i < T * 0.8; i++) {
      const t = rnd() * T, amp = 2 + rnd() * 6, ph = rnd() * 6;
      ctx.strokeStyle = rnd() > 0.5 ? U.shade(base, -0.25 - rnd() * 0.2) : U.shade(base, 0.12);
      ctx.globalAlpha = 0.12 + rnd() * 0.2;
      ctx.lineWidth = 0.6 + rnd() * 1.6;
      ctx.beginPath();
      for (let s = 0; s <= L; s += 20) {
        const o = t + Math.sin(s / (90 + rnd() * 4) + ph) * amp;
        if (vertical) (s ? ctx.lineTo : ctx.moveTo).call(ctx, x + o, y + s);
        else (s ? ctx.lineTo : ctx.moveTo).call(ctx, x + s, y + o);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  function skein(ctx, x, y, w, h, hex, code, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fillStyle = hex;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    for (let i = 0; i < 26; i++) {
      const yy = -h / 2 + (h * (i + 0.5)) / 26;
      ctx.strokeStyle = i % 2 ? U.shade(hex, -0.28) : U.shade(hex, 0.22);
      ctx.globalAlpha = 0.5; ctx.lineWidth = h / 30;
      ctx.beginPath(); ctx.moveTo(-w / 2 + h * 0.3, yy); ctx.lineTo(w / 2 - h * 0.3, yy); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
    // etiket
    const bw = w * 0.3;
    ctx.fillStyle = '#F4EFE6';
    ctx.fillRect(-bw / 2, -h / 2 - 3, bw, h + 6);
    ctx.fillStyle = '#7A1F2B';
    ctx.fillRect(-bw / 2, -h / 2 - 3, bw, h * 0.22);
    ctx.fillStyle = '#222';
    ctx.font = `700 ${h * 0.3}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(code, 0, h * 0.12);
    ctx.restore();
  }
  // fabric = kumaş dokulu tasarım; d = {img, cellPx}
  M.SCENES = {
    hoop: {
      name: 'Ahşap Kasnak', size: [2000, 2000],
      render(ctx, W, H, d, p) {
        linen(ctx, W, H, '#D8CDBB', 7);
        const cx = W / 2, cy = H * 0.52, Rr = W * 0.37;
        // gölge
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = W * 0.03; ctx.shadowOffsetY = W * 0.012;
        ctx.fillStyle = p.fabric.color; ctx.beginPath(); ctx.arc(cx, cy, Rr + W * 0.025, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        // kumaş + desen
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.clip();
        const s = Math.min((Rr * 1.5) / d.img.width, (Rr * 1.5) / d.img.height);
        const dw = d.img.width * s, dh = d.img.height * s, dx = cx - dw / 2, dy = cy - dh / 2;
        R.fillFabric(ctx, p.fabric.color, d.cellPx * s, dx, dy, cx - Rr, cy - Rr, Rr * 2, Rr * 2);
        ctx.drawImage(d.img, dx, dy, dw, dh);
        const g = ctx.createRadialGradient(cx, cy, Rr * 0.55, cx, cy, Rr);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
        ctx.fillStyle = g; ctx.fillRect(cx - Rr, cy - Rr, Rr * 2, Rr * 2);
        ctx.restore();
        // halka
        const ring = (r, w, base) => {
          ctx.save();
          ctx.lineWidth = w;
          const lg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
          lg.addColorStop(0, U.shade(base, 0.25)); lg.addColorStop(0.5, base); lg.addColorStop(1, U.shade(base, -0.3));
          ctx.strokeStyle = lg;
          ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = w * 0.6; ctx.shadowOffsetY = w * 0.2;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
          ctx.shadowColor = 'transparent';
          ctx.globalAlpha = 0.25; ctx.lineWidth = 1.2;
          const rnd = U.rng(r | 0);
          for (let k = 0; k < 14; k++) { ctx.strokeStyle = U.shade(base, -0.4); ctx.beginPath(); ctx.arc(cx, cy, r - w / 2 + rnd() * w, rnd() * 6, rnd() * 6 + 1.5); ctx.stroke(); }
          ctx.globalAlpha = 1;
          ctx.restore();
        };
        ring(Rr + W * 0.012, W * 0.022, '#C99A62');
        ring(Rr + W * 0.034, W * 0.024, '#D4A56C');
        // vida
        const sx = cx, sy = cy - Rr - W * 0.05;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
        const bg = ctx.createLinearGradient(sx - 40, 0, sx + 40, 0);
        bg.addColorStop(0, '#8C6B2F'); bg.addColorStop(0.5, '#E9CD8A'); bg.addColorStop(1, '#8C6B2F');
        ctx.fillStyle = bg;
        ctx.fillRect(sx - W * 0.03, sy, W * 0.06, W * 0.04);
        ctx.fillRect(sx - W * 0.012, sy - W * 0.03, W * 0.024, W * 0.035);
        ctx.beginPath(); ctx.arc(sx, sy - W * 0.035, W * 0.022, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },
    },
    frame: {
      name: 'Çerçeve · Duvar', size: [2000, 2000],
      render(ctx, W, H, d, p) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#EFE9E0'); g.addColorStop(1, '#DCD3C6');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        linenOverlay(ctx, W, H);
        const fw = W * 0.035, mat = W * 0.06;
        const maxW = W * 0.62 - 2 * (fw + mat), maxH = H * 0.72 - 2 * (fw + mat);
        const s = Math.min(maxW / d.img.width, maxH / d.img.height);
        const dw = d.img.width * s, dh = d.img.height * s;
        const ow = dw + 2 * (fw + mat), oh = dh + 2 * (fw + mat);
        const ox = (W - ow) / 2, oy = (H - oh) / 2 - H * 0.02;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = W * 0.03; ctx.shadowOffsetX = W * 0.008; ctx.shadowOffsetY = W * 0.018;
        ctx.fillStyle = '#3B2A1E'; ctx.fillRect(ox, oy, ow, oh); ctx.restore();
        wood(ctx, ox, oy, ow, oh, '#5A3E2B', 3);
        // çerçeve kenar ışıkları
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(ox, oy, ow, fw * 0.25);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(ox, oy + oh - fw * 0.25, ow, fw * 0.25);
        // paspartu
        ctx.fillStyle = '#F7F4EE'; ctx.fillRect(ox + fw, oy + fw, ow - 2 * fw, oh - 2 * fw);
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = fw * 0.5; ctx.shadowOffsetY = fw * 0.15;
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.strokeRect(ox + fw, oy + fw, ow - 2 * fw, oh - 2 * fw); ctx.restore();
        const ix = ox + fw + mat, iy = oy + fw + mat;
        R.fillFabric(ctx, p.fabric.color, d.cellPx * s, ix, iy, ix, iy, dw, dh);
        ctx.drawImage(d.img, ix, iy, dw, dh);
        // paspartu iç kenar gölgesi
        ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, dw, dh); ctx.clip();
        ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = mat * 0.25; ctx.shadowOffsetY = mat * 0.06;
        ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.strokeRect(ix - 5, iy - 5, dw + 10, dh + 10); ctx.restore();
        ctx.strokeStyle = '#E8E1D4'; ctx.lineWidth = 4; ctx.strokeRect(ix - 2, iy - 2, dw + 4, dh + 4);
        // cam yansıması
        const gl = ctx.createLinearGradient(ox, oy, ox + ow, oy + oh);
        gl.addColorStop(0, 'rgba(255,255,255,.14)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.6, 'rgba(255,255,255,.06)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gl; ctx.fillRect(ox + fw, oy + fw, ow - 2 * fw, oh - 2 * fw);
      },
    },
    flatlay: {
      name: 'Masa Üstü · İpliklerle', size: [2400, 1800],
      render(ctx, W, H, d, p) {
        const pl = H / 5;
        for (let i = 0; i < 5; i++) {
          wood(ctx, 0, i * pl, W, pl, ['#A9784E', '#B48357', '#9E6F48', '#B07E52', '#A57550'][i], 11 + i);
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, i * pl, W, 3);
        }
        const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75);
        v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)');
        ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
        const maxW = W * 0.52, maxH = H * 0.78;
        const s = Math.min(maxW / d.img.width, maxH / d.img.height);
        const dw = d.img.width * s, dh = d.img.height * s;
        const mx = dw * 0.12 + 30, my = dh * 0.12 + 30;
        ctx.save();
        ctx.translate(W * 0.4, H * 0.5);
        ctx.rotate(-0.05);
        ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 18;
        ctx.fillStyle = p.fabric.color;
        ctx.fillRect(-dw / 2 - mx, -dh / 2 - my, dw + 2 * mx, dh + 2 * my);
        ctx.shadowColor = 'transparent';
        R.fillFabric(ctx, p.fabric.color, d.cellPx * s, -dw / 2, -dh / 2, -dw / 2 - mx, -dh / 2 - my, dw + 2 * mx, dh + 2 * my);
        ctx.drawImage(d.img, -dw / 2, -dh / 2, dw, dh);
        // kumaş kenarı kıl payı
        ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 6; ctx.strokeRect(-dw / 2 - mx + 3, -dh / 2 - my + 3, dw + 2 * mx - 6, dh + 2 * my - 6);
        ctx.restore();
        // iplik çileleri
        const cols = p.palette.slice(0, 7);
        cols.forEach((c, i) => skein(ctx, W * 0.83 + (i % 2) * 40, H * 0.12 + i * (H * 0.76 / Math.max(1, cols.length - 1 || 1)), W * 0.2, H * 0.075, c.hex, c.code, -0.15 + (i % 3) * 0.08));
      },
    },
    pillow: {
      name: 'Yastık', size: [2000, 2000],
      render(ctx, W, H, d, p) {
        linen(ctx, W, H, '#CBBBA5', 21);
        const g0 = ctx.createLinearGradient(0, H * 0.75, 0, H);
        g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(1, 'rgba(0,0,0,.18)');
        ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
        const cx = W / 2, cy = H / 2, S2 = W * 0.36, k = W * 0.05;
        const path = () => {
          ctx.beginPath();
          ctx.moveTo(cx - S2, cy - S2);
          ctx.quadraticCurveTo(cx, cy - S2 + k, cx + S2, cy - S2);
          ctx.quadraticCurveTo(cx + S2 - k, cy, cx + S2, cy + S2);
          ctx.quadraticCurveTo(cx, cy + S2 - k, cx - S2, cy + S2);
          ctx.quadraticCurveTo(cx - S2 + k, cy, cx - S2, cy - S2);
          ctx.closePath();
        };
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = W * 0.04; ctx.shadowOffsetY = W * 0.02;
        path(); ctx.fillStyle = p.fabric.color; ctx.fill(); ctx.restore();
        ctx.save(); path(); ctx.clip();
        const s = Math.min((S2 * 1.62) / d.img.width, (S2 * 1.62) / d.img.height);
        const dw = d.img.width * s, dh = d.img.height * s;
        R.fillFabric(ctx, p.fabric.color, d.cellPx * s, cx - dw / 2, cy - dh / 2, cx - S2, cy - S2, S2 * 2, S2 * 2);
        ctx.drawImage(d.img, cx - dw / 2, cy - dh / 2, dw, dh);
        // dolgunluk gölgesi
        const g = ctx.createRadialGradient(cx - S2 * 0.15, cy - S2 * 0.2, S2 * 0.2, cx, cy, S2 * 1.15);
        g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
        ctx.fillStyle = g; ctx.fillRect(cx - S2, cy - S2, S2 * 2, S2 * 2);
        // köşe kırışıklıkları
        ctx.globalAlpha = 0.07; ctx.strokeStyle = '#000'; ctx.lineWidth = W * 0.012; ctx.lineCap = 'round';
        ctx.filter = `blur(${Math.max(1, W * 0.004)}px)`;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(cx + sx * S2 * 0.98, cy + sy * S2 * 0.98);
            ctx.quadraticCurveTo(cx + sx * S2 * (0.82 - i * 0.04), cy + sy * S2 * (0.9 - i * 0.12), cx + sx * S2 * (0.7 - i * 0.05), cy + sy * S2 * (0.72 - i * 0.1));
            ctx.stroke();
          }
        }
        ctx.filter = 'none';
        ctx.globalAlpha = 1;
        ctx.restore();
        // biye
        ctx.save(); path(); ctx.lineWidth = W * 0.012; ctx.strokeStyle = U.shade(p.palette[0] ? p.palette[0].hex : '#7A1F2B', -0.1); ctx.stroke();
        ctx.lineWidth = W * 0.003; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); ctx.restore();
      },
    },
  };
  function linenOverlay(ctx, W, H) {
    const rnd = U.rng(5);
    ctx.globalAlpha = 0.04;
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = rnd() > 0.5 ? '#fff' : '#000'; ctx.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 3, 2 + rnd() * 3); }
    ctx.globalAlpha = 1;
  }

  /* ================= Şablonlar ================= */
  const st = (M.st = {
    templates: [],
    selected: null,
    checked: new Set(),
    psdCache: new Map(),
    imgCache: new Map(),
    editQuad: false,
    design: { area: 'crop', margin: 6, style: 'real', fabric: true, wmText: '', wmOpacity: 0.35, format: 'jpg', maxSize: 3000, fit: 'fit' },
    lastRender: null,
  });

  function builtinTemplates() {
    return Object.entries(M.SCENES).map(([k, s]) => ({ id: 'builtin-' + k, kind: 'builtin', scene: k, name: s.name, settings: {} }));
  }
  M.loadTemplates = async () => {
    let user = [];
    try { user = await dbAll(); } catch (e) { console.warn('IndexedDB', e); }
    user.sort((a, b) => (a.created || 0) - (b.created || 0));
    st.templates = [...builtinTemplates(), ...user];
    try {
      const d = JSON.parse(localStorage.getItem('sa-mockup-design') || 'null');
      if (d) Object.assign(st.design, d);
    } catch (e) { /* yok */ }
    if (!st.selected) st.selected = st.templates[0].id;
  };
  const tpl = (id) => st.templates.find((t) => t.id === id);

  async function getImage(t) {
    if (st.imgCache.has(t.id)) return st.imgCache.get(t.id);
    const bmp = await createImageBitmap(t.blob);
    const c = U.canvas(bmp.width, bmp.height);
    c.getContext('2d').drawImage(bmp, 0, 0);
    st.imgCache.set(t.id, c);
    return c;
  }
  async function getPsd(t) {
    if (st.psdCache.has(t.id)) return st.psdCache.get(t.id);
    if (!window.agPsd) throw new Error('PSD kütüphanesi yüklenemedi');
    SA.busy(true, 'PSD okunuyor… (büyük dosyalarda biraz sürebilir)');
    await U.nextFrame();
    try {
      const buf = await t.blob.arrayBuffer();
      const psd = window.agPsd.readPsd(buf, { skipThumbnail: true });
      M.indexLayers(psd);
      st.psdCache.set(t.id, psd);
      return psd;
    } finally { SA.busy(false); }
  }

  /* Dosyadan şablon oluştur (UI'dan bağımsız; otomasyon da kullanır) */
  M.templateFromBlob = async (blob, fileName, opts = {}) => {
    const ext = (fileName.split('.').pop() || '').toLowerCase();
    const isPsd = ext === 'psd' || ext === 'psb';
    const isImg = /^(png|jpe?g|webp)$/.test(ext) || (blob.type || '').startsWith('image/');
    if (!isPsd && !isImg) throw new Error(`${fileName}: desteklenmeyen dosya`);
    const t = { id: opts.id || U.uid(), kind: isPsd ? 'psd' : 'image', name: fileName.replace(/\.[^.]+$/, ''), blob, created: Date.now(), settings: {}, warnings: [] };
    if (isPsd) {
      const psd = await getPsd(t);
      st.psdCache.set(t.id, psd);
      const sos = M.findSmartObjects(psd);
      if (!sos.length) t.warnings.push('Akıllı nesne bulunamadı: köşeler elle ayarlanmalı (düz mod).');
      // görünür tüm akıllı nesneler; yoksa ismi en uygun olan
      let so = sos.map((x, i) => (x.hidden ? -1 : i)).filter((i) => i >= 0);
      if (!so.length) so = [Math.max(0, sos.findIndex((x) => /design|tasar|your|here|desen|image|artwork|place|replace|insert/i.test(x.name)))];
      const soOpt = {};
      const a4 = so.length > 1 && so.every((i) => { const [w, h] = M.soSize(sos[i].layer); const r = Math.min(w, h) / Math.max(w, h); return Math.abs(r - 0.707) < 0.03; });
      if (a4) [...so].reverse().forEach((i, k) => (soOpt[i] = { content: ['cover', 'chart', 'real'][k % 3] }));
      const first = sos[so[0]];
      const scale = first && !a4 ? M.autoScale(first.layer, M.designAspect()) : 0.92;
      // normal karışımlı akıllı nesnede çarpma: fotoğraftaki ışık ve kumaş dokusu desene geçer
      const blend = first && (!first.layer.blendMode || first.layer.blendMode === 'normal') && !a4 ? 'multiply' : 'psd';
      t.settings = { so, soOpt, quad: null, w: psd.width, h: psd.height, scale, blend, layers: {} };
      if (!sos.length) t.settings.quad = defaultQuad(psd.width, psd.height);
      t.unsupported = M.unsupportedFeatures(psd);
      t.thumb = makeThumb(psd.canvas || null);
    } else {
      const img = await getImage(t);
      t.settings = { quad: defaultQuad(img.width, img.height), blend: 'multiply', strength: 0.55, overlayTop: false, w: img.width, h: img.height };
      t.thumb = makeThumb(img);
    }
    Object.assign(t.settings, opts.settings || {});
    return t;
  };
  /* PSD'de bu motorun uygulayamadığı özellikler (sessizce kalitesiz çıktı üretmemek için raporlanır) */
  M.unsupportedFeatures = (psd) => {
    const out = new Set();
    const walk = (list) => {
      for (const L of list || []) {
        if (L.hidden) continue;
        if (L.effects && !L.effects.disabled && Object.keys(L.effects).some((k) => k !== 'disabled' && k !== 'scale' && L.effects[k] && (!Array.isArray(L.effects[k]) || L.effects[k].some((e) => e && e.enabled !== false)))) out.add(`Katman efekti (${L.name})`);
        if (L.placedLayer && L.placedLayer.filter) out.add(`Akıllı filtre (${L.name})`);
        if (L.placedLayer && L.placedLayer.warp && L.placedLayer.warp.style && !/custom|none/i.test(L.placedLayer.warp.style)) out.add(`Hazır warp stili "${L.placedLayer.warp.style}" (${L.name})`);
        if (L.adjustment && !/curves|levels|brightness/i.test(L.adjustment.type || '')) out.add(`Ayar katmanı "${L.adjustment.type}" (${L.name})`);
        walk(L.children);
      }
    };
    walk(psd.children);
    return [...out];
  };

  M.addFiles = async (files) => {
    let added = 0;
    for (const f of files) {
      try {
        const t = await M.templateFromBlob(f, f.name);
        for (const w of t.warnings) SA.toast(`${f.name}: ${w}`, 4500);
        if (t.unsupported && t.unsupported.length) SA.toast(`${f.name}: uygulanamayan PSD özellikleri var: ${t.unsupported.slice(0, 3).join(', ')}`, 6000);
        delete t.warnings;
        await dbPut(t);
        st.templates.push(t);
        st.selected = t.id;
        added++;
      } catch (err) {
        console.error(err);
        SA.toast(`${f.name} okunamadı: ${err.message}`, 5000);
      }
    }
    if (added) { SA.toast(`${added} mockup eklendi`); M.refreshUI(true); }
  };
  function defaultQuad(w, h) {
    const mx = w * 0.25, my = h * 0.25;
    return [mx, my, w - mx, my, w - mx, h - my, mx, h - my];
  }
  function makeThumb(c) {
    if (!c) return null;
    const s = Math.min(240 / c.width, 240 / c.height);
    const t = U.canvas(c.width * s, c.height * s);
    t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
    return t.toDataURL('image/jpeg', 0.8);
  }
  async function saveTpl(t) {
    if (t.kind === 'builtin') return;
    try { await dbPut(t); } catch (e) { console.warn(e); }
  }

  /* ================= Tasarım (desen) görseli ================= */
  function designImage(targetPx, style, fabric) {
    const p = SA.state.pattern, D = st.design;
    style = style || D.style;
    fabric = fabric === undefined ? D.fabric : fabric;
    let area = { w: p.w, h: p.h };
    if (D.area === 'crop') { const b = p.bounds(); if (b) area = { w: b.w + D.margin * 2, h: b.h + D.margin * 2 }; }
    const cellPx = U.clamp(Math.ceil(targetPx / Math.max(area.w, area.h)), 4, 48);
    const img = R.patternImage(p, { cellPx, style, crop: D.area === 'crop', margin: D.area === 'crop' ? D.margin : 0, fabric });
    return { img, cellPx };
  }
  /* src'yi W×H kutusuna yerleştir: mode fit|cover|stretch, k: ölçek, ox/oy: kaydırma (kutu oranı) */
  function placeInto(src, W, H, mode, k, ox, oy, bg) {
    const c = U.canvas(W, H), ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const s0 = mode === 'cover' ? Math.max(W / src.width, H / src.height) : Math.min(W / src.width, H / src.height);
    const s1 = s0 * k;
    const dw = src.width * s1, dh = src.height * s1, dx = (W - dw) / 2 + ox * W, dy = (H - dh) / 2 + oy * H;
    if (bg) {
      if (bg.type === 'fabric') R.fillFabric(ctx, bg.color, bg.cell * (mode === 'stretch' ? W / src.width : s1), mode === 'stretch' ? 0 : dx, mode === 'stretch' ? 0 : dy, 0, 0, W, H);
      else { ctx.fillStyle = bg.color; ctx.fillRect(0, 0, W, H); }
    }
    if (mode === 'stretch') ctx.drawImage(src, 0, 0, W, H);
    else ctx.drawImage(src, dx, dy, dw, dh);
    return c;
  }
  M.CONTENTS = { real: 'İşlenmiş desen (gerçekçi)', flat: 'Desen (düz renk)', cover: 'PDF kapak sayfası', chart: 'PDF şema sayfası' };
  /* Akıllı nesneye / alana konacak içerik */
  function contentImage(kind, bw, bh, t) {
    const p = SA.state.pattern, D = st.design, s = t.settings || {};
    const k = s.scale ?? 0.92, ox = s.offX || 0, oy = s.offY || 0;
    const fabricOn = s.fabric === 'on' ? true : s.fabric === 'off' ? false : D.fabric;
    bw = Math.max(8, Math.round(bw)); bh = Math.max(8, Math.round(bh));
    if (kind === 'cover' || kind === 'chart') {
      const page = kind === 'cover' ? SA.exporter.coverPage(p) : SA.exporter.chartPage(p, 0, 0);
      return placeInto(page, bw, bh, 'cover', 1, 0, 0, { color: '#fff' });
    }
    const d = designImage(Math.max(bw, bh) * Math.min(1.3, k) * 1.05, kind === 'flat' ? 'flat' : D.style, fabricOn);
    return placeInto(d.img, bw, bh, s.fit || D.fit, k, ox, oy, fabricOn ? { type: 'fabric', color: p.fabric.color, cell: d.cellPx } : null);
  }
  function layerVisible(t, L) {
    const ov = t.settings.layers && t.settings.layers[L._saPath];
    if (ov !== undefined) return ov;
    if (M.isJunkLayer(L)) return false;
    return !L.hidden;
  }
  M.layerVisible = layerVisible;

  /* ================= Render ================= */
  // scale: önizleme için küçültme (1 = tam boyut)
  M.renderTemplate = async (t, scale = 1) => {
    const p = SA.state.pattern, D = st.design;
    if (t.kind === 'builtin') {
      const sc = M.SCENES[t.scene];
      const [W, H] = sc.size;
      const c = U.canvas(W * scale, H * scale), ctx = c.getContext('2d');
      ctx.scale(scale, scale);
      const d = designImage(Math.max(W, H) * 0.7 * Math.max(scale, 0.35));
      sc.render(ctx, W, H, d, p);
      watermark(c);
      return c;
    }
    if (t.kind === 'image') {
      const base = await getImage(t);
      const s = t.settings, W = base.width, H = base.height;
      const c = U.canvas(W * scale, H * scale), ctx = c.getContext('2d');
      const q = (s.quad || defaultQuad(W, H)).map((v) => v * scale);
      const qw = Math.hypot(q[2] - q[0], q[3] - q[1]), qh = Math.hypot(q[6] - q[0], q[7] - q[1]);
      const fitted = contentImage(s.content || 'real', qw * 1.5, qh * 1.5, t);
      if (!s.overlayTop) ctx.drawImage(base, 0, 0, c.width, c.height);
      const layer = U.canvas(c.width, c.height), lx = layer.getContext('2d');
      M.warp(lx, fitted, q);
      if (s.strength > 0 && s.blend !== 'normal') {
        // mockup'ın ışık/gölge ve dokusunu desene aktar
        const sh = U.canvas(c.width, c.height), sx = sh.getContext('2d');
        sx.drawImage(layer, 0, 0);
        sx.globalCompositeOperation = s.blend === 'soft' ? 'soft-light' : 'multiply';
        sx.globalAlpha = s.strength;
        sx.filter = 'grayscale(1)';
        sx.drawImage(base, 0, 0, c.width, c.height);
        sx.filter = 'none';
        sx.globalAlpha = 1;
        sx.globalCompositeOperation = 'destination-in';
        sx.drawImage(layer, 0, 0);
        ctx.drawImage(sh, 0, 0);
      } else ctx.drawImage(layer, 0, 0);
      if (s.overlayTop) ctx.drawImage(base, 0, 0, c.width, c.height);
      watermark(c);
      return c;
    }
    if (t.kind === 'psd') {
      const psd = await getPsd(t);
      const s = t.settings;
      const sos = M.findSmartObjects(psd);
      const soMap = new Map();
      const chosen = (s.so || [0]).map((i) => ({ so: sos[i], i })).filter((x) => x.so);
      for (const { so, i } of chosen) {
        const map = M.soMapping(so.layer, s.quad && chosen.length === 1 ? s.quad : null);
        const [sw, sh] = M.soSize(so.layer);
        const a0 = map.F(0, 0), a1 = map.F(1, 0), a2 = map.F(0, 1);
        const qw = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) * scale, qh = Math.hypot(a2[0] - a0[0], a2[1] - a0[1]) * scale;
        const k = Math.min(1, (Math.max(qw, qh) * 1.4) / Math.max(sw, sh));
        const opt = (s.soOpt && s.soOpt[i]) || {};
        const design = contentImage(opt.content || 'real', sw * k, sh * k, t);
        soMap.set(so.layer, { F: map.F, affine: map.affine, design, blend: s.blend && s.blend !== 'psd' ? s.blend : null });
      }
      let c;
      if (s.flat || !sos.length) {
        // düz mod: birleşik görüntü + desen (çarpma)
        const base = psd.canvas;
        c = U.canvas(psd.width * scale, psd.height * scale);
        const ctx = c.getContext('2d');
        if (base) ctx.drawImage(base, 0, 0, c.width, c.height);
        const q = (s.quad || defaultQuad(psd.width, psd.height)).map((v) => v * scale);
        const qw = Math.hypot(q[2] - q[0], q[3] - q[1]), qh = Math.hypot(q[6] - q[0], q[7] - q[1]);
        const fitted = soMap.size ? [...soMap.values()][0].design : contentImage('real', qw * 1.4, qh * 1.4, t);
        M.warp(ctx, fitted, q);
      } else {
        c = M.composePsd(psd, soMap, scale, (L) => layerVisible(t, L));
      }
      watermark(c);
      return c;
    }
  };
  function watermark(c) {
    const D = st.design;
    if (!D.wmText) return;
    const ctx = c.getContext('2d');
    const fs = Math.max(12, c.width * 0.028);
    ctx.save();
    ctx.globalAlpha = D.wmOpacity;
    ctx.font = `600 ${fs}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = fs * 0.3;
    ctx.fillText(D.wmText, c.width - fs, c.height - fs * 0.8);
    ctx.restore();
  }
  function limitSize(c) {
    const m = +st.design.maxSize;
    if (!m || Math.max(c.width, c.height) <= m) return c;
    const s = m / Math.max(c.width, c.height);
    const o = U.canvas(c.width * s, c.height * s), x = o.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }
  async function exportBlob(t) {
    const c = limitSize(await M.renderTemplate(t, 1));
    const jpg = st.design.format === 'jpg';
    if (jpg) {
      const o = U.canvas(c.width, c.height), x = o.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
      return { blob: await U.canvasToBlob(o, 'image/jpeg', 0.92), ext: 'jpg' };
    }
    return { blob: await U.canvasToBlob(c, 'image/png'), ext: 'png' };
  }
  M.exportOne = async (t) => {
    SA.busy(true, 'Mockup hazırlanıyor…');
    await U.nextFrame();
    try {
      const { blob, ext } = await exportBlob(t);
      U.download(blob, `${U.safeName(SA.state.pattern.name)}-${U.safeName(t.name)}.${ext}`);
    } catch (e) { console.error(e); SA.toast('Hata: ' + e.message, 5000); } finally { SA.busy(false); }
  };
  M.exportZip = async (ids) => {
    if (!ids.length) return SA.toast('Önce listeden mockup işaretleyin');
    if (!window.JSZip) return SA.toast('ZIP kütüphanesi yüklenemedi');
    const zip = new window.JSZip();
    try {
      let i = 0;
      for (const id of ids) {
        const t = tpl(id);
        if (!t) continue;
        SA.busy(true, `Mockup hazırlanıyor… ${++i}/${ids.length}`);
        await U.nextFrame();
        const { blob, ext } = await exportBlob(t);
        zip.file(`${String(i).padStart(2, '0')}-${U.safeName(t.name)}.${ext}`, blob);
      }
      SA.busy(true, 'ZIP paketleniyor…');
      const out = await zip.generateAsync({ type: 'blob' });
      U.download(out, `${U.safeName(SA.state.pattern.name)}-mockuplar.zip`);
    } catch (e) { console.error(e); SA.toast('Hata: ' + e.message, 5000); } finally { SA.busy(false); }
  };

  /* ================= UI ================= */
  let els = {};
  let previewScale = 1, previewCanvas = null, renderToken = 0;
  M.init = () => {
    els = {
      list: document.getElementById('mkList'),
      view: document.getElementById('mkView'),
      cv: document.getElementById('mkCanvas'),
      settings: document.getElementById('mkSettings'),
      file: document.getElementById('mkFile'),
      drop: document.getElementById('mockupView'),
    };
    els.file.addEventListener('change', () => { M.addFiles([...els.file.files]); els.file.value = ''; });
    document.getElementById('mkAdd').addEventListener('click', () => els.file.click());
    document.getElementById('mkExportOne').addEventListener('click', () => { const t = tpl(st.selected); if (t) M.exportOne(t); });
    document.getElementById('mkExportZip').addEventListener('click', () => M.exportZip([...st.checked]));
    document.getElementById('mkCheckAll').addEventListener('click', () => {
      if (st.checked.size === st.templates.length) st.checked.clear(); else st.templates.forEach((t) => st.checked.add(t.id));
      renderList();
    });
    ['dragenter', 'dragover'].forEach((ev) => els.drop.addEventListener(ev, (e) => { e.preventDefault(); els.drop.classList.add('dragging'); }));
    ['dragleave', 'drop'].forEach((ev) => els.drop.addEventListener(ev, (e) => { e.preventDefault(); if (ev === 'drop' || e.target === els.drop) els.drop.classList.remove('dragging'); }));
    els.drop.addEventListener('drop', (e) => { els.drop.classList.remove('dragging'); M.addFiles([...e.dataTransfer.files]); });
    // köşe düzenleme
    let dragging = -1;
    const hit = (e) => {
      const t = tpl(st.selected);
      if (!t || !st.editQuad || !t.settings.quad) return -1;
      const r = els.cv.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * els.cv.width, my = ((e.clientY - r.top) / r.height) * els.cv.height;
      const q = t.settings.quad.map((v) => v * previewScale);
      for (let i = 0; i < 4; i++) if (Math.hypot(q[i * 2] - mx, q[i * 2 + 1] - my) < 22 * (els.cv.width / r.width)) return i;
      return -1;
    };
    els.cv.addEventListener('pointerdown', (e) => { dragging = hit(e); if (dragging >= 0) els.cv.setPointerCapture(e.pointerId); });
    els.cv.addEventListener('pointermove', (e) => {
      const t = tpl(st.selected);
      els.cv.style.cursor = hit(e) >= 0 || dragging >= 0 ? 'move' : 'default';
      if (dragging < 0 || !t) return;
      const r = els.cv.getBoundingClientRect();
      t.settings.quad[dragging * 2] = (((e.clientX - r.left) / r.width) * els.cv.width) / previewScale;
      t.settings.quad[dragging * 2 + 1] = (((e.clientY - r.top) / r.height) * els.cv.height) / previewScale;
      drawPreview();
      schedule();
    });
    els.cv.addEventListener('pointerup', () => { if (dragging >= 0) { dragging = -1; saveTpl(tpl(st.selected)); } });
    new ResizeObserver(() => drawPreview()).observe(els.view);
  };

  M.refreshUI = (full) => {
    renderList();
    renderSettings();
    if (full !== false) schedule(0);
  };
  const schedule = (() => {
    let tm;
    return (ms = 250) => { clearTimeout(tm); tm = setTimeout(renderPreview, ms); };
  })();
  M.schedule = schedule;

  async function renderPreview() {
    const t = tpl(st.selected);
    if (!t) return;
    const my = ++renderToken;
    const vr = els.view.getBoundingClientRect();
    const size = t.kind === 'builtin' ? M.SCENES[t.scene].size : [t.settings.w || 2000, t.settings.h || 2000];
    const scale = Math.min(1, (Math.max(vr.width, 300) * (window.devicePixelRatio || 1)) / size[0], (Math.max(vr.height, 300) * (window.devicePixelRatio || 1)) / size[1]);
    els.view.classList.add('loading');
    try {
      await U.nextFrame();
      const c = await M.renderTemplate(t, t.kind === 'psd' ? Math.max(scale, 0.25) : scale);
      if (my !== renderToken) return;
      previewCanvas = c;
      previewScale = c.width / size[0];
      drawPreview();
      if (t.kind === 'builtin' || !t.thumbFresh) updateThumb(t, c);
    } catch (e) {
      console.error(e);
      SA.toast('Önizleme hatası: ' + e.message, 5000);
    } finally {
      if (my === renderToken) els.view.classList.remove('loading');
    }
  }
  function updateThumb(t, c) {
    const s = Math.min(240 / c.width, 240 / c.height);
    const th = U.canvas(c.width * s, c.height * s);
    th.getContext('2d').drawImage(c, 0, 0, th.width, th.height);
    t._liveThumb = th.toDataURL('image/jpeg', 0.75);
    const img = els.list.querySelector(`[data-id="${t.id}"] img`);
    if (img) img.src = t._liveThumb;
  }
  function drawPreview() {
    if (!previewCanvas) return;
    const t = tpl(st.selected);
    const c = els.cv;
    c.width = previewCanvas.width; c.height = previewCanvas.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(previewCanvas, 0, 0);
    if (st.editQuad && t && t.settings.quad) {
      const q = t.settings.quad.map((v) => v * previewScale);
      const r = c.getBoundingClientRect();
      const k = c.width / Math.max(1, r.width);
      ctx.save();
      ctx.strokeStyle = '#E2007A'; ctx.lineWidth = 2 * k; ctx.setLineDash([8 * k, 6 * k]);
      ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 1; i < 4; i++) ctx.lineTo(q[i * 2], q[i * 2 + 1]); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);
      ['Sol Üst', 'Sağ Üst', 'Sağ Alt', 'Sol Alt'].forEach((lb, i) => {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#E2007A'; ctx.lineWidth = 3 * k;
        ctx.beginPath(); ctx.arc(q[i * 2], q[i * 2 + 1], 9 * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E2007A'; ctx.font = `600 ${12 * k}px Segoe UI, Arial`; ctx.fillText(lb, q[i * 2] + 12 * k, q[i * 2 + 1] - 10 * k);
      });
      ctx.restore();
    }
  }

  function renderList() {
    const L = els.list;
    L.innerHTML = '';
    for (const t of st.templates) {
      const d = document.createElement('div');
      d.className = 'mk-item' + (t.id === st.selected ? ' active' : '');
      d.dataset.id = t.id;
      const badge = t.kind === 'psd' ? 'PSD' : t.kind === 'image' ? 'GÖRSEL' : 'HAZIR';
      d.innerHTML = `<label class="mk-check" title="Toplu çıktı için işaretle"><input type="checkbox" ${st.checked.has(t.id) ? 'checked' : ''}></label>
        <div class="mk-thumb">${t._liveThumb || t.thumb ? `<img src="${t._liveThumb || t.thumb}">` : '<span>◇</span>'}</div>
        <div class="mk-meta"><b></b><small>${badge}</small></div>
        ${t.kind !== 'builtin' ? '<button class="mk-del" title="Sil">✕</button>' : ''}`;
      d.querySelector('b').textContent = t.name;
      d.addEventListener('click', (e) => {
        if (e.target.closest('.mk-check') || e.target.closest('.mk-del')) return;
        st.selected = t.id; st.editQuad = false;
        M.refreshUI();
      });
      d.querySelector('input').addEventListener('change', (e) => { if (e.target.checked) st.checked.add(t.id); else st.checked.delete(t.id); });
      const del = d.querySelector('.mk-del');
      if (del) del.addEventListener('click', async () => {
        if (!confirm(`"${t.name}" mockup'ı silinsin mi?`)) return;
        await dbDel(t.id);
        st.templates = st.templates.filter((x) => x.id !== t.id);
        st.psdCache.delete(t.id); st.imgCache.delete(t.id); st.checked.delete(t.id);
        if (st.selected === t.id) st.selected = st.templates[0].id;
        M.refreshUI();
      });
      L.appendChild(d);
    }
  }

  function field(label, html) { return `<div class="field"><label>${label}</label>${html}</div>`; }
  function renderSettings() {
    const t = tpl(st.selected), D = st.design, S = els.settings;
    if (!t) { S.innerHTML = ''; return; }
    let h = `<h3>Mockup</h3>`;
    if (t.kind !== 'builtin') h += field('Ad', `<input id="mkName" type="text">`);
    else h += `<p class="hint">Hazır sahne — deseniniz otomatik yerleşir. Kendi PSD/PNG mockup'larınızı <b>+ Mockup Ekle</b> ile veya sürükleyip bırakarak ekleyin.</p>`;
    if (t.kind === 'psd') {
      const psd = st.psdCache.get(t.id);
      const sos = psd ? M.findSmartObjects(psd) : [];
      h += `<p class="hint">${psd ? `${psd.width}×${psd.height}px · ${sos.length} akıllı nesne bulundu` : 'PSD yükleniyor…'}</p>`;
      if (sos.length) {
        h += field('Akıllı nesneler ve içerikleri', `<div class="so-list">${sos.map((s, i) => `<div class="so-row"><label><input type="checkbox" data-so="${i}" ${(t.settings.so || [0]).includes(i) ? 'checked' : ''}> ${escapeHtml(s.name)}${s.hidden ? ' <small>(gizli)</small>' : ''}${s.layer.placedLayer.warp && s.layer.placedLayer.warp.style === 'custom' ? ' <small>· warp</small>' : ''}</label>${`<select data-soc="${i}">${Object.entries(M.CONTENTS).map(([k, v]) => `<option value="${k}" ${k === (((t.settings.soOpt || {})[i] || {}).content || 'real') ? 'selected' : ''}>${v}</option>`).join('')}</select>`}</div>`).join('')}</div>`);
      }
      h += field('Desen karışımı', `<select id="mkSoBlend"><option value="psd">PSD'deki gibi</option><option value="multiply">Çarpma (kumaş dokusu geçer)</option><option value="normal">Normal</option></select>`);
      h += field('Birleştirme', `<select id="mkFlat"><option value="0">Katmanlı (önerilen)</option><option value="1">Düz (yedek mod)</option></select>`);
    }
    if (t.kind === 'image') h += field('İçerik', `<select id="mkContent">${Object.entries(M.CONTENTS).map(([k, v]) => `<option value="${k}" ${k === (t.settings.content || 'real') ? 'selected' : ''}>${v}</option>`).join('')}</select>`);
    if (t.kind === 'image') {
      h += field('Desen ile görseli harmanla', `<select id="mkBlend"><option value="multiply">Çarpma (gölge+doku)</option><option value="soft">Yumuşak ışık</option><option value="normal">Yok</option></select>`);
      h += field(`Doku / gölge gücü <span id="mkStrV"></span>`, `<input id="mkStr" type="range" min="0" max="1" step="0.05">`);
      h += `<label class="chk"><input id="mkTop" type="checkbox"> Mockup görseli desenin üstünde (şeffaf PNG çerçeve/kasnak)</label>`;
    }
    if (t.kind !== 'builtin') {
      h += field('Yerleşim', `<select id="mkFit"><option value="fit">Sığdır (kumaş boşluklu)</option><option value="cover">Doldur (kırp)</option><option value="stretch">Esnet</option></select>`);
      h += field(`Desen boyutu <span id="mkScV"></span>${t.kind === 'psd' ? ' <button class="btn small" id="mkAutoSc" style="float:right">Otomatik sığdır</button>' : ''}`, `<input id="mkSc" type="range" min="0.2" max="1.3" step="0.01">`);
      h += `<div class="row2">${field(`Yatay kaydır <span id="mkOxV"></span>`, `<input id="mkOx" type="range" min="-0.5" max="0.5" step="0.01">`)}${field(`Dikey kaydır <span id="mkOyV"></span>`, `<input id="mkOy" type="range" min="-0.5" max="0.5" step="0.01">`)}</div>`;
      h += field('Aida kumaş zemini', `<select id="mkFabT"><option value="">Genel ayarı kullan</option><option value="on">Göster</option><option value="off">Gizle — sadece ilmekler (ürün kumaşı görünür)</option></select>`);
      h += `<div class="row"><button id="mkQuad" class="btn ${st.editQuad ? 'primary' : ''}">${st.editQuad ? '✓ Köşe düzenlemeyi bitir' : '⤢ Köşeleri düzenle'}</button><button id="mkQuadReset" class="btn">Sıfırla</button></div>`;
    }
    if (t.kind === 'psd') {
      const psd = st.psdCache.get(t.id);
      if (psd) {
        const rows = [];
        const walk = (list, d) => [...(list || [])].reverse().forEach((L) => {
          const tag = L.placedLayer ? '◆ ' : L.adjustment ? '◐ ' : L.children ? '▸ ' : '';
          rows.push(`<label style="padding-left:${d * 14}px" title="${escapeHtml(L.blendMode || '')}"><input type="checkbox" data-ly="${L._saPath}" ${layerVisible(t, L) ? 'checked' : ''}> ${tag}${escapeHtml(L.name || 'Katman')}${M.isJunkLayer(L) ? ' <small>(otomatik gizlendi)</small>' : ''}</label>`);
          if (L.children) walk(L.children, d + 1);
        });
        walk(psd.children, 0);
        h += `<h3>Katmanlar</h3><div class="so-list layer-list">${rows.join('')}</div><p class="hint">◆ akıllı nesne · ◐ ayar katmanı (Curves/Levels uygulanır) · "Image not included", "Delete" gibi yazı katmanları otomatik gizlenir.</p>`;
      }
    }
    h += `<h3>Desen görünümü</h3>`;
    h += field('Alan', `<select id="mkArea"><option value="crop">Sadece işlenmiş alan</option><option value="full">Tüm kanvas</option></select>`);
    h += field(`Kenar boşluğu (ilmek) <span id="mkMarV"></span>`, `<input id="mkMar" type="range" min="0" max="40" step="1">`);
    h += field('Stil', `<select id="mkStyle"><option value="real">Gerçekçi ilmek</option><option value="flat">Düz renk</option></select>`);
    h += `<label class="chk"><input id="mkFab" type="checkbox"> Aida kumaşı göster (kapalıysa sadece ilmekler — çanta/tişört gibi ürünler için)</label>`;
    h += `<h3>Çıktı</h3>`;
    h += field('Filigran yazısı', `<input id="mkWm" type="text" placeholder="ör. @stitchanatolia">`);
    h += field(`Filigran opaklığı <span id="mkWmoV"></span>`, `<input id="mkWmo" type="range" min="0.05" max="1" step="0.05">`);
    h += `<div class="row2">${field('Biçim', `<select id="mkFmt"><option value="jpg">JPG</option><option value="png">PNG</option></select>`)}${field('En uzun kenar', `<select id="mkMax"><option value="0">Orijinal</option><option value="4000">4000 px</option><option value="3000">3000 px</option><option value="2000">2000 px</option><option value="1080">1080 px</option></select>`)}</div>`;
    S.innerHTML = h;
    const $ = (id) => S.querySelector('#' + id);
    const bind = (id, get, set, ev = 'change', rerender = true) => {
      const e = $(id);
      if (!e) return;
      get(e);
      e.addEventListener(ev, () => { set(e); if (rerender) schedule(); });
    };
    const saveD = () => localStorage.setItem('sa-mockup-design', JSON.stringify(st.design));
    bind('mkName', (e) => (e.value = t.name), (e) => { t.name = e.value || t.name; saveTpl(t); renderList(); }, 'change', false);
    bind('mkFlat', (e) => (e.value = t.settings.flat ? '1' : '0'), (e) => { t.settings.flat = e.value === '1'; saveTpl(t); });
    S.querySelectorAll('[data-so]').forEach((cb) => cb.addEventListener('change', () => {
      t.settings.so = [...S.querySelectorAll('[data-so]:checked')].map((x) => +x.dataset.so);
      if (t.settings.so.length !== 1) t.settings.quad = null;
      saveTpl(t); schedule();
    }));
    S.querySelectorAll('[data-soc]').forEach((sel) => sel.addEventListener('change', () => {
      t.settings.soOpt = t.settings.soOpt || {};
      t.settings.soOpt[sel.dataset.soc] = { content: sel.value };
      saveTpl(t); schedule();
    }));
    S.querySelectorAll('[data-ly]').forEach((cb) => cb.addEventListener('change', () => {
      t.settings.layers = t.settings.layers || {};
      t.settings.layers[cb.dataset.ly] = cb.checked;
      saveTpl(t); schedule();
    }));
    bind('mkSoBlend', (e) => (e.value = t.settings.blend || 'psd'), (e) => { t.settings.blend = e.value; saveTpl(t); });
    bind('mkContent', (e) => (e.value = t.settings.content || 'real'), (e) => { t.settings.content = e.value; saveTpl(t); });
    const pct = (v) => Math.round(v * 100) + '%';
    bind('mkSc', (e) => { e.value = t.settings.scale ?? 0.92; $('mkScV').textContent = pct(e.value); }, (e) => { t.settings.scale = +e.value; $('mkScV').textContent = pct(e.value); saveTpl(t); }, 'input');
    bind('mkOx', (e) => { e.value = t.settings.offX || 0; $('mkOxV').textContent = pct(e.value); }, (e) => { t.settings.offX = +e.value; $('mkOxV').textContent = pct(e.value); saveTpl(t); }, 'input');
    bind('mkOy', (e) => { e.value = t.settings.offY || 0; $('mkOyV').textContent = pct(e.value); }, (e) => { t.settings.offY = +e.value; $('mkOyV').textContent = pct(e.value); saveTpl(t); }, 'input');
    const asb = $('mkAutoSc');
    if (asb) asb.addEventListener('click', async () => {
      const psd = await getPsd(t);
      const so = M.findSmartObjects(psd)[(t.settings.so || [0])[0]];
      if (!so) return;
      t.settings.scale = M.autoScale(so.layer, M.designAspect());
      saveTpl(t); renderSettings(); schedule(0);
    });
    bind('mkFabT', (e) => (e.value = t.settings.fabric || ''), (e) => { t.settings.fabric = e.value || undefined; saveTpl(t); });
    bind('mkBlend', (e) => (e.value = t.settings.blend || 'multiply'), (e) => { t.settings.blend = e.value; saveTpl(t); });
    bind('mkStr', (e) => { e.value = t.settings.strength ?? 0.55; $('mkStrV').textContent = Math.round(e.value * 100) + '%'; }, (e) => { t.settings.strength = +e.value; $('mkStrV').textContent = Math.round(e.value * 100) + '%'; saveTpl(t); }, 'input');
    bind('mkTop', (e) => (e.checked = !!t.settings.overlayTop), (e) => { t.settings.overlayTop = e.checked; saveTpl(t); });
    bind('mkFit', (e) => (e.value = t.settings.fit || D.fit), (e) => { t.settings.fit = e.value; saveTpl(t); });
    const qb = $('mkQuad');
    if (qb) qb.addEventListener('click', async () => {
      if (!st.editQuad && t.kind === 'psd' && !t.settings.quad) {
        const psd = await getPsd(t);
        const sos = M.findSmartObjects(psd);
        const so = sos[(t.settings.so || [0])[0]];
        t.settings.quad = so ? M.soQuad(so.layer) : defaultQuad(psd.width, psd.height);
        if (so) t.settings.so = [(t.settings.so || [0])[0]];
      }
      st.editQuad = !st.editQuad;
      renderSettings(); drawPreview();
    });
    const qr = $('mkQuadReset');
    if (qr) qr.addEventListener('click', () => {
      if (t.kind === 'psd') t.settings.quad = M.findSmartObjects(st.psdCache.get(t.id) || { children: [] }).length ? null : defaultQuad(t.settings.w, t.settings.h);
      else t.settings.quad = defaultQuad(t.settings.w, t.settings.h);
      saveTpl(t); schedule(0);
    });
    bind('mkArea', (e) => (e.value = D.area), (e) => { D.area = e.value; saveD(); });
    bind('mkMar', (e) => { e.value = D.margin; $('mkMarV').textContent = D.margin; }, (e) => { D.margin = +e.value; $('mkMarV').textContent = D.margin; saveD(); }, 'input');
    bind('mkStyle', (e) => (e.value = D.style), (e) => { D.style = e.value; saveD(); });
    bind('mkFab', (e) => (e.checked = D.fabric), (e) => { D.fabric = e.checked; saveD(); });
    bind('mkWm', (e) => (e.value = D.wmText), (e) => { D.wmText = e.value; saveD(); }, 'input');
    bind('mkWmo', (e) => { e.value = D.wmOpacity; $('mkWmoV').textContent = Math.round(D.wmOpacity * 100) + '%'; }, (e) => { D.wmOpacity = +e.value; $('mkWmoV').textContent = Math.round(D.wmOpacity * 100) + '%'; saveD(); }, 'input');
    bind('mkFmt', (e) => (e.value = D.format), (e) => { D.format = e.value; saveD(); }, 'change', false);
    bind('mkMax', (e) => (e.value = String(D.maxSize)), (e) => { D.maxSize = +e.value; saveD(); }, 'change', false);
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
})();
