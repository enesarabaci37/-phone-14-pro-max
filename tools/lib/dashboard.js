/* Yönetim paneli: kayıt defterinden statik dashboard.html (çevrimdışı açılır, sunucu gerekmez). */
'use strict';
const fs = require('fs');
const path = require('path');
const P = require('./products.js');
const B = require('./build.js');
const A = require('./api.js');

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rel = (f) => path.relative(P.DATA, f).split(path.sep).map(encodeURIComponent).join('/');
const STATUS_TR = { draft: 'Taslak', built: 'Derlendi', qc_failed: 'QC başarısız', qc_review: 'İnceleme bekliyor', qc_passed: 'QC geçti', approved: 'Onaylandı', etsy_draft: 'Etsy taslağı', published: 'Yayında' };

function write() {
  const reg = P.loadRegistry();
  const rows = reg.products.map((p) => {
    const st = B.loadState(p);
    const cover = st && st.outputs && st.outputs.photos && st.outputs.photos[0];
    const qc = st && st.qc;
    const steps = B.STEPS.map((s) => {
      const x = st && st.steps[s];
      return `<span class="step ${x ? (x.done ? 'ok' : 'err') : ''}" title="${esc(x && x.error || s)}">${s}</span>`;
    }).join('');
    const next = A.status(p.code).next;
    const ap = p.approvals || {};
    return `<tr>
      <td>${cover && fs.existsSync(cover) ? `<img src="${rel(cover)}" alt="">` : '<div class="noimg">—</div>'}</td>
      <td><b>${esc(p.code)}</b><br>${esc(p.name)}<br><small>${esc(p.origin)}${p.publishable ? '' : ' · yayımlanmaz'}</small></td>
      <td>${p.width}×${p.height}<br>${p.stitches} ilmek · ${p.colors} renk<br><small>DMC ${esc((p.dmc || []).join(', '))}</small></td>
      <td><span class="badge s-${esc(p.status)}">${esc(STATUS_TR[p.status] || p.status)}</span><div class="steps">${steps}</div></td>
      <td>${qc ? `<span class="badge q-${qc.result.split(' ')[0]}">${esc(qc.result)}</span><br><small>✅${qc.counts.PASS} ❌${qc.counts.FAIL} ⚠️${qc.counts.REVIEW} ⏭️${qc.counts.SKIP}</small><br><a href="${rel(qc.md)}">rapor</a>` : '—'}</td>
      <td>${ap.design ? '✅ tasarım' : '⬜ tasarım'}<br>${ap.photo ? '✅ gerçek foto' : '⬜ gerçek foto'}</td>
      <td>${p.etsy && p.etsy.listingId ? `${esc(p.etsy.state)}<br><a href="${esc(p.etsy.publicUrl || p.etsy.url)}">ilan ${esc(p.etsy.listingId)}</a>` : '—'}</td>
      <td><a href="${rel(P.productDir(p))}">klasör</a></td>
      <td class="next">${next.map((n) => `<div>${esc(n)}</div>`).join('')}</td>
    </tr>`;
  }).join('\n');
  const counts = Object.fromEntries(P.STATUSES.map((s) => [s, reg.products.filter((p) => p.status === s).length]));
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>StitchAnatolia · Yönetim Paneli</title>
<style>
body{font:14px system-ui,sans-serif;margin:0;background:#f6f2ea;color:#222}
header{background:#7a1f2b;color:#fff;padding:16px 24px}header h1{margin:0;font-size:20px;letter-spacing:.08em}
header small{opacity:.8}.sum{display:flex;gap:10px;padding:14px 24px;flex-wrap:wrap}
.sum div{background:#fff;border-radius:8px;padding:8px 14px;box-shadow:0 1px 3px #0002}
table{border-collapse:collapse;width:calc(100% - 48px);margin:0 24px 24px;background:#fff;box-shadow:0 1px 3px #0002}
th,td{padding:8px 10px;border-bottom:1px solid #eee;vertical-align:top;text-align:left}th{background:#efe7da;font-size:12px;text-transform:uppercase}
img{width:96px;height:96px;object-fit:cover;border-radius:4px}.noimg{width:96px;height:96px;background:#eee;display:grid;place-items:center}
.badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px;background:#ddd}
.q-PASS,.s-qc_passed,.s-approved,.s-published{background:#cfe9d6}.q-FAIL,.s-qc_failed{background:#f5c9c9}.q-REVIEW,.s-qc_review,.s-etsy_draft{background:#f8e3b5}
.steps{margin-top:6px}.step{display:inline-block;font-size:10px;padding:1px 4px;margin:1px;border-radius:3px;background:#eee;color:#888}.step.ok{background:#cfe9d6;color:#245}.step.err{background:#f5c9c9;color:#600}
.next{font-size:12px;color:#555;max-width:340px}.next div{margin-bottom:4px}
footer{padding:0 24px 24px;color:#777;font-size:12px}
</style></head><body>
<header><h1>STITCHANATOLIA · YÖNETİM PANELİ</h1><small>Oluşturuldu: ${esc(P.now())} · ${reg.products.length} ürün · yeniden üretmek için: <code>node tools/sa.js dashboard</code></small></header>
<div class="sum">${Object.entries(counts).map(([k, v]) => `<div><b>${v}</b> ${esc(STATUS_TR[k])}</div>`).join('')}</div>
<table><thead><tr><th></th><th>Ürün</th><th>Desen</th><th>Durum / adımlar</th><th>QC</th><th>İnsan onayı</th><th>Etsy</th><th></th><th>Sıradaki işler</th></tr></thead>
<tbody>${rows}</tbody></table>
<footer>Etsy kuralı (Ekim 2026): yapay zekâ ile üretilmiş desenler yasak; desenle işlenmiş gerçek numunenin fotoğrafı gerekir; toplu otomatik ilan oluşturma yasak. Bu yüzden her ürün yayından önce insan onayından geçer.</footer>
</body></html>`;
  const out = path.join(P.DATA, 'dashboard.html');
  fs.writeFileSync(out, html);
  return { file: out, products: reg.products.length };
}

module.exports = { write };
