#!/usr/bin/env node
/* StitchAnatolia MCP sunucusu (stdio). Claude gibi yapay zekâ istemcileri ürün üretimini bu araçlarla yönetir.
   Kurulum (Claude Code):  claude mcp add stitchanatolia -- node <depo>/tools/mcp-server.js
   Bilerek DIŞARIDA bırakılanlar: insan onayı (sa approve) ve yayın izni ayarı — bunlar yalnızca insan tarafından verilir. */
'use strict';
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { z } = require('zod');
const A = require('./lib/api.js');

const server = new McpServer({ name: 'stitchanatolia', version: '1.0.0' });
const log = (s) => process.stderr.write(s + '\n'); // stdout MCP protokolüne ayrılmıştır
const ok = (o) => ({ content: [{ type: 'text', text: JSON.stringify(o, null, 2) }] });
const wrap = (fn) => async (args) => {
  try { return ok(await fn(args || {})); }
  catch (e) { return { isError: true, content: [{ type: 'text', text: JSON.stringify({ ok: false, error: e.message, step: e.step || null, browserLogs: e.browserLogs || [] }, null, 2) }] }; }
};
const tool = (name, description, shape, fn) => server.registerTool(name, { description, inputSchema: shape }, wrap(fn));
const code = z.string().regex(/^SA-\d{3}$/).describe('Ürün kodu, ör. SA-001');

tool('sa_list', 'Tüm ürünleri durum, QC sonucu ve Etsy durumuyla listeler.', {}, () => A.list());
tool('sa_status', 'Bir ürünün derleme adımları, son hatalar, QC sonucu ve sıradaki işler.', { code }, ({ code }) => A.status(code));
tool('sa_stats', 'Ana veriden ölçü, ilmek, boş hücre ve renk başına sayılar (tek doğruluk kaynağı).', { code }, ({ code }) => A.stats(code));
tool('sa_inbox', 'Tasarımcının inbox/ klasörüne bıraktığı, henüz ürüne dönüşmemiş desenler.', {}, () => A.inbox());
tool('sa_create_from_inbox', 'inbox/ içindeki bir tasarımdan yeni ürün oluşturur (kod otomatik SA-###, 10 klasör, ana veri kilitlenir). Desen tasarımcıya aittir; yapay zekâ desen üretmez.',
  { file: z.string(), name: z.string().optional().describe('Ürün adı (Untitled/Test/Final2 yasak)'), keywords: z.string().optional().describe('Virgülle anahtar kelimeler (SEO)'), lang: z.enum(['en', 'tr']).optional() },
  (a) => A.createFromInbox(a.file, { name: a.name, keywords: a.keywords, lang: a.lang, origin: 'designer', by: 'mcp' }));
tool('sa_build', 'Ürünü derler: dışa aktarımlar, PDF (A4+Letter), 4K render, 13 Etsy görseli, PSD mockup, video, listing, müşteri paketi, QC. Yarıda kalırsa tekrar çağrıldığında kaldığı yerden sürer.',
  { code, force: z.boolean().optional(), only: z.array(z.string()).optional(), skip: z.array(z.string()).optional(), render8k: z.boolean().optional() },
  (a) => A.build(a.code, { force: a.force, only: a.only, skip: a.skip, render8k: a.render8k, log }));
tool('sa_batch', 'Birden çok ürünü sırayla derler; birinin hatası diğerlerini durdurmaz.', { codes: z.array(code) }, (a) => A.batch(a.codes, { log }));
tool('sa_qc', 'Yalnızca kalite kontrolünü yeniden çalıştırır. Sonuç: PASS / REVIEW REQUIRED / FAIL ve rapor yolu.', { code }, ({ code }) => A.qc(code, { log }));
tool('sa_export', 'Ana veriden tek biçimde çıktı (oxs, svg, csv, png, png10, json).', { code, format: z.enum(['oxs', 'svg', 'csv', 'png', 'png10', 'json']) }, (a) => A.exportFormat(a.code, a.format));
tool('sa_dashboard', 'dashboard.html yönetim panelini yeniden üretir.', {}, () => require('./lib/dashboard.js').write());
tool('sa_etsy_check', 'Etsy taslak/yayın engellerini ve kimlik bilgisi durumunu gösterir (Etsy\'ye istek atmaz).', { code }, ({ code }) => require('./lib/etsy.js').check(code));
tool('sa_etsy_draft', 'Etsy\'de TASLAK ilan oluşturur veya yarım kalanı tamamlar (görseller, video, dijital dosyalar). Aynı ürün ikinci kez oluşturulmaz. Kritik QC hatasında reddeder.', { code }, ({ code }) => require('./lib/etsy.js').draft(code, log));
tool('sa_etsy_publish', 'Taslağı yayımlar. Yalnızca QC PASS, insan tasarım onayı, gerçek numune fotoğrafı, mağaza sahibinin açtığı yayın izni ve bütçe varsa çalışır. Kullanıcı açıkça istemedikçe çağırmayın.', { code, confirm: z.literal(true) }, (a) => require('./lib/etsy.js').publish(a.code, { confirm: a.confirm, by: 'mcp' }, log));

(async () => {
  await server.connect(new StdioServerTransport());
  log('StitchAnatolia MCP hazır');
  const bye = async () => { await A.shutdown(); process.exit(0); };
  process.on('SIGINT', bye); process.on('SIGTERM', bye); process.stdin.on('end', bye);
})();
