/* Etsy Open API v3 istemcisi (resmi API; tarayıcı otomasyonu / CAPTCHA aşma YOK).
   Gizli bilgiler kodda değil:
     ETSY_KEYSTRING, ETSY_SHARED_SECRET  → ortam değişkeni (veya .secrets/etsy-app.json: {"keystring","sharedSecret"})
     OAuth belirteci                      → .secrets/etsy-token.json (git'e girmez; .gitignore)
   Kurallar:
     - "draft" yalnızca TASLAK oluşturur (Etsy'de görünmez). Kritik QC hatası varsa veya ürün deneme/AI kökenliyse reddedilir.
     - Aynı ürün ikinci kez oluşturulmaz: listing_id kayıt defterinde tutulur; yarıda kalan işte Etsy'deki taslaklar başlıkla aranır.
     - "publish" için: QC PASS (tüm insan onayları dahil) + sa.config.json etsy.allowPublish=true + bütçe + --confirm. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const P = require('./products.js');
const B = require('./build.js');
const CFG = require('./config.js');
const RULES = require('./etsy-rules.js');

// ETSY_API_BASE yalnızca testlerdeki sahte sunucu içindir
const API = process.env.ETSY_API_BASE || RULES.api.base;
const SECRETS = path.join(P.DATA, '.secrets');
const TOKEN_FILE = path.join(SECRETS, 'etsy-token.json');

function app() {
  let k = process.env.ETSY_KEYSTRING, s = process.env.ETSY_SHARED_SECRET;
  const f = path.join(SECRETS, 'etsy-app.json');
  if ((!k || !s) && fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f, 'utf8')); k = k || j.keystring; s = s || j.sharedSecret; }
  if (!k || !s) throw new Error('Etsy uygulama anahtarı yok: ETSY_KEYSTRING ve ETSY_SHARED_SECRET ortam değişkenlerini ya da .secrets/etsy-app.json dosyasını ayarlayın (developer.etsy.com → Your Apps).');
  return { keystring: k, secret: s, header: `${k}:${s}` };
}
function saveToken(t) {
  fs.mkdirSync(SECRETS, { recursive: true });
  fs.writeFileSync(TOKEN_FILE, JSON.stringify({ ...t, saved_at: Date.now() }, null, 1), { mode: 0o600 });
}
function loadToken() { return fs.existsSync(TOKEN_FILE) ? JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8')) : null; }

/* ---------- OAuth 2.0 + PKCE (yerel geri dönüş sunucusu) ---------- */
async function auth(log) {
  const a = app(), c = CFG.get().etsy;
  const verifier = crypto.randomBytes(48).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const state = crypto.randomBytes(16).toString('hex');
  const u = new URL('https://www.etsy.com/oauth/connect');
  u.search = new URLSearchParams({ response_type: 'code', redirect_uri: c.redirectUri, scope: c.scopes.join(' '), client_id: a.keystring, state, code_challenge: challenge, code_challenge_method: 'S256' }).toString();
  const ru = new URL(c.redirectUri);
  log('Tarayıcınızda bu adresi açıp Etsy hesabınızla izin verin:\n\n' + u.href + '\n');
  const code = await new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      const q = new URL(req.url, c.redirectUri).searchParams;
      if (!req.url.startsWith(ru.pathname)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      if (q.get('state') !== state) { res.end('Durum doğrulanamadı.'); srv.close(); return reject(new Error('OAuth state uyuşmadı')); }
      if (q.get('error')) { res.end('İzin verilmedi.'); srv.close(); return reject(new Error('Etsy izni reddedildi: ' + q.get('error'))); }
      res.end('<h2>StitchAnatolia: Etsy bağlantısı tamam. Bu pencereyi kapatabilirsiniz.</h2>');
      srv.close(); resolve(q.get('code'));
    }).listen(+ru.port || 80, '127.0.0.1');
    setTimeout(() => { srv.close(); reject(new Error('OAuth zaman aşımı (5 dk)')); }, 300000);
  });
  const t = await tokenRequest({ grant_type: 'authorization_code', client_id: a.keystring, redirect_uri: c.redirectUri, code, code_verifier: verifier });
  saveToken(t);
  return { ok: true, user_id: String(t.access_token).split('.')[0] };
}
async function tokenRequest(body) {
  const r = await fetch('https://api.etsy.com/v3/public/oauth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Etsy belirteç hatası ${r.status}: ${j.error_description || j.error || ''}`);
  return j;
}
async function accessToken() {
  let t = loadToken();
  if (!t) throw new Error('Etsy oturumu yok: önce "sa etsy auth" çalıştırın (bir kez, tarayıcıda izin verirsiniz).');
  if (Date.now() > t.saved_at + (t.expires_in - 120) * 1000) {
    t = await tokenRequest({ grant_type: 'refresh_token', client_id: app().keystring, refresh_token: t.refresh_token });
    saveToken(t);
  }
  return t.access_token;
}

/* ---------- istek ---------- */
async function call(method, pathname, body, o = {}) {
  const headers = { 'x-api-key': app().header };
  if (!o.public) headers.authorization = 'Bearer ' + (await accessToken());
  let payload;
  if (body instanceof FormData) payload = body;
  else if (body) { headers['content-type'] = 'application/x-www-form-urlencoded'; payload = new URLSearchParams(flat(body)); }
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + pathname, { method, headers, body: payload });
    if (r.status === 429 && attempt < 3) { await new Promise((s) => setTimeout(s, 2000 * (attempt + 1))); continue; } // hız sınırı: bekle (aşmaya çalışma)
    const text = await r.text();
    let j; try { j = JSON.parse(text); } catch (e) { j = { raw: text }; }
    if (!r.ok) throw new Error(`Etsy API ${method} ${pathname} → ${r.status}: ${j.error || text.slice(0, 300)}`);
    return j;
  }
}
function flat(o) {
  const out = [];
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) v.forEach((x) => out.push([k + '[]', String(x)]));
    else out.push([k, String(v)]);
  }
  return out;
}
const fileForm = (field, file, extra = {}) => {
  const fd = new FormData();
  fd.append(field, new Blob([fs.readFileSync(file)]), path.basename(file));
  for (const [k, v] of Object.entries(extra)) fd.append(k, String(v));
  return fd;
};

/* ---------- kapılar ---------- */
function gates(p, st, kind) {
  const errs = [], c = CFG.get().etsy;
  if (p.origin !== 'designer') errs.push(`Ürün kökeni "${p.origin}": Etsy'ye gönderilmez (deneme/AI)`);
  if (!st || !st.qc) errs.push('QC çalışmamış: sa build ' + p.code);
  else if (st.qc.result === 'FAIL') errs.push('QC FAIL: kritik hata var, Etsy\'ye yükleme engellendi');
  if (st && st.checksum !== p.checksum) errs.push('Derleme eski ana veriyle yapılmış: yeniden derleyin');
  if (!c.whenMade) errs.push('sa.config.json → etsy.whenMade ayarlı değil (Etsy\'deki "Ne zaman yapıldı" değeri)');
  if (!c.taxonomyId) errs.push('sa.config.json → etsy.taxonomyId ayarlı değil (kategori)');
  if (kind === 'publish') {
    if (!st || !st.qc || st.qc.result !== 'PASS') errs.push(`Yayın için QC PASS gerekli (şu an: ${st && st.qc ? st.qc.result : '—'})`);
    if (!p.approvals || !p.approvals.design || p.approvals.design.checksum !== p.checksum) errs.push('Tasarım insan onayı yok veya eski');
    if (!p.approvals || !p.approvals.photo) errs.push('İşlenmiş numunenin gerçek fotoğrafı yok (Etsy kuralı); sahte fotoğraf üretilmez');
    if (!c.allowPublish) errs.push('Yayın izni kapalı: sa.config.json → etsy.allowPublish (yalnızca mağaza sahibi açar)');
    const reg = P.loadRegistry();
    const thisMonth = new Date().toISOString().slice(0, 7);
    const spent = reg.products.filter((x) => x.etsy && x.etsy.publishedAt && x.etsy.publishedAt.startsWith(thisMonth)).length * RULES.fees.listingUsd;
    if (spent + RULES.fees.listingUsd > c.budgetUsd) errs.push(`Bütçe yetersiz: bu ay ${spent.toFixed(2)} $ harcandı, sınır ${c.budgetUsd} $ (sa.config.json → etsy.budgetUsd). İlan ücreti ${RULES.fees.listingUsd} $ (doğrulayın).`);
  }
  return errs;
}

function check(code) {
  const reg = P.loadRegistry(), p = P.getProduct(reg, code), st = B.loadState(p);
  const out = { code, draftBlockers: gates(p, st, 'draft'), publishBlockers: gates(p, st, 'publish'), credentials: {} };
  try { app(); out.credentials.app = true; } catch (e) { out.credentials.app = false; out.credentials.appHelp = e.message; }
  out.credentials.token = !!loadToken();
  out.etsy = p.etsy || null;
  return out;
}

/* ---------- taslak oluştur / tamamla (tekrar çalıştırılabilir) ---------- */
async function draft(code, log) {
  const reg = P.loadRegistry(), p = P.getProduct(reg, code), st = B.loadState(p);
  const errs = gates(p, st, 'draft');
  if (errs.length) throw new Error('Taslak engellendi:\n - ' + errs.join('\n - '));
  if (p.etsy && p.etsy.state === 'active') throw new Error(`${code} zaten yayında (listing ${p.etsy.listingId}); tekrar oluşturulmaz.`);
  const c = CFG.get().etsy;
  const L = JSON.parse(fs.readFileSync(st.outputs.listingJson, 'utf8'));
  const shopId = c.shopId || (await call('GET', '/users/me')).shop_id;
  if (!shopId) throw new Error('Mağaza kimliği bulunamadı');
  const save = () => { const r2 = P.loadRegistry(); Object.assign(P.getProduct(r2, code), { etsy: p.etsy }); P.saveRegistry(r2); };
  p.etsy = p.etsy || {};
  // 1) ilan: varsa yeniden kullan, yarıda kalmışsa Etsy taslaklarında başlıkla ara
  if (!p.etsy.listingId) {
    if (p.etsy.creatingAt) {
      const d = await call('GET', `/shops/${shopId}/listings?state=draft&limit=100`);
      const hit = (d.results || []).find((x) => x.title === L.title);
      if (hit) { p.etsy.listingId = hit.listing_id; log(`Yarıda kalan taslak bulundu: ${hit.listing_id}`); }
    }
    if (!p.etsy.listingId) {
      p.etsy.creatingAt = P.now(); save();
      const r = await call('POST', `/shops/${shopId}/listings`, {
        quantity: L.etsy.quantity, title: L.title, description: L.description, price: L.price.usd,
        who_made: L.etsy.who_made, when_made: c.whenMade, is_supply: L.etsy.is_supply, taxonomy_id: c.taxonomyId,
        type: 'download', tags: L.tags, should_auto_renew: false,
      });
      p.etsy.listingId = r.listing_id;
      log(`Taslak ilan oluşturuldu: ${r.listing_id}`);
    }
    p.etsy.shopId = shopId; p.etsy.state = 'draft'; p.etsy.url = `https://www.etsy.com/your/shops/me/listing-editor/edit/${p.etsy.listingId}`;
    p.etsy.uploaded = p.etsy.uploaded || { images: [], files: [], video: null };
    save();
  }
  const id = p.etsy.listingId, up = p.etsy.uploaded;
  // 2) görseller: varsa önce gerçek numune fotoğrafları, sonra simülasyonlar
  const realDir = path.join(P.dirOf(p, 'mockup'), 'Gercek_Fotograf');
  const real = fs.existsSync(realDir) ? fs.readdirSync(realDir).filter((f) => /\.(jpe?g|png)$/i.test(f)).map((f) => path.join(realDir, f)) : [];
  const sim = L.photoOrder.map((n) => [P.dirOf(p, 'gorsel'), P.dirOf(p, 'mockup')].map((d) => path.join(d, n)).find((f) => fs.existsSync(f))).filter(Boolean);
  const imgs = [...real, ...sim].slice(0, RULES.photos.max);
  for (let i = 0; i < imgs.length; i++) {
    const n = path.basename(imgs[i]);
    if (up.images.includes(n)) continue;
    await call('POST', `/shops/${shopId}/listings/${id}/images`, fileForm('image', imgs[i], { rank: i + 1, alt_text: i === 0 && !real.length ? L.alt : '' }));
    up.images.push(n); save(); log(`  görsel ${i + 1}/${imgs.length}: ${n}`);
  }
  // 3) video
  if (st.outputs.video && !up.video) {
    await call('POST', `/shops/${shopId}/listings/${id}/videos`, fileForm('video', st.outputs.video, { name: path.basename(st.outputs.video) }));
    up.video = path.basename(st.outputs.video); save(); log('  video yüklendi');
  }
  // 4) dijital dosyalar
  for (let i = 0; i < (st.outputs.package || []).length; i++) {
    const f = st.outputs.package[i], n = path.basename(f);
    if (up.files.includes(n)) continue;
    await call('POST', `/shops/${shopId}/listings/${id}/files`, fileForm('file', f, { name: n, rank: i + 1 }));
    up.files.push(n); save(); log(`  dosya: ${n}`);
  }
  const r3 = P.loadRegistry(), p3 = P.getProduct(r3, code);
  p3.etsy = p.etsy;
  if (p3.status !== 'published') P.setStatus(p3, 'etsy_draft', 'etsy', `listing ${id}`);
  P.saveRegistry(r3);
  return { code, listingId: id, state: 'draft', url: p.etsy.url, uploaded: up, note: 'Taslak Etsy\'de görünmez. Yayın için insan onayları + sa etsy publish ' + code + ' --confirm' };
}

async function publish(code, o, log) {
  if (!o.confirm) throw new Error('Yayın geri alınamaz bir işlemdir ve ücretlidir: açıkça --confirm verin.');
  const reg = P.loadRegistry(), p = P.getProduct(reg, code), st = B.loadState(p);
  const errs = gates(p, st, 'publish');
  if (!p.etsy || !p.etsy.listingId) errs.push('Önce taslak oluşturulmalı: sa etsy draft ' + code);
  if (p.etsy && p.etsy.state === 'active') return { code, listingId: p.etsy.listingId, state: 'active', note: 'Zaten yayında; tekrar yayımlanmadı.' };
  if (errs.length) throw new Error('Yayın engellendi:\n - ' + errs.join('\n - '));
  const cur = await call('GET', `/listings/${p.etsy.listingId}`);
  if (cur.state === 'active') { p.etsy.state = 'active'; }
  else {
    await call('PATCH', `/shops/${p.etsy.shopId}/listings/${p.etsy.listingId}`, { state: 'active' });
    log('İlan yayımlandı');
  }
  p.etsy.state = 'active'; p.etsy.publishedAt = P.now(); p.etsy.publicUrl = `https://www.etsy.com/listing/${p.etsy.listingId}`;
  P.setStatus(p, 'published', o.by || 'cli', p.etsy.publicUrl);
  P.saveRegistry(reg);
  return { code, listingId: p.etsy.listingId, url: p.etsy.publicUrl };
}

async function cli(sub, code, a, log) {
  switch (sub) {
    case 'auth': return auth(log);
    case 'check': return check(code);
    case 'draft': return draft(code, log);
    case 'publish': return publish(code, { confirm: !!a.confirm, by: a.by }, log);
    case 'status': { const p = P.getProduct(P.loadRegistry(), code); return p.etsy || { state: 'yok' }; }
    default: throw new Error('sa etsy <auth|check|draft|publish|status> <kod>');
  }
}

module.exports = { cli, check, draft, publish, auth, gates };
