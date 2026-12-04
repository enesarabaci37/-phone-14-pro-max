/* StitchAnatolia — Etsy Paketi: alıcı PDF'leri (vektör, Türkçe karakter destekli yazı tipi gömülü) */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const R = SA.render;
  const E = SA.etsy;
  const P = (E.pdf = {});

  const C = { acc: [122, 31, 43], gold: [196, 146, 58], ink: [33, 33, 33], mut: [112, 108, 104], line: [222, 215, 204], soft: [248, 244, 237], hi: [228, 241, 232], green: [46, 112, 80], grid: [170, 170, 170] };
  // kağıt: E.opt.paper = 'a4' (210×297) | 'letter' (215.9×279.4). Yerleşim PW/PH'ye göredir.
  const PAPER = { a4: [210, 297], letter: [215.9, 279.4] };
  let PW = 210, PH = 297;
  const rgb = (hex) => U.hexToRgb(hex);

  function newDoc() {
    const { jsPDF } = window.jspdf;
    const paper = PAPER[E.opt.paper] ? E.opt.paper : 'a4';
    [PW, PH] = PAPER[paper];
    const doc = new jsPDF({ unit: 'mm', format: paper, orientation: 'portrait', compress: true });
    doc.addFileToVFS('SAR.ttf', window.SA_FONTS.regular);
    doc.addFont('SAR.ttf', 'SA', 'normal');
    doc.addFileToVFS('SAB.ttf', window.SA_FONTS.bold);
    doc.addFont('SAB.ttf', 'SA', 'bold');
    doc.setFont('SA', 'normal');
    doc.setLineJoin('miter');
    return doc;
  }
  P.newDoc = newDoc;
  function tx(doc, s, x, y, o = {}) {
    doc.setFont('SA', o.bold ? 'bold' : 'normal');
    doc.setFontSize(o.size || 10);
    doc.setTextColor(...(o.color || C.ink));
    const opt = { align: o.align || 'left', baseline: o.baseline || 'alphabetic' };
    if (o.maxW) opt.maxWidth = o.maxW;
    doc.text(String(s), x, y, opt);
  }
  // harf aralıklı başlık (ortalı)
  function spaced(doc, s, cx, y, o = {}) {
    doc.setFont('SA', o.bold === false ? 'normal' : 'bold');
    doc.setFontSize(o.size || 10);
    const cs = o.cs ?? 0.7;
    const w = doc.getTextWidth(s) + cs * (s.length - 1);
    doc.setTextColor(...(o.color || C.acc));
    doc.text(s, cx - w / 2, y, { charSpace: cs });
    return w;
  }
  function section(doc, label, y) {
    const w = spaced(doc, label.toLocaleUpperCase(E.opt.lang === 'tr' ? 'tr-TR' : 'en-US'), PW / 2, y, { size: 10.5 });
    doc.setDrawColor(...C.gold); doc.setLineWidth(0.35);
    doc.line(20, y - 1.3, PW / 2 - w / 2 - 4, y - 1.3);
    doc.line(PW / 2 + w / 2 + 4, y - 1.3, PW - 20, y - 1.3);
    return y + 5;
  }
  // kilim bordürü (üst bant)
  function band(doc, y = 0, h = 7) {
    doc.setFillColor(...C.acc); doc.rect(0, y, PW, h, 'F');
    doc.setFillColor(...C.gold);
    const s = 3;
    for (let x = 0; x < PW + s; x += s * 2) doc.triangle(x, y + h, x + s, y + h + 1.8, x + s * 2, y + h, 'F');
    doc.setFillColor(255, 255, 255);
    for (let x = s; x < PW; x += 12) { const cx = x, cy = y + h / 2; doc.triangle(cx - 1.4, cy, cx, cy - 1.4, cx + 1.4, cy, 'F'); doc.triangle(cx - 1.4, cy, cx, cy + 1.4, cx + 1.4, cy, 'F'); }
  }
  function logo(doc, cx, cy, r) {
    const dia = (rr, col) => { doc.setFillColor(...col); doc.triangle(cx - rr, cy, cx, cy - rr, cx + rr, cy, 'F'); doc.triangle(cx - rr, cy, cx, cy + rr, cx + rr, cy, 'F'); };
    dia(r, C.acc); dia(r * 0.68, C.gold); dia(r * 0.4, C.acc); dia(r * 0.16, [255, 255, 255]);
  }
  function footers(doc, p, kind) {
    const T = E.T(), n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(...C.line); doc.setLineWidth(0.25);
      doc.line(14, PH - 11, PW - 14, PH - 11);
      tx(doc, `${p.name}  ·  ${kind}  ·  © ${E.opt.year} ${E.opt.shop}`, 14, PH - 6.5, { size: 7, color: C.mut });
      tx(doc, T.page(i, n), PW - 14, PH - 6.5, { size: 7, color: C.mut, align: 'right' });
    }
  }

  /* tablo: cols [{w,label,align}], rows [[cell…]], hücre: metin ya da {draw(doc,x,y,w,h)} */
  function table(doc, x, y, cols, rows, o = {}) {
    const rh = o.rowH || 6.2, fs = o.size || 8;
    const W = cols.reduce((a, c) => a + c.w, 0);
    const head = () => {
      if (o.noHead) return;
      doc.setFillColor(...C.acc); doc.rect(x, y, W, rh, 'F');
      let cx = x;
      for (const c of cols) {
        const ax = c.align === 'right' ? cx + c.w - 2 : c.align === 'center' ? cx + c.w / 2 : cx + 2;
        tx(doc, (c.label || '').toLocaleUpperCase(E.opt.lang === 'tr' ? 'tr-TR' : 'en-US'), ax, y + rh / 2, { size: fs - 1.2, bold: true, color: [255, 255, 255], align: c.align || 'left', baseline: 'middle' });
        cx += c.w;
      }
      y += rh;
    };
    head();
    rows.forEach((r, ri) => {
      if (y + rh > PH - 16 && o.onBreak) { y = o.onBreak(); head(); }
      const hl = o.highlight === ri, bold = o.boldRow === ri;
      doc.setFillColor(...(hl ? C.hi : ri % 2 ? [255, 255, 255] : C.soft));
      doc.rect(x, y, W, rh, 'F');
      let cx = x;
      r.forEach((v, ci) => {
        const c = cols[ci];
        if (v && typeof v === 'object' && v.draw) v.draw(doc, cx, y, c.w, rh);
        else {
          const ax = c.align === 'right' ? cx + c.w - 2 : c.align === 'center' ? cx + c.w / 2 : cx + 2;
          tx(doc, v ?? '', ax, y + rh / 2 + 0.1, { size: fs, bold: bold || (c.bold && !o.noBoldCols), align: c.align || 'left', baseline: 'middle', color: C.ink });
        }
        cx += c.w;
      });
      if (hl) { doc.setFillColor(...C.green); doc.circle(x - 3, y + rh / 2, 1.2, 'F'); }
      y += rh;
    });
    doc.setDrawColor(...C.line); doc.setLineWidth(0.25);
    doc.line(x, y, x + W, y);
    return y;
  }
  // renk kutusu + sembol
  function swatch(doc, x, y, s, col, colored = true) {
    doc.setLineWidth(0.15); doc.setDrawColor(90, 90, 90);
    if (colored) { doc.setFillColor(...rgb(col.hex)); doc.rect(x, y, s, s, 'FD'); }
    else { doc.setFillColor(255, 255, 255); doc.rect(x, y, s, s, 'FD'); }
    const dark = colored && U.luma(col.hex) < 0.55;
    tx(doc, col.symbol, x + s / 2, y + s / 2 + 0.15, { size: s * 2.1, color: dark ? [255, 255, 255] : [0, 0, 0], align: 'center', baseline: 'middle' });
  }

  /* ---------------- sayfalar ---------------- */
  function coverPage(doc, p, st, img, subtitle) {
    const T = E.T();
    band(doc);
    spaced(doc, E.opt.shop.toUpperCase(), PW / 2, 17, { size: 8, color: C.gold, cs: 1.2 });
    tx(doc, p.name, PW / 2, 28, { size: 24, bold: true, align: 'center', maxW: 180 });
    tx(doc, subtitle || T.counted, PW / 2, 35, { size: 10.5, color: C.mut, align: 'center' });
    // önizleme
    const bx = 22, by = 42, bw = PW - 44, bh = 136;
    const s = Math.min(bw / img.w, bh / img.h);
    const w = img.w * s, h = img.h * s, x = (PW - w) / 2, y = by + (bh - h) / 2;
    doc.setFillColor(225, 220, 212); doc.rect(x + 1.2, y + 1.6, w, h, 'F');
    doc.addImage(img.data, 'JPEG', x, y, w, h, img.alias, 'FAST');
    let yy = section(doc, T.details, 191);
    const sz = E.sizeOf(st.w, st.h, st.fab.count);
    const rows = [
      [T.patternSize, T.stitchesWH(st.w, st.h)],
      [T.colors, T.dmcColors(st.n)],
      [T.totalStitches, E.num(st.stitches)],
      [T.skeins, String(st.skeins)],
      [T.stitchTypes, st.types.join(', ')],
      [T.finished + ` (${E.fabLabel(st.fab)})`, `${sz.in}  ·  ${sz.cm}`],
    ];
    yy = table(doc, 32, yy, [{ w: 58, bold: true }, { w: 88 }], rows, { noHead: true, rowH: 6.4, size: 8.5 });
    tx(doc, E.originLine(), PW / 2, yy + 9, { size: 8, color: C.gold, align: 'center', bold: true });
    tx(doc, T.disclaimer, PW / 2, yy + 16, { size: 7, color: C.acc, align: 'center', maxW: 160 });
  }

  function infoPages(doc, p, st) {
    const T = E.T();
    doc.addPage(); band(doc, 0, 4);
    let y = section(doc, T.finishedDims, 16);
    const rows = E.FAB.map((f) => { const z = E.sizeOf(st.w, st.h, f.count); return [E.fabLabel(f), f[E.opt.lang] || f.en, z.in, z.cm]; });
    y = table(doc, 22, y, [{ w: 34, label: T.fabricCount, bold: true }, { w: 62, label: T.bestFor }, { w: 35, label: T.sizeIn, align: 'right' }, { w: 35, label: T.sizeCm, align: 'right' }], rows, { highlight: E.FAB.indexOf(st.fab), size: 8 });
    tx(doc, T.addFabric, PW / 2, y + 4.5, { size: 7.5, color: C.mut, align: 'center' });
    y = section(doc, T.strands, y + 14);
    const sr = [['8–11 CT', 3, 2], ['12–17 CT', 2, 1], ['18+ CT', 1, 1]].map((r) => [r[0], T.nStrands(r[1]), T.nStrands(r[2])]);
    const hiS = st.fab.count <= 11 ? 0 : st.fab.count <= 17 ? 1 : 2;
    y = table(doc, 42, y, [{ w: 42, label: T.fabricCount, bold: true }, { w: 42, label: T.fullCross, align: 'center' }, { w: 42, label: T.backstitch, align: 'center' }], sr, { highlight: hiS });
    tx(doc, T.strandNote, PW / 2, y + 4.5, { size: 7.5, color: C.mut, align: 'center' });
    y = section(doc, T.howTo, y + 14);
    doc.setFillColor(...C.soft); doc.setDrawColor(...C.line);
    const lines = [...T.howList];
    if (st.types.length > 1) lines.push(T.howHalf);
    doc.setFont('SA', 'normal'); doc.setFontSize(8.5);
    const wrapped = lines.map((l) => doc.splitTextToSize(l, 160));
    const boxH = wrapped.reduce((a, w) => a + w.length * 3.9 + 1.8, 0) + 5;
    doc.roundedRect(20, y - 1, PW - 40, boxH, 2, 2, 'FD');
    let by = y + 4.2;
    for (const w of wrapped) {
      doc.setFillColor(...C.gold); doc.circle(26, by - 1.1, 0.9, 'F');
      tx(doc, w, 30, by, { size: 8.5 });
      by += w.length * 3.9 + 1.8;
    }
    y += boxH + 10;
    if (y > 225) { doc.addPage(); band(doc, 0, 4); y = 16; }
    keyTable(doc, p, st, y, true);
  }

  function keyTable(doc, p, st, y, colored) {
    const T = E.T();
    y = section(doc, T.key, y);
    const cols = [
      { w: 8, label: '#', align: 'center' },
      { w: 15, label: T.sym, align: 'center' },
      { w: 12, label: T.bw, align: 'center' },
      { w: 17, label: T.code, bold: true },
      { w: 74, label: T.name },
      { w: 22, label: T.st, align: 'right' },
      { w: 16, label: T.sk, align: 'right' },
    ];
    const rows = st.per.map((r, i) => {
      const extra = [];
      if (r.half) extra.push(`+${r.half} ½`);
      if (r.back) extra.push(`${Math.round(r.back)} bs`);
      if (r.knots) extra.push(`${r.knots} fk`);
      return [
        String(i + 1),
        { draw: (d, x, yy, w, h) => swatch(d, x + w / 2 - 2.4, yy + h / 2 - 2.4, 4.8, r.c, colored) },
        { draw: (d, x, yy, w, h) => tx(d, r.c.symbol, x + w / 2, yy + h / 2 + 0.2, { size: 9, align: 'center', baseline: 'middle' }) },
        r.c.code,
        r.c.name + (extra.length ? `   (${extra.join(', ')})` : ''),
        E.num(r.full),
        String(r.skeins),
      ];
    });
    rows.push(['', '', '', T.total, '', E.num(st.per.reduce((a, r) => a + r.full, 0)), String(st.skeins)]);
    return table(doc, 23, y, cols, rows, { rowH: 6.6, boldRow: rows.length - 1, onBreak: () => { doc.addPage(); band(doc, 0, 4); return 16; } });
  }

  // sayfa bölümleme: eşit parçalara böl
  P.split = (p, maxC = 50, maxR = 66) => {
    const nx = Math.ceil(p.w / maxC), ny = Math.ceil(p.h / maxR);
    const cw = Math.ceil(p.w / nx), ch = Math.ceil(p.h / ny);
    const pages = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pages.push({ i, j, x0: i * cw, y0: j * ch, x1: Math.min(p.w, (i + 1) * cw), y1: Math.min(p.h, (j + 1) * ch) });
    return { nx, ny, cw, ch, pages };
  };

  function mapPage(doc, p, sp, overview) {
    const T = E.T();
    doc.addPage(); band(doc, 0, 4);
    tx(doc, `${p.name}  ·  ${T.chartMap}`, 14, 15, { size: 13, bold: true });
    tx(doc, T.chartMapSub(sp.pages.length, sp.nx, sp.ny), 14, 21, { size: 8.5, color: C.mut });
    const bw = PW - 28, bh = PH - 52;
    const s = Math.min(bw / p.w, bh / p.h);
    const w = p.w * s, h = p.h * s, x = (PW - w) / 2, y = 28 + (bh - h) / 2;
    doc.addImage(overview.data, 'JPEG', x, y, w, h, overview.alias, 'FAST');
    doc.setDrawColor(...C.acc); doc.setLineWidth(0.6);
    sp.pages.forEach((pg, k) => {
      doc.rect(x + pg.x0 * s, y + pg.y0 * s, (pg.x1 - pg.x0) * s, (pg.y1 - pg.y0) * s, 'S');
      const cx = x + ((pg.x0 + pg.x1) / 2) * s, cy = y + ((pg.y0 + pg.y1) / 2) * s;
      doc.setFillColor(...C.green); doc.circle(cx, cy, 5, 'F');
      tx(doc, String(k + 1), cx, cy + 0.3, { size: 11, bold: true, color: [255, 255, 255], align: 'center', baseline: 'middle' });
    });
  }

  // Liang–Barsky kırpma
  function clip(x1, y1, x2, y2, a, b, c, d) {
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const pq = [[-dx, x1 - a], [dx, c - x1], [-dy, y1 - b], [dy, d - y1]];
    for (const [pp, q] of pq) {
      if (pp === 0) { if (q < 0) return null; continue; }
      const r = q / pp;
      if (pp < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
  }

  /* tek şema sayfası (vektör). o: {colored, title, sub, map:{nx,ny,i,j}, keyStrip, plain} */
  function chartPage(doc, p, pg, o) {
    const T = E.T();
    doc.addPage();
    if (!o.plain) band(doc, 0, 4);
    tx(doc, o.title, 14, 13, { size: 12, bold: true });
    tx(doc, o.sub, 14, 18.5, { size: 8, color: C.mut });
    const cols = pg.x1 - pg.x0, rows = pg.y1 - pg.y0;
    const used = new Set();
    for (let y = pg.y0; y < pg.y1; y++) for (let x = pg.x0; x < pg.x1; x++) { const v = p.cells[y * p.w + x]; if (v >= 0) used.add(v); }
    for (const b of p.back) used.add(b.c);
    for (const k of p.knots) used.add(k.c);
    const keyRows = o.keyStrip ? Math.ceil(used.size / 6) : 0;
    const top = 30, left = 22, availW = PW - left - 12, availH = PH - top - 18 - (o.keyStrip ? 8 + keyRows * 6 : 0);
    const cs = Math.min(availW / cols, availH / rows, 6);
    const gw = cols * cs, gh = rows * cs;
    const gx = left + (availW - gw) / 2, gy = top;
    // hücreler
    const groups = new Map();
    for (let y = pg.y0; y < pg.y1; y++)
      for (let x = pg.x0; x < pg.x1; x++) {
        const i = y * p.w + x, v = p.cells[i];
        if (v < 0) continue;
        if (!groups.has(v)) groups.set(v, []);
        groups.get(v).push([x - pg.x0, y - pg.y0, p.kind[i]]);
      }
    const fsym = cs * 2.835 * 0.7;
    for (const [v, list] of groups) {
      const col = p.palette[v];
      const fill = rgb(col.hex);
      const dark = U.luma(col.hex) < 0.55;
      if (o.colored) doc.setFillColor(...fill);
      for (const [cx, cy, k] of list) {
        const X = gx + cx * cs, Y = gy + cy * cs;
        if (!o.colored) continue;
        if (k === 1) doc.triangle(X, Y + cs, X + cs, Y, X + cs, Y + cs, 'F');
        else if (k === 2) doc.triangle(X, Y, X + cs, Y + cs, X, Y + cs, 'F');
        else doc.rect(X, Y, cs, cs, 'F');
      }
      // yarım ilmek çizgileri
      doc.setDrawColor(40, 40, 40); doc.setLineWidth(0.12);
      for (const [cx, cy, k] of list) {
        if (k !== 1 && k !== 2) continue;
        const X = gx + cx * cs, Y = gy + cy * cs;
        if (k === 1) doc.line(X, Y + cs, X + cs, Y); else doc.line(X, Y, X + cs, Y + cs);
      }
      doc.setFont('SA', 'normal');
      doc.setTextColor(...(o.colored && dark ? [255, 255, 255] : [0, 0, 0]));
      for (const [cx, cy, k] of list) {
        const X = gx + cx * cs, Y = gy + cy * cs;
        if (k === 1 || k === 2) {
          doc.setFontSize(fsym * 0.55);
          const ox = k === 1 ? 0.68 : 0.32;
          if (o.colored) doc.setTextColor(...(dark ? [255, 255, 255] : [0, 0, 0]));
          doc.text(col.symbol, X + cs * ox, Y + cs * 0.7, { align: 'center', baseline: 'middle' });
        } else {
          doc.setFontSize(k === 3 ? fsym * 0.75 : fsym);
          doc.text(col.symbol, X + cs / 2, Y + cs / 2 + cs * 0.04, { align: 'center', baseline: 'middle' });
        }
      }
    }
    // ızgara
    for (let x = pg.x0; x <= pg.x1; x++) {
      const major = x % 10 === 0;
      doc.setDrawColor(...(major ? [0, 0, 0] : C.grid)); doc.setLineWidth(major ? 0.32 : 0.1);
      const X = gx + (x - pg.x0) * cs; doc.line(X, gy, X, gy + gh);
    }
    for (let y = pg.y0; y <= pg.y1; y++) {
      const major = y % 10 === 0;
      doc.setDrawColor(...(major ? [0, 0, 0] : C.grid)); doc.setLineWidth(major ? 0.32 : 0.1);
      const Y = gy + (y - pg.y0) * cs; doc.line(gx, Y, gx + gw, Y);
    }
    doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.45); doc.rect(gx, gy, gw, gh, 'S');
    // kenar ilmeği ve düğüm
    doc.setLineCap('round');
    for (const b of p.back) {
      const seg = clip(b.x1, b.y1, b.x2, b.y2, pg.x0, pg.y0, pg.x1, pg.y1);
      if (!seg) continue;
      const col = p.palette[b.c];
      doc.setDrawColor(...(o.colored ? rgb(U.shade(col.hex, -0.15)) : [0, 0, 0]));
      doc.setLineWidth(Math.max(0.35, cs * 0.14));
      doc.line(gx + (seg[0] - pg.x0) * cs, gy + (seg[1] - pg.y0) * cs, gx + (seg[2] - pg.x0) * cs, gy + (seg[3] - pg.y0) * cs);
    }
    doc.setLineCap('butt');
    for (const k of p.knots) {
      if (k.x < pg.x0 || k.x > pg.x1 || k.y < pg.y0 || k.y > pg.y1) continue;
      const col = p.palette[k.c];
      doc.setFillColor(...(o.colored ? rgb(col.hex) : [0, 0, 0])); doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.15);
      doc.circle(gx + (k.x - pg.x0) * cs, gy + (k.y - pg.y0) * cs, cs * 0.24, 'FD');
    }
    // koordinatlar
    for (let x = Math.ceil(pg.x0 / 10) * 10; x <= pg.x1; x += 10) tx(doc, String(x), gx + (x - pg.x0) * cs, gy - 1.6, { size: 6.5, align: 'center', color: [60, 60, 60] });
    for (let y = Math.ceil(pg.y0 / 10) * 10; y <= pg.y1; y += 10) tx(doc, String(y), gx - 1.6, gy + (y - pg.y0) * cs, { size: 6.5, align: 'right', baseline: 'middle', color: [60, 60, 60] });
    // merkez okları
    doc.setFillColor(...C.acc);
    const cx = Math.round(p.w / 2), cy = Math.round(p.h / 2);
    if (cx >= pg.x0 && cx <= pg.x1) {
      const X = gx + (cx - pg.x0) * cs;
      doc.triangle(X - 1.6, gy - 6.2, X + 1.6, gy - 6.2, X, gy - 4, 'F');
      doc.triangle(X - 1.6, gy + gh + 4.5, X + 1.6, gy + gh + 4.5, X, gy + gh + 2.3, 'F');
    }
    if (cy >= pg.y0 && cy <= pg.y1) {
      const Y = gy + (cy - pg.y0) * cs;
      doc.triangle(gx - 8.5, Y - 1.6, gx - 8.5, Y + 1.6, gx - 6.3, Y, 'F');
      doc.triangle(gx + gw + 4.5, Y - 1.6, gx + gw + 4.5, Y + 1.6, gx + gw + 2.3, Y, 'F');
    }
    // mini harita
    if (o.map && o.map.nx * o.map.ny > 1) {
      const mw = 5.2, mh = 4.2, mx = PW - 14 - o.map.nx * mw, my = 9;
      for (let j = 0; j < o.map.ny; j++)
        for (let i = 0; i < o.map.nx; i++) {
          const cur = i === o.map.i && j === o.map.j;
          doc.setFillColor(...(cur ? C.acc : [232, 226, 216]));
          doc.rect(mx + i * mw + 0.3, my + j * mh + 0.3, mw - 0.6, mh - 0.6, 'F');
        }
    }
    // sayfadaki renkler
    if (o.keyStrip) {
      let y = gy + gh + 9;
      tx(doc, T.onThisPage + ':', 14, y, { size: 7.5, bold: true, color: C.mut });
      y += 2.5;
      const list = [...used].sort((a, b) => a - b);
      list.forEach((v, k) => {
        const col = p.palette[v];
        const X = 14 + (k % 6) * 30.5, Y = y + Math.floor(k / 6) * 6;
        swatch(doc, X, Y, 4.4, col, o.colored);
        tx(doc, 'DMC ' + col.code, X + 6, Y + 2.4, { size: 7.5, bold: true, baseline: 'middle' });
      });
    }
  }

  function thanksPage(doc, p) {
    const T = E.T();
    doc.addPage(); band(doc);
    logo(doc, PW / 2, 92, 16);
    spaced(doc, E.opt.shop.toUpperCase(), PW / 2, 122, { size: 16, color: C.acc, cs: 1.6 });
    tx(doc, T.thanksTitle, PW / 2, 140, { size: 20, bold: true, align: 'center' });
    tx(doc, T.thanksText, PW / 2, 150, { size: 10, color: C.mut, align: 'center', maxW: 150 });
    doc.setDrawColor(...C.gold); doc.setLineWidth(0.4); doc.line(80, 162, 130, 162);
    tx(doc, T.share, PW / 2, 174, { size: 9, align: 'center', maxW: 140 });
    tx(doc, T.help, PW / 2, 190, { size: 9, align: 'center', maxW: 140 });
    tx(doc, E.originLine(), PW / 2, 212, { size: 8.5, bold: true, color: C.gold, align: 'center' });
  }

  /* ---------------- görsel yardımcıları ---------------- */
  let aliasN = 0;
  function imgOf(canvas, q = 0.9) {
    return { data: canvas.toDataURL('image/jpeg', q), w: canvas.width, h: canvas.height, alias: 'im' + ++aliasN };
  }
  P.previewImage = (p) => {
    const cell = U.clamp(Math.floor(2200 / Math.max(p.w, p.h)), 6, 30);
    return imgOf(R.patternImage(p, { cellPx: cell, style: 'real', margin: 3 }), 0.9);
  };
  P.overviewImage = (p, grid = false) => {
    const cell = U.clamp(Math.floor(1800 / Math.max(p.w, p.h)), 4, 24);
    const c = R.patternImage(p, { cellPx: cell, style: 'flat', grid });
    if (grid) {
      // kalın 10'luk çizgiler zaten drawGrid'de
    }
    return imgOf(c, 0.92);
  };

  /* ---------------- belgeler ---------------- */
  // kind: color | bw | onecolor | onebw | quick | pk
  P.build = (p, kind, shared = {}) => {
    const T = E.T();
    const st = E.stats(p);
    const doc = newDoc();
    const prev = shared.preview || (shared.preview = P.previewImage(p));
    const label = { color: T.colourChart, bw: T.bwChart, onecolor: T.onePage, onebw: T.onePage, quick: T.quickRef, pk: T.pkTitle(E.opt.pkTested) }[kind];
    if (kind === 'color' || kind === 'bw' || kind === 'onecolor' || kind === 'onebw') {
      const colored = kind === 'color' || kind === 'onecolor';
      coverPage(doc, p, st, prev, label);
      infoPages(doc, p, st);
      if (kind === 'onecolor' || kind === 'onebw') {
        chartPage(doc, p, { x0: 0, y0: 0, x1: p.w, y1: p.h }, { colored, title: `${p.name}  ·  ${label}`, sub: `${T.colsRows(1, p.w, 1, p.h)}  ·  ${colored ? T.colourChart : T.bwChart}`, keyStrip: true });
      } else {
        const sp = P.split(p);
        if (sp.pages.length > 1) mapPage(doc, p, sp, shared.overview || (shared.overview = P.overviewImage(p)));
        sp.pages.forEach((pg, k) => chartPage(doc, p, pg, {
          colored, title: `${p.name}  ·  ${T.chartOf(k + 1, sp.pages.length)}`,
          sub: T.colsRows(pg.x0 + 1, pg.x1, pg.y0 + 1, pg.y1), map: { nx: sp.nx, ny: sp.ny, i: pg.i, j: pg.j }, keyStrip: true,
        }));
      }
      thanksPage(doc, p);
    } else if (kind === 'quick') {
      quickRef(doc, p, st, shared);
    } else if (kind === 'pk') {
      // Pattern Keeper: sade, renksiz, sembolleri metin olarak içeren şema + anahtar
      const sp = P.split(p, 60, 80);
      doc.deletePage(1);
      sp.pages.forEach((pg, k) => chartPage(doc, p, pg, { colored: false, plain: true, title: `${p.name}  ·  ${T.chartOf(k + 1, sp.pages.length)}`, sub: T.colsRows(pg.x0 + 1, pg.x1, pg.y0 + 1, pg.y1) }));
      doc.addPage();
      tx(doc, `${p.name}  ·  ${T.key}`, 14, 16, { size: 13, bold: true });
      tx(doc, T.pkNote(E.opt.pkTested), 14, 22, { size: 8, color: C.mut });
      table(doc, 14, 28, [{ w: 16, label: 'Symbol', align: 'center' }, { w: 26, label: 'Number' }, { w: 90, label: 'Name' }, { w: 22, label: 'Stitches', align: 'right' }],
        st.per.map((r) => [r.c.symbol, 'DMC ' + r.c.code, r.c.name, E.num(r.full)]), { rowH: 6.4, size: 9, noBoldCols: true, onBreak: () => { doc.addPage(); return 16; } });
      // sade alt bilgi
      const n = doc.getNumberOfPages();
      for (let i = 1; i <= n; i++) { doc.setPage(i); tx(doc, `${p.name}  ·  ${i}/${n}  ·  © ${E.opt.year} ${E.opt.shop}`, PW / 2, PH - 7, { size: 7, color: C.mut, align: 'center' }); }
      return doc;
    }
    footers(doc, p, label);
    return doc;
  };

  function quickRef(doc, p, st, shared) {
    const T = E.T();
    band(doc, 0, 4);
    tx(doc, p.name, 14, 16, { size: 16, bold: true });
    const sz = E.sizeOf(st.w, st.h, st.fab.count);
    tx(doc, `${T.quickRef}  ·  ${T.stitchesWH(st.w, st.h)}  ·  ${T.dmcColors(st.n)}  ·  ${E.num(st.stitches)} ${T.st.toLowerCase()}  ·  ${E.fabLabel(st.fab)}: ${sz.cm}`, 14, 22, { size: 8, color: C.mut, maxW: 182 });
    // ızgaralı renkli görünüm
    const img = shared.gridOverview || (shared.gridOverview = P.overviewImage(p, true));
    const keyH = Math.min(110, 12 + Math.ceil(st.n / (st.n > 12 ? 2 : 1)) * 5.6);
    const bw = PW - 28, bh = PH - 30 - keyH - 20;
    const s = Math.min(bw / p.w, bh / p.h);
    const w = p.w * s, h = p.h * s, x = (PW - w) / 2, y = 28;
    doc.addImage(img.data, 'JPEG', x, y, w, h, img.alias, 'FAST');
    doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.3); doc.rect(x, y, w, h);
    // merkez işaretleri
    doc.setFillColor(...C.acc);
    doc.triangle(x + w / 2 - 1.5, y - 3.2, x + w / 2 + 1.5, y - 3.2, x + w / 2, y - 1, 'F');
    doc.triangle(x - 3.2, y + h / 2 - 1.5, x - 3.2, y + h / 2 + 1.5, x - 1, y + h / 2, 'F');
    let ky = y + h + 8;
    tx(doc, T.key, 14, ky, { size: 10, bold: true, color: C.acc });
    ky += 3;
    const two = st.n > 12;
    const colW = two ? 91 : 182;
    const per = two ? Math.ceil(st.n / 2) : st.n;
    st.per.forEach((r, i) => {
      const cx = 14 + (two && i >= per ? 91 : 0), cy = ky + (i % per) * 5.6;
      if (cy > PH - 16) return;
      swatch(doc, cx, cy, 4.4, r.c, true);
      tx(doc, `DMC ${r.c.code}`, cx + 6.5, cy + 2.4, { size: 7.5, bold: true, baseline: 'middle' });
      tx(doc, r.c.name, cx + 23, cy + 2.4, { size: 7.5, baseline: 'middle', maxW: colW - 45 });
      tx(doc, `${E.num(r.full)} · ${r.skeins}×`, cx + colW - 3, cy + 2.4, { size: 7, align: 'right', baseline: 'middle', color: C.mut });
    });
  }

  P.blob = (doc) => doc.output('blob');
  P.paperSize = () => [PW, PH];
  P.pageCount = (p) => {
    const sp = P.split(p);
    return 1 + 1 + (sp.pages.length > 1 ? 1 : 0) + sp.pages.length + 1 + (p.palette.length > 8 ? 1 : 0);
  };
})();
