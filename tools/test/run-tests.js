/* Otomatik testler (birim + entegrasyon + regresyon). Çalıştırma: cd tools && npm test
   Testler ayrı bir veri klasöründe (tools/test/.tmp) çalışır; gerçek ürünlere dokunmaz.
   SA-001 Nazar sabit referanstır: ölçü/ilmek/renk değerleri değişirse test FAIL verir. */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const TMP = path.join(__dirname, '.tmp');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
process.env.SA_DATA_ROOT = TMP;

const io = require('../../stitchanatolia/js/pattern-io.js');
const P = require('../lib/products.js');
const { verifyPdf } = require('../lib/pdfcheck.js');
const { patternPng } = require('../lib/png.js');
const QC = require('../lib/qc.js');
const B = require('../lib/build.js');
const { Engine } = require('../lib/engine.js');

const SA001 = path.join(__dirname, '..', '..', 'products', 'SA-001_Nazar', '02_Desen_Verisi', 'SA-001_Nazar.pattern.json');
let pass = 0, fail = 0;
// SA-001 neredeyse 180° simetrik: "farklı desen" için 7 hücre kaydırılmış kopya kullanılır
const shifted = (j) => { const x = io.fromMaster(j); const c = Int16Array.from(x.cells); for (let i = 0; i < c.length; i++) x.cells[i] = c[(i + 7) % c.length]; return x; };
const results = [];
async function t(name, fn) {
  try { await fn(); pass++; results.push(['PASS', name]); console.log('  ✓', name); }
  catch (e) { fail++; results.push(['FAIL', name, e.message]); console.log('  ✗', name, '\n     ', e.message); }
}
const eq = (a, b, m = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m} beklenen ${JSON.stringify(b)}, bulunan ${JSON.stringify(a)}`); };
const ok = (c, m) => { if (!c) throw new Error(m || 'koşul sağlanmadı'); };
const throws = (fn, re) => { try { fn(); } catch (e) { if (re && !re.test(e.message)) throw new Error('beklenmeyen hata: ' + e.message); return; } throw new Error('hata bekleniyordu'); };

(async () => {
  const j = JSON.parse(fs.readFileSync(SA001, 'utf8'));
  const m = io.fromMaster(j);
  const engine = new Engine();

  console.log('\nAna veri (birim)');
  await t('SA-001 sabit referans: 71×91, 2607 ilmek, 3854 boş, 6 renk', () => {
    const s = io.stats(m);
    eq([s.width, s.height, s.stitches, s.empty, s.colorsUsed], [71, 91, 2607, 3854, 6]);
    eq(s.perColorTotal, { 311: 497, 347: 1038, 712: 276, 729: 204, 938: 410, 3809: 182 });
  });
  await t('SA-001 asla 81×101 değil', () => ok(!(m.w === 81 && m.h === 101)));
  await t('Ana veri gidiş-dönüş birebir (toMaster → fromMaster)', () => { const back = io.fromMaster(io.toMaster(m)); eq(io.diff(m, back).equal, true); eq(io.checksum(back), j.checksum); });
  await t('Tek hücre değişince sağlama toplamı hatası', () => {
    const k = JSON.parse(JSON.stringify(j));
    k.grid[10] = (k.grid[10][0] === '.' ? '0' : '.') + k.grid[10].slice(1);
    throws(() => io.fromMaster(k), /sağlama|checksum/i);
  });
  await t('Yanlış ölçü reddedilir', () => { const k = JSON.parse(JSON.stringify(j)); k.width = 81; throws(() => io.fromMaster(k)); });
  await t('SHA-256 bilinen değer', () => eq(io.sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
  await t('OXS gidiş-dönüş birebir', () => eq(io.diff(m, io.fromOXS(io.toOXS(m))).equal, true));
  await t('Yarım/¾ ilmek, kenar ilmeği ve düğüm OXS ile korunur', () => {
    const x = io.emptyModel(6, 4);
    x.palette = [{ code: '310', name: 'Black', hex: '#000000', symbol: '■' }, { code: '321', name: 'Red', hex: '#C72B3B', symbol: '▲' }];
    x.cells[0] = 0; x.cells[1] = 1; x.kind[1] = 1; x.cells[2] = 1; x.kind[2] = 2; x.cells[3] = 0; x.kind[3] = 3;
    x.back = [{ x1: 0, y1: 0, x2: 3, y2: 2, c: 0 }]; x.knots = [{ x: 4, y: 3, c: 1 }];
    eq(io.diff(x, io.fromOXS(io.toOXS(x))), { equal: true, mismatches: 0, issues: [] });
    eq(io.diff(x, io.fromMaster(io.toMaster(x))), { equal: true, mismatches: 0, issues: [] });
  });
  await t('PNG 1 px/ilmek: her piksel ana veriyle aynı', () => {
    const buf = patternPng(m, 1, true);
    const idat = []; let i = 8;
    while (i < buf.length) { const n = buf.readUInt32BE(i), ty = buf.toString('ascii', i + 4, i + 8); if (ty === 'IDAT') idat.push(buf.slice(i + 8, i + 8 + n)); i += 12 + n; }
    const raw = zlib.inflateSync(Buffer.concat(idat));
    let bad = 0;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = y * (m.w * 4 + 1) + 1 + x * 4, v = m.cells[y * m.w + x];
      const hex = '#' + [raw[o], raw[o + 1], raw[o + 2]].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();
      if (v < 0 ? raw[o + 3] !== 0 : hex !== m.palette[v].hex.toUpperCase()) bad++;
    }
    eq(bad, 0, 'farklı piksel');
  });

  console.log('\nKayıt defteri ve klasörler');
  const reg = P.loadRegistry();
  await t('Yasak ürün adları reddedilir (Untitled/Test/Final2/Kopya)', () => {
    for (const n of ['Untitled', 'Test Kilim', 'Nazar Final2', 'Kilim Kopya']) throws(() => P.createProduct(reg, { ...j, name: n }, { name: n }), /kurallara aykırı/);
  });
  let pd;
  await t('Deneme ürünü SA-900 aralığında oluşur, 10 klasör açılır', () => {
    pd = P.createProduct(reg, { ...j, meta: { origin: 'test' } }, { name: 'Deneme Nazar', origin: 'test' });
    eq(pd.code, 'SA-900'); eq(pd.publishable, false);
    for (const f of P.FOLDERS) ok(fs.existsSync(path.join(P.productDir(pd), f)), f);
    P.saveRegistry(reg);
  });
  await t('Aynı kod ikinci kez oluşturulamaz', () => throws(() => P.createProduct(reg, j, { code: 'SA-900', origin: 'test', name: 'Deneme Iki' }), /zaten/));
  await t('Güvenli yazma: değişen dosyanın eskisi 10_Yedekler\'e taşınır', () => {
    const f = path.join(P.dirOf(pd, 'listing'), 'SA-900_x.txt');
    P.safeWrite(pd, f, 'bir'); P.safeWrite(pd, f, 'bir'); P.safeWrite(pd, f, 'iki');
    eq(fs.readFileSync(f, 'utf8'), 'iki');
    const backups = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : backups.push(path.join(d, e.name)); })(P.dirOf(pd, 'yedekler'));
    const b = backups.filter((x) => x.endsWith('SA-900_x.txt'));
    eq(b.length, 1); eq(fs.readFileSync(b[0], 'utf8'), 'bir');
    fs.unlinkSync(f);
  });

  console.log('\nPDF geri okuma (entegrasyon, tarayıcı)');
  await engine.call('options', { lang: 'en', shop: 'StitchAnatolia', origin: 'designer', pkTested: false });
  await engine.call('load', j);
  const pdfs = {};
  for (const [k, paper] of [['color', 'a4'], ['bw', 'letter'], ['pk', 'a4'], ['onecolor', 'a4']]) pdfs[k] = Buffer.from((await engine.call('pdf', k, { paper })).b64, 'base64');
  for (const k of Object.keys(pdfs)) {
    await t(`PDF ${k}: 2607 ilmek hücre hücre ana veriyle aynı`, async () => {
      const v = await verifyPdf(pdfs[k], m);
      ok(v.ok, JSON.stringify({ problems: v.problems, mis: v.mismatches.slice(0, 3) }));
      eq(v.stitchesFound, 2607); eq(v.coverage, 1);
    });
  }
  await t('NEGATİF: ana veride tek hücre farklıysa PDF karşılaştırması o hücreyi bulur', async () => {
    const m2 = io.fromMaster(j);
    const i = 45 * m2.w + 35; // (36,46)
    m2.cells[i] = m2.cells[i] === 0 ? 1 : 0;
    const v = await verifyPdf(pdfs.color, m2);
    ok(!v.ok); eq(v.mismatches.length, 1); eq([v.mismatches[0].x, v.mismatches[0].y], [36, 46]);
  });
  await t('NEGATİF: anahtarda sembol-renk eşlemesi değişirse yakalanır', async () => {
    const m2 = io.fromMaster(j);
    [m2.palette[0].code, m2.palette[1].code] = [m2.palette[1].code, m2.palette[0].code];
    const v = await verifyPdf(pdfs.color, m2);
    ok(v.problems.some((x) => /Anahtar hatalı/.test(x)), v.problems.join('; '));
  });
  await t('NEGATİF: farklı bir desenin PDF\'i reddedilir', async () => {
    const m2 = shifted(j);
    const v = await verifyPdf(pdfs.color, m2);
    ok(!v.ok && v.mismatches.length > 100);
  });
  await t('Aynı ana veri → bayt bayt aynı PDF', async () => {
    const again = Buffer.from((await engine.call('pdf', 'color', { paper: 'a4' })).b64, 'base64');
    ok(again.equals(pdfs.color));
  });
  await t('Uygulama çizim motoru (düz stil) her hücreyi doğru renkte çiziyor', async () => {
    const f = await engine.call('flat', 6);
    const s = await engine.call('sampleImage', f.b64, 'image/png', m.w, m.h, 6, 0, 0, Array.from(m.kind));
    let bad = 0;
    for (let i = 0; i < m.w * m.h; i++) { const want = m.cells[i] >= 0 ? m.palette[m.cells[i]].hex.toUpperCase() : m.fabric.color.toUpperCase(); if (s.samples[i] !== want) bad++; }
    eq(bad, 0, 'farklı hücre');
  });

  console.log('\nListing ve kurallar');
  await t('Listing: başlık ≤140, 13 etiket ≤20, sayılar doğru, yasak iddia yok', async () => {
    const l = await engine.call('listing');
    const r = new QC.Report({ code: 'SA-001', name: 'Nazar' });
    require('../lib/qc.js'); // checkListing iç fonksiyon: runQc ile dolaylı test edilir
    ok(l.title.length <= 140); ok(l.tags.length <= 13); ok(l.tags.every((x) => x.length <= 20));
    ok(/71 W × 91 H/.test(l.description)); ok(/2,607/.test(l.description)); ok(/6 DMC/.test(l.description));
    ok(!/hand[\s-]?stitched|human[\s-]?made|no ai used/i.test(l.text));
    ok(!/pattern keeper/i.test(l.title + l.tags.join(' ')), 'PK iddiası başlık/etikette olmamalı');
    ok(/simulation/i.test(l.description));
  });
  await t('Türkçe listing de yasak iddia içermiyor', async () => {
    await engine.call('options', { lang: 'tr' });
    const l = await engine.call('listing');
    ok(!/el işlemesi|yapay zek[aâ] kullanılmadı/i.test(l.text)); ok(/simülasyon/i.test(l.description));
    await engine.call('options', { lang: 'en' });
  });
  await t('MP4 süre çözücü (parçalı MP4)', () => {
    const f = path.join(__dirname, '..', '..', 'products', 'SA-001_Nazar', '07_Video', 'SA-001_Nazar_Tanitim_Videosu.mp4');
    if (!fs.existsSync(f)) throw new Error('SA-001 videosu yok (önce: sa build SA-001)');
    const d = QC.mp4Duration(fs.readFileSync(f)); ok(d > 5 && d < 15, String(d));
  });

  console.log('\nUçtan uca (deneme ürünü SA-900, yayımlanmaz)');
  await t('SA-900 tam derleme + QC: kritik hata yok, yayın engeli var', async () => {
    const st = await B.build(engine, 'SA-900', { skip: ['video'], log: () => {} });
    ok(st.qc, 'QC çalışmadı');
    const rep = JSON.parse(fs.readFileSync(st.qc.json, 'utf8'));
    const crit = rep.checks.filter((c) => c.status === 'FAIL' && c.critical);
    eq(crit.map((c) => c.title + ': ' + c.detail), []);
    ok(rep.checks.some((c) => c.id === 'origin' && c.status === 'FAIL' && !c.critical), 'deneme ürünü yayın engeli yok');
    ok(rep.checks.some((c) => c.id === 'similarity'), 'benzerlik kontrolü yok');
    ok(rep.result !== 'PASS', 'deneme ürünü PASS olmamalı');
  });
  await t('NEGATİF: listing\'e "hand stitched" eklenirse QC FAIL', async () => {
    const r2 = P.loadRegistry(); const p = P.getProduct(r2, 'SA-900');
    const st = B.loadState(p);
    const lj = JSON.parse(fs.readFileSync(st.outputs.listingJson, 'utf8'));
    lj.description += '\nHand stitched with love.';
    fs.writeFileSync(st.outputs.listingJson, JSON.stringify(lj));
    const { json, model } = P.readMaster(p);
    const rep = await QC.runQc({ p, json, model, state: st, reg: r2, engine, opt: {} });
    ok(rep.result === 'FAIL' && rep.checks.some((c) => c.id === 'listing.claims' && c.status === 'FAIL'));
  });
  await t('NEGATİF: müşteri PDF\'i başka bir desenle değiştirilirse QC FAIL', async () => {
    const r2 = P.loadRegistry(); const p = P.getProduct(r2, 'SA-900');
    const st = B.loadState(p);
    const color = st.outputs.pdfs.find((x) => x.kind === 'color' && x.paper === 'a4').file;
    // farklı desenin PDF'i
    const other = shifted(j);
    await engine.call('load', io.toMaster(other));
    fs.writeFileSync(color, Buffer.from((await engine.call('pdf', 'color')).b64, 'base64'));
    const { json, model } = P.readMaster(p);
    const rep = await QC.runQc({ p, json, model, state: st, reg: r2, engine, opt: {} });
    ok(rep.result === 'FAIL' && rep.checks.some((c) => c.id.startsWith('pdf.') && c.status === 'FAIL'));
  });

  console.log('\nEtsy istemcisi (sahte sunucu; gerçek Etsy\'ye istek gitmez)');
  await t('Taslak: tek ilan oluşur, tekrar çalıştırınca ikinci ilan oluşmaz, yarım yükleme devam eder', async () => {
    const http = require('http');
    const calls = []; let failOnce = true;
    const srv = http.createServer((req, res) => {
      let body = []; req.on('data', (d) => body.push(d)); req.on('end', () => {
        calls.push(req.method + ' ' + req.url.replace(/\?.*/, ''));
        const send = (o, code = 200) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
        if (req.headers['x-api-key'] !== 'KEY:SECRET') return send({ error: 'bad key' }, 403);
        if (req.url === '/users/me') return send({ user_id: 1, shop_id: 77 });
        if (req.method === 'POST' && req.url === '/shops/77/listings') return send({ listing_id: 5001 });
        if (/\/images$/.test(req.url) && failOnce && calls.filter((c) => /images/.test(c)).length === 3) { failOnce = false; return send({ error: 'ağ hatası' }, 500); }
        return send({ ok: true });
      });
    }).listen(0);
    const port = srv.address().port;
    process.env.ETSY_API_BASE = `http://127.0.0.1:${port}`;
    process.env.ETSY_KEYSTRING = 'KEY'; process.env.ETSY_SHARED_SECRET = 'SECRET';
    fs.mkdirSync(path.join(TMP, '.secrets'), { recursive: true });
    fs.writeFileSync(path.join(TMP, '.secrets', 'etsy-token.json'), JSON.stringify({ access_token: '1.abc', refresh_token: 'r', expires_in: 3600, saved_at: Date.now() }));
    const CFG = require('../lib/config.js');
    const c = CFG.get(); c.etsy.whenMade = 'made_to_order'; c.etsy.taxonomyId = 1;
    const E = require('../lib/etsy.js');
    const r2 = P.loadRegistry(); const pr = P.getProduct(r2, 'SA-900');
    // deneme ürünü Etsy'ye gönderilemez
    let refused = false; try { await E.draft('SA-900', () => {}); } catch (e) { refused = /deneme/.test(e.message); }
    ok(refused, 'deneme ürünü reddedilmedi');
    // kapıyı test için tasarımcı kökenli gibi davran (yalnızca sahte sunucuda)
    pr.origin = 'designer'; P.saveRegistry(r2);
    const st = B.loadState(pr); st.qc.result = 'REVIEW REQUIRED'; fs.writeFileSync(B.statePath(pr), JSON.stringify(st));
    let err = null; try { await E.draft('SA-900', () => {}); } catch (e) { err = e; }
    ok(err && /500/.test(err.message), 'ilk denemede ağ hatası bekleniyordu');
    const res = await E.draft('SA-900', () => {});
    eq(res.listingId, 5001);
    await E.draft('SA-900', () => {}); // üçüncü çalıştırma: hiçbir şey yeniden yüklenmez
    srv.close();
    eq(calls.filter((x) => x === 'POST /shops/77/listings').length, 1, 'ilan oluşturma sayısı');
    const imgPosts = calls.filter((x) => /images$/.test(x) && x.startsWith('POST')).length;
    eq(imgPosts, res.uploaded.images.length + 1, 'görsel yükleme sayısı (1 başarısız deneme dahil)');
    eq(calls.filter((x) => /files$/.test(x)).length, 5, 'dijital dosya');
    let pubErr = ''; try { await E.publish('SA-900', { confirm: true }, () => {}); } catch (e) { pubErr = e.message; }
    ok(/QC PASS|onay|gerçek fotoğraf|izni/.test(pubErr), 'yayın engellenmeliydi: ' + pubErr);
    pr.origin = 'test'; const r3 = P.loadRegistry(); P.getProduct(r3, 'SA-900').origin = 'test'; P.saveRegistry(r3);
  });

  await engine.stop();
  console.log(`\n${pass} geçti, ${fail} başarısız`);
  fs.writeFileSync(path.join(TMP, 'test-results.json'), JSON.stringify({ at: new Date().toISOString(), pass, fail, results }, null, 2));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
