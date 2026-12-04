/* StitchAnatolia — dışa aktarma: PNG, PDF desen kitapçığı, proje dosyası */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const R = SA.render;
  const X = (SA.exporter = {});

  const FONT = '"Segoe UI","Helvetica Neue",Arial,sans-serif';
  const SYMFONT = '"Segoe UI Symbol","Segoe UI","DejaVu Sans",Arial,sans-serif';

  X.png = async (p, style = 'real', cellPx = 20, opts = {}) => {
    const c = R.patternImage(p, { cellPx, style, grid: style !== 'real' && opts.grid !== false, crop: opts.crop, margin: opts.margin || 0 });
    const blob = await U.canvasToBlob(c);
    U.download(blob, `${U.safeName(p.name)}-${style}.png`);
  };

  X.finishedSize = (p) => {
    const cm = (n) => ((n / p.fabric.count) * 2.54).toFixed(1);
    const inch = (n) => (n / p.fabric.count).toFixed(1);
    return { cm: `${cm(p.w)} × ${cm(p.h)} cm`, inch: `${inch(p.w)} × ${inch(p.h)} inç` };
  };

  function brandHeader(ctx, Wp, title, page, total) {
    ctx.fillStyle = '#7A1F2B';
    ctx.fillRect(0, 0, Wp, 70);
    ctx.fillStyle = '#E8B04B';
    for (let x = 0; x < Wp; x += 28) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x + 14, 82); ctx.lineTo(x + 28, 70); ctx.fill(); }
    ctx.fillStyle = '#fff';
    ctx.font = `600 30px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('StitchAnatolia', 60, 36);
    ctx.font = `22px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(title + (page ? `  ·  Sayfa ${page}/${total}` : ''), Wp - 60, 36);
  }


  const PAGE_W = 1488, PAGE_H = 2105; // ~180 dpi A4
  X.pageCount = (p, opts = {}) => {
    const cols = opts.cols || 50, rows = opts.rows || 70;
    return 1 + Math.ceil(p.w / cols) * Math.ceil(p.h / rows) + Math.max(0, Math.ceil((p.palette.length - 14) / 32));
  };
  /* PDF kapak sayfası (mockup'larda da kullanılır) */
  X.coverPage = (p, pageNo = 1, totalPages = X.pageCount(p)) => {
    const Wp = PAGE_W, Hp = PAGE_H;
    const counts = p.counts(), sk = p.skeins(), size = X.finishedSize(p);
    const c = U.canvas(Wp, Hp), ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, Wp, Hp);
    brandHeader(ctx, Wp, 'Kanaviçe Deseni', pageNo, totalPages);
    ctx.fillStyle = '#222';
    ctx.textAlign = 'left';
    ctx.font = `700 52px ${FONT}`;
    ctx.fillText(p.name, 80, 150);
    // önizleme
    const prev = R.patternImage(p, { cellPx: Math.max(4, Math.min(16, Math.floor(1000 / Math.max(p.w, p.h)))), style: 'real' });
    const maxW = Wp - 160, maxH = 820;
    const s = Math.min(maxW / prev.width, maxH / prev.height);
    const pw = prev.width * s, ph = prev.height * s;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.drawImage(prev, (Wp - pw) / 2, 200, pw, ph); ctx.restore();
    let y = 200 + ph + 60;
    ctx.font = `26px ${FONT}`;
    ctx.fillStyle = '#444';
    const info = [
      `Desen boyutu: ${p.w} × ${p.h} ilmek`,
      `Kumaş: ${p.fabric.countLabel || p.fabric.count + ' Aida'} · ${p.fabric.name || ''} · Bitmiş ölçü: ${size.cm} (${size.inch})`,
      `Renk sayısı: ${p.palette.length} · Toplam ilmek: ${p.stitchCount().toLocaleString('tr-TR')} · İplik: ${p.fabric.strands} tel`,
    ];
    for (const t of info) { ctx.fillText(t, 80, y); y += 40; }
    y += 20;
    y = colorTable(ctx, p, counts, sk, 0, 14, 80, y, Wp - 160);
    return c;
  };
  /* PDF şema sayfası */
  X.chartPage = (p, px = 0, py = 0, pageNo = 2, totalPages = X.pageCount(p), opts = {}) => {
    const Wp = PAGE_W, Hp = PAGE_H;
    const cols = opts.cols || 50, rows = opts.rows || 70;
    const nx = Math.ceil(p.w / cols), ny = Math.ceil(p.h / rows);
    const c = U.canvas(Wp, Hp), ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, Wp, Hp);
    const x0 = px * cols, y0 = py * rows;
    const x1 = Math.min(p.w, x0 + cols), y1 = Math.min(p.h, y0 + rows);
    brandHeader(ctx, Wp, `Şema ${px + 1}-${py + 1} · Sütun ${x0 + 1}–${x1} · Satır ${y0 + 1}–${y1}`, pageNo, totalPages);
    const cell = Math.floor(Math.min((Wp - 180) / cols, (Hp - 260) / rows));
    const ox = Math.round((Wp - (x1 - x0) * cell) / 2) - x0 * cell;
    const oy = 150 - y0 * cell;
    ctx.save();
    ctx.beginPath(); ctx.rect(ox + x0 * cell, oy + y0 * cell, (x1 - x0) * cell, (y1 - y0) * cell); ctx.clip();
    R.drawCells(ctx, p, cell, ox, oy, x0, y0, x1 - 1, y1 - 1, opts.colored === false ? 'symbolbw' : 'symbol');
    R.drawExtras(ctx, p, cell, ox, oy, 'flat');
    ctx.restore();
    R.drawGrid(ctx, p, cell, ox, oy, x0, y0, x1, y1, { minor: 'rgba(0,0,0,.35)', major: '#000', minorW: 1, majorW: 2.4 });
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2.4;
    ctx.strokeRect(ox + x0 * cell, oy + y0 * cell, (x1 - x0) * cell, (y1 - y0) * cell);
    // numaralar
    ctx.fillStyle = '#333'; ctx.font = `600 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    for (let x = Math.ceil(x0 / 10) * 10; x <= x1; x += 10) ctx.fillText(String(x), ox + x * cell, oy + y0 * cell - 6);
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let yy = Math.ceil(y0 / 10) * 10; yy <= y1; yy += 10) ctx.fillText(String(yy), ox + x0 * cell - 8, oy + yy * cell);
    // merkez okları
    ctx.fillStyle = '#C0392B';
    const cxl = p.w / 2, cyl = p.h / 2;
    if (cxl >= x0 && cxl <= x1) { const X0 = ox + cxl * cell, Y0 = oy + y1 * cell + 8; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X0 - 10, Y0 + 16); ctx.lineTo(X0 + 10, Y0 + 16); ctx.fill(); }
    if (cyl >= y0 && cyl <= y1) { const X0 = ox + x1 * cell + 8, Y0 = oy + cyl * cell; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X0 + 16, Y0 - 10); ctx.lineTo(X0 + 16, Y0 + 10); ctx.fill(); }
    // mini harita
    drawPageMap(ctx, p, nx, ny, px, py, Wp - 60 - 160, Hp - 130, 160, 90);
    ctx.fillStyle = '#888'; ctx.font = `18px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`${p.name} · ${p.w}×${p.h} · StitchAnatolia`, 60, Hp - 60);
    return c;
  };

  /* opts: colored (bool), cols, rows, cover (bool) */
  X.pdf = async (p, opts = {}) => {
    if (!window.jspdf) return SA.toast('PDF kütüphanesi yüklenemedi');
    SA.busy(true, 'PDF hazırlanıyor…');
    await U.nextFrame();
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      const Wp = 1488, Hp = 2105; // ~180 dpi A4
      const pages = [];
      const counts = p.counts(), sk = p.skeins();
      const size = X.finishedSize(p);
      const cols = opts.cols || 50, rows = opts.rows || 70;
      const nx = Math.ceil(p.w / cols), ny = Math.ceil(p.h / rows);
      const totalPages = 1 + nx * ny + Math.max(0, Math.ceil((p.palette.length - 14) / 32));

      pages.push(X.coverPage(p, 1, totalPages));
      /* --- ek renk tablosu sayfaları --- */
      for (let start = 14; start < p.palette.length; start += 32) {
        const c = U.canvas(Wp, Hp), ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, Wp, Hp);
        brandHeader(ctx, Wp, 'Renk Anahtarı', pages.length + 1, totalPages);
        colorTable(ctx, p, counts, sk, start, start + 32, 80, 140, Wp - 160);
        pages.push(c);
      }
      /* --- şema sayfaları --- */
      for (let py = 0; py < ny; py++)
        for (let px = 0; px < nx; px++) {
          pages.push(X.chartPage(p, px, py, pages.length + 1, totalPages, opts));
          if (pages.length % 4 === 0) await U.nextFrame();
        }
      pages.forEach((c, i) => {
        if (i) doc.addPage();
        doc.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
      });
      doc.save(`${U.safeName(p.name)}-desen.pdf`);
      SA.toast(`PDF hazır: ${pages.length} sayfa`);
    } catch (err) {
      console.error(err);
      SA.toast('PDF oluşturulamadı: ' + err.message);
    } finally {
      SA.busy(false);
    }
  };

  function drawPageMap(ctx, p, nx, ny, px, py, x, y, w, h) {
    const cw = w / nx, ch = h / ny;
    ctx.save();
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        ctx.fillStyle = i === px && j === py ? '#7A1F2B' : '#eee';
        ctx.fillRect(x + i * cw + 1, y + j * ch + 1, cw - 2, ch - 2);
      }
    ctx.restore();
  }

  function colorTable(ctx, p, counts, sk, from, to, x, y, w) {
    const rowH = 46;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7A1F2B';
    ctx.fillRect(x, y, w, rowH);
    ctx.fillStyle = '#fff';
    ctx.font = `600 22px ${FONT}`;
    ctx.textAlign = 'left';
    const colX = [x + 16, x + 110, x + 260, x + w - 420, x + w - 270, x + w - 120];
    ['Sembol', 'DMC', 'Renk adı', 'Tam ilmek', 'Diğer', 'Çile'].forEach((t, i) => ctx.fillText(t, colX[i], y + rowH / 2));
    y += rowH;
    for (let i = from; i < Math.min(to, p.palette.length); i++) {
      const c = p.palette[i];
      ctx.fillStyle = (i - from) % 2 ? '#fff' : '#F7F2EA';
      ctx.fillRect(x, y, w, rowH);
      ctx.fillStyle = c.hex;
      ctx.fillRect(colX[0], y + 6, rowH - 12, rowH - 12);
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.strokeRect(colX[0], y + 6, rowH - 12, rowH - 12);
      ctx.fillStyle = U.luma(c.hex) > 0.55 ? '#111' : '#fff';
      ctx.textAlign = 'center';
      ctx.font = `24px ${SYMFONT}`;
      ctx.fillText(c.symbol, colX[0] + (rowH - 12) / 2, y + rowH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#222';
      ctx.font = `600 22px ${FONT}`;
      ctx.fillText(c.code, colX[1], y + rowH / 2);
      ctx.font = `22px ${FONT}`;
      ctx.fillText(c.name, colX[2], y + rowH / 2);
      ctx.fillText(Math.round(counts.full[i]).toLocaleString('tr-TR'), colX[3], y + rowH / 2);
      const other = [];
      if (counts.half[i]) other.push(`${counts.half[i]} yarım`);
      if (counts.backLen[i]) other.push(`${counts.backLen[i].toFixed(0)} kenar`);
      if (counts.knots[i]) other.push(`${counts.knots[i]} düğüm`);
      ctx.font = `18px ${FONT}`;
      ctx.fillText(other.join(', ') || '—', colX[4], y + rowH / 2);
      ctx.font = `600 22px ${FONT}`;
      ctx.fillText(String(Math.max(1, Math.ceil(sk[i].skeins))), colX[5], y + rowH / 2);
      y += rowH;
    }
    return y;
  }

  /* ---------- proje dosyası ---------- */
  X.saveProject = (p) => {
    const blob = new Blob([JSON.stringify(p.toJSON())], { type: 'application/json' });
    U.download(blob, `${U.safeName(p.name)}.stitchanatolia.json`);
  };
  X.readProject = (file) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => {
        try {
          const o = JSON.parse(r.result);
          // ana desen verisi (stitchanatolia.pattern): sağlama toplamı doğrulanır
          if (o && o.format === SA.io.FORMAT) res(SA.io.toPattern(SA.io.fromMaster(o), SA));
          else res(SA.Pattern.fromJSON(o));
        } catch (e) { rej(e); }
      };
      r.onerror = rej;
      r.readAsText(file);
    });
})();
