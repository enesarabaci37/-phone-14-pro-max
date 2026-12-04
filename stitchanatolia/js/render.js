/* StitchAnatolia — ilmek çizim motoru (gerçekçi iplik dokusu, kumaş, sembol) */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const R = (SA.render = {});

  const spriteCache = new Map();
  const fabricCache = new Map();
  R.clearCache = () => { spriteCache.clear(); fabricCache.clear(); };

  /* Tek bir iplik bacağı (gölgeli, burgulu doku) */
  function leg(ctx, x1, y1, x2, y2, hex, w, shadow = true) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    ctx.save();
    ctx.lineCap = 'round';
    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.38)';
      ctx.shadowBlur = Math.max(1, w * 0.45);
      ctx.shadowOffsetX = w * 0.12;
      ctx.shadowOffsetY = w * 0.18;
    }
    const g = ctx.createLinearGradient(mx - nx * w / 2, my - ny * w / 2, mx + nx * w / 2, my + ny * w / 2);
    g.addColorStop(0, U.shade(hex, -0.42));
    g.addColorStop(0.35, U.shade(hex, 0.05));
    g.addColorStop(0.55, U.shade(hex, 0.22));
    g.addColorStop(1, U.shade(hex, -0.48));
    ctx.strokeStyle = g;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
    // burgulu tel çizgileri
    if (w >= 4) {
      ctx.save();
      const ux = dx / len, uy = dy / len;
      ctx.translate(mx, my);
      ctx.rotate(Math.atan2(uy, ux));
      ctx.beginPath();
      const L = len / 2 + w * 0.15;
      ctx.rect(-L, -w / 2, 2 * L, w);
      ctx.clip();
      ctx.strokeStyle = U.shade(hex, -0.55);
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = Math.max(0.6, w * 0.09);
      const step = Math.max(2, w * 0.42);
      for (let t = -L; t < L + w; t += step) {
        ctx.beginPath();
        ctx.moveTo(t, -w / 2);
        ctx.lineTo(t - w * 0.55, w / 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = U.shade(hex, 0.5);
      ctx.lineWidth = Math.max(0.5, w * 0.06);
      for (let t = -L + step / 2; t < L + w; t += step) {
        ctx.beginPath();
        ctx.moveTo(t, -w / 2 + w * 0.15);
        ctx.lineTo(t - w * 0.35, w * 0.1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  R.leg = leg;

  /* kind: 0 tam, 1 '/', 2 '\', 3 ¾ */
  R.sprite = (hex, kind, s) => {
    s = Math.max(2, Math.round(s));
    const key = hex + '|' + kind + '|' + s;
    let c = spriteCache.get(key);
    if (c) return c;
    const pad = Math.ceil(s * 0.25);
    c = U.canvas(s + pad * 2, s + pad * 2);
    const ctx = c.getContext('2d');
    ctx.translate(pad, pad);
    const i = s * 0.13, o = s - i, w = Math.max(1.2, s * 0.34);
    if (s < 6) {
      // küçük ölçek: sade çarpı
      ctx.strokeStyle = hex;
      ctx.lineWidth = Math.max(1, s * 0.35);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (kind !== 2) { ctx.moveTo(i, o); ctx.lineTo(o, i); }
      if (kind === 0 || kind === 2) { ctx.moveTo(i, i); ctx.lineTo(o, o); }
      if (kind === 3) { ctx.moveTo(i, i); ctx.lineTo(s / 2, s / 2); }
      ctx.stroke();
    } else {
      if (kind === 0 || kind === 1) leg(ctx, i, o, o, i, hex, w);
      if (kind === 3) { leg(ctx, i, o, o, i, hex, w); leg(ctx, i, i, s / 2, s / 2, hex, w); }
      if (kind === 0 || kind === 2) leg(ctx, i, i, o, o, hex, w);
    }
    c._pad = pad;
    spriteCache.set(key, c);
    return c;
  };

  /* Aida kumaş karosu (s×s) */
  R.fabricTile = (hex, s) => {
    s = Math.max(2, Math.round(s));
    const key = hex + '|' + s;
    let c = fabricCache.get(key);
    if (c) return c;
    c = U.canvas(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = U.shade(hex, -0.1);
    ctx.fillRect(0, 0, s, s);
    if (s >= 5) {
      // dokuma blok
      const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.62);
      g.addColorStop(0, U.shade(hex, 0.1));
      g.addColorStop(0.7, hex);
      g.addColorStop(1, U.shade(hex, -0.08));
      ctx.fillStyle = g;
      const r = s * 0.2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(s * 0.06, s * 0.06, s * 0.88, s * 0.88, r) : ctx.rect(s * 0.06, s * 0.06, s * 0.88, s * 0.88);
      ctx.fill();
      // lif çizgileri
      const rnd = U.rng(s * 7 + hex.length);
      ctx.globalAlpha = 0.12;
      ctx.strokeStyle = U.shade(hex, -0.35);
      ctx.lineWidth = Math.max(0.5, s * 0.03);
      for (let k = 0; k < 5; k++) {
        const y = s * (0.2 + 0.15 * k) + rnd() * 1.5;
        ctx.beginPath(); ctx.moveTo(s * 0.1, y); ctx.lineTo(s * 0.9, y); ctx.stroke();
        const x = s * (0.2 + 0.15 * k) + rnd() * 1.5;
        ctx.beginPath(); ctx.moveTo(x, s * 0.1); ctx.lineTo(x, s * 0.9); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // köşe delikleri
      ctx.fillStyle = U.shade(hex, -0.55);
      const hr = s * 0.09;
      for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) {
        ctx.beginPath(); ctx.arc(x, y, hr, 0, Math.PI * 2); ctx.fill();
      }
    }
    fabricCache.set(key, c);
    return c;
  };

  /* Kumaş zemini doldur (dünya koordinatına hizalı) */
  R.fillFabric = (ctx, hex, cell, ox, oy, x, y, w, h) => {
    const tile = R.fabricTile(hex, cell);
    const pat = ctx.createPattern(tile, 'repeat');
    const sc = cell / tile.width;
    if (pat.setTransform) pat.setTransform(new DOMMatrix([sc, 0, 0, sc, ox, oy]));
    ctx.fillStyle = pat;
    ctx.fillRect(x, y, w, h);
  };

  /* Hücreleri çiz. style: 'real' | 'flat' | 'symbol' | 'symbolbw'
     ox,oy: desen (0,0) hücresinin ekran konumu, cell: hücre pikseli          */
  R.drawCells = (ctx, p, cell, ox, oy, x0, y0, x1, y1, style, opts = {}) => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(p.w - 1, x1); y1 = Math.min(p.h - 1, y1);
    const pal = p.palette;
    if (style === 'real') {
      const s = Math.round(cell);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const i = y * p.w + x, v = p.cells[i];
          if (v < 0 || !pal[v]) continue;
          const sp = R.sprite(pal[v].hex, p.kind[i], s);
          ctx.drawImage(sp, ox + x * cell - sp._pad * (cell / s), oy + y * cell - sp._pad * (cell / s), sp.width * (cell / s), sp.height * (cell / s));
        }
      return;
    }
    const sym = style === 'symbol' || style === 'symbolbw';
    const fontPx = cell * 0.72;
    if (sym) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${Math.max(4, fontPx)}px "Segoe UI Symbol","Segoe UI","DejaVu Sans",Arial,sans-serif`;
    }
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = y * p.w + x, v = p.cells[i];
        if (v < 0 || !pal[v]) continue;
        const c = pal[v], k = p.kind[i];
        const X = ox + x * cell, Y = oy + y * cell;
        if (style === 'flat' || style === 'symbol') {
          ctx.fillStyle = style === 'symbol' ? c.hex : c.hex;
          if (k === 0) ctx.fillRect(X, Y, cell + 0.5, cell + 0.5);
          else {
            ctx.beginPath();
            if (k === 1 || k === 3) { ctx.moveTo(X, Y + cell); ctx.lineTo(X + cell, Y + cell); ctx.lineTo(X + cell, Y); }
            else { ctx.moveTo(X, Y); ctx.lineTo(X, Y + cell); ctx.lineTo(X + cell, Y + cell); }
            ctx.closePath();
            ctx.fill();
            if (k === 3) ctx.fillRect(X, Y, cell / 2, cell / 2);
          }
        }
        if (sym && cell >= 7) {
          ctx.fillStyle = style === 'symbolbw' ? '#111' : U.luma(c.hex) > 0.55 ? '#111' : '#fff';
          if (k === 0) ctx.fillText(c.symbol, X + cell / 2, Y + cell / 2 + cell * 0.04);
          else {
            const f = ctx.font;
            ctx.font = `${Math.max(4, fontPx * 0.6)}px "Segoe UI Symbol","Segoe UI","DejaVu Sans",Arial,sans-serif`;
            if (k === 2) ctx.fillText(c.symbol, X + cell * 0.32, Y + cell * 0.68);
            else ctx.fillText(c.symbol, X + cell * 0.68, Y + cell * 0.68);
            ctx.font = f;
          }
        }
      }
  };

  /* Kenar ilmekleri ve düğümler */
  R.drawExtras = (ctx, p, cell, ox, oy, style) => {
    const pal = p.palette;
    for (const b of p.back) {
      const c = pal[b.c]; if (!c) continue;
      const x1 = ox + b.x1 * cell, y1 = oy + b.y1 * cell, x2 = ox + b.x2 * cell, y2 = oy + b.y2 * cell;
      if (style === 'real' && cell >= 6) leg(ctx, x1, y1, x2, y2, c.hex, Math.max(1.5, cell * 0.17));
      else {
        ctx.strokeStyle = c.hex;
        ctx.lineWidth = Math.max(1.5, cell * 0.16);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }
    for (const k of p.knots) {
      const c = pal[k.c]; if (!c) continue;
      const x = ox + k.x * cell, y = oy + k.y * cell, r = Math.max(1.5, cell * 0.26);
      if (style === 'real') {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = r * 0.6; ctx.shadowOffsetY = r * 0.25;
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
        g.addColorStop(0, U.shade(c.hex, 0.35)); g.addColorStop(1, U.shade(c.hex, -0.4));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = c.hex;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
  };

  /* Izgara çizgileri */
  R.drawGrid = (ctx, p, cell, ox, oy, x0, y0, x1, y1, opts = {}) => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(p.w, x1); y1 = Math.min(p.h, y1);
    const minor = opts.minor || 'rgba(0,0,0,0.13)', major = opts.major || 'rgba(0,0,0,0.5)';
    ctx.lineWidth = opts.minorW || 1;
    ctx.strokeStyle = minor;
    ctx.beginPath();
    for (let x = x0; x <= x1; x++) if (x % 10) { const X = Math.round(ox + x * cell) + 0.5; ctx.moveTo(X, oy + y0 * cell); ctx.lineTo(X, oy + y1 * cell); }
    for (let y = y0; y <= y1; y++) if (y % 10) { const Y = Math.round(oy + y * cell) + 0.5; ctx.moveTo(ox + x0 * cell, Y); ctx.lineTo(ox + x1 * cell, Y); }
    ctx.stroke();
    ctx.lineWidth = opts.majorW || 1.5;
    ctx.strokeStyle = major;
    ctx.beginPath();
    for (let x = Math.ceil(x0 / 10) * 10; x <= x1; x += 10) { const X = Math.round(ox + x * cell) + 0.5; ctx.moveTo(X, oy + y0 * cell); ctx.lineTo(X, oy + y1 * cell); }
    for (let y = Math.ceil(y0 / 10) * 10; y <= y1; y += 10) { const Y = Math.round(oy + y * cell) + 0.5; ctx.moveTo(ox + x0 * cell, Y); ctx.lineTo(ox + x1 * cell, Y); }
    if (p.w % 10) { const X = Math.round(ox + p.w * cell) + 0.5; ctx.moveTo(X, oy + y0 * cell); ctx.lineTo(X, oy + y1 * cell); }
    if (p.h % 10) { const Y = Math.round(oy + p.h * cell) + 0.5; ctx.moveTo(ox + x0 * cell, Y); ctx.lineTo(ox + x1 * cell, Y); }
    ctx.stroke();
  };

  /* Desenin tamamını bir tuvale çiz (mockup ve dışa aktarma için)
     opts: cellPx, style, margin (hücre), crop (true: sadece işlenmiş alan), fabric (bool), grid */
  R.patternImage = (p, opts = {}) => {
    const cell = opts.cellPx || 16;
    const style = opts.style || 'real';
    let area = { x: 0, y: 0, w: p.w, h: p.h };
    if (opts.crop) {
      const b = p.bounds();
      if (b) area = b;
    }
    const m = opts.margin || 0;
    const W = (area.w + m * 2) * cell, H = (area.h + m * 2) * cell;
    const c = U.canvas(W, H);
    const ctx = c.getContext('2d');
    const ox = (m - area.x) * cell, oy = (m - area.y) * cell;
    if (opts.fabric !== false) {
      if (style === 'real') R.fillFabric(ctx, p.fabric.color, cell, ox, oy, 0, 0, W, H);
      else { ctx.fillStyle = style === 'symbolbw' ? '#fff' : p.fabric.color; ctx.fillRect(0, 0, W, H); }
    }
    R.drawCells(ctx, p, cell, ox, oy, area.x - m, area.y - m, area.x + area.w + m, area.y + area.h + m, style);
    R.drawExtras(ctx, p, cell, ox, oy, style);
    if (opts.grid) R.drawGrid(ctx, p, cell, ox, oy, 0, 0, p.w, p.h);
    return c;
  };

  /* Desen tuvalini belirli en-boy oranlı kutuya sığdır (akıllı nesne vb. için) */
  R.fitInto = (src, W, H, mode = 'fit', pad = 0.06, bg = null) => {
    // bg.cell: kaynak görüntüdeki hücre pikseli (kumaş ızgarası desenle hizalı devam eder)
    const c = U.canvas(W, H);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (mode === 'stretch') {
      if (bg && bg.color) { ctx.fillStyle = bg.color; ctx.fillRect(0, 0, W, H); }
      ctx.drawImage(src, 0, 0, W, H);
      return c;
    }
    const iw = W * (1 - pad * 2), ih = H * (1 - pad * 2);
    const s = mode === 'cover' ? Math.max(W / src.width, H / src.height) : Math.min(iw / src.width, ih / src.height);
    const dw = src.width * s, dh = src.height * s, dx = (W - dw) / 2, dy = (H - dh) / 2;
    if (bg) {
      if (bg.type === 'fabric') R.fillFabric(ctx, bg.color, bg.cell * s, dx, dy, 0, 0, W, H);
      else if (bg.color) { ctx.fillStyle = bg.color; ctx.fillRect(0, 0, W, H); }
    }
    ctx.drawImage(src, dx, dy, dw, dh);
    return c;
  };
})();
