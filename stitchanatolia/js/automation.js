/* StitchAnatolia — başsız (headless) otomasyon API'si: window.SA.auto
   Node tarafındaki tools/ (CLI + MCP) bu sayfayı Playwright ile açar ve bu fonksiyonları çağırır.
   Kural: bu API yalnızca ANA DESEN VERİSİ (stitchanatolia.pattern) ile çalışır; ölçek/renk değiştirmez.
   Tüm ikili çıktılar base64 olarak döner: { name, mime, b64, ...meta }. */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const E = SA.etsy;
  const A = (SA.auto = { version: '1.0.0' });
  let cur = null; // { master, model, pattern (SA.Pattern), prepared }

  const b64OfBlob = (blob) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
  const blobOfB64 = (b64, type = 'application/octet-stream') => {
    const bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type });
  };
  const need = () => { if (!cur) throw new Error('Önce SA.auto.load(master) çağrılmalı'); return cur; };
  const jpgBlob = async (c, q = 0.92) => {
    const o = U.canvas(c.width, c.height), x = o.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
    return U.canvasToBlob(o, 'image/jpeg', q);
  };
  async function out(c, name, fmt = 'jpeg', q = 0.92) {
    const blob = fmt === 'png' ? await U.canvasToBlob(c, 'image/png') : await jpgBlob(c, q);
    return { name, mime: blob.type, w: c.width, h: c.height, bytes: blob.size, b64: await b64OfBlob(blob) };
  }

  /* Ayarlar (localStorage'a YAZILMAZ; kullanıcının arayüz ayarlarını bozmaz) */
  A.options = (o = {}) => {
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'photos' || k === 'pdfs') && v && typeof v === 'object') E.opt[k] = { ...E.opt[k], ...v };
      else E.opt[k] = v;
    }
    return JSON.parse(JSON.stringify(E.opt));
  };

  /* Ana veriyi yükle. Sağlama toplamı tutmazsa hata fırlatır. */
  A.load = (master) => {
    const m = SA.io.fromMaster(typeof master === 'string' ? JSON.parse(master) : master);
    const pattern = SA.io.toPattern(m, SA);
    // mockup stüdyosu SA.state.pattern'i kullanır; editör görünümü de güncellenir (kaydedilmez)
    if (SA.editor && SA.editor.setPattern) SA.editor.setPattern(pattern);
    SA.state.pattern = pattern;
    cur = { master, model: m, pattern, prepared: null };
    E.opt.title = m.name;
    return { code: m.code, name: m.name, stats: SA.io.stats(m), checksum: SA.io.checksum(m) };
  };
  const prepared = () => { const c = need(); return (c.prepared = c.prepared || E.prepare(c.pattern, { crop: false })); };

  A.stats = () => SA.io.stats(need().model);
  A.photoKeys = () => E.PHOTOS.map(([k, l]) => ({ key: k, label: l }));
  A.pdfKinds = () => E.PDFS.map(([k, l]) => ({ kind: k, label: l }));

  /* Etsy tanıtım görseli (2000×2000) */
  A.photo = async (key, o = {}) => {
    if (!E.PHOTOS.some(([k]) => k === key)) throw new Error('Bilinmeyen görsel: ' + key);
    const c = E.img.render(key, prepared());
    cur.canvases = cur.canvases || {};
    cur.canvases[key] = c;
    return out(c, `${key}.jpg`, o.format || 'jpeg', o.quality || 0.92);
  };

  /* Desenin tam çözünürlüklü işlenmiş görüntüsü. maxPx: uzun kenar hedefi (4K=3840, 8K=7680) */
  A.render = async (o = {}) => {
    const p = prepared();
    const maxPx = o.maxPx || 4000;
    const margin = o.transparent ? 0 : (o.margin ?? 6);
    const cell = Math.max(2, Math.floor(maxPx / Math.max(p.w + margin * 2, p.h + margin * 2)));
    const c = SA.render.patternImage(p, { cellPx: cell, style: o.style || 'real', margin, fabric: !o.transparent });
    return out(c, o.name || `render-${c.width}x${c.height}.png`, o.format || 'png');
  };

  /* QC için: her hücre = cellPx piksel, düz renk. Boş hücre = kumaş rengi. */
  A.flat = async (cellPx = 8) => {
    const p = prepared();
    const c = SA.render.patternImage(p, { cellPx, style: 'flat', margin: 0 });
    return out(c, `flat-${cellPx}px.png`, 'png');
  };

  /* Alıcı PDF'i. kind: color | bw | onecolor | onebw | quick | pk ; paper: a4 | letter */
  A.pdf = async (kind, o = {}) => {
    if (!E.PDFS.some(([k]) => k === kind)) throw new Error('Bilinmeyen PDF türü: ' + kind);
    const prevPaper = E.opt.paper;
    if (o.paper) E.opt.paper = o.paper;
    try {
      cur.pdfShared = cur.pdfShared && cur.pdfShared.paper === E.opt.paper ? cur.pdfShared : { paper: E.opt.paper };
      const doc = E.pdf.build(prepared(), kind, cur.pdfShared);
      // aynı ana veri → bayt bayt aynı PDF (gereksiz yedek/sürüm oluşmasın)
      if (doc.setCreationDate) doc.setCreationDate(new Date(Date.UTC(+E.opt.year || 2026, 0, 1)));
      if (doc.setFileId) doc.setFileId(SA.io.sha256(cur.model.code + kind + E.opt.paper + SA.io.checksum(cur.model)).slice(0, 32).toUpperCase());
      const blob = doc.output('blob');
      return { name: `${kind}-${E.opt.paper}.pdf`, mime: 'application/pdf', pages: doc.getNumberOfPages(), paper: E.opt.paper, bytes: blob.size, b64: await b64OfBlob(blob) };
    } finally { E.opt.paper = prevPaper; }
  };
  A.split = () => E.pdf.split(prepared());

  /* Listing metni (yapılandırılmış) */
  A.listing = () => {
    const p = prepared();
    const text = E.listingText(p);
    const sec = {};
    let k = null;
    for (const line of text.split('\n')) {
      if (/^(TITLE|BAŞLIK|TAGS|ETİKETLER|DESCRIPTION|AÇIKLAMA|MAIN PHOTO ALT TEXT|ANA FOTOĞRAF ALT METNİ)\b/.test(line)) { k = line; sec[k] = []; continue; }
      if (k) sec[k].push(line);
    }
    const get = (re) => { const key = Object.keys(sec).find((x) => re.test(x)); return key ? sec[key].join('\n').trim() : ''; };
    return {
      lang: E.opt.lang,
      title: get(/^(TITLE|BAŞLIK)/),
      tags: get(/^(TAGS|ETİKETLER)/).split(',').map((s) => s.trim()).filter(Boolean),
      description: get(/^(DESCRIPTION|AÇIKLAMA)/),
      alt: get(/^(MAIN PHOTO|ANA FOTOĞRAF)/),
      text,
    };
  };

  /* Video: daha önce A.photo ile üretilen sahnelerden (en az 2) */
  A.video = async (keys) => {
    const c = need();
    const ks = (keys || ['closeup', 'cover', 'blackframe', 'woodframe', 'flatlay', 'tote', 'pdfpreview']).filter((k) => c.canvases && c.canvases[k]);
    if (ks.length < 2) throw new Error('Video için önce en az 2 görsel üretilmeli');
    if (!window.MediaRecorder) throw new Error('Bu tarayıcıda MediaRecorder yok');
    const t0 = performance.now();
    const v = await E.img.video(ks.map((k) => c.canvases[k]));
    if (!v) throw new Error('Desteklenen video biçimi yok');
    return { name: `video.${v.ext}`, mime: v.blob.type, bytes: v.blob.size, seconds: +((performance.now() - t0) / 1000).toFixed(1), frames: ks, b64: await b64OfBlob(v.blob) };
  };

  /* Kullanıcının lisanslı PSD / görsel mockup'ı. Desteklenmeyen PSD özellikleri raporlanır. */
  A.mockup = async (b64, fileName, o = {}) => {
    need();
    const t = await SA.mockup.templateFromBlob(blobOfB64(b64), fileName, { settings: o.settings });
    const c0 = await SA.mockup.renderTemplate(t, o.scale || 1);
    let c = c0;
    const lim = o.maxPx || 3000;
    if (Math.max(c.width, c.height) > lim) {
      const s = lim / Math.max(c.width, c.height);
      c = E.img.downscale(c0, c0.width * s, c0.height * s);
    }
    const r = await out(c, (o.name || fileName.replace(/\.[^.]+$/, '')) + '.jpg', 'jpeg', 0.92);
    return { ...r, warnings: t.warnings || [], unsupported: t.unsupported || [], smartObjects: (t.settings && t.settings.so) ? t.settings.so.length : 0 };
  };
  /* Yalnızca inceleme (render etmeden): akıllı nesneler, uyarılar, desteklenmeyen özellikler */
  A.inspectMockup = async (b64, fileName) => {
    const t = await SA.mockup.templateFromBlob(blobOfB64(b64), fileName);
    return { kind: t.kind, w: t.settings.w, h: t.settings.h, smartObjects: (t.settings.so || []).length, warnings: t.warnings || [], unsupported: t.unsupported || [] };
  };

  /* QC: diskteki bir PNG/JPG dosyasını çözüp her hücrenin MERKEZ pikselini döndürür (#RRGGBB dizisi).
     ox/oy: ilk hücrenin sol-üst pikseli, cell: hücre pikseli. Üretici kodunu değil, dosyanın kendisini okur. */
  A.sampleImage = async (b64, mime, cols, rows, cell, ox = 0, oy = 0, kinds = null) => {
    const bmp = await createImageBitmap(blobOfB64(b64, mime));
    const c = U.canvas(bmp.width, bmp.height), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bmp, 0, 0);
    const d = x.getImageData(0, 0, bmp.width, bmp.height).data;
    const hex = (v) => v.toString(16).padStart(2, '0').toUpperCase();
    const out = new Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      // yarım ilmekte köşegen üstünden kaçın: '/' sağ-alt, '\\' sol-alt üçgenin içinden örnekle
      const k = kinds ? kinds[r * cols + q] : 0;
      const fx = k === 1 ? 0.78 : k === 2 ? 0.22 : 0.5, fy = k === 1 || k === 2 ? 0.78 : k === 3 ? 0.78 : 0.5;
      const px = Math.floor(ox + (q + fx) * cell), py = Math.floor(oy + (r + fy) * cell);
      const i = (py * bmp.width + px) * 4;
      out[r * cols + q] = d[i + 3] < 128 ? null : '#' + hex(d[i]) + hex(d[i + 1]) + hex(d[i + 2]);
    }
    return { w: bmp.width, h: bmp.height, samples: out };
  };

  A.readme = (files) => E.readme(prepared(), files);
  A.ready = () => !!(SA.io && SA.etsy && SA.etsy.pdf && SA.etsy.img && SA.mockup && window.jspdf && window.JSZip);
})();
