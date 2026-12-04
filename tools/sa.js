#!/usr/bin/env node
/* StitchAnatolia komut satırı. Ayrıntılı kullanım: API_DOCUMENTATION.md
   Çıkış kodları: 0 başarılı · 1 hata · 2 QC FAIL · 3 QC REVIEW REQUIRED */
'use strict';
const path = require('path');
const A = require('./lib/api.js');

const HELP = `StitchAnatolia otomasyon (sa)

  sa list                                 Tüm ürünler
  sa status <kod>                         Ürün durumu, derleme adımları, sıradaki işler
  sa stats <kod>                          Ana veri istatistikleri (ölçü, ilmek, renk başına sayılar)
  sa create <dosya> [--name "Ad"] [--origin designer|test] [--keywords "a, b"] [--lang en|tr]
                                          Yeni ürün (kod otomatik: SA-###; deneme: SA-9##)
  sa inbox [dosya] [--name ..]            inbox/ tasarımlarını listele / birinden ürün oluştur
  sa adopt <SA-###_Ad>                    Var olan ürün klasörünü kayıt defterine al
  sa build <kod> [--force] [--only a,b] [--skip a,b] [--redo a,b] [--8k]
                                          Adımlar: exports,pdfs,render,photos,mockups,video,listing,package,qc
  sa batch <kod> <kod> ...                Toplu derleme (biri hata verirse diğerleri sürer)
  sa qc <kod>                             Yalnızca kalite kontrolü yeniden çalıştır
  sa approve <kod> --design|--photo --by "Ad Soyad" [--note "..."]
                                          İNSAN onayı kaydı (yapay zekâ çağırmamalı)
  sa export <kod> <oxs|svg|csv|png|png10|json> [--out dosya]
  sa dashboard                            dashboard.html üret
  sa etsy <auth|check|draft|publish|status> <kod> [--confirm]
                                          Etsy (resmi API v3). Yayın: QC PASS + onaylar + --confirm + izin

  Ortak: --json  (yapay zekâ için makine okunur çıktı)`;

function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t.startsWith('--')) { const k = t.slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; a[k] = v; }
    else a._.push(t);
  }
  return a;
}
const csv = (v) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : undefined);

async function main() {
  const a = parse(process.argv.slice(2));
  const [cmd, ...rest] = a._;
  const json = !!a.json;
  const log = json ? () => {} : (s) => console.log(s);
  let res, code = 0;
  switch (cmd) {
    case 'list': res = A.list(); if (!json) { console.table(res.map((p) => ({ kod: p.code, ad: p.name, durum: p.status, QC: p.qc || '-', ölçü: p.size, ilmek: p.stitches, renk: p.colors }))); res = undefined; } break;
    case 'status': res = A.status(rest[0]); break;
    case 'stats': res = A.stats(rest[0]); break;
    case 'inbox': res = rest[0] ? A.createFromInbox(rest[0], { name: a.name, keywords: a.keywords, lang: a.lang, by: a.by }) : A.inbox(); break;
    case 'create': res = A.create(rest[0], { name: a.name, origin: a.origin, keywords: a.keywords, lang: a.lang, by: a.by }); break;
    case 'adopt': res = A.adopt(rest[0], { by: a.by }); break;
    case 'build': case 'qc': {
      const o = { force: !!a.force, only: csv(a.only), skip: csv(a.skip), redo: csv(a.redo), render8k: !!a['8k'], log };
      res = cmd === 'qc' ? { qc: await A.qc(rest[0], o) } : await A.build(rest[0], o);
      const q = res.qc;
      if (q) { code = q.result === 'FAIL' ? 2 : q.result === 'PASS' ? 0 : 3; if (!json) console.log(`\nQC: ${q.result} · rapor: ${path.relative(process.cwd(), q.md)}`); }
      if (!json) res = undefined;
      break;
    }
    case 'batch': res = await A.batch(rest, { log, force: !!a.force }); if (res.some((r) => !r.ok)) code = 1; break;
    case 'approve': res = A.approve(rest[0], { design: !!a.design, photo: !!a.photo, by: a.by, note: a.note }); break;
    case 'export': res = A.exportFormat(rest[0], rest[1], a.out); if (!json && res.content) { process.stdout.write(res.encoding === 'utf8' ? res.content : '(ikili çıktı: --out ile dosyaya yazın)\n'); res = undefined; } break;
    case 'dashboard': res = require('./lib/dashboard.js').write(); break;
    case 'etsy': res = await require('./lib/etsy.js').cli(rest[0], rest[1], a, log); break;
    default: console.log(HELP); return 0;
  }
  if (res !== undefined) console.log(JSON.stringify(res, null, json ? 0 : 2));
  return code;
}

main().then(async (c) => { await A.shutdown(); process.exit(c); }).catch(async (e) => {
  await A.shutdown();
  const out = { ok: false, error: e.message, step: e.step };
  if (process.argv.includes('--json')) console.log(JSON.stringify(out)); else console.error('HATA: ' + e.message);
  process.exit(1);
});
