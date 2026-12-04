/* Görsel kontrol sayfaları: PDF sayfa önizlemeleri ve görsel kontakt sayfası (tarayıcıda çizilir). */
'use strict';
const path = require('path');
const { ROOT } = require('./engine.js');

/* PDF'in tüm sayfalarını ızgara halinde tek JPEG'e çizer. */
async function pdfSheet(engine, pdfFile, o = {}) {
  const pdfjsUrl = engine.url(path.join(ROOT, 'tools', 'node_modules', 'pdfjs-dist', 'build', 'pdf.mjs'));
  const workerUrl = pdfjsUrl.replace('pdf.mjs', 'pdf.worker.mjs');
  const b64 = await engine.eval(async ([pu, wu, fu, maxPages, pageW]) => {
    const lib = await import(pu);
    lib.GlobalWorkerOptions.workerSrc = wu;
    const doc = await lib.getDocument(fu).promise;
    const n = Math.min(doc.numPages, maxPages);
    const imgs = [];
    for (let i = 1; i <= n; i++) {
      const pg = await doc.getPage(i);
      const vp0 = pg.getViewport({ scale: 1 });
      const vp = pg.getViewport({ scale: pageW / vp0.width });
      const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      imgs.push(c);
    }
    const cols = Math.min(4, n), rows = Math.ceil(n / cols), pad = 16;
    const W = cols * (pageW + pad) + pad, H = rows * (imgs[0].height + pad + 22) + pad;
    const s = document.createElement('canvas'); s.width = W; s.height = H;
    const x = s.getContext('2d');
    x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, W, H);
    imgs.forEach((c, i) => {
      const X = pad + (i % cols) * (pageW + pad), Y = pad + Math.floor(i / cols) * (c.height + pad + 22);
      x.fillStyle = '#fff'; x.fillRect(X, Y, c.width, c.height); x.drawImage(c, X, Y);
      x.fillStyle = '#fff'; x.font = '600 15px sans-serif'; x.fillText(`Sayfa ${i + 1}/${doc.numPages}`, X, Y + c.height + 17);
    });
    return s.toDataURL('image/jpeg', 0.85).split(',')[1];
  }, [pdfjsUrl, workerUrl, engine.url(pdfFile), o.maxPages || 24, o.pageW || 420]);
  return Buffer.from(b64, 'base64');
}

/* Görseller: küçük resim ızgarası + dosya adları */
async function imageSheet(engine, files, title = '') {
  const urls = files.map((f) => engine.url(f));
  const names = files.map((f) => path.basename(f));
  const b64 = await engine.eval(async ([us, ns, title]) => {
    const T = 360, pad = 14, cols = Math.min(5, us.length), rows = Math.ceil(us.length / cols);
    const s = document.createElement('canvas'); s.width = cols * (T + pad) + pad; s.height = rows * (T + pad + 34) + pad + 40;
    const x = s.getContext('2d');
    x.fillStyle = '#2b2b2b'; x.fillRect(0, 0, s.width, s.height);
    x.fillStyle = '#fff'; x.font = '700 20px sans-serif'; x.fillText(title, pad, 28);
    for (let i = 0; i < us.length; i++) {
      const im = await new Promise((res, rej) => { const m = new Image(); m.onload = () => res(m); m.onerror = rej; m.src = us[i]; });
      const X = pad + (i % cols) * (T + pad), Y = 40 + pad + Math.floor(i / cols) * (T + pad + 34);
      const k = Math.min(T / im.width, T / im.height);
      x.drawImage(im, X + (T - im.width * k) / 2, Y + (T - im.height * k) / 2, im.width * k, im.height * k);
      x.fillStyle = '#ddd'; x.font = '12px sans-serif';
      x.fillText(ns[i].length > 52 ? ns[i].slice(0, 50) + '…' : ns[i], X, Y + T + 16);
      x.fillText(`${im.width}×${im.height}`, X, Y + T + 30);
    }
    return s.toDataURL('image/jpeg', 0.88).split(',')[1];
  }, [urls, names, title]);
  return Buffer.from(b64, 'base64');
}

module.exports = { pdfSheet, imageSheet };
