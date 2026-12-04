/* StitchAnatolia — desen editörü (tuval, araçlar, simetri, seçim, damga) */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const R = SA.render;

  const S = (SA.state = {
    pattern: new SA.Pattern(80, 100),
    history: new SA.History(),
    primary: -1,
    secondary: -1,
    tool: 'pencil',
    view: { cell: 12, ox: 40, oy: 40 },
    style: 'real', // real | flat | symbol
    showGrid: true,
    symmetry: 'none', // none | h | v | both
    brush: 1,
    shapeFill: false,
    fillMode: 'contig',
    selection: null,
    stamp: null,
    clipboard: null,
    text: 'BEREKET',
    version: 0,
  });

  const E = (SA.editor = {});
  let cv, ctx, dpr = 1, W = 0, H = 0;
  let needs = false;
  let drag = null; // aktif sürükleme
  let hover = null; // {x,y} hücre, {nx,ny} düğüm
  let spaceDown = false;
  const listeners = [];
  E.onChange = (fn) => listeners.push(fn);
  function changed(structural) {
    S.version++;
    listeners.forEach((f) => f(structural));
    E.render();
  }
  E.changed = changed;

  E.init = (canvas) => {
    cv = canvas;
    ctx = cv.getContext('2d');
    const ro = new ResizeObserver(resize);
    ro.observe(cv.parentElement);
    resize();
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', () => { hover = null; E.render(); E.onHover && E.onHover(null); });
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') { spaceDown = false; cv.style.cursor = ''; } });
  };

  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    W = Math.max(50, r.width); H = Math.max(50, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    E.render();
  }

  E.fit = () => {
    const p = S.pattern, m = 50;
    const cell = Math.max(1, Math.min((W - m * 2) / p.w, (H - m * 2) / p.h));
    S.view.cell = cell;
    S.view.ox = (W - p.w * cell) / 2;
    S.view.oy = (H - p.h * cell) / 2 + 6;
    E.render();
    E.onZoom && E.onZoom();
  };
  E.zoomBy = (f, cx = W / 2, cy = H / 2) => {
    const v = S.view;
    const nc = U.clamp(v.cell * f, 1, 80);
    v.ox = cx - ((cx - v.ox) * nc) / v.cell;
    v.oy = cy - ((cy - v.oy) * nc) / v.cell;
    v.cell = nc;
    E.render();
    E.onZoom && E.onZoom();
  };

  /* ---------- koordinat ---------- */
  function evPos(e) {
    const r = cv.getBoundingClientRect();
    return { sx: e.clientX - r.left, sy: e.clientY - r.top };
  }
  function toCell(sx, sy) {
    const v = S.view;
    const fx = (sx - v.ox) / v.cell, fy = (sy - v.oy) / v.cell;
    return { x: Math.floor(fx), y: Math.floor(fy), fx, fy, nx: Math.round(fx * 2) / 2, ny: Math.round(fy * 2) / 2 };
  }

  /* ---------- çizim yardımcıları ---------- */
  function mirrors(x, y) {
    const p = S.pattern, out = [[x, y, false]];
    const mx = p.w - 1 - x, my = p.h - 1 - y;
    if (S.symmetry === 'h' || S.symmetry === 'both') out.push([mx, y, true]);
    if (S.symmetry === 'v' || S.symmetry === 'both') out.push([x, my, true]);
    if (S.symmetry === 'both') out.push([mx, my, false]);
    return out;
  }
  function swapHalf(k, flip) {
    if (!flip) return k;
    return k === 1 ? 2 : k === 2 ? 1 : k;
  }
  function paintAt(x, y, c, kind, brush) {
    const p = S.pattern;
    let ch = false;
    const r0 = -Math.floor((brush - 1) / 2), r1 = r0 + brush - 1;
    for (let dy = r0; dy <= r1; dy++)
      for (let dx = r0; dx <= r1; dx++)
        for (const [mx, my, flip] of mirrors(x + dx, y + dy)) ch = p.set(mx, my, c, swapHalf(kind, flip)) || ch;
    return ch;
  }
  function eraseExtrasNear(fx, fy) {
    const p = S.pattern;
    const before = p.back.length + p.knots.length;
    p.back = p.back.filter((b) => distSeg(fx, fy, b) > 0.3);
    p.knots = p.knots.filter((k) => Math.hypot(k.x - fx, k.y - fy) > 0.35);
    return before !== p.back.length + p.knots.length;
  }
  function distSeg(px, py, b) {
    const dx = b.x2 - b.x1, dy = b.y2 - b.y1, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - b.x1) * dx + (py - b.y1) * dy) / l2 : 0;
    t = U.clamp(t, 0, 1);
    return Math.hypot(px - (b.x1 + t * dx), py - (b.y1 + t * dy));
  }
  function lineCells(x0, y0, x1, y1) {
    const pts = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pts.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return pts;
  }
  function shapeCells(tool, a, b, fill) {
    if (tool === 'line') return lineCells(a.x, a.y, b.x, b.y);
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 0.5, ry = (y1 - y0) / 2 + 0.5;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      if (tool === 'rect') return true;
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (tool === 'ellipse') return u * u + v * v <= 1.0001;
      if (tool === 'diamond') return Math.abs(x - cx) / Math.max(0.5, rx - 0.5) + Math.abs(y - cy) / Math.max(0.5, ry - 0.5) <= 1.0001;
      return false;
    };
    const pts = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        if (fill) { pts.push([x, y]); continue; }
        let edge = false;
        for (const [dx, dy] of tool === 'diamond' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]])
          if (!inside(x + dx, y + dy)) { edge = true; break; }
        if (tool === 'diamond' && !edge) {
          for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!inside(x + dx, y + dy)) { edge = true; break; }
          // ince elmas kenarı için köşegen kontrolünü sadece tek piksel genişlikte tut
          if (edge && inside(x + 1, y) && inside(x - 1, y) && inside(x, y + 1) && inside(x, y - 1)) edge = false;
        }
        if (edge) pts.push([x, y]);
      }
    return pts;
  }
  function floodFill(x, y, c) {
    const p = S.pattern;
    if (!p.inside(x, y)) return false;
    const target = p.get(x, y);
    if (target === c) return false;
    if (S.fillMode === 'global') {
      let ch = false;
      for (let i = 0; i < p.cells.length; i++) if (p.cells[i] === target) { p.cells[i] = c; p.kind[i] = 0; ch = true; }
      return ch;
    }
    const st = [[x, y]];
    const seen = new Uint8Array(p.w * p.h);
    while (st.length) {
      const [cx, cy] = st.pop();
      if (!p.inside(cx, cy)) continue;
      const i = cy * p.w + cx;
      if (seen[i] || p.cells[i] !== target) continue;
      seen[i] = 1;
      p.cells[i] = c; p.kind[i] = 0;
      st.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    return true;
  }

  /* ---------- damga (motif / yapıştır / yazı) ---------- */
  E.setStamp = (st, source = 'motif') => {
    S.stamp = st;
    S.stampSource = source;
    E.setTool('stamp');
  };
  function stampOrigin(h) { return { x: h.x - Math.floor(S.stamp.w / 2), y: h.y - Math.floor(S.stamp.h / 2) }; }
  function placeStamp(h) {
    const st = S.stamp, p = S.pattern, o = stampOrigin(h);
    S.history.push(p);
    for (let y = 0; y < st.h; y++)
      for (let x = 0; x < st.w; x++) {
        const v = st.cells[y * st.w + x];
        if (v >= 0) p.set(o.x + x, o.y + y, v, st.kind ? st.kind[y * st.w + x] : 0);
      }
    if (st.back) for (const b of st.back) p.back.push({ x1: b.x1 + o.x, y1: b.y1 + o.y, x2: b.x2 + o.x, y2: b.y2 + o.y, c: b.c });
    changed();
  }
  E.transformStamp = (op) => {
    const st = S.stamp;
    if (!st) return;
    const { w, h } = st;
    let nw = w, nh = h;
    if (op === 'rot') { nw = h; nh = w; }
    const cells = new Int16Array(nw * nh).fill(-1), kind = new Uint8Array(nw * nh);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let X = x, Y = y, k = st.kind ? st.kind[y * w + x] : 0;
        if (op === 'h') { X = w - 1 - x; k = swapHalf(k, true); }
        if (op === 'v') { Y = h - 1 - y; k = swapHalf(k, true); }
        if (op === 'rot') { X = h - 1 - y; Y = x; k = swapHalf(k, true); }
        cells[Y * nw + X] = st.cells[y * w + x];
        kind[Y * nw + X] = k;
      }
    S.stamp = { w: nw, h: nh, cells, kind };
    E.render();
  };

  /* ---------- seçim ---------- */
  E.copySelection = (cut) => {
    const s = S.selection, p = S.pattern;
    if (!s) return false;
    const cells = new Int16Array(s.w * s.h), kind = new Uint8Array(s.w * s.h);
    for (let y = 0; y < s.h; y++)
      for (let x = 0; x < s.w; x++) { cells[y * s.w + x] = p.get(s.x + x, s.y + y); kind[y * s.w + x] = p.inside(s.x + x, s.y + y) ? p.kind[(s.y + y) * p.w + s.x + x] : 0; }
    const back = p.back.filter((b) => inSel(b.x1, b.y1, s) && inSel(b.x2, b.y2, s)).map((b) => ({ x1: b.x1 - s.x, y1: b.y1 - s.y, x2: b.x2 - s.x, y2: b.y2 - s.y, c: b.c }));
    S.clipboard = { w: s.w, h: s.h, cells, kind, back };
    if (cut) E.deleteSelection();
    return true;
  };
  function inSel(x, y, s) { return x >= s.x && y >= s.y && x <= s.x + s.w && y <= s.y + s.h; }
  E.deleteSelection = () => {
    const s = S.selection, p = S.pattern;
    if (!s) return;
    S.history.push(p);
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) p.set(x, y, -1);
    p.back = p.back.filter((b) => !(inSel(b.x1, b.y1, s) && inSel(b.x2, b.y2, s)));
    p.knots = p.knots.filter((k) => !inSel(k.x, k.y, s));
    changed();
  };
  E.flipSelection = (dir) => {
    const s = S.selection, p = S.pattern;
    if (!s) return;
    S.history.push(p);
    const tmp = [];
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (s.y + y) * p.w + s.x + x; tmp.push([p.cells[i], p.kind[i]]); }
    for (let y = 0; y < s.h; y++)
      for (let x = 0; x < s.w; x++) {
        const sx = dir === 'h' ? s.w - 1 - x : x, sy = dir === 'v' ? s.h - 1 - y : y;
        const [c, k] = tmp[sy * s.w + sx];
        p.set(s.x + x, s.y + y, c, swapHalf(k, true));
      }
    changed();
  };
  E.paste = () => {
    if (!S.clipboard) return SA.toast('Pano boş — önce bir alan seçip Ctrl+C yapın');
    const c = S.clipboard;
    E.setStamp({ w: c.w, h: c.h, cells: c.cells.slice(), kind: c.kind.slice(), back: c.back }, 'paste');
  };
  E.cropToSelection = () => {
    const s = S.selection, p = S.pattern;
    if (!s) return;
    S.history.push(p);
    const ax = s.w === p.w ? 0 : -s.x / (s.w - p.w), ay = s.h === p.h ? 0 : -s.y / (s.h - p.h);
    p.resize(s.w, s.h, ax, ay);
    S.selection = null;
    changed(true);
    E.fit();
  };

  /* ---------- araç seçimi ---------- */
  E.setTool = (t) => {
    if (t === 'text') {
      if (S.primary < 0) { SA.toast('Önce paletten bir renk seçin'); return; }
      S.stamp = SA.textToStamp(S.text, S.primary);
      S.stampSource = 'text';
      t = 'stamp';
    } else if (t !== 'stamp') { S.stamp = null; S.stampSource = null; }
    S.tool = t;
    cv && (cv.style.cursor = t === 'pan' ? 'grab' : 'crosshair');
    E.onTool && E.onTool(t);
    E.render();
  };

  /* ---------- işaretçi olayları ---------- */
  function onDown(e) {
    cv.setPointerCapture(e.pointerId);
    const { sx, sy } = evPos(e);
    const c = toCell(sx, sy);
    const p = S.pattern;
    const right = e.button === 2;
    if (e.button === 1 || spaceDown || S.tool === 'pan') {
      drag = { mode: 'pan', sx, sy, ox: S.view.ox, oy: S.view.oy };
      cv.style.cursor = 'grabbing';
      return;
    }
    const color = right ? -1 : S.primary;
    const t = S.tool;
    if (['pencil', 'half1', 'half2', 'quarter', 'eraser', 'knot', 'back', 'line', 'rect', 'ellipse', 'diamond', 'fill', 'text', 'replace'].includes(t) && !right && t !== 'eraser' && S.primary < 0) {
      SA.toast('Önce paletten bir renk seçin veya ekleyin');
      return;
    }
    if (t === 'stamp') {
      if (right) { E.setTool('pencil'); return; }
      placeStamp(c);
      return;
    }
    if (t === 'picker') {
      const v = p.get(c.x, c.y);
      if (v >= 0) { if (right) S.secondary = v; else S.primary = v; changed(); }
      return;
    }
    if (t === 'replace') {
      const v = p.get(c.x, c.y);
      if (v >= 0 && v !== S.primary) { S.history.push(p); p.replaceColor(v, S.primary); changed(); }
      return;
    }
    if (t === 'fill') {
      S.history.push(p);
      if (floodFill(c.x, c.y, color)) changed(); else S.history.undoStack.pop();
      return;
    }
    if (t === 'select') {
      drag = { mode: 'select', a: c };
      S.selection = { x: c.x, y: c.y, w: 1, h: 1 };
      E.render();
      return;
    }
    if (t === 'back') {
      drag = { mode: 'back', a: { x: c.nx, y: c.ny }, b: { x: c.nx, y: c.ny }, right };
      return;
    }
    if (t === 'knot') {
      S.history.push(p);
      if (right) eraseExtrasNear(c.nx, c.ny);
      else for (const [mx, my] of mirrorNodes(c.nx, c.ny)) p.knots.push({ x: mx, y: my, c: S.primary });
      changed();
      return;
    }
    if (['line', 'rect', 'ellipse', 'diamond'].includes(t)) {
      drag = { mode: 'shape', a: c, b: c, color };
      E.render();
      return;
    }
    // fırça araçları
    S.history.push(p);
    drag = { mode: 'paint', last: c, any: false, color };
    strokeTo(c, c);
  }
  function mirrorNodes(x, y) {
    const p = S.pattern, out = [[x, y]];
    if (S.symmetry === 'h' || S.symmetry === 'both') out.push([p.w - x, y]);
    if (S.symmetry === 'v' || S.symmetry === 'both') out.push([x, p.h - y]);
    if (S.symmetry === 'both') out.push([p.w - x, p.h - y]);
    return out;
  }
  function strokeTo(a, b) {
    const t = S.tool, color = drag.color;
    const kind = t === 'half1' ? 1 : t === 'half2' ? 2 : t === 'quarter' ? 3 : 0;
    let ch = false;
    for (const [x, y] of lineCells(a.x, a.y, b.x, b.y)) {
      if (t === 'eraser' || color < 0) {
        ch = paintAt(x, y, -1, 0, S.brush) || ch;
      } else ch = paintAt(x, y, color, kind, t === 'pencil' ? S.brush : 1) || ch;
    }
    if (t === 'eraser' || color < 0) ch = eraseExtrasNear(b.fx, b.fy) || ch;
    if (ch) { drag.any = true; S.version++; E.render(); }
  }
  function onMove(e) {
    const { sx, sy } = evPos(e);
    const c = toCell(sx, sy);
    hover = c;
    E.onHover && E.onHover(c);
    if (!drag) { E.render(); return; }
    if (drag.mode === 'pan') {
      S.view.ox = drag.ox + sx - drag.sx;
      S.view.oy = drag.oy + sy - drag.sy;
    } else if (drag.mode === 'paint') {
      if (c.x !== drag.last.x || c.y !== drag.last.y) { strokeTo(drag.last, c); drag.last = c; }
    } else if (drag.mode === 'shape') {
      let b = c;
      if (e.shiftKey) { // kare / daire / 45°
        const dx = c.x - drag.a.x, dy = c.y - drag.a.y, m = Math.max(Math.abs(dx), Math.abs(dy));
        b = { x: drag.a.x + Math.sign(dx || 1) * m, y: drag.a.y + Math.sign(dy || 1) * m };
      }
      drag.b = b;
    } else if (drag.mode === 'select') {
      const a = drag.a;
      const x0 = U.clamp(Math.min(a.x, c.x), 0, S.pattern.w - 1), y0 = U.clamp(Math.min(a.y, c.y), 0, S.pattern.h - 1);
      const x1 = U.clamp(Math.max(a.x, c.x), 0, S.pattern.w - 1), y1 = U.clamp(Math.max(a.y, c.y), 0, S.pattern.h - 1);
      S.selection = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    } else if (drag.mode === 'back') {
      drag.b = { x: c.nx, y: c.ny };
      if (e.shiftKey) drag.b = { x: Math.round(c.fx), y: Math.round(c.fy) };
    }
    E.render();
  }
  function onUp() {
    if (!drag) return;
    const p = S.pattern;
    if (drag.mode === 'pan') cv.style.cursor = S.tool === 'pan' ? 'grab' : spaceDown ? 'grab' : 'crosshair';
    if (drag.mode === 'paint') {
      if (drag.any) changed(); else S.history.undoStack.pop();
    }
    if (drag.mode === 'shape') {
      S.history.push(p);
      let ch = false;
      for (const [x, y] of shapeCells(S.tool, drag.a, drag.b, S.shapeFill)) ch = paintAt(x, y, drag.color, 0, 1) || ch;
      if (ch) changed(); else S.history.undoStack.pop();
    }
    if (drag.mode === 'back') {
      const { a, b } = drag;
      if (a.x !== b.x || a.y !== b.y) {
        S.history.push(p);
        if (drag.right) eraseExtrasNear((a.x + b.x) / 2, (a.y + b.y) / 2);
        else {
          const ms = mirrorNodes(a.x, a.y), me = mirrorNodes(b.x, b.y);
          ms.forEach((m, i) => p.back.push({ x1: m[0], y1: m[1], x2: me[i][0], y2: me[i][1], c: S.primary }));
        }
        changed();
      }
    }
    if (drag.mode === 'select') E.onSelection && E.onSelection(S.selection);
    drag = null;
    E.render();
  }
  function onWheel(e) {
    e.preventDefault();
    const { sx, sy } = evPos(e);
    if (e.ctrlKey || e.metaKey || !e.shiftKey) {
      if (Math.abs(e.deltaY) < 1 && !e.ctrlKey) return;
      E.zoomBy(Math.pow(1.0018, -e.deltaY * (e.deltaMode ? 30 : 1)), sx, sy);
    } else {
      S.view.ox -= e.deltaY;
      E.render();
    }
  }
  function onKey(e) {
    if (!SA.app || SA.app.mode !== 'editor') return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const k = e.key.toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (e.code === 'Space') { spaceDown = true; cv.style.cursor = 'grab'; e.preventDefault(); return; }
    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); return E.undo(); }
    if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); return E.redo(); }
    if (mod && k === 'c') { e.preventDefault(); if (E.copySelection(false)) SA.toast('Kopyalandı'); return; }
    if (mod && k === 'x') { e.preventDefault(); if (E.copySelection(true)) SA.toast('Kesildi'); return; }
    if (mod && k === 'v') { e.preventDefault(); return E.paste(); }
    if (mod && k === 'a') { e.preventDefault(); S.selection = { x: 0, y: 0, w: S.pattern.w, h: S.pattern.h }; E.setTool('select'); E.onSelection && E.onSelection(S.selection); return; }
    if (mod && k === 's') { e.preventDefault(); return SA.app && SA.app.saveProject(); }
    if (mod) return;
    if (S.tool === 'stamp' && S.stamp) {
      if (k === 'r') return E.transformStamp('rot');
      if (k === 'h') return E.transformStamp('h');
      if (k === 'v') return E.transformStamp('v');
    }
    if (k === 'escape') { S.selection = null; if (S.tool === 'stamp') E.setTool('pencil'); E.onSelection && E.onSelection(null); E.render(); return; }
    if (k === 'delete' || k === 'backspace') { if (S.selection) { E.deleteSelection(); } return; }
    const map = { b: 'pencil', e: 'eraser', g: 'fill', i: 'picker', l: 'line', u: 'rect', o: 'ellipse', d: 'diamond', t: 'text', m: 'select', k: 'knot', s: 'back', h: 'pan' };
    if (map[k]) return E.setTool(map[k]);
    if (k === 'x') { [S.primary, S.secondary] = [S.secondary, S.primary]; changed(); return; }
    if (k === '+' || k === '=') return E.zoomBy(1.25);
    if (k === '-') return E.zoomBy(0.8);
    if (k === '0') return E.fit();
  }

  E.undo = () => { const p = S.history.undo(S.pattern); if (p) { S.pattern = p; fixColors(); changed(true); } };
  E.redo = () => { const p = S.history.redo(S.pattern); if (p) { S.pattern = p; fixColors(); changed(true); } };
  function fixColors() {
    const n = S.pattern.palette.length;
    if (S.primary >= n) S.primary = n - 1;
    if (S.secondary >= n) S.secondary = n - 1;
  }
  E.setPattern = (p) => {
    S.pattern = p;
    S.history.clear();
    S.selection = null;
    S.primary = p.palette.length ? 0 : -1;
    S.secondary = p.palette.length > 1 ? 1 : -1;
    changed(true);
    E.fit();
  };

  /* ---------- çizim ---------- */
  let flatCache = { v: -1, c: null };
  function flatCanvas() {
    const p = S.pattern;
    if (flatCache.v === S.version && flatCache.c && flatCache.c.width === p.w && flatCache.c.height === p.h) return flatCache.c;
    const c = U.canvas(p.w, p.h), x = c.getContext('2d');
    const img = x.createImageData(p.w, p.h);
    const fab = U.hexToRgb(p.fabric.color);
    const pal = p.palette.map((c) => U.hexToRgb(c.hex));
    for (let i = 0; i < p.cells.length; i++) {
      const v = p.cells[i], rgb = v >= 0 && pal[v] ? pal[v] : fab;
      img.data[i * 4] = rgb[0]; img.data[i * 4 + 1] = rgb[1]; img.data[i * 4 + 2] = rgb[2]; img.data[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    flatCache = { v: S.version, c };
    return c;
  }

  E.render = () => {
    if (needs) return;
    needs = true;
    requestAnimationFrame(draw);
  };
  function draw() {
    needs = false;
    if (!ctx) return;
    const p = S.pattern, v = S.view, cell = v.cell;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#3b3b3f';
    ctx.fillRect(0, 0, W, H);
    // görünür hücre aralığı
    const x0 = Math.floor(-v.ox / cell) - 1, y0 = Math.floor(-v.oy / cell) - 1;
    const x1 = Math.ceil((W - v.ox) / cell) + 1, y1 = Math.ceil((H - v.oy) / cell) + 1;
    // gölge + kumaş
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = p.fabric.color;
    ctx.fillRect(v.ox, v.oy, p.w * cell, p.h * cell);
    ctx.restore();
    const style = cell < 5 && S.style === 'real' ? 'flat' : S.style;
    const vx0 = Math.max(v.ox, 0), vy0 = Math.max(v.oy, 0);
    const vx1 = Math.min(v.ox + p.w * cell, W), vy1 = Math.min(v.oy + p.h * cell, H);
    if (style === 'real') {
      R.fillFabric(ctx, p.fabric.color, cell, v.ox, v.oy, vx0, vy0, vx1 - vx0, vy1 - vy0);
      R.drawCells(ctx, p, cell, v.ox, v.oy, x0, y0, x1, y1, 'real');
    } else if (cell < 7 || style === 'flat') {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(flatCanvas(), v.ox, v.oy, p.w * cell, p.h * cell);
      ctx.imageSmoothingEnabled = true;
      if (style === 'symbol' && cell >= 7) R.drawCells(ctx, p, cell, v.ox, v.oy, x0, y0, x1, y1, 'symbol');
    } else {
      R.drawCells(ctx, p, cell, v.ox, v.oy, x0, y0, x1, y1, style);
    }
    R.drawExtras(ctx, p, cell, v.ox, v.oy, style);
    if (S.showGrid && cell >= 4) {
      R.drawGrid(ctx, p, cell, v.ox, v.oy, x0, y0, x1, y1, style === 'real' ? { minor: 'rgba(0,0,0,0.07)', major: 'rgba(0,0,0,0.32)' } : {});
    }
    // simetri eksenleri
    if (S.symmetry !== 'none') {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#E2007A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (S.symmetry === 'h' || S.symmetry === 'both') { const X = v.ox + (p.w / 2) * cell; ctx.moveTo(X, v.oy); ctx.lineTo(X, v.oy + p.h * cell); }
      if (S.symmetry === 'v' || S.symmetry === 'both') { const Y = v.oy + (p.h / 2) * cell; ctx.moveTo(v.ox, Y); ctx.lineTo(v.ox + p.w * cell, Y); }
      ctx.stroke();
      ctx.restore();
    }
    drawOverlay(cell);
    drawRulers(cell);
  }

  function ghostCells(list, colorIdx, alpha = 0.65) {
    const p = S.pattern, v = S.view, cell = v.cell;
    const hex = colorIdx >= 0 && p.palette[colorIdx] ? p.palette[colorIdx].hex : null;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const [x, y] of list) {
      if (!p.inside(x, y)) continue;
      if (hex) { ctx.fillStyle = hex; ctx.fillRect(v.ox + x * cell, v.oy + y * cell, cell, cell); }
      else { ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 1; ctx.strokeRect(v.ox + x * cell + 1, v.oy + y * cell + 1, cell - 2, cell - 2); }
    }
    ctx.restore();
  }
  function drawOverlay(cell) {
    const p = S.pattern, v = S.view;
    // seçim
    if (S.selection) {
      const s = S.selection;
      ctx.save();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = (Date.now() / 60) % 9;
      ctx.strokeRect(v.ox + s.x * cell, v.oy + s.y * cell, s.w * cell, s.h * cell);
      ctx.strokeStyle = '#000';
      ctx.lineDashOffset += 4.5;
      ctx.strokeRect(v.ox + s.x * cell, v.oy + s.y * cell, s.w * cell, s.h * cell);
      ctx.restore();
      ctx.fillStyle = 'rgba(30,120,255,0.08)';
      ctx.fillRect(v.ox + s.x * cell, v.oy + s.y * cell, s.w * cell, s.h * cell);
    }
    if (drag && drag.mode === 'shape') ghostCells(shapeCells(S.tool, drag.a, drag.b, S.shapeFill), drag.color);
    if (drag && drag.mode === 'back') {
      const hex = p.palette[S.primary] ? p.palette[S.primary].hex : '#000';
      ctx.strokeStyle = drag.right ? '#ff3355' : hex;
      ctx.lineWidth = Math.max(2, cell * 0.17);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const [[ax, ay], [bx, by]] of mirrorNodes(drag.a.x, drag.a.y).map((m, i) => [m, mirrorNodes(drag.b.x, drag.b.y)[i]])) {
        ctx.moveTo(v.ox + ax * cell, v.oy + ay * cell);
        ctx.lineTo(v.ox + bx * cell, v.oy + by * cell);
      }
      ctx.stroke();
    }
    if (!hover) return;
    // damga hayaleti
    if (S.tool === 'stamp' && S.stamp) {
      const st = S.stamp, o = stampOrigin(hover);
      ctx.save();
      ctx.globalAlpha = 0.75;
      for (let y = 0; y < st.h; y++)
        for (let x = 0; x < st.w; x++) {
          const c = st.cells[y * st.w + x];
          if (c < 0 || !p.palette[c]) continue;
          ctx.fillStyle = p.palette[c].hex;
          ctx.fillRect(v.ox + (o.x + x) * cell, v.oy + (o.y + y) * cell, cell, cell);
        }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(v.ox + o.x * cell, v.oy + o.y * cell, st.w * cell, st.h * cell);
      ctx.restore();
      return;
    }
    if (['back', 'knot'].includes(S.tool)) {
      ctx.fillStyle = '#E2007A';
      for (const [x, y] of mirrorNodes(hover.nx, hover.ny)) {
        ctx.beginPath(); ctx.arc(v.ox + x * cell, v.oy + y * cell, Math.max(3, cell * 0.15), 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (['pencil', 'eraser', 'half1', 'half2', 'quarter'].includes(S.tool) && !drag) {
      const b = S.tool === 'pencil' || S.tool === 'eraser' ? S.brush : 1;
      const r0 = -Math.floor((b - 1) / 2);
      const list = [];
      for (let dy = 0; dy < b; dy++) for (let dx = 0; dx < b; dx++) for (const [x, y] of mirrors(hover.x + r0 + dx, hover.y + r0 + dy)) list.push([x, y]);
      ghostCells(list, S.tool === 'eraser' ? -1 : S.primary, 0.45);
    } else if (p.inside(hover.x, hover.y) && S.tool !== 'pan') {
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(v.ox + hover.x * cell, v.oy + hover.y * cell, cell, cell);
    }
  }
  function drawRulers(cell) {
    const p = S.pattern, v = S.view, T = 18;
    ctx.fillStyle = '#2a2a2e';
    ctx.fillRect(0, 0, W, T);
    ctx.fillRect(0, 0, T, H);
    ctx.fillStyle = '#a7a7ad';
    ctx.strokeStyle = '#6a6a70';
    ctx.font = '10px "Segoe UI", Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const step = cell >= 6 ? 10 : cell >= 2 ? 20 : 50;
    ctx.beginPath();
    for (let x = 0; x <= p.w; x += cell >= 6 ? 1 : 5) {
      const X = Math.round(v.ox + x * cell) + 0.5;
      if (X < T || X > W) continue;
      const big = x % step === 0;
      ctx.moveTo(X, T); ctx.lineTo(X, big ? 6 : x % 5 === 0 ? 11 : 14);
      if (big) ctx.fillText(String(x), X + (x ? 0 : 6), 5);
    }
    for (let y = 0; y <= p.h; y += cell >= 6 ? 1 : 5) {
      const Y = Math.round(v.oy + y * cell) + 0.5;
      if (Y < T || Y > H) continue;
      const big = y % step === 0;
      ctx.moveTo(T, Y); ctx.lineTo(big ? 6 : y % 5 === 0 ? 11 : 14, Y);
      if (big) { ctx.save(); ctx.translate(6, Y); ctx.rotate(-Math.PI / 2); ctx.fillText(String(y), 0, 0); ctx.restore(); }
    }
    ctx.stroke();
    if (hover && p.inside(hover.x, hover.y)) {
      ctx.fillStyle = 'rgba(226,0,122,.55)';
      ctx.fillRect(v.ox + hover.x * cell, 0, cell, T);
      ctx.fillRect(0, v.oy + hover.y * cell, T, cell);
    }
    ctx.fillStyle = '#2a2a2e';
    ctx.fillRect(0, 0, T, T);
  }
  // seçim çizgisi animasyonu
  setInterval(() => { if (S.selection && SA.app && SA.app.mode === 'editor') E.render(); }, 120);
})();
