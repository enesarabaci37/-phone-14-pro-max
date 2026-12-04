/* StitchAnatolia — fotoğraftan desene dönüştürücü */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const Cc = SA.color;

  function downscale(img, w, h) {
    // kademeli küçültme (daha iyi ortalama)
    let src = img, sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
    while (sw / 2 > w && sh / 2 > h) {
      const c = U.canvas(Math.round(sw / 2), Math.round(sh / 2));
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(src, 0, 0, c.width, c.height);
      src = c; sw = c.width; sh = c.height;
    }
    const c = U.canvas(w, h), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, w, h);
    return x.getImageData(0, 0, w, h);
  }

  function kmeans(points, k, iters = 12) {
    const n = points.length;
    if (!n) return [];
    const rnd = U.rng(42);
    const centers = [points[Math.floor(rnd() * n)].slice()];
    const d2 = new Float64Array(n).fill(Infinity);
    while (centers.length < k) {
      const c = centers[centers.length - 1];
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const p = points[i];
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < d2[i]) d2[i] = d;
        sum += d2[i];
      }
      if (sum === 0) break;
      let r = rnd() * sum, i = 0;
      for (; i < n - 1; i++) { r -= d2[i]; if (r <= 0) break; }
      centers.push(points[i].slice());
    }
    const assign = new Int32Array(n);
    for (let it = 0; it < iters; it++) {
      const acc = centers.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < n; i++) {
        const p = points[i];
        let b = 0, bd = Infinity;
        for (let j = 0; j < centers.length; j++) {
          const c = centers[j];
          const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
          if (d < bd) { bd = d; b = j; }
        }
        assign[i] = b;
        const a = acc[b]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++;
      }
      centers.forEach((c, j) => { const a = acc[j]; if (a[3]) { c[0] = a[0] / a[3]; c[1] = a[1] / a[3]; c[2] = a[2] / a[3]; } });
    }
    return centers;
  }

  function removeBackground(data, w, h, tol) {
    const mask = new Uint8Array(w * h); // 1 = arka plan
    const lab = (i) => Cc.rgbToLab(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
    const corners = [0, w - 1, (h - 1) * w, h * w - 1].map(lab);
    const bg = [0, 1, 2].map((k) => corners.reduce((s, c) => s + c[k], 0) / 4);
    const st = [];
    for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
    while (st.length) {
      const i = st.pop();
      if (mask[i]) continue;
      if (data[i * 4 + 3] > 20 && Cc.de2000(lab(i), bg) > tol) continue;
      mask[i] = 1;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) st.push(i - 1);
      if (x < w - 1) st.push(i + 1);
      if (y > 0) st.push(i - w);
      if (y < h - 1) st.push(i + w);
    }
    return mask;
  }

  /* opts: width, maxColors, dither, removeBg, cleanup, pool ('all' | DMC kod dizisi), fabric */
  SA.imageToPattern = (img, opts) => {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const w = Math.max(5, Math.round(opts.width));
    const h = Math.max(5, Math.round((w * ih) / iw));
    const id = downscale(img, w, h);
    const d = id.data;
    const bgMask = opts.removeBg ? removeBackground(d, w, h, opts.bgTolerance || 10) : null;
    const opaque = (i) => d[i * 4 + 3] >= 128 && !(bgMask && bgMask[i]);
    // Lab noktaları (örneklem)
    const pts = [];
    const stepS = Math.max(1, Math.floor((w * h) / 25000));
    for (let i = 0; i < w * h; i += stepS) if (opaque(i)) pts.push(Cc.rgbToLab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]));
    const pool = opts.pool && opts.pool !== 'all' ? opts.pool.map((c) => SA.dmc.get(c)).filter(Boolean) : SA.dmc.list;
    // küme merkezleri → DMC
    const k = Math.max(1, Math.min(opts.maxColors, pool.length));
    const centers = kmeans(pts, Math.min(k + Math.ceil(k * 0.3), 80));
    const chosen = new Map();
    for (const c of centers) {
      let best = null, bd = Infinity;
      for (const dm of pool) { const e = Cc.de2000(c, dm.lab); if (e < bd) { bd = e; best = dm; } }
      if (best) chosen.set(best.code, best);
    }
    let colors = [...chosen.values()];
    // fazla renk varsa en az kullanılanları birleştir
    const assignAll = (cols) => {
      const cnt = new Array(cols.length).fill(0);
      for (const p of pts) {
        let b = 0, bd = Infinity;
        cols.forEach((c, j) => { const e = (p[0] - c.lab[0]) ** 2 + (p[1] - c.lab[1]) ** 2 + (p[2] - c.lab[2]) ** 2; if (e < bd) { bd = e; b = j; } });
        cnt[b]++;
      }
      return cnt;
    };
    while (colors.length > k) {
      const cnt = assignAll(colors);
      let mi = 0;
      cnt.forEach((c, i) => { if (c < cnt[mi]) mi = i; });
      colors.splice(mi, 1);
    }
    const pat = new SA.Pattern(w, h);
    pat.name = opts.name || 'Fotoğraftan Desen';
    if (opts.fabric) pat.fabric = { ...pat.fabric, ...opts.fabric };
    colors.forEach((c) => pat.addColor(c.code));
    const pal = pat.palette.map((p) => ({ rgb: U.hexToRgb(p.hex), lab: SA.dmc.get(p.code).lab }));
    const labCache = new Map();
    const nearestIdx = (r, g, b) => {
      r = U.clamp(Math.round(r), 0, 255); g = U.clamp(Math.round(g), 0, 255); b = U.clamp(Math.round(b), 0, 255);
      const key = (r << 16) | (g << 8) | b;
      let v = labCache.get(key);
      if (v !== undefined) return v;
      const lab = Cc.rgbToLab(r, g, b);
      let bi = 0, bd = Infinity;
      for (let j = 0; j < pal.length; j++) { const e = Cc.de2000(lab, pal[j].lab); if (e < bd) { bd = e; bi = j; } }
      labCache.set(key, bi);
      return bi;
    };
    // hata dağıtımlı (Floyd–Steinberg) veya düz eşleme
    const buf = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) { buf[i * 3] = d[i * 4]; buf[i * 3 + 1] = d[i * 4 + 1]; buf[i * 3 + 2] = d[i * 4 + 2]; }
    const strength = opts.dither ? 0.75 : 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!opaque(i)) continue;
        const r = buf[i * 3], g = buf[i * 3 + 1], b = buf[i * 3 + 2];
        const ci = nearestIdx(r, g, b);
        pat.cells[i] = ci;
        if (strength) {
          const t = pal[ci].rgb;
          const er = (r - t[0]) * strength, eg = (g - t[1]) * strength, eb = (b - t[2]) * strength;
          const spread = (dx, dy, f) => {
            const X = x + dx, Y = y + dy;
            if (X < 0 || X >= w || Y >= h) return;
            const j = (Y * w + X) * 3;
            buf[j] += er * f; buf[j + 1] += eg * f; buf[j + 2] += eb * f;
          };
          spread(1, 0, 7 / 16); spread(-1, 1, 3 / 16); spread(0, 1, 5 / 16); spread(1, 1, 1 / 16);
        }
      }
    // tekil (konfeti) ilmek temizliği
    if (opts.cleanup) {
      for (let pass = 0; pass < 2; pass++) {
        const src = pat.cells.slice();
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const i = y * w + x, v = src[i];
            if (v < 0) continue;
            const cnt = new Map();
            let same = 0;
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) {
                if (!dx && !dy) continue;
                const X = x + dx, Y = y + dy;
                if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
                const n = src[Y * w + X];
                if (n === v) same++;
                else if (n >= 0) cnt.set(n, (cnt.get(n) || 0) + 1);
              }
            if (same === 0 && cnt.size) {
              let bv = -1, bc = 0;
              cnt.forEach((c, k2) => { if (c > bc) { bc = c; bv = k2; } });
              pat.cells[i] = bv;
            }
          }
      }
    }
    // kullanılmayan renkleri at
    const used = new Set(pat.cells);
    for (let i = pat.palette.length - 1; i >= 0; i--) if (!used.has(i)) pat.removeColor(i);
    return pat;
  };
})();
