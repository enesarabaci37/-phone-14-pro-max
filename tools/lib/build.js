/* Ürün derleme hattı: ana veri → dışa aktarımlar → PDF → render → görseller → mockup → video → listing → paket → QC.
   Her adım bitince .build-state.json'a yazılır; yarıda kalan iş "sa build <kod>" ile kaldığı yerden sürer.
   Ana veri değişirse (sağlama toplamı) tüm adımlar yeniden yapılır. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const JSZip = require('jszip');
const io = require('../../stitchanatolia/js/pattern-io.js');
const P = require('./products.js');
const { patternPng } = require('./png.js');
const { pdfSheet, imageSheet } = require('./sheets.js');
const QC = require('./qc.js');
const CFG = require('./config.js');

const STEPS = ['exports', 'pdfs', 'render', 'photos', 'mockups', 'video', 'listing', 'package', 'qc'];
const PHOTO_FILE = { cover: 'Kapak', closeup: 'Yakin_Cekim', blackframe: 'Siyah_Cerceve', woodframe: 'Ahsap_Cerceve', flatlay: 'Masa_Ustu', tote: 'Bez_Canta', pdfpreview: 'PDF_Onizleme', inside: 'PDF_Icerik', chartclose: 'Sema_Yakin_Cekim', included: 'Paket_Icerigi', colorkey: 'Renk_Anahtari', size: 'Bitmis_Olcu', thanks: 'Tesekkur' };
const PDF_FILE = { color: 'Color Chart', bw: 'Black-White Chart', onecolor: 'One Page Color', onebw: 'One Page Black-White', quick: 'Quick Reference', pk: 'Plain Chart' };
const LETTER_KINDS = ['color', 'bw', 'pk'];
const PKG_NAMES = (human) => [`${human} - Color Chart (A4).pdf`, `${human} - Black-White Chart (A4).pdf`, `${human} - Plain Chart (A4).pdf`, `${human} - Extras (One Page, Quick Reference, OXS).zip`, `${human} - US Letter Charts.zip`];
const ZDATE = () => ({ date: new Date(Date.UTC(CFG.get().year, 0, 1)) }); // sabit tarih: aynı içerik → aynı ZIP

const statePath = (p) => path.join(P.productDir(p), '.build-state.json');
function loadState(p) { try { return JSON.parse(fs.readFileSync(statePath(p), 'utf8')); } catch (e) { return null; } }
function saveState(p, s) { s.updatedAt = P.now(); fs.writeFileSync(statePath(p), JSON.stringify(s, null, 1)); }
const hash = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);

/* Fiyat önerisi: ilmek sayısı ve renk sayısına göre basamaklı (pazar araştırmasıyla güncellenmelidir) */
function suggestPrice(st) {
  const t = CFG.get().pricing;
  let price = t.base;
  for (const [lim, add] of t.stitchSteps) if (st.stitches > lim) price = t.base + add;
  if (st.colorsUsed > t.manyColors) price += t.manyColorsAdd;
  return { usd: +price.toFixed(2), basis: `${st.stitches} ilmek, ${st.colorsUsed} renk · kural: sa.config.json > pricing`, note: 'Öneridir; yayımlamadan önce benzer ilanlarla karşılaştırın.' };
}

function optionsFor(p) {
  const c = CFG.get();
  const L = p.listing || {};
  return {
    lang: L.lang || c.lang, shop: c.shop, year: c.year || new Date().getFullYear(),
    title: p.name, keywords: L.keywords || c.defaultKeywords,
    origin: p.origin, aiUsed: !!L.aiUsed, aiDisclosure: L.aiDisclosure || '',
    pkTested: !!c.pkTested, simLabel: true, wm: false, crop: false, paper: 'a4',
  };
}

async function build(engine, code, o = {}) {
  const log = o.log || (() => {});
  const reg = P.loadRegistry();
  const p = P.getProduct(reg, code);
  const { json, model } = P.readMaster(p); // sağlama toplamı doğrulanır; bozuksa burada durur
  const opt = optionsFor(p);
  const optHash = hash({ opt, cfg: CFG.get().buildHash });
  let st = loadState(p);
  if (!st || st.checksum !== json.checksum || st.optHash !== optHash || o.force) {
    st = { code, checksum: json.checksum, optHash, startedAt: P.now(), steps: {}, outputs: {}, errors: [] };
  }
  const D = (k) => P.dirOf(p, k);
  const base = `${p.code}_${p.slug}`;
  const human = `${p.code} ${p.name}`;
  const W = (file, data) => P.safeWrite(p, file, data).file;

  await engine.call('options', opt);
  const loaded = await engine.call('load', json);
  if (loaded.checksum !== json.checksum) throw new Error('Tarayıcıya yüklenen veri ana veriyle aynı değil');

  const steps = o.only ? STEPS.filter((s) => o.only.includes(s)) : STEPS.filter((s) => !(o.skip || []).includes(s));
  let ran = false; // bu çalıştırmada bir adım yenilendiyse QC de yenilenir (eski rapor kalmasın)
  for (const step of steps) {
    if (st.steps[step] && st.steps[step].done && !(o.redo || []).includes(step) && !(step === 'qc' && ran)) { log(`✓ ${step} (önceden tamamlandı, atlandı)`); continue; }
    const t0 = Date.now();
    log(`▶ ${step}…`);
    try {
      await STEP[step]({ engine, p, json, model, opt, st, D, base, human, W, log, o, reg });
      st.steps[step] = { done: true, at: P.now(), sec: +((Date.now() - t0) / 1000).toFixed(1) };
      ran = true;
      saveState(p, st);
      log(`✓ ${step} (${st.steps[step].sec} sn)`);
    } catch (e) {
      st.steps[step] = { done: false, at: P.now(), error: e.message };
      st.errors.push({ step, at: P.now(), error: e.message, logs: e.browserLogs || [] });
      saveState(p, st);
      log(`✗ ${step}: ${e.message}`);
      if (step === 'qc' || o.stopOnError !== false) throw Object.assign(e, { step, state: st });
    }
  }
  // kayıt defteri
  const r2 = P.loadRegistry();
  const p2 = P.getProduct(r2, code);
  p2.lastBuild = { at: P.now(), checksum: json.checksum, steps: Object.fromEntries(Object.entries(st.steps).map(([k, v]) => [k, v.done])) };
  if (st.qc) {
    p2.qc = { result: st.qc.result, at: st.qc.at, counts: st.qc.counts, report: path.relative(P.ROOT, st.qc.md) };
    const map = { 'PASS': 'qc_passed', 'REVIEW REQUIRED': 'qc_review', 'FAIL': 'qc_failed' };
    if (!['approved', 'etsy_draft', 'published'].includes(p2.status) || st.qc.result === 'FAIL') P.setStatus(p2, map[st.qc.result], 'build', 'otomatik QC');
  } else if (p2.status === 'draft') P.setStatus(p2, 'built', 'build');
  P.saveRegistry(r2);
  return st;
}

const STEP = {
  async exports({ p, model, D, base, W, st, engine }) {
    const d = D('desen');
    const e = {};
    e.csv = W(path.join(d, `${base}_ilmekler.csv`), io.stitchesCsv(model));
    e.svg = W(path.join(d, `${base}_vektor.svg`), io.toSVG(model, 10));
    e.oxs = W(path.join(d, `${base}.oxs`), io.toOXS(model, { author: CFG.get().shop, copyright: `© ${CFG.get().year} ${CFG.get().shop}` }));
    e.png1 = W(path.join(d, `${base}_1px.png`), patternPng(model, 1, true));
    e.png10 = W(path.join(d, `${base}_10px.png`), patternPng(model, 10, true));
    // uygulamanın kendi çizim motoru (QC için)
    const f = await engine.call('flat', 10);
    e.flat = W(path.join(D('kalite'), `${base}_render-kontrol.png`), Buffer.from(f.b64, 'base64'));
    st.outputs.exports = e;
  },
  async pdfs({ engine, D, human, W, st }) {
    const out = [];
    const kinds = ['color', 'bw', 'onecolor', 'onebw', 'quick', 'pk'];
    const jobs = kinds.map((k) => [k, 'a4']).concat(LETTER_KINDS.map((k) => [k, 'letter']));
    for (const [kind, paper] of jobs) {
      const r = await engine.call('pdf', kind, { paper });
      const file = W(path.join(D('pdf'), `${human} - ${PDF_FILE[kind]} (${paper === 'a4' ? 'A4' : 'US Letter'}).pdf`), Buffer.from(r.b64, 'base64'));
      out.push({ kind, paper, file, pages: r.pages });
    }
    st.outputs.pdfs = out;
  },
  async render({ engine, D, base, W, st, o }) {
    const out = [];
    const sizes = o.render8k ? [['4K', 3840], ['8K', 7680]] : [['4K', 3840]];
    for (const [lbl, px] of sizes) {
      const a = await engine.call('render', { maxPx: px, style: 'real' });
      out.push(W(path.join(D('mockup'), `${base}_Render_${lbl}_Kumas.png`), Buffer.from(a.b64, 'base64')));
      const b = await engine.call('render', { maxPx: px, style: 'real', transparent: true });
      out.push(W(path.join(D('mockup'), `${base}_Render_${lbl}_Seffaf.png`), Buffer.from(b.b64, 'base64')));
    }
    st.outputs.renders = out;
  },
  async photos({ engine, D, base, W, st }) {
    const keys = (await engine.call('photoKeys')).map((x) => x.key);
    const out = [];
    let n = 0;
    for (const k of keys) {
      n++;
      const r = await engine.call('photo', k, { quality: 0.92 });
      out.push(W(path.join(D('gorsel'), `${base}_${String(n).padStart(2, '0')}_${PHOTO_FILE[k]}.jpg`), Buffer.from(r.b64, 'base64')));
    }
    st.outputs.photos = out;
    st.outputs.photoKeys = keys;
  },
  async mockups({ engine, D, base, W, st, log }) {
    const lib = CFG.mockupLibrary();
    const out = [];
    for (const t of lib.templates.filter((x) => x.enabled !== false)) {
      if (!fs.existsSync(t.path)) { log(`  ! mockup dosyası yok: ${t.path}`); out.push({ name: t.name, error: 'dosya yok' }); continue; }
      const r = await engine.call('mockup', fs.readFileSync(t.path).toString('base64'), path.basename(t.path), { settings: t.settings, name: t.name, maxPx: 3000 });
      const file = W(path.join(D('mockup'), `${base}_Mockup_${P.slug(t.name)}.jpg`), Buffer.from(r.b64, 'base64'));
      out.push({ name: t.name, type: t.type, file, unsupported: r.unsupported, warnings: r.warnings, smartObjects: r.smartObjects, license: t.license || '' });
      log(`  mockup: ${t.name}${r.unsupported.length ? ' (uyarı: ' + r.unsupported.join(', ') + ')' : ''}`);
    }
    if (!lib.templates.length) log('  (mockup kütüphanesi boş: mockup-library/library.json — yerleşik sahneler kullanılıyor)');
    st.outputs.mockups = out;
  },
  async video({ engine, D, base, W, st }) {
    // video, photos adımında üretilen sahne tuvallerini kullanır; devam eden işte yeniden üretilir
    const keys = ['closeup', 'cover', 'blackframe', 'woodframe', 'flatlay', 'tote', 'pdfpreview'];
    for (const k of keys) await engine.call('photo', k); // tuvalleri hazırla (aynı ana veri → aynı görüntü)
    const v = await engine.call('video', keys);
    st.outputs.video = W(path.join(D('video'), `${base}_Tanitim_Videosu.${v.name.split('.').pop()}`), Buffer.from(v.b64, 'base64'));
  },
  async listing({ engine, p, model, opt, D, base, W, st, human }) {
    const l = await engine.call('listing');
    const s = io.stats(model);
    const c = CFG.get();
    const photos = (st.outputs.photos || []).map((f) => path.basename(f));
    const mockups = (st.outputs.mockups || []).filter((m) => m.file).map((m) => path.basename(m.file));
    const order = [photos[0], photos[1], ...mockups, ...photos.slice(2)].filter(Boolean).slice(0, 20);
    const data = {
      code: p.code, name: p.name, lang: l.lang,
      title: l.title, tags: l.tags, description: l.description, alt: l.alt,
      price: suggestPrice(s),
      etsy: {
        type: 'download', who_made: c.etsy.whoMade, when_made: c.etsy.whenMade, is_supply: c.etsy.isSupply, taxonomy_id: c.etsy.taxonomyId, quantity: 999,
        materials: [], should_auto_renew: false,
      },
      disclosures: {
        origin: opt.origin, aiUsed: opt.aiUsed, aiDisclosure: opt.aiDisclosure,
        imagesAreSimulations: true, realStitchedPhoto: !!(p.approvals && p.approvals.photo),
        pkCompatibilityClaimed: !!opt.pkTested,
      },
      photoOrder: order,
      video: st.outputs.video ? path.basename(st.outputs.video) : null,
      digitalFiles: PKG_NAMES(human),
      stats: { width: s.width, height: s.height, stitches: s.stitches, colors: s.colorsUsed, dmc: model.palette.map((x) => x.code) },
    };
    st.outputs.listingJson = W(path.join(D('listing'), `${base}_listing.json`), JSON.stringify(data, null, 2));
    st.outputs.listingTxt = W(path.join(D('listing'), `${base}_listing.txt`), '﻿' + l.text.replace(/\r?\n/g, '\r\n') + `\r\nPRICE SUGGESTION: $${data.price.usd} (${data.price.basis})\r\n`);
  },
  async package({ p, D, human, W, st, engine, base }) {
    const pdfs = st.outputs.pdfs || [];
    const find = (k, paper = 'a4') => pdfs.find((x) => x.kind === k && x.paper === paper);
    const d = D('musteri');
    const out = [];
    const copy = (f, name) => out.push(W(path.join(d, name), fs.readFileSync(f.file)));
    copy(find('color'), `${human} - Color Chart (A4).pdf`);
    copy(find('bw'), `${human} - Black-White Chart (A4).pdf`);
    copy(find('pk'), `${human} - Plain Chart (A4).pdf`);
    const ex = new JSZip();
    for (const k of ['onecolor', 'onebw', 'quick']) ex.file(path.basename(find(k).file), fs.readFileSync(find(k).file), ZDATE());
    const e = st.outputs.exports;
    ex.file(path.basename(e.oxs), fs.readFileSync(e.oxs), ZDATE());
    ex.file(path.basename(e.png10).replace('_10px', '_chart-image'), fs.readFileSync(e.png10), ZDATE());
    ex.file(`${human} - README.txt`, readme(p, 'extras'), ZDATE());
    out.push(W(path.join(d, `${human} - Extras (One Page, Quick Reference, OXS).zip`), await ex.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })));
    const lt = new JSZip();
    for (const k of LETTER_KINDS) lt.file(path.basename(find(k, 'letter').file), fs.readFileSync(find(k, 'letter').file), ZDATE());
    lt.file(`${human} - README.txt`, readme(p, 'letter'), ZDATE());
    out.push(W(path.join(d, `${human} - US Letter Charts.zip`), await lt.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })));
    st.outputs.package = out;
    const names = out.map((f) => path.basename(f));
    if (JSON.stringify(names) !== JSON.stringify(PKG_NAMES(human))) throw new Error('Paket dosya adları listing.json ile uyuşmuyor');
  },
  async qc({ engine, p, json, model, opt, st, D, base, W, reg, log }) {
    // görsel kontrol sayfaları (insan onayı için)
    const qd = D('kalite');
    const prev = path.join(qd, 'pdf-onizleme');
    for (const f of (st.outputs.pdfs || []).filter((x) => x.paper === 'a4' || x.kind === 'color')) {
      W(path.join(prev, `${base}_${f.kind}_${f.paper}_sayfalar.jpg`), await pdfSheet(engine, f.file));
    }
    const imgs = [...(st.outputs.photos || []), ...(st.outputs.mockups || []).filter((m) => m.file).map((m) => m.file)];
    if (imgs.length) W(path.join(qd, `${base}_gorseller_kontakt.jpg`), await imageSheet(engine, imgs, `${p.code} ${p.name} · Etsy görselleri (dijital simülasyon)`));
    const r = await QC.runQc({ p, json, model, state: st, reg, engine, opt });
    const md = W(path.join(qd, `${base}_qc-rapor.md`), QC.toMarkdown(r));
    const js = W(path.join(qd, `${base}_qc-rapor.json`), JSON.stringify(r, null, 2));
    st.qc = { result: r.result, at: r.finished, counts: r.counts, md, json: js };
    log(`  QC: ${r.result} (PASS ${r.counts.PASS}, FAIL ${r.counts.FAIL}, REVIEW ${r.counts.REVIEW}, SKIP ${r.counts.SKIP})`);
    for (const c of r.checks.filter((x) => x.status === 'FAIL')) log(`    ✗ ${c.title}: ${c.detail}`);
  },
};

function readme(p, which) {
  const c = CFG.get();
  const L = which === 'letter'
    ? ['US Letter (8.5" × 11") versions of the charts.', 'Print at 100% / "Actual size" (do not "fit to page").']
    : ['Extras for your pattern:', '- One Page Color / Black-White: whole design on one page (for an overview).', '- Quick Reference: colour overview + key on one sheet.', '- .oxs: Open Cross Stitch file for cross stitch apps that can import OXS.', '- chart-image.png: 1 square = 10 px per stitch, transparent background.'];
  return '﻿' + [`${p.code} ${p.name} - ${c.shop}`, '', ...L, '', `© ${c.year} ${c.shop}. For personal use only. Do not share, resell or redistribute the files.`, 'Preview images in the listing are digital stitch simulations made from the chart.', ''].join('\r\n');
}

module.exports = { build, STEPS, loadState, statePath, suggestPrice, optionsFor };
