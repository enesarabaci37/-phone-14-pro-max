/* Başsız motor: StitchAnatolia uygulamasını (stitchanatolia/index.html) görünmez bir tarayıcıda açar
   ve window.SA.auto API'sini çağırır. Arayüz açılmaz, kullanıcının tarayıcı verisine dokunulmaz.
   Tarayıcı sırası: SA_BROWSER ortam değişkeni (yol) → Playwright'ın kendi Chromium'u → Edge → Chrome. */
'use strict';
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..', '..');
const APP = path.join(ROOT, 'stitchanatolia', 'index.html');
const HOST = 'http://sa.local/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.psd': 'application/octet-stream' };
/* http://sa.local/<yol> → depo kökündeki dosya (yalnızca okuma, kök dışına çıkılamaz). İnternete istek gitmez. */
async function serve(route) {
  const u = new URL(route.request().url());
  if (u.host !== 'sa.local') return route.abort();
  const f = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname)));
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: 'yok' });
  return route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'access-control-allow-origin': '*' } });
}
const urlOf = (file) => HOST + path.relative(ROOT, file).split(path.sep).map(encodeURIComponent).join('/');

function loadPlaywright() {
  const tries = ['playwright', 'playwright-core', '/opt/node-tools/node_modules/playwright'];
  for (const t of tries) {
    try { return require(t); } catch (e) { /* sonraki */ }
  }
  throw new Error('Playwright bulunamadı. tools klasöründe "npm install" çalıştırın.');
}

async function launch(pw) {
  const errs = [];
  const opts = [];
  if (process.env.SA_BROWSER) opts.push({ executablePath: process.env.SA_BROWSER });
  opts.push({});
  if (fs.existsSync('/opt/pw-browsers/chromium')) opts.push({ executablePath: '/opt/pw-browsers/chromium' });
  opts.push({ channel: 'msedge' }, { channel: 'chrome' });
  for (const o of opts) {
    try { return await pw.chromium.launch({ headless: true, ...o }); } catch (e) { errs.push(String(e.message).split('\n')[0]); }
  }
  throw new Error('Tarayıcı başlatılamadı (Edge veya Chrome kurulu olmalı):\n  ' + errs.join('\n  '));
}

class Engine {
  constructor() { this.browser = null; this.page = null; this.logs = []; }
  async start() {
    if (this.page) return this;
    if (!fs.existsSync(APP)) throw new Error('Uygulama bulunamadı: ' + APP);
    const pw = loadPlaywright();
    this.browser = await launch(pw);
    const ctx = await this.browser.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: false });
    this.page = await ctx.newPage();
    this.page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') this.logs.push(`[${m.type()}] ${m.text()}`); });
    this.page.on('pageerror', (e) => this.logs.push('[pageerror] ' + e.message));
    await ctx.route('**/*', serve);
    await this.page.goto(urlOf(APP));
    await this.page.waitForFunction(() => window.SA && window.SA.auto && window.SA.auto.ready(), null, { timeout: 60000 });
    return this;
  }
  /* SA.auto.<fn>(...args) */
  async call(fn, ...args) {
    await this.start();
    try {
      return await this.page.evaluate(async ([f, a]) => {
        const r = await window.SA.auto[f](...a);
        return r === undefined ? null : r;
      }, [fn, args]);
    } catch (e) {
      const msg = String(e.message || e).replace(/^page\.evaluate: /, '').split('\n')[0];
      const err = new Error(`SA.auto.${fn}: ${msg}`);
      err.browserLogs = this.logs.slice(-10);
      throw err;
    }
  }
  /* Sayfada serbest kod çalıştır (yardımcılar için) */
  async eval(fn, arg) { await this.start(); return this.page.evaluate(fn, arg); }
  url(file) { return urlOf(file); }
  async stop() {
    if (this.browser) await this.browser.close().catch(() => {});
    this.browser = null; this.page = null;
  }
}

module.exports = { Engine, APP, ROOT, urlOf };
