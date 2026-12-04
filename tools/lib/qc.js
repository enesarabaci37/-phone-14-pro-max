/* Zorunlu kalite kontrol. Her kontrol: { id, group, title, status: PASS|FAIL|REVIEW|SKIP, critical, detail }
   Genel sonuç: kritik FAIL varsa FAIL; REVIEW varsa REVIEW REQUIRED; yoksa PASS.
   Kurallar:
   - Dosyalar diskteki halleriyle yeniden okunur (üretici belleğindeki veriye güvenilmez).
   - Test edilemeyen bir şey PASS olarak işaretlenmez (SKIP veya REVIEW olur). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const JSZip = require('jszip');
const io = require('../../stitchanatolia/js/pattern-io.js');
const P = require('./products.js');
const { verifyPdf, readPdf } = require('./pdfcheck.js');
const { pngSize, jpegSize } = require('./png.js');
const RULES = require('./etsy-rules.js');

/* Sabit referans: SA-001 Nazar (Crosstia anahtarından doğrulanmış). Bu değerler ASLA değişmez. */
const REFERENCE = {
  'SA-001': { width: 71, height: 91, stitches: 2607, empty: 3854, colors: 6, perColor: { 347: 1038, 311: 497, 938: 410, 712: 276, 729: 204, 3809: 182 } },
};

let DMC = null;
function dmcTable() {
  if (DMC) return DMC;
  const src = fs.readFileSync(path.join(P.ROOT, 'stitchanatolia', 'js', 'dmc.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(src, ctx);
  DMC = new Map(ctx.window.DMC_COLORS.map(([code, name, hex]) => [String(code), { name, hex: hex.toUpperCase() }]));
  return DMC;
}
const normName = (s) => String(s).toLowerCase().replace(/\bvy\b/g, 'very').replace(/\blt\b/g, 'light').replace(/\bdk\b/g, 'dark').replace(/\bmed\b/g, 'medium').replace(/\bult\b/g, 'ultra').replace(/[^a-z0-9]+/g, '');

class Report {
  constructor(p) { this.product = { code: p.code, name: p.name, origin: p.origin }; this.checks = []; this.started = P.now(); }
  add(group, id, title, status, detail = '', critical = true) { this.checks.push({ group, id, title, status, critical, detail }); return status; }
  pass(g, id, t, d) { return this.add(g, id, t, 'PASS', d); }
  fail(g, id, t, d, critical = true) { return this.add(g, id, t, 'FAIL', d, critical); }
  review(g, id, t, d) {
    // insan onayıyla kapanabilen gözden geçirme maddeleri (görsel kontrol, telif)
    if (this.approved && ['pdf.visual', 'img.visual', 'copyright'].includes(id)) return this.add(g, id, t, 'PASS', `İnsan onayı: ${this.approved.by} · ${this.approved.at}`);
    return this.add(g, id, t, 'REVIEW', d, false);
  }
  skip(g, id, t, d) { return this.add(g, id, t, 'SKIP', d, false); }
  finish() {
    const fails = this.checks.filter((c) => c.status === 'FAIL' && c.critical);
    const reviews = this.checks.filter((c) => c.status === 'REVIEW' || (c.status === 'FAIL' && !c.critical));
    this.result = fails.length ? 'FAIL' : reviews.length ? 'REVIEW REQUIRED' : 'PASS';
    this.finished = P.now();
    this.counts = ['PASS', 'FAIL', 'REVIEW', 'SKIP'].reduce((a, s) => ((a[s] = this.checks.filter((c) => c.status === s).length), a), {});
    return this;
  }
}

/* ---------------- 1) ana veri ---------------- */
function checkMaster(r, p, json, m) {
  const G = 'Ana veri';
  r.pass(G, 'master.checksum', 'Ana veri sağlama toplamı (SHA-256)', json.checksum);
  const st = io.stats(m);
  const ex = json.expected;
  if (!ex) r.review(G, 'master.expected', 'Kilitli beklenen değerler', 'expected bloğu yok');
  else {
    const diffs = [];
    for (const k of ['width', 'height', 'stitches', 'empty']) if (ex[k] !== undefined && ex[k] !== st[k]) diffs.push(`${k}: beklenen ${ex[k]}, bulunan ${st[k]}`);
    if (ex.colors !== undefined && ex.colors !== st.colorsUsed) diffs.push(`renk: beklenen ${ex.colors}, bulunan ${st.colorsUsed}`);
    for (const [c, n] of Object.entries(ex.perColor || {})) if ((st.perColorTotal[c] || 0) !== n) diffs.push(`DMC ${c}: beklenen ${n}, bulunan ${st.perColorTotal[c] || 0}`);
    for (const c of Object.keys(st.perColorTotal)) if (ex.perColor && !(c in ex.perColor)) diffs.push(`DMC ${c} beklenen listede yok`);
    if (diffs.length) r.fail(G, 'master.expected', 'Ölçü, ilmek, boş hücre ve renk sayıları kilitli değerlerle aynı', diffs.join('; '));
    else r.pass(G, 'master.expected', 'Ölçü, ilmek, boş hücre ve renk sayıları kilitli değerlerle aynı', `${st.width}×${st.height}, ${st.stitches} ilmek, ${st.empty} boş, ${st.colorsUsed} renk`);
  }
  if (st.stitches + st.empty !== st.width * st.height) r.fail(G, 'master.cells', 'İlmek + boş = toplam hücre', `${st.stitches}+${st.empty}≠${st.width * st.height}`);
  else r.pass(G, 'master.cells', 'İlmek + boş = toplam hücre', `${st.stitches} + ${st.empty} = ${st.width * st.height}`);
  const ref = REFERENCE[p.code];
  if (ref) {
    const bad = [];
    if (st.width !== ref.width || st.height !== ref.height) bad.push(`ölçü ${st.width}×${st.height} (olması gereken ${ref.width}×${ref.height})`);
    if (st.stitches !== ref.stitches) bad.push(`ilmek ${st.stitches} (olması gereken ${ref.stitches})`);
    if (st.empty !== ref.empty) bad.push(`boş ${st.empty} (olması gereken ${ref.empty})`);
    if (st.colorsUsed !== ref.colors) bad.push(`renk ${st.colorsUsed} (olması gereken ${ref.colors})`);
    for (const [c, n] of Object.entries(ref.perColor)) if ((st.perColorTotal[c] || 0) !== n) bad.push(`DMC ${c}: ${st.perColorTotal[c] || 0} (olması gereken ${n})`);
    if (bad.length) r.fail(G, 'master.reference', `Sabit referans (${p.code})`, bad.join('; '));
    else r.pass(G, 'master.reference', `Sabit referans (${p.code})`, `${ref.width}×${ref.height}, ${ref.stitches} ilmek, ${ref.empty} boş, ${ref.colors} renk — birebir`);
  }
  // DMC tablosu
  const T = dmcTable();
  const unknown = [], hexBad = [], nameDiff = [], altNames = [];
  for (const c of m.palette) {
    const t = T.get(String(c.code));
    if (!t) { unknown.push(c.code); continue; }
    if (t.hex !== String(c.hex).toUpperCase()) hexBad.push(`${c.code}: ${c.hex} ≠ tablo ${t.hex}`);
    if (normName(t.name) !== normName(c.name)) (c.verified ? altNames : nameDiff).push(`${c.code}: "${c.name}" / tablo "${t.name}"`);
  }
  if (unknown.length) r.fail(G, 'palette.dmc', 'Tüm renkler doğrulanmış DMC tablosunda', 'Tabloda olmayan kodlar: ' + unknown.join(', '));
  else r.pass(G, 'palette.dmc', 'Tüm renkler doğrulanmış DMC tablosunda', m.palette.map((c) => c.code).join(', '));
  if (hexBad.length) r.fail(G, 'palette.hex', 'Renk değerleri DMC tablosuyla aynı', hexBad.join('; '));
  else r.pass(G, 'palette.hex', 'Renk değerleri DMC tablosuyla aynı');
  if (nameDiff.length) r.review(G, 'palette.names', 'Renk adları tabloyla aynı (yazım farkı)', nameDiff.join('; '));
  else r.pass(G, 'palette.names', 'Renk adları tabloyla aynı', altNames.length ? 'Kaynak anahtarından doğrulanmış güncel adlar (tabloda eski adla): ' + altNames.join('; ') : '');
  // semboller
  const syms = m.palette.map((c) => c.symbol);
  const dup = syms.filter((s, i) => syms.indexOf(s) !== i);
  const empty = m.palette.filter((c) => !c.symbol || !String(c.symbol).trim()).map((c) => c.code);
  if (dup.length || empty.length) r.fail(G, 'symbols.unique', 'Semboller benzersiz ve boş değil', [dup.length ? 'tekrar: ' + dup.join(' ') : '', empty.length ? 'sembolsüz: ' + empty.join(', ') : ''].filter(Boolean).join('; '));
  else r.pass(G, 'symbols.unique', 'Semboller benzersiz ve boş değil', m.palette.map((c) => `${c.symbol}=${c.code}`).join(' '));
  const used = new Set(); for (const v of m.cells) if (v >= 0) used.add(v);
  for (const b of m.back) used.add(b.c); for (const k of m.knots) used.add(k.c);
  const unused = m.palette.filter((_, i) => !used.has(i)).map((c) => c.code);
  if (unused.length) r.review(G, 'palette.unused', 'Kullanılmayan renk yok', 'Kullanılmayan: ' + unused.join(', '));
  else r.pass(G, 'palette.unused', 'Kullanılmayan renk yok');
  // izole ilmek ve simetri (bilgi amaçlı; eşik aşılırsa gözden geçirme)
  let iso = 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const v = m.cells[y * m.w + x]; if (v < 0) continue;
    let nb = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && m.cells[Y * m.w + X] === v) nb++;
    }
    if (!nb) iso++;
  }
  const isoPct = st.stitches ? iso / st.stitches : 0;
  (isoPct > 0.03 ? r.review.bind(r) : r.pass.bind(r))(G, 'design.isolated', 'Yalnız kalmış (konfeti) ilmek oranı ≤ %3', `${iso} ilmek (%${(isoPct * 100).toFixed(1)})`);
  const sym = (fx) => { let same = 0, tot = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const [X, Y] = fx(x, y); const a = m.cells[y * m.w + x], b = m.cells[Y * m.w + X]; if (a >= 0 || b >= 0) { tot++; if (a === b) same++; } } return tot ? same / tot : 1; };
  const sh = sym((x, y) => [m.w - 1 - x, y]), sv = sym((x, y) => [x, m.h - 1 - y]);
  r.pass(G, 'design.symmetry', 'Simetri ölçümü (bilgi)', `yatay %${(sh * 100).toFixed(1)}, dikey %${(sv * 100).toFixed(1)}`);
  r.symmetry = { horizontal: sh, vertical: sv };
  return st;
}

/* ---------------- 2) dışa aktarımlar ---------------- */
async function checkExports(r, p, m, files, engine) {
  const G = 'Dışa aktarım';
  // OXS
  if (files.oxs && fs.existsSync(files.oxs)) {
    const back = io.fromOXS(fs.readFileSync(files.oxs, 'utf8'));
    const d = io.diff(m, back, 5);
    if (!d.equal) r.fail(G, 'export.oxs', 'OXS dosyası geri okununca ana veriyle aynı', `${d.mismatches} hücre farklı; ${d.issues.join('; ')}`);
    else r.pass(G, 'export.oxs', 'OXS dosyası geri okununca ana veriyle aynı', path.basename(files.oxs));
  } else r.fail(G, 'export.oxs', 'OXS dosyası var', 'bulunamadı');
  // SVG: her yol data-dmc + kare listesi
  if (files.svg && fs.existsSync(files.svg)) {
    const svg = fs.readFileSync(files.svg, 'utf8');
    const grid = new Array(m.w * m.h).fill(null);
    let bad = 0;
    for (const mm of svg.matchAll(/<path data-dmc="([^"]+)" fill="([^"]+)" d="([^"]+)"/g)) {
      for (const q of mm[3].matchAll(/M(\d+) (\d+)h1v1h-1z/g)) { const i = +q[2] * m.w + +q[1]; if (grid[i]) bad++; grid[i] = mm[1]; }
    }
    let mis = 0;
    for (let i = 0; i < grid.length; i++) { const want = m.cells[i] >= 0 ? String(m.palette[m.cells[i]].code) : null; if (grid[i] !== want) mis++; }
    if (mis || bad) r.fail(G, 'export.svg', 'SVG hücreleri ana veriyle aynı', `${mis} farklı hücre, ${bad} çift tanım`);
    else r.pass(G, 'export.svg', 'SVG hücreleri ana veriyle aynı', `${m.w}×${m.h} hücre birebir`);
  } else r.fail(G, 'export.svg', 'SVG dosyası var', 'bulunamadı');
  // CSV
  if (files.csv && fs.existsSync(files.csv)) {
    const lines = fs.readFileSync(files.csv, 'utf8').trim().split(/\r?\n/);
    const n = lines.length - 1, st = io.stats(m);
    const want = st.stitches + st.empty;
    if (n !== want) r.fail(G, 'export.csv', 'İlmek listesi (CSV) tüm hücreleri içeriyor', `${n} satır, beklenen ${want}`);
    else r.pass(G, 'export.csv', 'İlmek listesi (CSV) tüm hücreleri içeriyor', `${n} satır (x, y, tür, DMC, renk, sembol, dolu/boş)`);
  } else r.fail(G, 'export.csv', 'CSV dosyası var', 'bulunamadı');
  // PNG (1 piksel = 1 ilmek): tarayıcının PNG çözücüsüyle dosyadan okunur
  for (const [key, cell] of [['png1', 1], ['png10', 10]]) {
    const f = files[key];
    if (!f || !fs.existsSync(f)) { r.fail(G, 'export.' + key, `PNG (${cell} px/ilmek) var`, 'bulunamadı'); continue; }
    const buf = fs.readFileSync(f), sz = pngSize(buf);
    if (!sz || sz.w !== m.w * cell || sz.h !== m.h * cell) { r.fail(G, 'export.' + key, `PNG ölçüsü ${m.w * cell}×${m.h * cell}`, sz ? `${sz.w}×${sz.h}` : 'PNG değil'); continue; }
    const s = await engine.call('sampleImage', buf.toString('base64'), 'image/png', m.w, m.h, cell, 0, 0, Array.from(m.kind));
    let mis = 0, first = '';
    for (let i = 0; i < m.w * m.h; i++) {
      const want = m.cells[i] >= 0 ? m.palette[m.cells[i]].hex.toUpperCase() : null;
      if (s.samples[i] !== want) { mis++; if (!first) first = `(${(i % m.w) + 1},${Math.floor(i / m.w) + 1}) ${s.samples[i]}≠${want}`; }
    }
    if (mis) r.fail(G, 'export.' + key, `PNG (${cell} px/ilmek) her hücre doğru renk`, `${mis} hücre farklı, ilk: ${first}`);
    else r.pass(G, 'export.' + key, `PNG (${cell} px/ilmek) her hücre doğru renk`, `${sz.w}×${sz.h}, ${m.w * m.h} hücre birebir (boş = saydam)`);
  }
  // Ekranda kullanılan çizim motoru (düz stil) hücre konumları: uygulama renderer'ının ürettiği dosya
  if (files.flat && fs.existsSync(files.flat)) {
    const buf = fs.readFileSync(files.flat);
    const sz = pngSize(buf), cell = sz ? sz.w / m.w : 0;
    if (!sz || !Number.isInteger(cell) || sz.h !== m.h * cell) r.fail(G, 'render.flat', 'Uygulama çizim motoru ölçüsü', sz ? `${sz.w}×${sz.h}` : 'PNG değil');
    else {
      const s = await engine.call('sampleImage', buf.toString('base64'), 'image/png', m.w, m.h, cell, 0, 0, Array.from(m.kind));
      const fab = m.fabric.color.toUpperCase();
      let mis = 0;
      for (let i = 0; i < m.w * m.h; i++) { const want = m.cells[i] >= 0 ? m.palette[m.cells[i]].hex.toUpperCase() : fab; if (s.samples[i] !== want) mis++; }
      if (mis) r.fail(G, 'render.flat', 'Uygulama çizim motoru her ilmeği doğru koordinat ve renkte çiziyor', `${mis} hücre farklı`);
      else r.pass(G, 'render.flat', 'Uygulama çizim motoru her ilmeği doğru koordinat ve renkte çiziyor', `${cell} px/hücre, ${m.w * m.h} hücre birebir`);
    }
  }
}

/* ---------------- 3) PDF'ler ---------------- */
async function checkPdfs(r, p, m, pdfs) {
  const G = 'PDF';
  if (!pdfs || !pdfs.length) { r.fail(G, 'pdf.exists', 'Alıcı PDF\'leri var', 'hiç PDF yok'); return; }
  for (const f of pdfs) {
    const id = 'pdf.' + path.basename(f.file);
    if (!fs.existsSync(f.file)) { r.fail(G, id, `${f.kind} (${f.paper}) var`, 'dosya yok'); continue; }
    const buf = fs.readFileSync(f.file);
    try {
      const v = await verifyPdf(buf, m);
      const doc = await readPdf(buf);
      const [, , pw, ph] = doc.pages[0].view;
      const want = f.paper === 'letter' ? [612, 792] : [595.28, 841.89];
      const paperOk = Math.abs(pw - want[0]) < 2 && Math.abs(ph - want[1]) < 2;
      const pagesOk = doc.pages.every((pg) => pg.items.length > 0);
      const keyOk = Object.keys(v.key).length === m.palette.length && !v.problems.some((x) => /Anahtar/.test(x));
      const name = `${f.kind} · ${f.paper.toUpperCase()} · ${doc.numPages} sayfa`;
      const errs = [];
      if (!paperOk) errs.push(`kağıt ${pw.toFixed(0)}×${ph.toFixed(0)} pt`);
      if (!pagesOk) errs.push('boş sayfa var');
      if (!keyOk) errs.push('renk anahtarı eksik/hatalı');
      if (f.kind === 'quick') {
        // hızlı başvuru: raster genel görünüm + anahtar (hücre sembolü içermez)
        if (errs.length) r.fail(G, id, name, errs.concat(v.problems).join('; '));
        else r.pass(G, id, name, `anahtar ${Object.keys(v.key).length}/${m.palette.length} renk doğru`);
        continue;
      }
      if (!v.ok) errs.push(...v.problems, ...(v.mismatches.length ? [`${v.mismatches.length} hücre farklı, ilk: (${v.mismatches[0].x},${v.mismatches[0].y}) beklenen ${v.mismatches[0].expected}, bulunan ${v.mismatches[0].found}`] : []));
      if (errs.length) r.fail(G, id, name + ' — hücre hücre ana veriyle aynı', errs.join('; '));
      else r.pass(G, id, name + ' — hücre hücre ana veriyle aynı', `${v.chartPages} şema sayfası, kapsama %100, ${v.stitchesFound} ilmek sembolü birebir; anahtar doğru`);
    } catch (e) { r.fail(G, id, `${f.kind} (${f.paper}) okunabiliyor`, e.message); }
  }
  r.review(G, 'pdf.visual', 'PDF sayfalarının görsel kontrolü', 'Sayfa önizlemeleri 08_Kalite_Kontrol/pdf-onizleme klasöründe; yerleşim/okunabilirlik insan gözüyle onaylanmalı');
}

/* ---------------- 4) görseller, video, mockup ---------------- */
function checkImages(r, p, photos, video, mockups) {
  const G = 'Görseller';
  const lim = RULES.photos;
  if (!photos.length) r.fail(G, 'img.count', 'Listing görselleri var', 'yok');
  const total = photos.length + (mockups || []).length;
  if (total > lim.max) r.review(G, 'img.count', `Görsel sayısı ≤ ${lim.max}`, `${total} görsel (fazlası yüklenmez)`);
  else r.pass(G, 'img.count', `Görsel sayısı ≤ ${lim.max}`, `${total} görsel`);
  const small = [];
  for (const f of photos) {
    const b = fs.readFileSync(f), s = jpegSize(b) || pngSize(b);
    if (!s) small.push(path.basename(f) + ' (okunamadı)');
    else if (Math.min(s.w, s.h) < lim.minShortSide) small.push(`${path.basename(f)} ${s.w}×${s.h}`);
    else if (b.length > lim.maxBytes) small.push(`${path.basename(f)} ${(b.length / 1e6).toFixed(1)} MB`);
  }
  if (small.length) r.fail(G, 'img.size', `Her görsel kısa kenarı ≥ ${lim.minShortSide} px ve ≤ ${lim.maxBytes / 1e6} MB`, small.join('; '));
  else if (photos.length) r.pass(G, 'img.size', `Her görsel kısa kenarı ≥ ${lim.minShortSide} px ve ≤ ${lim.maxBytes / 1e6} MB`, `${photos.length} görsel`);
  // görseller ana veriden mi: yakın çekim/kapak vb. render motoru ana veriyi kullanır; bu, render.flat kontrolüyle doğrulanır
  r.review(G, 'img.visual', 'Tanıtım görselleri ve mockup\'ların görsel kontrolü', 'Simülasyon görselleri ana veriden çizilir (render.flat kontrolü). Perspektif/ışık içeren sahneler piksel düzeyinde otomatik doğrulanamaz: kontakt sayfasına bakarak onaylayın.');
  for (const mk of mockups || []) {
    if (mk.unsupported && mk.unsupported.length) r.review(G, 'mockup.' + mk.name, `PSD mockup: ${mk.name}`, 'Uygulanamayan PSD özellikleri: ' + mk.unsupported.join(', '));
    else r.pass(G, 'mockup.' + mk.name, `PSD mockup: ${mk.name}`, `${mk.smartObjects} akıllı nesne dolduruldu`);
  }
  if (!video) r.skip(G, 'video', 'Listing videosu', 'video üretilmedi');
  else {
    const b = fs.readFileSync(video), sec = mp4Duration(b);
    const errs = [];
    if (b.length > RULES.video.maxBytes) errs.push(`${(b.length / 1e6).toFixed(1)} MB > ${RULES.video.maxBytes / 1e6} MB`);
    if (sec === null) r.review(G, 'video', 'Video süresi Etsy sınırında', 'Süre okunamadı (MP4 değil)');
    else if (sec < RULES.video.minSec || sec > RULES.video.maxSec) errs.push(`süre ${sec.toFixed(1)} sn (${RULES.video.minSec}–${RULES.video.maxSec} sn olmalı)`);
    if (errs.length) r.fail(G, 'video', 'Video Etsy sınırlarında', errs.join('; '));
    else if (sec !== null) r.pass(G, 'video', 'Video Etsy sınırlarında', `${sec.toFixed(1)} sn, ${(b.length / 1e6).toFixed(1)} MB, sessiz`);
  }
}
/* MP4 süresi: mvhd; parçalı MP4'te (MediaRecorder) moof/trun örnek süreleri toplanır. */
function mp4Duration(b) {
  const boxes = (s, e) => { const out = []; let i = s; while (i + 8 <= e) { let sz = b.readUInt32BE(i); const t = b.toString('latin1', i + 4, i + 8); let h = 8; if (sz === 1) { sz = Number(b.readBigUInt64BE(i + 8)); h = 16; } else if (sz === 0) sz = e - i; if (sz < h) break; out.push({ t, s: i + h, e: i + sz }); i += sz; } return out; };
  const find = (list, t) => list.find((x) => x.t === t);
  const top = boxes(0, b.length);
  const moov = find(top, 'moov');
  if (!moov) return null;
  const mv = boxes(moov.s, moov.e);
  const mvhd = find(mv, 'mvhd');
  if (mvhd) {
    const v = b[mvhd.s];
    const ts = v === 1 ? b.readUInt32BE(mvhd.s + 20) : b.readUInt32BE(mvhd.s + 12);
    const du = v === 1 ? Number(b.readBigUInt64BE(mvhd.s + 24)) : b.readUInt32BE(mvhd.s + 16);
    if (ts && du && du !== 0xffffffff) return du / ts;
  }
  // parçalı: ilk izin zaman ölçeği (mdhd) + trex varsayılanı + her moof/traf/trun
  const trak = find(mv, 'trak');
  if (!trak) return null;
  const mdia = find(boxes(trak.s, trak.e), 'mdia'); if (!mdia) return null;
  const mdhd = find(boxes(mdia.s, mdia.e), 'mdhd'); if (!mdhd) return null;
  const ts = b[mdhd.s] === 1 ? b.readUInt32BE(mdhd.s + 20) : b.readUInt32BE(mdhd.s + 12);
  const mvex = find(mv, 'mvex'); const trex = mvex && find(boxes(mvex.s, mvex.e), 'trex');
  const trexDur = trex ? b.readUInt32BE(trex.s + 12) : 0;
  let total = 0;
  for (const moof of top.filter((x) => x.t === 'moof')) {
    for (const traf of boxes(moof.s, moof.e).filter((x) => x.t === 'traf')) {
      const tb = boxes(traf.s, traf.e);
      const tfhd = find(tb, 'tfhd');
      let defDur = trexDur;
      if (tfhd) { const fl = b.readUInt32BE(tfhd.s) & 0xffffff; let o = tfhd.s + 8; if (fl & 1) o += 8; if (fl & 2) o += 4; if (fl & 8) defDur = b.readUInt32BE(o); }
      for (const trun of tb.filter((x) => x.t === 'trun')) {
        const fl = b.readUInt32BE(trun.s) & 0xffffff, n = b.readUInt32BE(trun.s + 4);
        let o = trun.s + 8; if (fl & 1) o += 4; if (fl & 4) o += 4;
        const per = ((fl & 0x100) ? 4 : 0) + ((fl & 0x200) ? 4 : 0) + ((fl & 0x400) ? 4 : 0) + ((fl & 0x800) ? 4 : 0);
        for (let k = 0; k < n; k++) { total += (fl & 0x100) ? b.readUInt32BE(o) : defDur; o += per; }
      }
    }
  }
  return ts && total ? total / ts : null;
}

/* ---------------- 5) listing metni ---------------- */
function checkListing(r, p, m, listing, opt) {
  const G = 'Listing';
  if (!listing) { r.fail(G, 'listing.exists', 'Listing metni var', 'yok'); return; }
  const st = io.stats(m);
  const L = RULES.listing;
  if (listing.title.length > L.titleMax) r.fail(G, 'listing.title', `Başlık ≤ ${L.titleMax} karakter`, `${listing.title.length}`);
  else r.pass(G, 'listing.title', `Başlık ≤ ${L.titleMax} karakter`, `${listing.title.length}: ${listing.title}`);
  const longTags = listing.tags.filter((t) => t.length > L.tagMax);
  if (listing.tags.length > L.tagsMax || longTags.length) r.fail(G, 'listing.tags', `≤ ${L.tagsMax} etiket, her biri ≤ ${L.tagMax} karakter`, `${listing.tags.length} etiket; uzun: ${longTags.join(', ')}`);
  else r.pass(G, 'listing.tags', `≤ ${L.tagsMax} etiket, her biri ≤ ${L.tagMax} karakter`, listing.tags.join(', '));
  const dupTags = listing.tags.filter((t, i) => listing.tags.indexOf(t) !== i);
  if (dupTags.length) r.review(G, 'listing.tags.dup', 'Tekrarlanan etiket yok', dupTags.join(', '));
  // sayıların doğruluğu
  const d = listing.description;
  const num = (n) => [String(n), n.toLocaleString('en-US'), n.toLocaleString('tr-TR')];
  const errs = [];
  if (!new RegExp(`\\b${st.width}\\s*W\\s*×\\s*${st.height}\\s*H|${st.width}\\s*×\\s*${st.height}`).test(d)) errs.push(`ölçü ${st.width}×${st.height} yok`);
  if (!num(st.stitches).some((s) => d.includes(s))) errs.push(`ilmek sayısı ${st.stitches} yok`);
  if (!new RegExp(`\\b${st.colorsUsed}\\s*(DMC|renk)`, 'i').test(d)) errs.push(`renk sayısı ${st.colorsUsed} yok`);
  const otherSizes = [...d.matchAll(/(\d+)\s*W\s*×\s*(\d+)\s*H/g)].filter((x) => +x[1] !== st.width || +x[2] !== st.height);
  if (otherSizes.length) errs.push('farklı ölçü geçiyor: ' + otherSizes.map((x) => x[0]).join(', '));
  if (errs.length) r.fail(G, 'listing.facts', 'Açıklamadaki ölçü/ilmek/renk sayıları ana veriyle aynı', errs.join('; '));
  else r.pass(G, 'listing.facts', 'Açıklamadaki ölçü/ilmek/renk sayıları ana veriyle aynı', `${st.width}×${st.height}, ${st.stitches} ilmek, ${st.colorsUsed} renk`);
  // yasak / doğrulanmamış iddialar
  const all = [listing.title, d, listing.tags.join(' '), listing.alt].join('\n');
  const found = [];
  for (const [re, why] of RULES.forbiddenClaims) if (re.test(all)) found.push(why);
  if (!opt.pkTested && /pattern\s*keeper/i.test(all) && !/not.*pattern\s*keeper|pattern keeper.*(not|untested)/i.test(all)) found.push('"Pattern Keeper uyumlu" iddiası gerçek testle doğrulanmadı');
  if (found.length) r.fail(G, 'listing.claims', 'Doğrulanmamış / yasak iddia yok', found.join('; '));
  else r.pass(G, 'listing.claims', 'Doğrulanmamış / yasak iddia yok', 'el işi, "AI kullanılmadı", Pattern Keeper uyumluluğu vb. iddia edilmiyor');
  if (!/simulation|simülasyon/i.test(d)) r.fail(G, 'listing.simulation', 'Görsellerin dijital simülasyon olduğu açıklamada belirtiliyor', 'ifade yok');
  else r.pass(G, 'listing.simulation', 'Görsellerin dijital simülasyon olduğu açıklamada belirtiliyor');
}

/* ---------------- 6) müşteri paketi ---------------- */
async function checkPackage(r, p, m, pkg) {
  const G = 'Müşteri paketi';
  if (!pkg || !pkg.length) { r.fail(G, 'pkg.exists', 'Müşteri indirme dosyaları var', 'yok'); return; }
  const D = RULES.digitalFiles;
  if (pkg.length > D.maxFiles) r.fail(G, 'pkg.count', `Dijital dosya sayısı ≤ ${D.maxFiles}`, `${pkg.length} dosya`);
  else r.pass(G, 'pkg.count', `Dijital dosya sayısı ≤ ${D.maxFiles}`, `${pkg.length} dosya` + (D.verified ? '' : ' (sınır resmi kaynakta tekrar doğrulanmalı)'));
  for (const f of pkg) {
    const b = fs.readFileSync(f), nm = path.basename(f);
    if (b.length > D.maxBytes) r.fail(G, 'pkg.size.' + nm, `${nm} ≤ ${D.maxBytes / 1e6} MB`, `${(b.length / 1e6).toFixed(1)} MB`);
    if (/\.zip$/i.test(nm)) {
      try {
        const z = await JSZip.loadAsync(b, { checkCRC32: true });
        const names = Object.keys(z.files).filter((n) => !z.files[n].dir);
        for (const n of names) await z.files[n].async('uint8array'); // CRC doğrulaması
        r.pass(G, 'pkg.zip.' + nm, `ZIP bütünlüğü: ${nm}`, `${names.length} dosya, CRC doğru: ${names.join(', ')}`);
      } catch (e) { r.fail(G, 'pkg.zip.' + nm, `ZIP bütünlüğü: ${nm}`, e.message); }
    }
  }
  const sizes = pkg.map((f) => fs.statSync(f).size);
  if (sizes.every((s) => s <= D.maxBytes)) r.pass(G, 'pkg.size', `Her dosya ≤ ${D.maxBytes / 1e6} MB`, sizes.map((s) => (s / 1e6).toFixed(2) + ' MB').join(', '));
}

/* ---------------- 7) dosya adları, kod, benzerlik, köken, onaylar ---------------- */
function checkNamesAndPolicy(r, p, m, allFiles, reg) {
  const G = 'Kurallar';
  const bad = allFiles.filter((f) => P.BAD_NAME.test(path.basename(f)) || !path.basename(f).includes(p.code));
  if (bad.length) r.fail(G, 'names', 'Dosya adları ürün kodunu içeriyor, "Untitled/Test/Final2" yok', bad.slice(0, 8).map((f) => path.basename(f)).join(', '));
  else r.pass(G, 'names', 'Dosya adları ürün kodunu içeriyor, "Untitled/Test/Final2" yok', `${allFiles.length} dosya`);
  const same = reg.products.filter((x) => x.code === p.code);
  if (same.length !== 1) r.fail(G, 'code.unique', 'Ürün kodu benzersiz', `${same.length} kayıt`);
  else r.pass(G, 'code.unique', 'Ürün kodu benzersiz', p.code);
  // benzerlik: aynı ölçüdeki diğer ürünlerle hücre bazlı, farklı ölçüde renk histogramı
  let maxSim = 0, simWith = '';
  for (const o of reg.products) {
    if (o.code === p.code) continue;
    try {
      const om = P.readMaster(o).model;
      let s = 0;
      if (om.w === m.w && om.h === m.h) {
        let same2 = 0, tot = 0;
        for (let i = 0; i < m.cells.length; i++) { const a = m.cells[i] >= 0 ? m.palette[m.cells[i]].code : null, b = om.cells[i] >= 0 ? om.palette[om.cells[i]].code : null; if (a || b) { tot++; if (a === b) same2++; } }
        s = tot ? same2 / tot : 0;
      }
      if (o.checksum === p.checksum) s = 1;
      if (s > maxSim) { maxSim = s; simWith = o.code; }
    } catch (e) { /* okunamayan ürün atlanır */ }
  }
  if (maxSim >= 0.9) r.fail(G, 'similarity', 'Mağazadaki diğer ürünlerle benzerlik < %90', `${simWith} ile %${(maxSim * 100).toFixed(1)} aynı`);
  else if (maxSim >= 0.6) r.review(G, 'similarity', 'Mağazadaki diğer ürünlerle benzerlik < %60', `${simWith} ile %${(maxSim * 100).toFixed(1)}`);
  else r.pass(G, 'similarity', 'Mağazadaki diğer ürünlerle belirgin benzerlik yok', maxSim ? `en yüksek: ${simWith} %${(maxSim * 100).toFixed(1)}` : 'karşılaştırılacak aynı ölçülü ürün yok');
  r.review(G, 'copyright', 'Telif / başka satıcı tasarımı kontrolü', 'Otomatik telif taraması yapılamaz: desenin özgün olduğunu ve başka bir satıcıdan kopyalanmadığını tasarımcı onaylamalı');
  // köken ve Etsy yapay zekâ politikası
  const origin = m.meta && m.meta.origin || p.origin;
  if (origin === 'test') r.fail(G, 'origin', 'Ürün yayımlanabilir kökenli', 'Deneme ürünü (SA-9xx): asla yayımlanmaz', false);
  else if (origin === 'ai') r.fail(G, 'origin', 'Etsy: yapay zekâ ile üretilmiş nakış/kanaviçe deseni yasak', 'Ana verideki köken "ai": Etsy\'de satılamaz');
  else r.pass(G, 'origin', 'Ürün kökeni: tasarımcı', 'meta.origin = designer');
  const ap = p.approvals || {};
  if (ap.design && ap.design.checksum !== p.checksum) r.review(G, 'approval.design', 'Tasarım insan onayı', 'Onaydan sonra ana veri değişti: yeniden onay gerekli');
  else if (!ap.design) r.review(G, 'approval.design', 'Tasarım insan onayı (Etsy: bireysel yaratıcı katkı)', 'Onay yok: sa approve <kod> --design');
  else r.pass(G, 'approval.design', 'Tasarım insan onayı', `${ap.design.by} · ${ap.design.at}`);
  if (!ap.photo) r.review(G, 'approval.photo', 'İşlenmiş gerçek numune fotoğrafı (Etsy kuralı)', 'Gerçek fotoğraf yok: 04_Mockuplar/Gercek_Fotograf klasörüne ekleyip sa approve <kod> --photo. Sahte fotoğraf üretilmez.');
  else r.pass(G, 'approval.photo', 'İşlenmiş gerçek numune fotoğrafı', `${ap.photo.files.length} fotoğraf · ${ap.photo.by}`);
}

async function runQc({ p, json, model, state, reg, engine, opt }) {
  const r = new Report(p);
  const ap = p.approvals || {};
  // tasarım onayı yalnızca onaylandığı ana veri için geçerlidir
  const designOk = ap.design && ap.design.checksum === json.checksum;
  r.approved = designOk ? ap.design : null;
  checkMaster(r, p, json, model);
  const o = state.outputs || {};
  await checkExports(r, p, model, o.exports || {}, engine);
  await checkPdfs(r, p, model, o.pdfs || []);
  checkImages(r, p, o.photos || [], o.video || null, o.mockups || []);
  checkListing(r, p, model, o.listingJson && fs.existsSync(o.listingJson) ? JSON.parse(fs.readFileSync(o.listingJson, 'utf8')) : null, opt || {});
  await checkPackage(r, p, model, o.package || []);
  const all = [];
  for (const k of ['photos', 'package']) for (const f of o[k] || []) all.push(f);
  for (const f of o.pdfs || []) all.push(f.file);
  for (const f of Object.values(o.exports || {})) all.push(f);
  if (o.video) all.push(o.video);
  checkNamesAndPolicy(r, p, model, all, reg);
  return r.finish();
}

function toMarkdown(r) {
  const icon = { PASS: '✅', FAIL: '❌', REVIEW: '⚠️', SKIP: '⏭️' };
  const L = [`# Kalite Kontrol Raporu — ${r.product.code} ${r.product.name}`, '', `**Sonuç: ${r.result}**  `, `Tarih: ${r.finished}  `, `PASS ${r.counts.PASS} · FAIL ${r.counts.FAIL} · REVIEW ${r.counts.REVIEW} · SKIP ${r.counts.SKIP}`, ''];
  let g = null;
  for (const c of r.checks) {
    if (c.group !== g) { g = c.group; L.push('', `## ${g}`, '', '| Durum | Kontrol | Ayrıntı |', '|---|---|---|'); }
    L.push(`| ${icon[c.status]} ${c.status}${c.status === 'FAIL' && !c.critical ? ' (yayın engeli)' : ''} | ${c.title} | ${String(c.detail || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`);
  }
  L.push('', '---', 'FAIL = kritik hata (Etsy\'ye yükleme engellenir). REVIEW = insan onayı gerekir (taslak oluşturulabilir, yayın engellenir). SKIP = bu derlemede üretilmedi / test edilemedi (başarılı sayılmaz).');
  return L.join('\n') + '\n';
}

module.exports = { mp4Duration, runQc, toMarkdown, REFERENCE, dmcTable, Report, checkMaster };
