/* StitchAnatolia — Etsy Paketi: pencere ve ZIP oluşturma */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const E = SA.etsy;
  const $ = (id) => document.getElementById(id);

  const FOLDER = {
    photos: '1 Listing Fotograflari ve Video - ILANA YUKLE',
    pdfs: '2 Alici Dosyalari - DIJITAL DOSYA OLARAK YUKLE',
    text: '3 Listing Metni - KOPYALA YAPISTIR.txt',
    preview: '4 Listing Onizleme - SADECE SIZIN ICIN.pdf',
    readme: '0 ONCE BENI OKU.txt',
  };
  const PHOTO_NAME = {
    cover: 'Cover', closeup: 'Stitch close-up', blackframe: 'Black frame', woodframe: 'Wooden frame', flatlay: 'Flat lay', tote: 'Tote bag',
    pdfpreview: 'PDF preview', inside: 'Inside the PDF', chartclose: 'Chart close-up', included: 'Whats included', colorkey: 'Colour key', size: 'Finished size', thanks: 'Thank you',
  };
  const PDF_NAME = { color: 'Color Symbols', bw: 'Black And White Symbols', onecolor: 'One Page Color', onebw: 'One Page Black And White', quick: 'Quick Reference', pk: 'Pattern Keeper' };
  const fileBase = (s) => (s || 'Pattern').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();

  let thumbs = {}; // key -> canvas (tam boy)
  let textDirty = false;

  /* ---------------- pencere ---------------- */
  function buildModal() {
    const m = document.createElement('div');
    m.className = 'modal-bg'; m.id = 'mEtsy';
    m.innerHTML = `
<div class="modal etsy-modal">
  <header>🛍️ Etsy Paketi <span class="etsy-sub">Listing görselleri · video · alıcı PDF'leri · listing metni, tek ZIP</span><button class="x" data-close>✕</button></header>
  <div class="body etsy-body">
    <div class="etsy-left">
      <div class="field"><label>Desen adı (listing başlığında görünür)</label><input type="text" id="eTitle"></div>
      <div class="field"><label>Mağaza adı</label><input type="text" id="eShop"></div>
      <div class="row2">
        <div class="field"><label>Dil (PDF, görsel, metin)</label><select id="eLang"><option value="en">English (Etsy önerilen)</option><option value="tr">Türkçe</option></select></div>
        <div class="field"><label>Yıl (©)</label><input type="number" id="eYear"></div>
      </div>
      <div class="field"><label>Anahtar kelimeler (virgülle, etiket ve başlık için)</label><input type="text" id="eKw" placeholder="turkish kilim, ethnic, folk art"></div>
      <h4>Listing görselleri (2000 × 2000)</h4>
      <div class="chk-grid" id="ePhotos"></div>
      <label class="chk"><input type="checkbox" id="eStudio"> Mockup Stüdyosu'nda işaretli mockup'ları da ekle <small id="eStudioN"></small></label>
      <label class="chk"><input type="checkbox" id="eVideo"> Listing videosu (≈9 sn)</label>
      <label class="chk"><input type="checkbox" id="eFull"> Tam çözünürlüklü işlenmiş görsel (yedek)</label>
      <label class="chk"><input type="checkbox" id="eWm"> Mockup'lara küçük "© mağaza" yazısı</label>
      <h4>Alıcı dosyaları (PDF)</h4>
      <div class="chk-grid" id="ePdfs"></div>
      <p class="hint">Etsy bir ilana en fazla 5 dosya kabul eder. 6'sını da seçerseniz birini ayrı yüklemeyin ya da ikisini birleştirin (README'de yazıyor).</p>
    </div>
    <div class="etsy-right">
      <div class="etsy-prev-head"><b>Önizleme</b><button class="btn" id="ePrevBtn">🔄 Görselleri önizle</button></div>
      <div class="etsy-thumbs" id="eThumbs"><div class="hint">"Görselleri önizle"ye basın ya da doğrudan paketi indirin.</div></div>
      <div class="etsy-prev-head"><b>Listing metni</b> <small>(düzenleyebilirsiniz)</small><button class="btn" id="eTextRegen">↺ Yeniden oluştur</button><button class="btn" id="eTextCopy">📋 Kopyala</button></div>
      <textarea id="eText" spellcheck="false"></textarea>
    </div>
  </div>
  <footer><span id="eStatus" class="hint"></span><button class="btn" data-close>Kapat</button><button class="btn primary" id="eGo">📦 Etsy Paketini İndir (ZIP)</button></footer>
</div>`;
    document.body.appendChild(m);
    m.addEventListener('mousedown', (e) => { if (e.target === m) close(); });
    m.querySelectorAll('[data-close]').forEach((b) => (b.onclick = close));
    $('ePhotos').innerHTML = E.PHOTOS.map(([k, l], i) => `<label class="chk"><input type="checkbox" data-ph="${k}"> ${String(i + 1).padStart(2, '0')} ${l}</label>`).join('');
    $('ePdfs').innerHTML = E.PDFS.map(([k, l]) => `<label class="chk"><input type="checkbox" data-pdf="${k}"> ${l}</label>`).join('');
    const sync = () => {
      const o = E.opt;
      o.title = $('eTitle').value; o.shop = $('eShop').value.trim() || 'StitchAnatolia';
      o.lang = $('eLang').value; o.keywords = $('eKw').value; o.year = +$('eYear').value || new Date().getFullYear();
      o.studio = $('eStudio').checked; o.video = $('eVideo').checked; o.full = $('eFull').checked; o.wm = $('eWm').checked;
      m.querySelectorAll('[data-ph]').forEach((c) => (o.photos[c.dataset.ph] = c.checked));
      m.querySelectorAll('[data-pdf]').forEach((c) => (o.pdfs[c.dataset.pdf] = c.checked));
      E.saveOpt();
    };
    m.querySelectorAll('input,select').forEach((el) => el.addEventListener('change', () => {
      sync();
      if (['eTitle', 'eShop', 'eLang', 'eKw', 'eYear'].includes(el.id)) { if (!textDirty) refreshText(); thumbs = {}; }
    }));
    $('eText').addEventListener('input', () => (textDirty = true));
    $('eTextRegen').onclick = () => { textDirty = false; refreshText(); };
    $('eTextCopy').onclick = async () => { try { await navigator.clipboard.writeText($('eText').value); SA.toast('Listing metni kopyalandı'); } catch (e) { $('eText').select(); document.execCommand('copy'); SA.toast('Kopyalandı'); } };
    $('ePrevBtn').onclick = previewAll;
    $('eGo').onclick = buildZip;
  }
  function close() { $('mEtsy').classList.remove('open'); }
  function refreshText() { $('eText').value = E.listingText(E.prepare(SA.state.pattern)); }
  function studioIds() {
    const st = SA.mockup.st;
    return [...st.checked].filter((id) => st.templates.find((t) => t.id === id));
  }
  E.open = () => {
    if (!$('mEtsy')) buildModal();
    const p = SA.state.pattern;
    if (!p.bounds()) return SA.toast('Desen boş. Önce bir desen çizin ya da açın.');
    const o = E.opt;
    $('eTitle').value = p.name || ''; o.title = p.name || '';
    $('eShop').value = o.shop; $('eLang').value = o.lang; $('eKw').value = o.keywords; $('eYear').value = o.year;
    $('eStudio').checked = o.studio; $('eVideo').checked = o.video; $('eFull').checked = o.full; $('eWm').checked = o.wm;
    document.querySelectorAll('#mEtsy [data-ph]').forEach((c) => (c.checked = !!o.photos[c.dataset.ph]));
    document.querySelectorAll('#mEtsy [data-pdf]').forEach((c) => (c.checked = !!o.pdfs[c.dataset.pdf]));
    const n = studioIds().length;
    $('eStudioN').textContent = n ? `(${n} adet)` : '(şu an işaretli yok)';
    if ('MediaRecorder' in window === false) { $('eVideo').checked = false; $('eVideo').disabled = true; }
    thumbs = {}; textDirty = false;
    $('eThumbs').innerHTML = '<div class="hint">"Görselleri önizle"ye basın ya da doğrudan paketi indirin.</div>';
    refreshText();
    $('eStatus').textContent = '';
    $('mEtsy').classList.add('open');
  };

  const status = (t) => { $('eStatus').textContent = t; SA.busy(true, t); };

  async function renderPhotos(p, keys, onEach) {
    for (const k of keys) {
      if (!thumbs[k]) { status(`Görsel hazırlanıyor: ${PHOTO_NAME[k]}…`); await U.nextFrame(); thumbs[k] = E.img.render(k, p); }
      if (onEach) onEach(k, thumbs[k]);
    }
  }
  async function previewAll() {
    const p = E.prepare(SA.state.pattern);
    const keys = E.PHOTOS.map(([k]) => k).filter((k) => E.opt.photos[k]);
    const box = $('eThumbs');
    box.innerHTML = '';
    try {
      await renderPhotos(p, keys, (k, c) => {
        const d = document.createElement('figure');
        const t = E.img.downscale(c, 240, 240);
        t.title = PHOTO_NAME[k];
        d.appendChild(t);
        const cap = document.createElement('figcaption');
        cap.textContent = `${String(keys.indexOf(k) + 1).padStart(2, '0')} ${E.PHOTOS.find((x) => x[0] === k)[1]}`;
        d.appendChild(cap);
        d.onclick = async () => { const b = await U.canvasToBlob(c, 'image/jpeg', 0.92); window.open(URL.createObjectURL(b), '_blank'); };
        box.appendChild(d);
      });
      $('eStatus').textContent = `${keys.length} görsel hazır. Büyük görmek için tıklayın.`;
    } catch (e) { console.error(e); SA.toast('Hata: ' + e.message, 5000); } finally { SA.busy(false); }
  }

  const jpg = async (c, q = 0.92) => {
    const o = U.canvas(c.width, c.height), x = o.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
    return U.canvasToBlob(o, 'image/jpeg', q);
  };

  /* ---------------- listing önizleme PDF'i (satıcı için) ---------------- */
  function previewPdf(p, photos, text) {
    const doc = E.pdf.newDoc();
    const PW = 210;
    const clean = (s) => s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE0F}]/gu, (ch) => (ch === '✔' || ch === '✓' ? ch : '')).replace(/^ +/gm, '');
    doc.setFillColor(122, 31, 43); doc.rect(0, 0, PW, 6, 'F');
    doc.setFont('SA', 'bold'); doc.setFontSize(9); doc.setTextColor(196, 146, 58);
    doc.text('ETSY LISTING PREVIEW · ' + E.opt.shop.toUpperCase(), 14, 13);
    const main = photos[0];
    if (main) doc.addImage(main.data, 'JPEG', 14, 18, 112, 112);
    const lines = text.split('\n');
    const title = lines[1] || p.name;
    doc.setFont('SA', 'bold'); doc.setFontSize(12); doc.setTextColor(30, 30, 30);
    doc.text(doc.splitTextToSize(title, 64), 132, 24);
    doc.setFont('SA', 'normal'); doc.setFontSize(8); doc.setTextColor(46, 112, 80);
    doc.text('Digital download · PDF', 132, 60);
    const tagLine = lines[4] || '';
    doc.setTextColor(90, 90, 90); doc.setFontSize(7.5);
    doc.text(doc.splitTextToSize(tagLine.split(',').map((x) => x.trim()).join('  ·  '), 64), 132, 68);
    // küçük resimler
    const tw = 20.4;
    photos.slice(0, 18).forEach((ph, i) => doc.addImage(ph.data, 'JPEG', 14 + (i % 9) * (tw + 0.8), 134 + Math.floor(i / 9) * (tw + 1), tw, tw));
    // açıklama
    doc.setFont('SA', 'normal'); doc.setFontSize(8); doc.setTextColor(40, 40, 40);
    let y = 182;
    const body = doc.splitTextToSize(clean(lines.slice(7).join('\n')), 182);
    for (const l of body) {
      if (y > 285) { doc.addPage(); y = 16; }
      doc.text(l, 14, y); y += 3.8;
    }
    return doc.output('blob');
  }

  /* ---------------- ZIP ---------------- */
  async function buildZip() {
    if (!window.JSZip || !window.jspdf) return SA.toast('ZIP/PDF kütüphanesi yüklenemedi');
    const p = E.prepare(SA.state.pattern);
    const o = E.opt;
    const base = fileBase(p.name);
    const word = o.lang === 'tr' ? 'Kanavice Deseni' : 'Cross Stitch Pattern';
    const zip = new window.JSZip();
    const files = { photos: [], pdfs: [], video: null, full: null };
    const previewImgs = [];
    const t0 = performance.now();
    try {
      // 1) listing görselleri
      const keys = E.PHOTOS.map(([k]) => k).filter((k) => o.photos[k]);
      let n = 0;
      const addPhoto = async (label, c) => {
        n++;
        const name = `${String(n).padStart(2, '0')} ${base} ${word} ${label}.jpg`;
        zip.file(`${FOLDER.photos}/${name}`, await jpg(c));
        files.photos.push(name);
        previewImgs.push({ data: E.img.downscale(c, 480, 480 * (c.height / c.width)).toDataURL('image/jpeg', 0.85) });
      };
      for (const k of keys) {
        if (!thumbs[k]) { status(`Görsel ${keys.indexOf(k) + 1}/${keys.length}: ${PHOTO_NAME[k]}…`); await U.nextFrame(); thumbs[k] = E.img.render(k, p); }
        await addPhoto(PHOTO_NAME[k], thumbs[k]);
        // stüdyo mockup'larını mockup grubunun arkasına ekle
        if (k === 'tote' || (k === keys[keys.length - 1] && !keys.includes('tote'))) {
          if (o.studio) {
            const st = SA.mockup.st;
            for (const id of studioIds()) {
              const t = st.templates.find((x) => x.id === id);
              status(`Stüdyo mockup'ı: ${t.name}…`); await U.nextFrame();
              let c = await SA.mockup.renderTemplate(t, 1);
              if (Math.max(c.width, c.height) > 3000) c = E.img.downscale(c, c.width * (3000 / Math.max(c.width, c.height)), c.height * (3000 / Math.max(c.width, c.height)));
              await addPhoto('Mockup ' + fileBase(t.name), c);
            }
          }
        }
      }
      // video
      if (o.video && window.MediaRecorder) {
        const vk = ['closeup', 'cover', 'blackframe', 'woodframe', 'flatlay', 'tote', 'pdfpreview'].filter((k) => thumbs[k]);
        if (vk.length >= 2) {
          status('Video kaydediliyor (≈10 sn)…');
          const v = await E.img.video(vk.map((k) => thumbs[k]), (f) => status(`Video kaydediliyor… %${Math.min(100, Math.round(f * 100))}`));
          if (v) { files.video = `Video ${base} ${word}.${v.ext}`; zip.file(`${FOLDER.photos}/${files.video}`, v.blob); }
        }
      }
      if (o.full) {
        status('Tam çözünürlüklü görsel…'); await U.nextFrame();
        files.full = `Yedek ${base} ${word} Tam Boy.jpg`;
        zip.file(`${FOLDER.photos}/${files.full}`, await jpg(E.img.full(p), 0.9));
      }
      // 2) PDF'ler
      const shared = {};
      for (const [k] of E.PDFS) {
        if (!o.pdfs[k]) continue;
        status(`PDF hazırlanıyor: ${PDF_NAME[k]}…`); await U.nextFrame();
        const doc = E.pdf.build(p, k, shared);
        const name = `${base} ${PDF_NAME[k]}.pdf`;
        zip.file(`${FOLDER.pdfs}/${name}`, doc.output('blob'));
        files.pdfs.push(name);
      }
      // 3) metin
      const text = $('eText').value || E.listingText(p);
      zip.file(FOLDER.text, '﻿' + text.replace(/\r?\n/g, '\r\n'));
      // 4) önizleme
      status('Listing önizlemesi…'); await U.nextFrame();
      zip.file(FOLDER.preview, previewPdf(p, previewImgs, text));
      zip.file(FOLDER.readme, '﻿' + E.readme(p, files));
      status('ZIP paketleniyor…');
      const out = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      U.download(out, `${U.safeName(p.name)}-etsy-paketi.zip`);
      const sec = ((performance.now() - t0) / 1000).toFixed(0);
      $('eStatus').textContent = `Hazır: ${files.photos.length} görsel${files.video ? ' + video' : ''}, ${files.pdfs.length} PDF (${sec} sn).`;
      SA.toast('Etsy paketi indirildi');
    } catch (e) {
      console.error(e);
      SA.toast('Hata: ' + e.message, 6000);
      $('eStatus').textContent = 'Hata: ' + e.message;
    } finally {
      SA.busy(false);
    }
  }
  E.buildZip = buildZip;
})();
