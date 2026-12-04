/* Ürün kayıt defteri, ürün klasörleri, güvenli yazma (üzerine yazma yok: eski sürüm 10_Yedekler'e taşınır). */
'use strict';
const fs = require('fs');
const path = require('path');
const io = require('../../stitchanatolia/js/pattern-io.js');

const ROOT = path.resolve(__dirname, '..', '..');
// SA_DATA_ROOT: testler için ayrı veri klasörü (ürünler + kayıt defteri)
const DATA = process.env.SA_DATA_ROOT ? path.resolve(process.env.SA_DATA_ROOT) : ROOT;
const PRODUCTS = path.join(DATA, 'products');
const REGISTRY = path.join(DATA, 'PRODUCT_REGISTRY.json');
const FOLDERS = ['01_Orijinal_Kaynak', '02_Desen_Verisi', '03_PDF_Dosyalari', '04_Mockuplar', '05_Etsy_Gorselleri', '06_Etsy_Listeleme', '07_Video', '08_Kalite_Kontrol', '09_Musteri_Indirme_Paketi', '10_Yedekler'];
const F = { orijinal: FOLDERS[0], desen: FOLDERS[1], pdf: FOLDERS[2], mockup: FOLDERS[3], gorsel: FOLDERS[4], listing: FOLDERS[5], video: FOLDERS[6], kalite: FOLDERS[7], musteri: FOLDERS[8], yedekler: FOLDERS[9] };
const STATUSES = ['draft', 'built', 'qc_failed', 'qc_review', 'qc_passed', 'approved', 'etsy_draft', 'published'];
const BAD_NAME = /\b(untitled|test|final\s*\d*|copy|kopya|yeni desen|new pattern|isimsiz|adsız)\b/i;
const CODE_RE = /^SA-\d{3}$/;
const TEST_RANGE = 900; // SA-900…SA-999: yalnızca deneme ürünleri (asla yayımlanmaz)

const now = () => new Date().toISOString();
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');

function loadRegistry() {
  if (!fs.existsSync(REGISTRY)) return { format: 'stitchanatolia.registry', version: 1, updatedAt: now(), products: [] };
  return JSON.parse(fs.readFileSync(REGISTRY, 'utf8'));
}
function saveRegistry(reg) {
  reg.updatedAt = now();
  const tmp = REGISTRY + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(reg, null, 2) + '\n');
  fs.renameSync(tmp, REGISTRY);
}
function getProduct(reg, code) {
  const p = reg.products.find((x) => x.code === code);
  if (!p) throw new Error(`Ürün bulunamadı: ${code}`);
  return p;
}
function nextCode(reg, test = false) {
  const nums = reg.products.map((p) => +p.code.slice(3)).filter((n) => (test ? n >= TEST_RANGE : n < TEST_RANGE));
  const n = nums.length ? Math.max(...nums) + 1 : test ? TEST_RANGE : 1;
  if (!test && n >= TEST_RANGE) throw new Error('Ürün kodu aralığı doldu');
  return 'SA-' + String(n).padStart(3, '0');
}
const productDir = (p) => path.join(PRODUCTS, p.folder);
const dirOf = (p, key) => path.join(productDir(p), F[key]);
const masterPath = (p) => path.join(dirOf(p, 'desen'), `${p.code}_${p.slug}.pattern.json`);

function readMaster(p) {
  const j = JSON.parse(fs.readFileSync(masterPath(p), 'utf8'));
  const m = io.fromMaster(j); // sağlama toplamı burada doğrulanır
  if (m.code !== p.code) throw new Error(`Ana verideki kod (${m.code}) kayıttaki kodla (${p.code}) uyuşmuyor`);
  return { json: j, model: m };
}

function validateName(name, origin) {
  if (!name || !name.trim()) throw new Error('Ürün adı boş olamaz');
  if (BAD_NAME.test(name)) throw new Error(`Ürün adı kurallara aykırı ("${name}"): Untitled/Test/Final2/Kopya gibi adlar kullanılamaz`);
  return name.trim();
}

/* Yeni ürün: master = stitchanatolia.pattern JSON (code alanı yazılır). */
function createProduct(reg, master, o = {}) {
  const origin = o.origin || (master.meta && master.meta.origin) || 'designer';
  const test = origin === 'test';
  const code = o.code || nextCode(reg, test);
  if (!CODE_RE.test(code)) throw new Error('Geçersiz ürün kodu: ' + code);
  if (reg.products.some((p) => p.code === code)) throw new Error(`${code} zaten kayıtlı (kodlar benzersizdir)`);
  if (test && +code.slice(3) < TEST_RANGE) throw new Error('Deneme ürünleri SA-900…SA-999 aralığında olmalı');
  const name = validateName(o.name || master.name, origin);
  const m = io.fromMaster(master);
  m.code = code; m.name = name;
  const j = io.toMaster(m, { meta: { ...(master.meta || {}), origin, locked: true, createdAt: master.meta && master.meta.createdAt || now() }, expected: master.expected || null });
  // beklenen değerler verilmemişse, oluşturma anındaki değerler kilitlenir (sonraki her derleme bunlarla karşılaştırılır)
  if (!j.expected) {
    const st = io.stats(m);
    j.expected = { width: st.width, height: st.height, stitches: st.stitches, empty: st.empty, colors: st.colorsUsed, perColor: st.perColorTotal, source: 'ürün oluşturulurken kilitlendi' };
  }
  const p = { code, name, slug: slug(name), origin, status: 'draft', createdAt: now(), updatedAt: now() };
  p.folder = `${code}_${p.slug}`;
  if (fs.existsSync(productDir(p))) throw new Error('Klasör zaten var: ' + productDir(p));
  for (const f of FOLDERS) { fs.mkdirSync(path.join(productDir(p), f), { recursive: true }); fs.writeFileSync(path.join(productDir(p), f, '.gitkeep'), ''); }
  fs.writeFileSync(masterPath(p), JSON.stringify(j, null, 1) + '\n');
  Object.assign(p, summary(m, j));
  p.publishable = origin === 'designer';
  p.approvals = {};
  p.history = [{ at: now(), event: 'created', by: o.by || 'cli' }];
  reg.products.push(p);
  reg.products.sort((a, b) => a.code.localeCompare(b.code));
  return p;
}
function summary(m, j) {
  const st = io.stats(m);
  return { checksum: j.checksum, width: st.width, height: st.height, stitches: st.stitches, colors: st.colorsUsed, dmc: m.palette.map((c) => c.code) };
}

/* Güvenli yazma: aynı içerik → dokunma; farklı içerik → eskisini 10_Yedekler/<zaman>/ altına taşı, sonra yaz. */
function safeWrite(p, file, data) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (fs.existsSync(file)) {
    const old = fs.readFileSync(file);
    if (old.equals(buf)) return { file, changed: false };
    const stamp = now().replace(/[:.]/g, '-');
    const bdir = path.join(dirOf(p, 'yedekler'), stamp, path.relative(productDir(p), path.dirname(file)));
    fs.mkdirSync(bdir, { recursive: true });
    fs.renameSync(file, path.join(bdir, path.basename(file)));
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return { file, changed: true, bytes: buf.length };
}

/* Ana veriyi bilinçli olarak güncelle (eski sürüm yedeklenir, beklenen değerler yeniden kilitlenir). */
function updateMaster(reg, p, newMaster, by = 'cli', reason = '') {
  const m = io.fromMaster(newMaster);
  if (m.code !== p.code) throw new Error('Kod değiştirilemez');
  const st = io.stats(m);
  const j = io.toMaster(m, { meta: { ...(newMaster.meta || {}), locked: true, updatedAt: now() }, expected: { width: st.width, height: st.height, stitches: st.stitches, empty: st.empty, colors: st.colorsUsed, perColor: st.perColorTotal, source: `güncellendi: ${reason || 'açıklama yok'}` } });
  safeWrite(p, masterPath(p), JSON.stringify(j, null, 1) + '\n');
  Object.assign(p, summary(m, j), { updatedAt: now(), status: 'draft', approvals: {} });
  p.history.push({ at: now(), event: 'master-updated', by, reason });
  return p;
}

function setStatus(p, status, by = 'cli', note = '') {
  if (!STATUSES.includes(status)) throw new Error('Geçersiz durum: ' + status);
  p.status = status; p.updatedAt = now();
  (p.history = p.history || []).push({ at: now(), event: 'status:' + status, by, note });
}

module.exports = { DATA, ROOT, PRODUCTS, REGISTRY, FOLDERS, F, STATUSES, TEST_RANGE, BAD_NAME, slug, now, loadRegistry, saveRegistry, getProduct, nextCode, productDir, dirOf, masterPath, readMaster, createProduct, updateMaster, safeWrite, setStatus, summary, validateName };
