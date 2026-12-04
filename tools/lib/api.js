/* Ortak API: CLI (sa.js) ve MCP sunucusu (mcp-server.js) aynı fonksiyonları kullanır.
   Her fonksiyon JSON'a çevrilebilir sonuç döndürür; hatada açıklayıcı Error fırlatır. */
'use strict';
const fs = require('fs');
const path = require('path');
const io = require('../../stitchanatolia/js/pattern-io.js');
const P = require('./products.js');
const B = require('./build.js');
const { Engine } = require('./engine.js');
const CFG = require('./config.js');

let engine = null;
const eng = () => (engine = engine || new Engine());
async function shutdown() { if (engine) await engine.stop(); engine = null; }

function list() {
  const reg = P.loadRegistry();
  return reg.products.map((p) => ({ code: p.code, name: p.name, status: p.status, origin: p.origin, publishable: p.publishable, size: `${p.width}×${p.height}`, stitches: p.stitches, colors: p.colors, qc: p.qc ? p.qc.result : null, etsy: p.etsy || null, folder: path.join('products', p.folder) }));
}

function status(code) {
  const reg = P.loadRegistry();
  const p = P.getProduct(reg, code);
  const st = B.loadState(p);
  return { product: p, build: st ? { steps: st.steps, errors: st.errors.slice(-5), updatedAt: st.updatedAt, qc: st.qc || null } : null, next: nextActions(p, st) };
}
function nextActions(p, st) {
  const a = [];
  if (!st || B.STEPS.some((s) => !(st.steps[s] && st.steps[s].done))) a.push(`sa build ${p.code}  (eksik adımlar: ${B.STEPS.filter((s) => !(st && st.steps[s] && st.steps[s].done)).join(', ')})`);
  if (st && st.qc && st.qc.result === 'FAIL') a.push(`QC FAIL: raporu inceleyin → ${path.relative(P.ROOT, st.qc.md)}`);
  if (p.origin !== 'designer') a.push('Deneme/AI kökenli ürün: yayımlanamaz');
  else {
    if (!p.approvals || !p.approvals.design) a.push(`Tasarımı inceleyip onaylayın: sa approve ${p.code} --design --by "<adınız>"`);
    if (!p.approvals || !p.approvals.photo) a.push(`İşlenmiş numunenin GERÇEK fotoğrafını ${P.F.mockup}/Gercek_Fotograf/ içine koyup: sa approve ${p.code} --photo --by "<adınız>"`);
  }
  return a;
}

/* Yeni ürün. src: .pattern.json | .oxs | uygulama proje dosyası (.stitchanatolia.json) */
function create(src, o = {}) {
  const raw = fs.readFileSync(src, 'utf8');
  let master;
  if (/\.oxs$/i.test(src)) master = io.toMaster(io.fromOXS(raw));
  else {
    const j = JSON.parse(raw);
    if (j.format === io.FORMAT) master = j;
    else if (j.app === 'StitchAnatolia') master = io.toMaster(projectToModel(j));
    else throw new Error('Tanınmayan dosya biçimi: ' + src);
  }
  if (o.name) master.name = o.name;
  master.meta = { ...(master.meta || {}), origin: o.origin || (master.meta && master.meta.origin) || 'designer', source: path.basename(src) };
  const reg = P.loadRegistry();
  const p = P.createProduct(reg, master, { origin: master.meta.origin, name: o.name, by: o.by });
  if (o.keywords || o.lang) p.listing = { ...(p.listing || {}), ...(o.keywords ? { keywords: o.keywords } : {}), ...(o.lang ? { lang: o.lang } : {}) };
  // kaynak dosyanın kopyası (değiştirilmeden) 01_Orijinal_Kaynak'a
  fs.copyFileSync(src, path.join(P.dirOf(p, 'orijinal'), `${p.code}_kaynak_${path.basename(src).replace(/[^\w.\-]+/g, '_')}`));
  P.saveRegistry(reg);
  return { code: p.code, name: p.name, folder: path.join('products', p.folder), checksum: p.checksum, size: `${p.width}×${p.height}`, stitches: p.stitches, colors: p.colors };
}
/* Uygulamanın RLE proje biçimi → model (core.js Pattern.fromJSON ile aynı kural) */
function projectToModel(o) {
  const m = io.emptyModel(o.w, o.h);
  m.name = o.name || ''; m.code = o.code || '';
  m.palette = (o.palette || []).map((c) => ({ code: String(c.code), name: c.name, hex: c.hex, symbol: c.symbol }));
  let i = 0;
  for (const tok of String(o.cells || '').split(',')) {
    if (!tok) continue;
    const [vk, n] = tok.split('x'); const [v, k] = vk.split(':').map(Number);
    for (let j = 0; j < +n && i < m.cells.length; j++, i++) { m.cells[i] = v; m.kind[i] = k || 0; }
  }
  m.back = (o.back || []).map((b) => ({ ...b })); m.knots = (o.knots || []).map((b) => ({ ...b }));
  const f = o.fabric || {};
  m.fabric = { count: f.count || 14, label: f.countLabel || `${f.count || 14} CT`, color: f.color || '#F3EEE2', strands: f.strands || 2 };
  return m;
}

/* Var olan bir ürün klasörünü kayıt defterine al (ör. SA-001) */
function adopt(folder, o = {}) {
  const dir = path.isAbsolute(folder) ? folder : path.join(P.PRODUCTS, folder);
  const name = path.basename(dir);
  const mm = /^(SA-\d{3})_(.+)$/.exec(name);
  if (!mm) throw new Error('Klasör adı SA-###_Ad biçiminde olmalı');
  const reg = P.loadRegistry();
  if (reg.products.some((p) => p.code === mm[1])) throw new Error(mm[1] + ' zaten kayıtlı');
  const p = { code: mm[1], slug: mm[2], folder: name, createdAt: P.now(), updatedAt: P.now(), status: 'draft', approvals: {}, history: [] };
  for (const f of P.FOLDERS) { fs.mkdirSync(path.join(dir, f), { recursive: true }); if (!fs.readdirSync(path.join(dir, f)).length) fs.writeFileSync(path.join(dir, f, '.gitkeep'), ''); }
  const { json, model } = P.readMaster(p);
  p.name = model.name; p.origin = (json.meta && json.meta.origin) || o.origin || 'designer';
  Object.assign(p, P.summary(model, json));
  p.publishable = p.origin === 'designer';
  p.history.push({ at: P.now(), event: 'adopted', by: o.by || 'cli' });
  reg.products.push(p); reg.products.sort((a, b) => a.code.localeCompare(b.code));
  P.saveRegistry(reg);
  return { code: p.code, name: p.name, checksum: p.checksum };
}

async function build(code, o = {}) {
  const st = await B.build(eng(), code, o);
  return { code, steps: st.steps, qc: st.qc || null, errors: st.errors.slice(-5) };
}
async function batch(codes, o = {}) {
  const out = [];
  for (const c of codes) {
    try { out.push({ code: c, ok: true, ...(await build(c, { ...o, stopOnError: true })) }); }
    catch (e) { out.push({ code: c, ok: false, step: e.step, error: e.message }); }
  }
  return out;
}
async function qc(code, o = {}) {
  const st = await B.build(eng(), code, { ...o, only: ['qc'], redo: ['qc'] }).catch(async (e) => { throw e; });
  return st.qc;
}

/* İnsan onayları. Bu fonksiyon bir insanın kararını KAYDEDER; yapay zekâ kendi başına çağırmamalıdır. */
function approve(code, o = {}) {
  if (!o.by) throw new Error('Onaylayan kişinin adı gerekli (--by)');
  const reg = P.loadRegistry();
  const p = P.getProduct(reg, code);
  p.approvals = p.approvals || {};
  if (o.design) {
    if (p.origin !== 'designer') throw new Error('Yalnızca tasarımcı kökenli ürünler onaylanabilir');
    p.approvals.design = { by: o.by, at: P.now(), checksum: p.checksum, note: o.note || '' };
  }
  if (o.photo) {
    const d = path.join(P.dirOf(p, 'mockup'), 'Gercek_Fotograf');
    const files = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /\.(jpe?g|png|webp|heic)$/i.test(f)) : [];
    if (!files.length) throw new Error(`Gerçek fotoğraf bulunamadı: ${path.relative(P.ROOT, d)} klasörüne işlenmiş numunenin fotoğrafını koyun`);
    p.approvals.photo = { by: o.by, at: P.now(), files, note: o.note || '' };
  }
  if (p.approvals.design && p.approvals.photo && p.qc && p.qc.result !== 'FAIL') P.setStatus(p, 'approved', o.by);
  P.saveRegistry(reg);
  return { code, approvals: p.approvals, status: p.status };
}

/* Tek biçimde dışa aktarım (QC'siz hızlı çıktı) */
function exportFormat(code, fmt, outFile) {
  const reg = P.loadRegistry();
  const p = P.getProduct(reg, code);
  const { model } = P.readMaster(p);
  const { patternPng } = require('./png.js');
  const data = { oxs: () => io.toOXS(model, { author: CFG.get().shop }), svg: () => io.toSVG(model, 10), csv: () => io.stitchesCsv(model), png: () => patternPng(model, 1, true), png10: () => patternPng(model, 10, true), json: () => JSON.stringify(io.toMaster(model), null, 1) }[fmt];
  if (!data) throw new Error('Biçim: oxs | svg | csv | png | png10 | json');
  const buf = data();
  if (outFile) { if (fs.existsSync(outFile)) throw new Error('Dosya zaten var (üzerine yazılmaz): ' + outFile); fs.writeFileSync(outFile, buf); return { file: outFile }; }
  return { content: Buffer.isBuffer(buf) ? buf.toString('base64') : buf, encoding: Buffer.isBuffer(buf) ? 'base64' : 'utf8' };
}

/* Tasarımcının yeni desenleri: <depo>/inbox/ (uygulamadan kaydedilen .stitchanatolia.json, .pattern.json veya .oxs) */
const INBOX = path.join(P.ROOT, 'inbox');
function inbox() {
  if (!fs.existsSync(INBOX)) return { dir: INBOX, files: [] };
  const files = fs.readdirSync(INBOX).filter((f) => /\.(pattern\.json|stitchanatolia\.json|oxs)$/i.test(f)).map((f) => {
    const full = path.join(INBOX, f);
    try {
      const raw = fs.readFileSync(full, 'utf8');
      const m = /\.oxs$/i.test(f) ? io.fromOXS(raw) : (() => { const j = JSON.parse(raw); return j.format === io.FORMAT ? io.fromMaster(j) : projectToModel(j); })();
      const st = io.stats(m);
      return { file: f, name: m.name, size: `${st.width}×${st.height}`, stitches: st.stitches, colors: st.colorsUsed, ok: true };
    } catch (e) { return { file: f, ok: false, error: e.message }; }
  });
  return { dir: INBOX, files };
}
/* inbox'taki bir tasarımdan ürün oluştur; kaynak dosya inbox/islendi/ altına taşınır */
function createFromInbox(file, o = {}) {
  const src = path.join(INBOX, path.basename(file));
  if (!fs.existsSync(src)) throw new Error('inbox dosyası yok: ' + file);
  const r = create(src, o);
  const done = path.join(INBOX, 'islendi');
  fs.mkdirSync(done, { recursive: true });
  fs.renameSync(src, path.join(done, `${r.code}_${path.basename(src)}`));
  return r;
}

function stats(code) {
  const reg = P.loadRegistry();
  const p = P.getProduct(reg, code);
  const { json, model } = P.readMaster(p);
  return { code, stats: io.stats(model), expected: json.expected, checksum: json.checksum, palette: model.palette };
}

module.exports = { inbox, createFromInbox, INBOX, list, status, create, adopt, build, batch, qc, approve, exportFormat, stats, shutdown, eng };
