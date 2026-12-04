/* StitchAnatolia — Etsy Paketi: listing görselleri (2000×2000) ve video */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const R = SA.render;
  const E = SA.etsy;
  const I = (E.img = {});

  const S = 2000;
  const SERIF = 'Georgia, "Times New Roman", "DejaVu Serif", serif';
  const SANS = '"Segoe UI", "Helvetica Neue", Arial, "DejaVu Sans", sans-serif';
  const ACC = '#7A1F2B', GOLD = '#C4923A', INK = '#2A2522', MUT = '#857C73';

  /* ================= gürültü ve dokular ================= */
  function noiseFn(seed) {
    const rnd = U.rng(seed), P = new Float32Array(65536);
    for (let i = 0; i < P.length; i++) P[i] = rnd();
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
      const a = P[y0 | x0], b = P[y0 | x1], c = P[y1 | x0], d = P[y1 | x1];
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  const fbm = (n, x, y, o = 4) => { let s = 0, a = 0.5, f = 1, t = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2; } return s / t; };
  const hx = (h) => U.hexToRgb(h);

  // ahşap doku: damar x yönünde
  function woodTex(w, h, base, seed, o = {}) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const c = U.canvas(w, h), ctx = c.getContext('2d');
    const im = ctx.createImageData(w, h), d = im.data;
    const n1 = noiseFn(seed), n2 = noiseFn(seed + 7);
    const [r0, g0, b0] = hx(base);
    const ring = o.ring || 0.05, warp = o.warp || 7, contrast = o.contrast ?? 0.3, sc = o.scale || 1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const X = x / sc, Y = y / sc;
        const wv = fbm(n1, X * 0.0022, Y * 0.018, 3);
        const rr = Y * ring + wv * warp;
        let dk = 0.5 + 0.5 * Math.sin(rr * Math.PI * 2);
        dk = dk * dk * dk * dk;
        const fib = n2(X * 0.35, Y * 2.6);
        const k = 1 - contrast * dk - 0.07 * fib + 0.12 * (wv - 0.5);
        const i = (y * w + x) * 4;
        d[i] = r0 * k; d[i + 1] = g0 * k; d[i + 2] = b0 * k * 0.98; d[i + 3] = 255;
      }
    ctx.putImageData(im, 0, 0);
    return c;
  }
  // dokuma kumaş (keten / kanvas) karo
  function weaveTile(base, seed, pitch = 3, amp = 0.09, size = 384) {
    const c = U.canvas(size, size), ctx = c.getContext('2d');
    const im = ctx.createImageData(size, size), d = im.data;
    const rnd = U.rng(seed), n = noiseFn(seed);
    const rows = new Float32Array(size), cols = new Float32Array(size);
    for (let i = 0; i < size; i++) { rows[i] = (rnd() - 0.5) * 0.05; cols[i] = (rnd() - 0.5) * 0.05; }
    const [r0, g0, b0] = hx(base);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const tx = Math.floor(x / pitch), ty = Math.floor(y / pitch);
        const over = (tx + ty) & 1;
        const fx = (x % pitch) / pitch, fy = (y % pitch) / pitch;
        const shade = over ? Math.sin(fy * Math.PI) * amp + rows[ty % size] : Math.sin(fx * Math.PI) * amp + cols[tx % size];
        const k = 0.94 + shade + (n(x * 0.05, y * 0.05) - 0.5) * 0.06;
        const i = (y * size + x) * 4;
        d[i] = r0 * k; d[i + 1] = g0 * k; d[i + 2] = b0 * k; d[i + 3] = 255;
      }
    ctx.putImageData(im, 0, 0);
    return c;
  }
  function grainTile(seed, a = 10, size = 256) {
    const c = U.canvas(size, size), ctx = c.getContext('2d');
    const im = ctx.createImageData(size, size), d = im.data, rnd = U.rng(seed);
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (rnd() - 0.5) * a * 2; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    ctx.putImageData(im, 0, 0);
    return c;
  }
  function overlayTile(ctx, tile, x, y, w, h, op = 'overlay', alpha = 1) {
    ctx.save();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = alpha;
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  // kademeli küçültme (moiré'yi önler)
  function downscale(src, w, h) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    let cur = src;
    while (cur.width / 2 > w * 1.05 && cur.height / 2 > h * 1.05) {
      const n = U.canvas(Math.round(cur.width / 2), Math.round(cur.height / 2)), x = n.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(cur, 0, 0, n.width, n.height);
      cur = n;
    }
    const o = U.canvas(w, h), x = o.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, w, h);
    return o;
  }
  I.downscale = downscale;

  /* ================= desen görselleri ================= */
  // işlenmiş desen + kenar boşluğu (kumaş dahil), hedef px'e göre
  function stitched(p, targetPx, marginCells = 0, fabric = true) {
    const cell = U.clamp(Math.round((targetPx * 1.6) / (Math.max(p.w, p.h) + marginCells * 2)), 6, 64);
    const img = R.patternImage(p, { cellPx: cell, style: 'real', margin: marginCells, fabric });
    return { img, cell };
  }
  // tasarımı w×h kutuya kumaşıyla birlikte yerleştir (kenarlar kumaş dolgusu)
  function fabricPanel(p, w, h, fill = 0.8) {
    w = Math.round(w); h = Math.round(h);
    const s0 = Math.min((w * fill) / p.w, (h * fill) / p.h);
    const cellOut = s0;
    const st = stitched(p, Math.max(p.w, p.h) * cellOut);
    const dw = p.w * cellOut, dh = p.h * cellOut;
    const design = downscale(st.img, dw, dh);
    const c = U.canvas(w, h), ctx = c.getContext('2d');
    const ox = (w - dw) / 2, oy = (h - dh) / 2;
    // kumaş ızgarası desenle hizalı
    R.fillFabric(ctx, p.fabric.color, cellOut, ox, oy, 0, 0, w, h);
    ctx.drawImage(design, ox, oy);
    return c;
  }
  // desenin bir bölgesini kırp (alan dışı boş kumaş)
  function cropPattern(p, x, y, w, h) {
    const q = new SA.Pattern(w, h);
    q.palette = p.palette; q.fabric = p.fabric;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const X = x + i, Y = y + j;
        if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
        q.cells[j * w + i] = p.cells[Y * p.w + X]; q.kind[j * w + i] = p.kind[Y * p.w + X];
      }
    q.back = p.back.map((b) => ({ ...b, x1: b.x1 - x, y1: b.y1 - y, x2: b.x2 - x, y2: b.y2 - y }));
    q.knots = p.knots.map((k) => ({ ...k, x: k.x - x, y: k.y - y }));
    return q;
  }
  // en "zengin" bölgeyi bul (çok ilmek + çok renk)
  function busiest(p, w, h) {
    let best = { x: 0, y: 0, s: -1 };
    const step = Math.max(1, Math.floor(Math.min(w, h) / 6));
    for (let y = Math.min(0, p.h - h); y <= Math.max(0, p.h - h); y += step)
      for (let x = Math.min(0, p.w - w); x <= Math.max(0, p.w - w); x += step) {
        let n = 0; const cols = new Set();
        for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const v = p.get(x + i, y + j); if (v >= 0) { n++; cols.add(v); } }
        const cx = x + w / 2 - p.w / 2, cy = y + h / 2 - p.h / 2;
        const s = n + cols.size * 25 - Math.hypot(cx, cy) * 0.8;
        if (s > best.s) best = { x, y, s };
      }
    return best;
  }

  /* ================= ortak çizimler ================= */
  function softShadow(ctx, fn, blur, ox, oy, alpha = 0.35) {
    ctx.save();
    ctx.shadowColor = `rgba(30,20,10,${alpha})`; ctx.shadowBlur = blur; ctx.shadowOffsetX = ox; ctx.shadowOffsetY = oy;
    fn();
    ctx.restore();
  }
  function wall(ctx, W, H, base = '#E9E3DA', seed = 3) {
    const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, U.shade(base, 0.25)); g.addColorStop(0.6, base); g.addColorStop(1, U.shade(base, -0.08));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    overlayTile(ctx, grainTile(seed, 9), 0, 0, W, H, 'overlay', 0.5);
    // pencere ışığı
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.filter = `blur(${W * 0.03}px)`;
    ctx.fillStyle = 'rgba(255,250,235,.55)';
    ctx.beginPath(); ctx.moveTo(W * 0.05, -H * 0.1); ctx.lineTo(W * 0.55, -H * 0.1); ctx.lineTo(W * 0.95, H * 1.1); ctx.lineTo(W * 0.45, H * 1.1); ctx.fill();
    ctx.restore();
  }
  function vignette(ctx, W, H, a = 0.25) {
    const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.78);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`);
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  function woodTable(ctx, W, H, base = '#B98A5E', seed = 11, planks = 5, vertical = false) {
    const L = vertical ? W : H;
    const n = planks, pl = L / n;
    const tones = [0, -0.06, 0.05, -0.03, 0.07, -0.08];
    for (let i = 0; i < n; i++) {
      const tone = U.shade(base, tones[i % tones.length]);
      const tex = vertical ? woodTex(H, pl, tone, seed + i, { ring: 0.018, warp: 12, contrast: 0.17 }) : woodTex(W, pl, tone, seed + i, { ring: 0.018, warp: 12, contrast: 0.17 });
      if (vertical) { ctx.save(); ctx.translate(i * pl + pl, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(tex, 0, 0); ctx.restore(); }
      else ctx.drawImage(tex, 0, i * pl);
      ctx.fillStyle = 'rgba(40,20,5,.45)';
      if (vertical) ctx.fillRect(i * pl, 0, 3, H); else ctx.fillRect(0, i * pl, W, 3);
      ctx.fillStyle = 'rgba(255,240,220,.12)';
      if (vertical) ctx.fillRect(i * pl + 3, 0, 2, H); else ctx.fillRect(0, i * pl + 3, W, 2);
    }
  }
  function heading(ctx, title, sub, y = 170) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = INK; ctx.font = `600 96px ${SERIF}`;
    ctx.fillText(title, S / 2, y);
    if (sub) { ctx.fillStyle = MUT; ctx.font = `400 38px ${SANS}`; ctx.fillText(sub, S / 2, y + 66); }
    // süs
    ctx.fillStyle = GOLD;
    const yy = y + (sub ? 110 : 50);
    ctx.fillRect(S / 2 - 120, yy, 90, 3); ctx.fillRect(S / 2 + 30, yy, 90, 3);
    diamond(ctx, S / 2, yy + 1.5, 13, ACC); diamond(ctx, S / 2, yy + 1.5, 6, GOLD);
  }
  function diamond(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill(); }
  function paperBg(ctx, W = S, H = S) {
    ctx.fillStyle = '#F6F2EC'; ctx.fillRect(0, 0, W, H);
    overlayTile(ctx, grainTile(9, 7), 0, 0, W, H, 'overlay', 0.6);
    // kilim bordürü alt
    border(ctx, W, H);
  }
  function border(ctx, W, H) {
    const y = H - 46;
    ctx.fillStyle = ACC; ctx.fillRect(0, y, W, 46);
    for (let x = 0; x < W; x += 46) { diamond(ctx, x + 23, y + 23, 15, GOLD); diamond(ctx, x + 23, y + 23, 7, ACC); }
    ctx.fillStyle = GOLD; ctx.fillRect(0, y - 6, W, 4);
  }
  function card(ctx, x, y, w, h, r = 26) {
    softShadow(ctx, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }, 50, 0, 18, 0.16);
  }
  function brandMark(ctx, y = S - 90, col = MUT) {
    ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.font = `600 30px ${SANS}`;
    ctx.fillText(spacedText(E.opt.shop.toUpperCase()), S / 2, y);
  }
  const spacedText = (s) => s.split('').join(' ');
  function wmark(ctx, W, H, sim = true, top = false) {
    if (sim && E.opt.simLabel !== false) {
      // simülasyon etiketi: dijital önizleme gerçek fotoğraf gibi sunulmaz
      const t = E.T().simLabel;
      ctx.save();
      ctx.font = `600 ${W * 0.016}px ${SANS}`;
      const tw = ctx.measureText(t).width, ph = W * 0.032, px = W * 0.022, py = top ? W * 0.022 : H - W * 0.022 - ph;
      ctx.fillStyle = 'rgba(25,20,18,.55)'; ctx.beginPath(); ctx.roundRect(px, py, tw + W * 0.03, ph, ph / 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(t, px + W * 0.015, py + ph / 2 + 1);
      ctx.restore();
    }
    if (!E.opt.wm) return;
    ctx.save();
    ctx.font = `600 ${W * 0.022}px ${SANS}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8;
    ctx.fillText('© ' + E.opt.shop, W - W * 0.025, H - W * 0.02);
    ctx.restore();
  }
  function wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  }
  function fitFont(ctx, text, weight, family, maxPx, maxW) {
    let px = maxPx;
    do { ctx.font = `${weight} ${px}px ${family}`; px -= 4; } while (ctx.measureText(text).width > maxW && px > 20);
  }

  /* ================= kasnak ================= */
  function hoopRing(ctx, cx, cy, r, w, base) {
    // halka gövdesi: çevresel ahşap damarı
    const n = noiseFn(r | 0);
    for (let k = 0; k <= w; k += 0.8) {
      const t = k / w;
      const grain = (n(k * 0.45, 3.3) - 0.5) * 0.22 + (n(k * 2.2, 9.1) - 0.5) * 0.08;
      const bevel = Math.sin(t * Math.PI); // yuvarlak profil
      ctx.strokeStyle = U.shade(base, grain + (bevel - 0.6) * 0.35);
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, r + k, 0, Math.PI * 2); ctx.stroke();
    }
    // ışık: sol üst parlak, sağ alt koyu
    ctx.save();
    const cg = ctx.createConicGradient(-Math.PI * 0.75, cx, cy);
    cg.addColorStop(0, 'rgba(255,245,225,.42)'); cg.addColorStop(0.25, 'rgba(255,245,225,.05)'); cg.addColorStop(0.5, 'rgba(0,0,0,.3)');
    cg.addColorStop(0.75, 'rgba(255,245,225,.05)'); cg.addColorStop(1, 'rgba(255,245,225,.42)');
    ctx.strokeStyle = cg; ctx.lineWidth = w; ctx.globalCompositeOperation = 'soft-light';
    ctx.beginPath(); ctx.arc(cx, cy, r + w / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // ince parlama çizgisi
    ctx.save();
    ctx.strokeStyle = 'rgba(255,248,235,.35)'; ctx.lineWidth = w * 0.08;
    ctx.beginPath(); ctx.arc(cx, cy, r + w * 0.35, Math.PI * 0.95, Math.PI * 1.65); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,30,10,.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r + w, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function clasp(ctx, cx, top, s) {
    const brass = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#7A5A22'); g.addColorStop(0.35, '#F1D58E'); g.addColorStop(0.55, '#C9A04E'); g.addColorStop(1, '#6E4E1A'); return g; };
    softShadow(ctx, () => {
      // iki tutamak bloğu
      for (const sx of [-1, 1]) {
        const g = ctx.createLinearGradient(0, top - s * 0.9, 0, top + s * 0.4);
        g.addColorStop(0, '#E2B47A'); g.addColorStop(1, '#9C6B3C');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(cx + sx * s * 0.12 - (sx < 0 ? s * 0.62 : 0), top - s * 0.85, s * 0.62, s * 1.05, s * 0.12); ctx.fill();
      }
      // vida
      ctx.fillStyle = brass(cx - s * 1.1, cx + s * 1.1);
      ctx.beginPath(); ctx.roundRect(cx - s * 1.05, top - s * 0.5, s * 2.1, s * 0.26, s * 0.1); ctx.fill();
      ctx.fillStyle = brass(cx + s * 0.95, cx + s * 1.55);
      ctx.beginPath(); ctx.roundRect(cx + s * 0.95, top - s * 0.72, s * 0.5, s * 0.7, s * 0.12); ctx.fill();
    }, s * 0.4, s * 0.05, s * 0.15, 0.45);
    ctx.fillStyle = 'rgba(60,40,10,.6)';
    for (let i = 0; i < 9; i++) ctx.fillRect(cx - s * 0.9 + i * s * 0.2, top - s * 0.48, 2, s * 0.22);
  }
  /* kasnak içindeki gergin kumaş + dışarı taşan kumaş */
  function hoopScene(ctx, p, cx, cy, Rr, o = {}) {
    const w = Rr * 0.075;
    const outer = Rr * (o.outer || 1.32);
    const side = Rr * 2;
    const ar = p.w / p.h;
    const diag = Math.hypot(ar, 1);
    const dh = (side * 0.94) / diag, dw = dh * ar;
    const cellOut = dw / p.w;
    // taşan kumaş (dışarıda gevşek, kırışık)
    if (o.loose !== false) {
      const fray = () => {
        const rnd = U.rng(9), j = () => (rnd() - 0.5) * Rr * 0.012, st = Rr * 0.02;
        ctx.beginPath();
        for (let x = -outer; x <= outer; x += st) ctx.lineTo(cx + x, cy - outer + j() + Math.sin(x / outer * 3) * Rr * 0.01);
        for (let y = -outer; y <= outer; y += st) ctx.lineTo(cx + outer + j(), cy + y);
        for (let x = outer; x >= -outer; x -= st) ctx.lineTo(cx + x, cy + outer + j());
        for (let y = outer; y >= -outer; y -= st) ctx.lineTo(cx - outer + j(), cy + y);
        ctx.closePath();
      };
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.05); ctx.translate(-cx, -cy);
      softShadow(ctx, () => { ctx.fillStyle = p.fabric.color; fray(); ctx.fill(); }, Rr * 0.08, Rr * 0.02, Rr * 0.04, 0.3);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(0.05); ctx.translate(-cx, -cy);
      fray(); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(-0.05); ctx.translate(-cx, -cy);
      R.fillFabric(ctx, p.fabric.color, cellOut, cx - dw / 2, cy - dh / 2, cx - outer, cy - outer, outer * 2, outer * 2);
      // kırışıklar: halkadan dışa
      ctx.filter = `blur(${Rr * 0.025}px)`;
      const rnd = U.rng(17);
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2, len = Rr * (0.15 + rnd() * 0.3), wd = Rr * (0.02 + rnd() * 0.03);
        const x0 = cx + Math.cos(a) * (Rr + w), y0 = cy + Math.sin(a) * (Rr + w);
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.18)';
        ctx.lineWidth = wd; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a + (rnd() - 0.5) * 0.5) * len, y0 + Math.sin(a + (rnd() - 0.5) * 0.5) * len); ctx.stroke();
      }
      ctx.filter = 'none';
      const g = ctx.createRadialGradient(cx, cy, Rr, cx, cy, outer * 1.3);
      g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - outer, cy - outer, outer * 2, outer * 2);
      ctx.restore();
    } else {
      softShadow(ctx, () => { ctx.fillStyle = '#9C6B3C'; ctx.beginPath(); ctx.arc(cx, cy, Rr + w * 1.9, 0, Math.PI * 2); ctx.fill(); }, Rr * 0.1, Rr * 0.02, Rr * 0.05, 0.4);
    }
    // gergin kumaş + desen
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.clip();
    const st = stitched(p, Math.max(dw, dh));
    const design = downscale(st.img, dw, dh);
    R.fillFabric(ctx, p.fabric.color, cellOut, cx - dw / 2, cy - dh / 2, cx - Rr, cy - Rr, side, side);
    ctx.drawImage(design, cx - dw / 2, cy - dh / 2);
    // gerginlik ışığı
    const g = ctx.createRadialGradient(cx - Rr * 0.3, cy - Rr * 0.35, Rr * 0.1, cx, cy, Rr);
    g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = g; ctx.fillRect(cx - Rr, cy - Rr, side, side);
    // iç halkanın gölgesi
    ctx.strokeStyle = 'rgba(40,20,0,.35)'; ctx.lineWidth = Rr * 0.03; ctx.filter = `blur(${Rr * 0.015}px)`;
    ctx.beginPath(); ctx.arc(cx + Rr * 0.008, cy + Rr * 0.012, Rr, 0, Math.PI * 2); ctx.stroke();
    ctx.filter = 'none';
    ctx.restore();
    // halkalar: iç (ince) + dış
    hoopRing(ctx, cx, cy, Rr - w * 0.05, w * 0.55, '#D9AE78');
    softShadow(ctx, () => { ctx.strokeStyle = '#C8955E'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Rr + w * 1.2, 0, Math.PI * 2); ctx.stroke(); }, w * 0.6, w * 0.08, w * 0.25, 0.45);
    hoopRing(ctx, cx, cy, Rr + w * 0.45, w * 1.25, '#CF9F67');
    clasp(ctx, cx, cy - Rr - w * 1.6, w * 1.35);
  }

  /* ================= çerçeve ================= */
  function frameScene(ctx, W, H, p, kind) {
    wall(ctx, W, H, kind === 'black' ? '#E8E4DE' : '#E6DCCD', kind === 'black' ? 4 : 8);
    // konsol (alt)
    const shelfY = H * 0.86;
    const top = woodTex(W, H - shelfY, kind === 'black' ? '#C9A47C' : '#8A5B3A', 31, { ring: 0.03, contrast: 0.22 });
    softShadow(ctx, () => { ctx.drawImage(top, 0, shelfY); }, 30, 0, -6, 0.25);
    ctx.fillStyle = 'rgba(255,240,220,.25)'; ctx.fillRect(0, shelfY, W, 4);
    const g0 = ctx.createLinearGradient(0, shelfY, 0, H); g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(1, 'rgba(0,0,0,.35)');
    ctx.fillStyle = g0; ctx.fillRect(0, shelfY, W, H - shelfY);
    // ölçüler
    const fw = W * (kind === 'black' ? 0.028 : 0.042), mat = W * (kind === 'black' ? 0.075 : 0.03);
    const maxW = W * 0.66, maxH = H * 0.7;
    const margin = 0.07; // desen çevresindeki kumaş payı
    const ar = (p.w * (1 + margin * 2)) / (p.h * (1 + margin * 2) || 1);
    let ow, oh; // açıklık
    const availW = maxW - 2 * (fw + mat), availH = maxH - 2 * (fw + mat);
    if (availW / availH > ar) { oh = availH; ow = oh * ar; } else { ow = availW; oh = ow / ar; }
    const FW = ow + 2 * (fw + mat), FH = oh + 2 * (fw + mat);
    const fx = (W - FW) / 2, fy = shelfY - FH - H * 0.012;
    // gölge (çerçeve konsola dayalı)
    softShadow(ctx, () => { ctx.fillStyle = '#222'; ctx.fillRect(fx, fy, FW, FH); }, W * 0.035, W * 0.012, W * 0.02, 0.45);
    // profil kenarları
    const sides = [
      { pts: [[fx, fy], [fx + FW, fy], [fx + FW - fw, fy + fw], [fx + fw, fy + fw]], light: 0.12, dir: 'h' },
      { pts: [[fx + FW, fy], [fx + FW, fy + FH], [fx + FW - fw, fy + FH - fw], [fx + FW - fw, fy + fw]], light: -0.12, dir: 'v' },
      { pts: [[fx + FW, fy + FH], [fx, fy + FH], [fx + fw, fy + FH - fw], [fx + FW - fw, fy + FH - fw]], light: -0.2, dir: 'h' },
      { pts: [[fx, fy + FH], [fx, fy], [fx + fw, fy + fw], [fx + fw, fy + FH - fw]], light: 0.05, dir: 'v' },
    ];
    const texH = kind === 'wood' ? woodTex(FW, fw, '#B8773F', 41, { ring: 0.06, warp: 5, contrast: 0.32 }) : null;
    const texV = kind === 'wood' ? woodTex(FH, fw, '#B37139', 43, { ring: 0.06, warp: 5, contrast: 0.32 }) : null;
    sides.forEach((sd, i) => {
      ctx.save();
      ctx.beginPath(); sd.pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
      if (kind === 'wood') {
        if (sd.dir === 'h') ctx.drawImage(texH, fx, i === 0 ? fy : fy + FH - fw);
        else { ctx.save(); ctx.translate(i === 1 ? fx + FW : fx + fw, fy); ctx.rotate(Math.PI / 2); ctx.drawImage(texV, 0, 0); ctx.restore(); }
      } else { ctx.fillStyle = '#1C1C1D'; ctx.fillRect(fx, fy, FW, FH); }
      // profil: dış kenar koyu, ortada parlama, iç dudak koyu
      const [a, b] = [sd.pts[0], sd.pts[3]];
      const nx = i === 0 ? [0, fy, 0, fy + fw] : i === 1 ? [fx + FW, 0, fx + FW - fw, 0] : i === 2 ? [0, fy + FH, 0, fy + FH - fw] : [fx, 0, fx + fw, 0];
      const pg = ctx.createLinearGradient(nx[0], nx[1], nx[2], nx[3]);
      const hl = kind === 'black' ? 0.16 : 0.2;
      pg.addColorStop(0, 'rgba(0,0,0,.35)'); pg.addColorStop(0.12, `rgba(255,255,255,${hl + sd.light})`); pg.addColorStop(0.3, 'rgba(255,255,255,0)');
      pg.addColorStop(0.8, 'rgba(0,0,0,.08)'); pg.addColorStop(0.92, `rgba(255,255,255,${0.1 + sd.light / 2})`); pg.addColorStop(1, 'rgba(0,0,0,.5)');
      ctx.fillStyle = pg; ctx.fillRect(fx, fy, FW, FH);
      ctx.fillStyle = sd.light > 0 ? `rgba(255,255,255,${sd.light * 0.6})` : `rgba(0,0,0,${-sd.light})`;
      ctx.fillRect(fx, fy, FW, FH);
      ctx.restore();
      void a; void b;
    });
    // gönye çizgileri
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5;
    for (const [x0, y0, x1, y1] of [[fx, fy, fx + fw, fy + fw], [fx + FW, fy, fx + FW - fw, fy + fw], [fx, fy + FH, fx + fw, fy + FH - fw], [fx + FW, fy + FH, fx + FW - fw, fy + FH - fw]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    // paspartu
    const mx = fx + fw, my = fy + fw, mw = FW - 2 * fw, mh = FH - 2 * fw;
    ctx.fillStyle = kind === 'black' ? '#F8F6F1' : '#F3EDE2'; ctx.fillRect(mx, my, mw, mh);
    overlayTile(ctx, grainTile(12, 5), mx, my, mw, mh, 'overlay', 0.5);
    // çerçeve iç gölgesi paspartu üstüne
    ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = fw * 0.5; ctx.shadowOffsetX = fw * 0.08; ctx.shadowOffsetY = fw * 0.15;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 20; ctx.strokeRect(mx - 10, my - 10, mw + 20, mh + 20);
    ctx.restore();
    // eser
    const ax = fx + fw + mat, ay = fy + fw + mat;
    const panel = fabricPanel(p, ow, oh, 1 / (1 + margin * 2));
    ctx.drawImage(panel, ax, ay);
    // paspartu kesim kenarı (bevel)
    const bv = Math.max(4, mat * 0.07);
    if (mat > 10) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(ax - bv, ay - bv); ctx.lineTo(ax + ow + bv, ay - bv); ctx.lineTo(ax + ow, ay); ctx.lineTo(ax, ay); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#EDE8DF';
      ctx.beginPath(); ctx.moveTo(ax - bv, ay - bv); ctx.lineTo(ax, ay); ctx.lineTo(ax, ay + oh); ctx.lineTo(ax - bv, ay + oh + bv); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E2DCD1';
      ctx.beginPath(); ctx.moveTo(ax + ow + bv, ay - bv); ctx.lineTo(ax + ow + bv, ay + oh + bv); ctx.lineTo(ax + ow, ay + oh); ctx.lineTo(ax + ow, ay); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F4F0E9';
      ctx.beginPath(); ctx.moveTo(ax - bv, ay + oh + bv); ctx.lineTo(ax + ow + bv, ay + oh + bv); ctx.lineTo(ax + ow, ay + oh); ctx.lineTo(ax, ay + oh); ctx.closePath(); ctx.fill();
    }
    // eser üzerine paspartu gölgesi
    ctx.save(); ctx.beginPath(); ctx.rect(ax, ay, ow, oh); ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = W * 0.008; ctx.shadowOffsetX = W * 0.002; ctx.shadowOffsetY = W * 0.004;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.strokeRect(ax - 8, ay - 8, ow + 16, oh + 16);
    ctx.restore();
    // cam yansıması
    ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    const gl = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
    gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(0.32, 'rgba(255,255,255,.02)'); gl.addColorStop(0.42, 'rgba(255,255,255,.09)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(mx, my, mw, mh);
    ctx.restore();
    vignette(ctx, W, H, 0.18);
  }

  /* ================= iplik çilesi ================= */
  function skein(ctx, x, y, w, h, hex, code, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    const body = () => { ctx.beginPath(); ctx.moveTo(-w / 2 + h * 0.5, -h / 2); ctx.lineTo(w / 2 - h * 0.5, -h / 2); ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, 0); ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - h * 0.5, h / 2); ctx.lineTo(-w / 2 + h * 0.5, h / 2); ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, 0); ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + h * 0.5, -h / 2); ctx.closePath(); };
    softShadow(ctx, () => { ctx.fillStyle = hex; body(); ctx.fill(); }, h * 0.3, h * 0.05, h * 0.14, 0.45);
    ctx.save(); body(); ctx.clip();
    // bükülü iplik lifleri
    const rnd = U.rng(parseInt(code, 10) || 7);
    for (let i = 0; i < 110; i++) {
      const yy = -h / 2 + rnd() * h;
      ctx.strokeStyle = rnd() > 0.5 ? U.shade(hex, -0.3 - rnd() * 0.2) : U.shade(hex, 0.18 + rnd() * 0.15);
      ctx.globalAlpha = 0.35 + rnd() * 0.3; ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const tw = h * 0.25;
      ctx.moveTo(-w / 2, yy); ctx.bezierCurveTo(-w / 6, yy + tw * (rnd() - 0.5), w / 6, yy + tw * (rnd() - 0.5), w / 2, yy + tw * 0.3 * (rnd() - 0.5));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.35, 'rgba(255,255,255,.05)'); g.addColorStop(0.7, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    // kâğıt bantlar
    const band = (bx, bw, lbl) => {
      const bg = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      bg.addColorStop(0, '#FFFDF8'); bg.addColorStop(0.8, '#ECE6DA'); bg.addColorStop(1, '#CFC7B8');
      ctx.fillStyle = bg; ctx.fillRect(bx - bw / 2, -h / 2 - 2, bw, h + 4);
      if (lbl) {
        ctx.fillStyle = ACC; ctx.fillRect(bx - bw / 2, -h / 2 - 2, bw, h * 0.2);
        ctx.fillStyle = '#222'; ctx.font = `700 ${h * 0.34}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(code, bx, h * 0.1);
      }
    };
    band(-w * 0.14, w * 0.3, true);
    band(w * 0.33, w * 0.07, false);
    ctx.restore();
  }

  /* ================= sahneler ================= */
  const SCN = (I.scenes = {});

  SCN.cover = (p) => {
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    // keten masa örtüsü
    ctx.fillStyle = ctx.createPattern(weaveTile('#E4DACB', 5, 4, 0.08), 'repeat'); ctx.fillRect(0, 0, S, S);
    const g = ctx.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,250,240,.25)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    // çileler sağ altta
    hoopScene(ctx, p, S * 0.5, S * 0.4, S * 0.3, { outer: 1.24 });
    // başlık kartı
    const ty = S * 0.79;
    card(ctx, S * 0.14, ty, S * 0.72, S * 0.165, 24);
    ctx.textAlign = 'center'; ctx.fillStyle = INK;
    fitFont(ctx, p.name, 600, SERIF, 96, S * 0.66);
    ctx.fillText(p.name, S / 2, ty + 118);
    ctx.font = `600 34px ${SANS}`; ctx.fillStyle = ACC;
    ctx.fillText(spacedText(E.T().counted.toUpperCase()), S / 2, ty + 180);
    ctx.font = `400 30px ${SANS}`; ctx.fillStyle = MUT;
    ctx.fillText(E.T().pdfDigital, S / 2, ty + 230);
    diamond(ctx, S * 0.14 + 46, ty + S * 0.0825, 14, GOLD); diamond(ctx, S * 0.86 - 46, ty + S * 0.0825, 14, GOLD);
    wmark(ctx, S, S, true, true);
    return c;
  };

  SCN.closeup = (p) => {
    const n = Math.min(30, Math.max(p.w, p.h));
    const b = busiest(p, n, n);
    const top = 14; // perspektif nedeniyle üstte fazladan sıra
    const sub = cropPattern(p, b.x - 6, b.y - top, n + 12, n + top + 2);
    const cell = 76;
    const img = R.patternImage(sub, { cellPx: cell, style: 'real' });
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    ctx.fillStyle = p.fabric.color; ctx.fillRect(0, 0, S, S);
    // perspektif: üst kenar uzakta
    SA.mockup.warp(ctx, img, [S * 0.08, -S * 0.04, S * 0.92, -S * 0.04, S * 1.45, S * 1.08, -S * 0.45, S * 1.08]);
    // alan derinliği: üst kısım bulanık
    const bl = U.canvas(S, S), bx = bl.getContext('2d');
    bx.filter = `blur(${S * 0.006}px)`; bx.drawImage(c, 0, 0); bx.filter = 'none';
    bx.globalCompositeOperation = 'destination-in';
    const mg = bx.createLinearGradient(0, 0, 0, S); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(0.42, 'rgba(0,0,0,0)'); mg.addColorStop(0.85, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,.5)');
    bx.fillStyle = mg; bx.fillRect(0, 0, S, S);
    ctx.drawImage(bl, 0, 0);
    // ışık
    const lg = ctx.createLinearGradient(0, 0, S, S); lg.addColorStop(0, 'rgba(255,248,230,.18)'); lg.addColorStop(0.6, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.25)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, S, S);
    vignette(ctx, S, S, 0.3);
    // rozet
    ctx.font = `600 36px ${SANS}`;
    const txt = E.T().closeupBadge, tw = ctx.measureText(txt).width;
    card(ctx, 60, S - 160, tw + 80, 96, 16);
    ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, 100, S - 112);
    ctx.textBaseline = 'alphabetic';
    wmark(ctx, S, S, false);
    return c;
  };

  SCN.blackframe = (p) => { const c = U.canvas(S, S); frameScene(c.getContext('2d'), S, S, p, 'black'); wmark(c.getContext('2d'), S, S); return c; };
  SCN.woodframe = (p) => { const c = U.canvas(S, S); frameScene(c.getContext('2d'), S, S, p, 'wood'); wmark(c.getContext('2d'), S, S); return c; };

  SCN.flatlay = (p) => {
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    woodTable(ctx, S, S, '#C49A6C', 21, 6, true);
    // ışık
    const lg = ctx.createLinearGradient(0, 0, S, S); lg.addColorStop(0, 'rgba(255,245,225,.25)'); lg.addColorStop(1, 'rgba(0,0,0,.25)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, S, S);
    // köşede boş kasnak
    ctx.save(); ctx.globalAlpha = 1;
    const hr = S * 0.2;
    softShadow(ctx, () => { ctx.strokeStyle = '#B98552'; ctx.lineWidth = hr * 0.1; ctx.beginPath(); ctx.arc(S * 0.97, S * 0.02, hr * 1.05, 0, Math.PI * 2); ctx.stroke(); }, 30, 6, 14, 0.4);
    hoopRing(ctx, S * 0.97, S * 0.02, hr, hr * 0.1, '#D2A26B');
    ctx.restore();
    // kumaş parçası
    const ar = p.w / p.h;
    let dw = S * 0.56, dh = dw / ar;
    if (dh > S * 0.7) { dh = S * 0.7; dw = dh * ar; }
    const mg = Math.max(dw, dh) * 0.13;
    const fw = dw + mg * 2, fh = dh + mg * 2;
    ctx.save();
    ctx.translate(S * 0.42, S * 0.5); ctx.rotate(-0.045);
    const edge = () => {
      const rnd = U.rng(4);
      ctx.beginPath();
      const j = () => (rnd() - 0.5) * 6;
      for (let x = -fw / 2; x <= fw / 2; x += 12) ctx.lineTo(x, -fh / 2 + j());
      for (let y = -fh / 2; y <= fh / 2; y += 12) ctx.lineTo(fw / 2 + j(), y);
      for (let x = fw / 2; x >= -fw / 2; x -= 12) ctx.lineTo(x, fh / 2 + j());
      for (let y = fh / 2; y >= -fh / 2; y -= 12) ctx.lineTo(-fw / 2 + j(), y);
      ctx.closePath();
    };
    softShadow(ctx, () => { ctx.fillStyle = p.fabric.color; edge(); ctx.fill(); }, 40, 8, 20, 0.45);
    ctx.save(); edge(); ctx.clip();
    const panel = fabricPanel(p, fw, fh, dw / fw);
    ctx.drawImage(panel, -fw / 2, -fh / 2);
    // kumaş dalgası
    const wg = ctx.createLinearGradient(-fw / 2, -fh / 2, fw / 2, fh / 2);
    wg.addColorStop(0, 'rgba(255,255,255,.12)'); wg.addColorStop(0.45, 'rgba(0,0,0,0)'); wg.addColorStop(0.7, 'rgba(0,0,0,.06)'); wg.addColorStop(1, 'rgba(255,255,255,.06)');
    ctx.fillStyle = wg; ctx.fillRect(-fw / 2, -fh / 2, fw, fh);
    ctx.restore();
    ctx.restore();
    // çileler sağda
    const cols = p.palette.slice(0, 7);
    const step = Math.min(200, (S * 0.78) / Math.max(1, cols.length));
    cols.forEach((cc, i) => skein(ctx, S * 0.86 + (i % 2 ? 30 : -10), S * 0.14 + i * step, 380, 96, cc.hex, cc.code, -0.12 + (i % 3) * 0.07));
    vignette(ctx, S, S, 0.3);
    wmark(ctx, S, S);
    return c;
  };

  SCN.tote = (p) => {
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    wall(ctx, S, S, '#DCD3C7', 6);
    // zemin
    const fy = S * 0.88;
    const fl = woodTex(S, S - fy, '#A87D55', 51, { ring: 0.03, contrast: 0.2 });
    ctx.drawImage(fl, 0, fy);
    const fg = ctx.createLinearGradient(0, fy, 0, S); fg.addColorStop(0, 'rgba(0,0,0,.35)'); fg.addColorStop(0.15, 'rgba(0,0,0,.05)'); fg.addColorStop(1, 'rgba(0,0,0,.25)');
    ctx.fillStyle = fg; ctx.fillRect(0, fy, S, S - fy);
    // çanta gövdesi (asılı değil, ayakta)
    const bw = S * 0.62, bh = S * 0.6, bx = (S - bw) / 2, by = fy - bh + S * 0.01;
    const canvasCol = '#E8DDC8';
    const tex = weaveTile(canvasCol, 23, 3, 0.1);
    const bodyPath = () => { ctx.beginPath(); ctx.moveTo(bx + 6, by); ctx.lineTo(bx + bw - 6, by); ctx.quadraticCurveTo(bx + bw + 4, by + bh * 0.5, bx + bw, by + bh); ctx.lineTo(bx, by + bh); ctx.quadraticCurveTo(bx - 4, by + bh * 0.5, bx + 6, by); ctx.closePath(); };
    // kulplar (arkadaki önce)
    const handle = (x0, x1, lift, shade) => {
      ctx.save();
      ctx.lineCap = 'butt';
      ctx.strokeStyle = ctx.createPattern(tex, 'repeat'); ctx.lineWidth = S * 0.045;
      ctx.beginPath(); ctx.moveTo(x0, by + 40); ctx.bezierCurveTo(x0, by - lift, x1, by - lift, x1, by + 40); ctx.stroke();
      ctx.strokeStyle = `rgba(0,0,0,${shade})`; ctx.stroke();
      ctx.strokeStyle = 'rgba(120,100,70,.5)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
      for (const o of [-0.016, 0.016]) { ctx.save(); ctx.translate(0, 0); ctx.beginPath(); ctx.moveTo(x0 + S * o, by + 40); ctx.bezierCurveTo(x0 + S * o, by - lift - S * o * 2, x1 - S * o, by - lift - S * o * 2, x1 - S * o, by + 40); ctx.stroke(); ctx.restore(); }
      ctx.restore();
    };
    handle(bx + bw * 0.24, bx + bw * 0.76, S * 0.36, 0.28);
    softShadow(ctx, () => { ctx.fillStyle = canvasCol; bodyPath(); ctx.fill(); }, 60, 20, 24, 0.35);
    ctx.save(); bodyPath(); ctx.clip();
    ctx.fillStyle = ctx.createPattern(tex, 'repeat'); ctx.fillRect(bx - 10, by, bw + 20, bh);
    // kenar dikişi (üst bant)
    ctx.fillStyle = 'rgba(0,0,0,.05)'; ctx.fillRect(bx, by, bw, S * 0.05);
    ctx.strokeStyle = 'rgba(110,90,60,.55)'; ctx.lineWidth = 2.2; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(bx, by + S * 0.045); ctx.lineTo(bx + bw, by + S * 0.045); ctx.stroke();
    ctx.setLineDash([]);
    // aida yama
    const ar = p.w / p.h;
    let pw = bw * 0.62, ph = pw / ar;
    if (ph > bh * 0.68) { ph = bh * 0.68; pw = ph * ar; }
    const pad = Math.max(pw, ph) * 0.09;
    const px = bx + (bw - pw) / 2 - pad, py = by + S * 0.05 + (bh - S * 0.05 - ph) / 2 - pad;
    softShadow(ctx, () => { ctx.fillStyle = p.fabric.color; ctx.fillRect(px, py, pw + pad * 2, ph + pad * 2); }, 10, 2, 4, 0.3);
    ctx.drawImage(fabricPanel(p, pw + pad * 2, ph + pad * 2, pw / (pw + pad * 2)), px, py);
    ctx.strokeStyle = 'rgba(90,70,50,.6)'; ctx.lineWidth = 2.5; ctx.setLineDash([11, 8]);
    ctx.strokeRect(px + 12, py + 12, pw + pad * 2 - 24, ph + pad * 2 - 24);
    ctx.setLineDash([]);
    // kıvrım ve gölgeler (çarpma)
    ctx.globalCompositeOperation = 'multiply';
    const sg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    sg.addColorStop(0, 'rgb(200,195,190)'); sg.addColorStop(0.12, 'rgb(255,255,255)'); sg.addColorStop(0.55, 'rgb(250,250,250)'); sg.addColorStop(0.75, 'rgb(236,232,228)'); sg.addColorStop(0.9, 'rgb(255,255,255)'); sg.addColorStop(1, 'rgb(190,185,180)');
    ctx.fillStyle = sg; ctx.fillRect(bx - 10, by, bw + 20, bh);
    const vg = ctx.createLinearGradient(0, by, 0, by + bh);
    vg.addColorStop(0, 'rgb(255,255,255)'); vg.addColorStop(0.8, 'rgb(248,246,244)'); vg.addColorStop(1, 'rgb(205,200,195)');
    ctx.fillStyle = vg; ctx.fillRect(bx - 10, by, bw + 20, bh);
    ctx.restore();
    // ön kulp dikiş kutuları
    ctx.save();
    ctx.strokeStyle = 'rgba(110,90,60,.6)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    for (const hx0 of [bx + bw * 0.24, bx + bw * 0.76]) {
      ctx.fillStyle = ctx.createPattern(tex, 'repeat'); ctx.fillRect(hx0 - S * 0.0225, by - 4, S * 0.045, S * 0.07);
      ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(hx0 - S * 0.0225, by - 4, S * 0.045, S * 0.07);
      ctx.strokeRect(hx0 - S * 0.018, by + 6, S * 0.036, S * 0.05);
      ctx.beginPath(); ctx.moveTo(hx0 - S * 0.018, by + 6); ctx.lineTo(hx0 + S * 0.018, by + 6 + S * 0.05); ctx.moveTo(hx0 + S * 0.018, by + 6); ctx.lineTo(hx0 - S * 0.018, by + 6 + S * 0.05); ctx.stroke();
    }
    ctx.restore();
    vignette(ctx, S, S, 0.22);
    wmark(ctx, S, S);
    return c;
  };

  /* ================= PDF sayfası benzeri küçük sayfalar ================= */
  const PG_W = 1240, PG_H = 1754;
  function pageBase() {
    const c = U.canvas(PG_W, PG_H), ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PG_W, PG_H);
    ctx.fillStyle = ACC; ctx.fillRect(0, 0, PG_W, 24);
    ctx.fillStyle = GOLD; for (let x = 0; x < PG_W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 24); ctx.lineTo(x + 18, 34); ctx.lineTo(x + 36, 24); ctx.fill(); }
    return { c, ctx };
  }
  function pgSection(ctx, label, y) {
    ctx.font = `700 26px ${SANS}`; ctx.fillStyle = ACC; ctx.textAlign = 'center';
    const s = spacedText(label.toUpperCase()); ctx.fillText(s, PG_W / 2, y);
    const w = ctx.measureText(s).width;
    ctx.fillStyle = GOLD; ctx.fillRect(110, y - 9, PG_W / 2 - w / 2 - 130, 2); ctx.fillRect(PG_W / 2 + w / 2 + 20, y - 9, PG_W / 2 - w / 2 - 130, 2);
  }
  function pgTable(ctx, x, y, cols, rows, rh = 44, hi = -1) {
    const W = cols.reduce((a, c) => a + c.w, 0);
    ctx.fillStyle = ACC; ctx.fillRect(x, y, W, rh);
    ctx.font = `700 19px ${SANS}`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
    let cx = x;
    for (const c of cols) { ctx.textAlign = c.r ? 'right' : 'left'; ctx.fillText(c.l.toUpperCase(), c.r ? cx + c.w - 12 : cx + 12, y + rh / 2); cx += c.w; }
    y += rh;
    rows.forEach((r, i) => {
      ctx.fillStyle = i === hi ? '#E4F1E8' : i % 2 ? '#fff' : '#F8F4ED'; ctx.fillRect(x, y, W, rh);
      cx = x;
      r.forEach((v, k) => {
        const c = cols[k];
        if (typeof v === 'function') v(ctx, cx, y, c.w, rh);
        else { ctx.font = `${c.b ? 700 : 400} 21px ${SANS}`; ctx.fillStyle = INK; ctx.textAlign = c.r ? 'right' : 'left'; ctx.fillText(v, c.r ? cx + c.w - 12 : cx + 12, y + rh / 2); }
        cx += c.w;
      });
      y += rh;
    });
    ctx.textBaseline = 'alphabetic';
    return y;
  }
  function pgSwatch(ctx, x, y, s, col) {
    ctx.fillStyle = col.hex; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#666'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    ctx.fillStyle = U.luma(col.hex) < 0.55 ? '#fff' : '#000'; ctx.font = `${s * 0.7}px "Segoe UI Symbol", "DejaVu Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(col.symbol, x + s / 2, y + s / 2 + 1); ctx.textBaseline = 'alphabetic';
  }
  I.pageCover = (p) => {
    const T = E.T(), st = E.stats(p);
    const { c, ctx } = pageBase();
    ctx.textAlign = 'center';
    ctx.font = `700 24px ${SANS}`; ctx.fillStyle = GOLD; ctx.fillText(spacedText(E.opt.shop.toUpperCase()), PG_W / 2, 100);
    ctx.fillStyle = INK; fitFont(ctx, p.name, 700, SANS, 76, PG_W - 160); ctx.fillText(p.name, PG_W / 2, 180);
    ctx.font = `400 30px ${SANS}`; ctx.fillStyle = MUT; ctx.fillText(T.counted, PG_W / 2, 228);
    const bw = PG_W - 260, bh = 780;
    const s = Math.min(bw / p.w, bh / p.h);
    const dw = p.w * s, dh = p.h * s;
    const prev = downscale(stitched(p, Math.max(dw, dh) * 1.2, 0).img, dw, dh);
    const x = (PG_W - dw) / 2, y = 270 + (bh - dh) / 2;
    ctx.fillStyle = '#E2DDD4'; ctx.fillRect(x + 8, y + 10, dw, dh);
    ctx.drawImage(prev, x, y);
    pgSection(ctx, T.details, 1130);
    const sz = E.sizeOf(st.w, st.h, st.fab.count);
    pgTable(ctx, 200, 1160, [{ l: '', w: 360, b: 1 }, { l: '', w: 480 }], [[T.patternSize, T.stitchesWH(st.w, st.h)], [T.colors, T.dmcColors(st.n)], [T.totalStitches, E.num(st.stitches)], [T.skeins, String(st.skeins)], [T.stitchTypes, st.types.join(', ')], [T.finished, `${sz.in} · ${sz.cm}`]]);
    ctx.font = `700 22px ${SANS}`; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.fillText(E.originLine(), PG_W / 2, 1530);
    return c;
  };
  I.pageKey = (p) => {
    const T = E.T(), st = E.stats(p);
    const { c, ctx } = pageBase();
    pgSection(ctx, T.finishedDims, 110);
    let y = pgTable(ctx, 150, 140, [{ l: T.fabricCount, w: 240, b: 1 }, { l: T.sizeIn, w: 340, r: 1 }, { l: T.sizeCm, w: 360, r: 1 }], E.FAB.map((f) => { const z = E.sizeOf(st.w, st.h, f.count); return [E.fabLabel(f), z.in, z.cm]; }), 42, E.FAB.indexOf(st.fab));
    pgSection(ctx, T.key, y + 90);
    pgTable(ctx, 150, y + 120, [{ l: T.sym, w: 120 }, { l: T.code, w: 140, b: 1 }, { l: T.name, w: 460 }, { l: T.st, w: 120, r: 1 }, { l: T.sk, w: 100, r: 1 }],
      st.per.slice(0, 16).map((r) => [(cx, x, yy, w, h) => pgSwatch(cx, x + 30, yy + 6, h - 12, r.c), r.c.code, r.c.name, E.num(r.full), String(r.skeins)]), 46);
    return c;
  };
  I.pageMap = (p) => {
    const T = E.T();
    const { c, ctx } = pageBase();
    ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = `700 40px ${SANS}`; ctx.fillText(`${p.name} · ${T.chartMap}`, 90, 110);
    const sp = E.pdf.split(p);
    const bw = PG_W - 180, bh = PG_H - 300;
    const s = Math.min(bw / p.w, bh / p.h);
    const img = R.patternImage(p, { cellPx: Math.max(2, Math.ceil(s)), style: 'flat' });
    const dw = p.w * s, dh = p.h * s, x = (PG_W - dw) / 2, y = 170 + (bh - dh) / 2;
    ctx.drawImage(downscale(img, dw, dh), x, y);
    ctx.strokeStyle = ACC; ctx.lineWidth = 4;
    sp.pages.forEach((pg, k) => {
      ctx.strokeRect(x + pg.x0 * s, y + pg.y0 * s, (pg.x1 - pg.x0) * s, (pg.y1 - pg.y0) * s);
      const cx = x + ((pg.x0 + pg.x1) / 2) * s, cy = y + ((pg.y0 + pg.y1) / 2) * s;
      ctx.fillStyle = '#2E7050'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 34px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(k + 1), cx, cy + 1); ctx.textBaseline = 'alphabetic';
    });
    return c;
  };
  // şema sayfası (renkli ya da S/B)
  I.pageChart = (p, pg, colored = true) => {
    const T = E.T();
    const { c, ctx } = pageBase();
    const sp = E.pdf.split(p);
    pg = pg || sp.pages[Math.floor(sp.pages.length / 2)] || sp.pages[0];
    ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = `700 36px ${SANS}`;
    const k = sp.pages.indexOf(pg);
    ctx.fillText(`${p.name} · ${T.chartOf(k + 1, sp.pages.length)}`, 90, 100);
    ctx.font = `400 24px ${SANS}`; ctx.fillStyle = MUT; ctx.fillText(T.colsRows(pg.x0 + 1, pg.x1, pg.y0 + 1, pg.y1), 90, 138);
    const cols = pg.x1 - pg.x0, rows = pg.y1 - pg.y0;
    const cs = Math.floor(Math.min((PG_W - 200) / cols, (PG_H - 330) / rows));
    const ox = Math.round((PG_W - cols * cs) / 2) - pg.x0 * cs + 20, oy = 200 - pg.y0 * cs;
    ctx.save(); ctx.beginPath(); ctx.rect(ox + pg.x0 * cs, oy + pg.y0 * cs, cols * cs, rows * cs); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(ox + pg.x0 * cs, oy + pg.y0 * cs, cols * cs, rows * cs);
    R.drawCells(ctx, p, cs, ox, oy, pg.x0, pg.y0, pg.x1 - 1, pg.y1 - 1, colored ? 'symbol' : 'symbolbw');
    R.drawExtras(ctx, p, cs, ox, oy, 'flat');
    ctx.restore();
    R.drawGrid(ctx, p, cs, ox, oy, pg.x0, pg.y0, pg.x1, pg.y1, { minor: 'rgba(0,0,0,.3)', major: '#000', minorW: 1, majorW: 2.5 });
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeRect(ox + pg.x0 * cs, oy + pg.y0 * cs, cols * cs, rows * cs);
    ctx.fillStyle = '#444'; ctx.font = `600 18px ${SANS}`; ctx.textAlign = 'center';
    for (let x = Math.ceil(pg.x0 / 10) * 10; x <= pg.x1; x += 10) ctx.fillText(String(x), ox + x * cs, oy + pg.y0 * cs - 10);
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let y = Math.ceil(pg.y0 / 10) * 10; y <= pg.y1; y += 10) ctx.fillText(String(y), ox + pg.x0 * cs - 10, oy + y * cs);
    ctx.textBaseline = 'alphabetic';
    return c;
  };
  function paper(ctx, page, x, y, w, rot = 0) {
    const h = w * (PG_H / PG_W);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    softShadow(ctx, () => { ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h); }, 50, 10, 24, 0.28);
    ctx.drawImage(downscale(page, w, h), -w / 2, -h / 2);
    ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    return h;
  }

  SCN.pdfpreview = (p) => {
    const T = E.T();
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    heading(ctx, T.instantPdf, T.pagesPdf(E.pdf.pageCount(p)));
    paper(ctx, I.pageKey(p), S * 0.66, S * 0.6, S * 0.42, 0.09);
    paper(ctx, I.pageChart(p, null, true), S * 0.5, S * 0.62, S * 0.44, 0.02);
    paper(ctx, I.pageCover(p), S * 0.33, S * 0.63, S * 0.44, -0.07);
    // tablet
    const tw = S * 0.32, th = tw * 1.36, tx0 = S * 0.79, ty0 = S * 0.72;
    ctx.save(); ctx.translate(tx0, ty0); ctx.rotate(0.06);
    softShadow(ctx, () => { ctx.fillStyle = '#1D1D1F'; ctx.beginPath(); ctx.roundRect(-tw / 2, -th / 2, tw, th, 36); ctx.fill(); }, 50, 10, 25, 0.4);
    ctx.fillStyle = '#3A3A3C'; ctx.beginPath(); ctx.roundRect(-tw / 2 + 4, -th / 2 + 4, tw - 8, th - 8, 33); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(-tw / 2 + 10, -th / 2 + 10, tw - 20, th - 20, 28); ctx.fill();
    const sw = tw - 44, sh = th - 44;
    const chart = I.pageChart(p, null, true);
    const cropS = Math.max(sw / (chart.width * 0.62), sh / (chart.height * 0.5));
    ctx.save(); ctx.beginPath(); ctx.roundRect(-sw / 2, -sh / 2, sw, sh, 12); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    ctx.drawImage(chart, chart.width * 0.16, chart.height * 0.14, sw / cropS, sh / cropS, -sw / 2, -sh / 2, sw, sh);
    const gl = ctx.createLinearGradient(-sw / 2, -sh / 2, sw / 2, sh / 2); gl.addColorStop(0, 'rgba(255,255,255,.18)'); gl.addColorStop(0.4, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    ctx.restore(); ctx.restore();
    return c;
  };

  SCN.inside = (p) => {
    const T = E.T();
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    heading(ctx, T.insideTitle, T.insideSub);
    const pages = [I.pageCover(p), I.pageKey(p), I.pageMap(p), I.pageChart(p, null, true)];
    const w = S * 0.222, h = w * (PG_H / PG_W), gap = S * 0.018;
    const x0 = (S - (4 * w + 3 * gap)) / 2 + w / 2, yc = S * 0.22 + h / 2;
    pages.forEach((pg, i) => {
      const x = x0 + i * (w + gap);
      paper(ctx, pg, x, yc, w, 0);
      ctx.fillStyle = INK; ctx.font = `600 34px ${SANS}`; ctx.textAlign = 'center';
      wrap(ctx, T.insideLabels[i], w).forEach((l, k) => ctx.fillText(l, x, yc + h / 2 + 60 + k * 42));
    });
    // büyüteç: şema detayı
    const lr = S * 0.15, lx = S * 0.5, ly = yc + h / 2 + 140 + lr;
    const nz = 12, bz = busiest(p, nz, nz), zc = (lr * 2) / nz;
    ctx.save();
    softShadow(ctx, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lx, ly, lr + 14, 0, Math.PI * 2); ctx.fill(); }, 40, 0, 14, 0.3);
    ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.clip();
    const zox = lx - lr - bz.x * zc, zoy = ly - lr - bz.y * zc;
    R.drawCells(ctx, p, zc, zox, zoy, bz.x, bz.y, bz.x + nz, bz.y + nz, 'symbol');
    R.drawGrid(ctx, p, zc, zox, zoy, Math.max(0, bz.x), Math.max(0, bz.y), Math.min(p.w, bz.x + nz + 1), Math.min(p.h, bz.y + nz + 1), { minor: 'rgba(0,0,0,.3)', major: '#000', minorW: 1.5, majorW: 4 });
    ctx.restore();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, lr + 8, 0, Math.PI * 2); ctx.stroke();
    return c;
  };

  SCN.chartclose = (p) => {
    const T = E.T();
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    heading(ctx, T.easyChart, T.easyChartSub);
    const n = Math.min(26, Math.max(p.w, p.h));
    const b = busiest(p, n, n);
    const x0 = U.clamp(b.x, 0, Math.max(0, p.w - n)), y0 = U.clamp(b.y, 0, Math.max(0, p.h - n));
    const cw = Math.min(n, p.w), ch = Math.min(n, p.h);
    const box = S * 0.64, cs = Math.floor(box / Math.max(cw, ch));
    const gw = cw * cs, gh = ch * cs;
    const cx = (S - gw) / 2, cy = S * 0.26 + (box - gh) / 2;
    card(ctx, cx - 70, cy - 70, gw + 140, gh + 140, 20);
    const ox = cx - x0 * cs, oy = cy - y0 * cs;
    const half = Math.round(cw / 2);
    // sol yarı renkli, sağ yarı S/B
    ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, half * cs, gh); ctx.clip();
    R.drawCells(ctx, p, cs, ox, oy, x0, y0, x0 + cw - 1, y0 + ch - 1, 'symbol');
    R.drawExtras(ctx, p, cs, ox, oy, 'flat');
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(cx + half * cs, cy, gw - half * cs, gh); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(cx, cy, gw, gh);
    R.drawCells(ctx, p, cs, ox, oy, x0, y0, x0 + cw - 1, y0 + ch - 1, 'symbolbw');
    R.drawExtras(ctx, p, cs, ox, oy, 'flat');
    ctx.restore();
    R.drawGrid(ctx, p, cs, ox, oy, x0, y0, x0 + cw, y0 + ch, { minor: 'rgba(0,0,0,.28)', major: '#000', minorW: 1.2, majorW: 3 });
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeRect(cx, cy, gw, gh);
    ctx.strokeStyle = ACC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + half * cs, cy - 40); ctx.lineTo(cx + half * cs, cy + gh + 40); ctx.stroke();
    ctx.font = `700 30px ${SANS}`; ctx.fillStyle = ACC;
    ctx.textAlign = 'right'; ctx.fillText(spacedText(T.colourLbl), cx + half * cs - 20, cy - 24);
    ctx.textAlign = 'left'; ctx.fillText(spacedText(T.bwLbl), cx + half * cs + 20, cy - 24);
    ctx.fillStyle = '#555'; ctx.font = `600 22px ${SANS}`; ctx.textAlign = 'center';
    for (let x = Math.ceil(x0 / 10) * 10; x <= x0 + cw; x += 10) ctx.fillText(String(x), ox + x * cs, cy + gh + 34);
    return c;
  };

  SCN.included = (p) => {
    const T = E.T(), st = E.stats(p);
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    heading(ctx, T.included, T.includedSub);
    const list = T.incList(st.n);
    const x = S * 0.1, y = S * 0.25, w = S * 0.8, h = 150 + list.length * 130 + 190;
    card(ctx, x, y, w, h, 26);
    list.forEach((t, i) => {
      const yy = y + 120 + i * 130;
      ctx.fillStyle = '#2E7050'; ctx.beginPath(); ctx.arc(x + 110, yy, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x + 96, yy + 1); ctx.lineTo(x + 106, yy + 12); ctx.lineTo(x + 126, yy - 11); ctx.stroke();
      ctx.fillStyle = INK; ctx.font = `500 52px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(t, x + 170, yy + 2);
      ctx.textBaseline = 'alphabetic';
    });
    // PDF dosya simgeleri
    const iy = y + 120 + list.length * 130 + 10;
    ctx.fillStyle = ACC; ctx.font = `700 46px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText('♥  ' + T.instant, S / 2, iy + 20);
    ctx.fillStyle = MUT; ctx.font = `400 32px ${SANS}`;
    ctx.fillText(T.findFiles, S / 2, iy + 76);
    // dosya rozetleri
    const files = E.PDFS.filter(([k]) => E.opt.pdfs[k]);
    const fy = y + h + 70, fw = 200, gap = 40;
    const total = files.length * fw + (files.length - 1) * gap;
    files.forEach(([k], i) => {
      const fx = (S - total) / 2 + i * (fw + gap);
      softShadow(ctx, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + fw - 40, fy); ctx.lineTo(fx + fw, fy + 40); ctx.lineTo(fx + fw, fy + 210); ctx.lineTo(fx, fy + 210); ctx.closePath(); ctx.fill(); }, 20, 0, 8, 0.15);
      ctx.fillStyle = '#E9E1D4'; ctx.beginPath(); ctx.moveTo(fx + fw - 40, fy); ctx.lineTo(fx + fw - 40, fy + 40); ctx.lineTo(fx + fw, fy + 40); ctx.fill();
      ctx.fillStyle = ACC; ctx.beginPath(); ctx.roundRect(fx + 18, fy + 120, 80, 40, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 24px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('PDF', fx + 58, fy + 149);
      // mini içerik
      ctx.fillStyle = k === 'bw' || k === 'onebw' || k === 'pk' ? '#999' : GOLD;
      for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) if ((r + q) % 3) ctx.fillRect(fx + 20 + q * 14, fy + 30 + r * 14, 11, 11);
    });
    return c;
  };

  SCN.colorkey = (p) => {
    const T = E.T(), st = E.stats(p);
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    heading(ctx, T.threadColours, T.dmcColors(st.n));
    const n = st.per.length;
    const two = n > 8, three = n > 20;
    const ncol = three ? 3 : two ? 2 : 1;
    const per = Math.ceil(n / ncol);
    const rowH = Math.min(160, (S * 0.62) / per);
    const x = S * 0.08, y = S * 0.25, w = S * 0.84, h = per * rowH + 100;
    card(ctx, x, y, w, h, 26);
    const colW = (w - 80) / ncol;
    st.per.forEach((r, i) => {
      const col = Math.floor(i / per), row = i % per;
      const cx = x + 40 + col * colW + (ncol === 1 ? colW * 0.2 : 0), cy = y + 50 + row * rowH + rowH / 2;
      const sw = Math.min(260, colW * 0.42), sh = Math.min(rowH * 0.62, 80);
      skein(ctx, cx + sw / 2 + 10, cy, sw, sh, r.c.hex, r.c.code, 0);
      const fs = Math.min(46, rowH * 0.36);
      ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = `700 ${fs}px ${SANS}`;
      ctx.fillText(`DMC ${r.c.code}`, cx + sw + 40, cy - fs * 0.1);
      ctx.fillStyle = MUT; ctx.font = `400 ${fs * 0.7}px ${SANS}`;
      const nm = r.c.name + `  ·  ${T.skeinN(r.skeins)}`;
      ctx.fillText(nm.length > 40 && ncol > 1 ? r.c.name : nm, cx + sw + 40, cy + fs * 0.85);
    });
    return c;
  };

  SCN.size = (p) => {
    const T = E.T(), st = E.stats(p);
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    heading(ctx, T.finishedTitle, T.stitchesN(st.w, st.h));
    // sol: desen + ölçü okları
    const bw = S * 0.32, bh = S * 0.5;
    const s = Math.min(bw / p.w, bh / p.h);
    const dw = p.w * s, dh = p.h * s;
    const dx = S * 0.08 + 80 + (bw - dw) / 2, dy = S * 0.29 + (bh - dh) / 2;
    const prev = fabricPanel(p, dw * 1.1, dh * 1.1, 1 / 1.1);
    softShadow(ctx, () => ctx.drawImage(prev, dx - dw * 0.05, dy - dh * 0.05), 30, 0, 12, 0.25);
    const z = E.sizeOf(st.w, st.h, st.fab.count);
    ctx.strokeStyle = ACC; ctx.fillStyle = ACC; ctx.lineWidth = 4;
    const arrow = (x1, y1, x2, y2) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const a = Math.atan2(y2 - y1, x2 - x1);
      for (const [px, py, aa] of [[x1, y1, a + Math.PI], [x2, y2, a]]) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(aa - 0.4) * 22, py - Math.sin(aa - 0.4) * 22); ctx.lineTo(px - Math.cos(aa + 0.4) * 22, py - Math.sin(aa + 0.4) * 22); ctx.fill(); }
    };
    const ay = dy + dh * 1.05 + 50;
    arrow(dx - dw * 0.05, ay, dx + dw * 1.05, ay);
    const ax = dx - dw * 0.05 - 50;
    arrow(ax, dy - dh * 0.05, ax, dy + dh * 1.05);
    ctx.font = `700 34px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillText(`${z.cmN[0].toFixed(1)} cm · ${z.inN[0].toFixed(1)}"`, dx + dw / 2, ay + 56);
    ctx.save(); ctx.translate(ax - 26, dy + dh / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText(`${z.cmN[1].toFixed(1)} cm · ${z.inN[1].toFixed(1)}"`, 0, 0); ctx.restore();
    ctx.font = `400 26px ${SANS}`; ctx.fillStyle = MUT;
    ctx.fillText(`${E.fabLabel(st.fab)} Aida`.replace('CT Aida', 'CT'), dx + dw / 2, ay + 98);
    // sağ: tablo
    const tx0 = S * 0.5, ty0 = S * 0.25, tw = S * 0.44;
    const rh = 92;
    card(ctx, tx0, ty0, tw, rh * (E.FAB.length + 1) + 40, 22);
    ctx.font = `700 24px ${SANS}`; ctx.fillStyle = MUT; ctx.textAlign = 'left';
    ctx.fillText(T.fabric.toUpperCase(), tx0 + 40, ty0 + 66);
    ctx.textAlign = 'right'; ctx.fillText(T.finished.toUpperCase(), tx0 + tw - 40, ty0 + 66);
    E.FAB.forEach((f, i) => {
      const yy = ty0 + 20 + rh * (i + 1);
      const zz = E.sizeOf(st.w, st.h, f.count);
      if (f === st.fab) { ctx.fillStyle = '#EEF5F0'; ctx.fillRect(tx0 + 16, yy, tw - 32, rh); }
      ctx.fillStyle = '#EDE6DA'; ctx.fillRect(tx0 + 30, yy, tw - 60, 2);
      ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = `700 34px ${SANS}`; ctx.fillText(E.fabLabel(f), tx0 + 40, yy + 46);
      ctx.fillStyle = MUT; ctx.font = `400 22px ${SANS}`; ctx.fillText(f[E.opt.lang] || f.en, tx0 + 40, yy + 76);
      ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.font = `700 34px ${SANS}`; ctx.fillText(zz.in, tx0 + tw - 40, yy + 46);
      ctx.fillStyle = MUT; ctx.font = `400 24px ${SANS}`; ctx.fillText(zz.cm, tx0 + tw - 40, yy + 76);
    });
    ctx.textAlign = 'center'; ctx.fillStyle = MUT; ctx.font = `400 30px ${SANS}`;
    ctx.fillText(T.addFabric, S / 2, S - 110);
    return c;
  };

  SCN.thanks = (p) => {
    const T = E.T();
    const c = U.canvas(S, S), ctx = c.getContext('2d');
    paperBg(ctx);
    const x = S * 0.12, y = S * 0.1, w = S * 0.76, h = S * 0.78;
    card(ctx, x, y, w, h, 26);
    // logo
    const cx = S / 2, cy = y + 210;
    diamond(ctx, cx, cy, 110, ACC); diamond(ctx, cx, cy, 76, GOLD); diamond(ctx, cx, cy, 44, ACC); diamond(ctx, cx, cy, 16, '#fff');
    ctx.textAlign = 'center';
    ctx.fillStyle = ACC; ctx.font = `700 44px ${SANS}`; ctx.fillText(spacedText(E.opt.shop.toUpperCase()), cx, cy + 200);
    ctx.fillStyle = INK; ctx.font = `600 120px ${SERIF}`; ctx.fillText(T.thanksBig, cx, cy + 370);
    ctx.fillStyle = MUT; ctx.font = `400 38px ${SANS}`;
    wrap(ctx, T.thanksText, w - 220).forEach((l, i) => ctx.fillText(l, cx, cy + 450 + i * 52));
    let yy = cy + 600;
    for (const [t, d] of [[T.helpSupport, T.help], [T.shareTitle, T.share]]) {
      ctx.fillStyle = '#2E7050'; ctx.font = `700 30px ${SANS}`; ctx.fillText(spacedText(t.toUpperCase()), cx, yy);
      ctx.fillStyle = MUT; ctx.font = `400 32px ${SANS}`;
      wrap(ctx, d, w - 260).forEach((l, i) => ctx.fillText(l, cx, yy + 52 + i * 44));
      yy += 200;
    }
    ctx.fillStyle = GOLD; ctx.font = `700 30px ${SANS}`; ctx.fillText(E.originLine(), cx, y + h - 70);
    return c;
  };

  // tam çözünürlük işlenmiş görsel (yedek)
  I.full = (p) => {
    const cell = U.clamp(Math.floor(4000 / Math.max(p.w + 12, p.h + 12)), 8, 48);
    return R.patternImage(p, { cellPx: cell, style: 'real', margin: 6 });
  };

  I.render = (key, p) => SCN[key](p);

  /* ================= video ================= */
  // frames: tuval listesi (kare). Ken Burns + geçiş, ~8 sn
  I.video = async (frames, onProgress) => {
    const V = 1080, fps = 30, per = 1.5, fade = 0.4;
    const c = U.canvas(V, V), ctx = c.getContext('2d');
    const imgs = frames.map((f) => downscale(f, V * 1.15, V * 1.15));
    const total = imgs.length * per;
    const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    if (!mime) return null;
    const stream = c.captureStream(fps);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise((r) => (rec.onstop = r));
    const draw = (t) => {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V, V);
      const i = Math.min(imgs.length - 1, Math.floor(t / per));
      const layer = (k, a) => {
        if (k < 0 || k >= imgs.length) return;
        const lt = (t - k * per) / per;
        const z = 1 + 0.12 * Math.min(1.3, Math.max(0, lt));
        const im = imgs[k];
        const w = V * z, dx = (V - w) / 2 + (k % 2 ? -1 : 1) * 20 * lt, dy = (V - w) / 2;
        ctx.globalAlpha = a;
        ctx.drawImage(im, dx, dy, w, w);
        ctx.globalAlpha = 1;
      };
      layer(i, 1);
      const into = t - (i + 1) * per + fade;
      if (into > 0) layer(i + 1, Math.min(1, into / fade));
    };
    draw(0);
    rec.start(200);
    const t0 = performance.now();
    await new Promise((resolve) => {
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        draw(Math.min(t, total));
        if (onProgress) onProgress(t / total);
        if (t >= total) return resolve();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    rec.stop();
    await done;
    return { blob: new Blob(chunks, { type: mime.split(';')[0] }), ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm' };
  };
})();
