// EN-002 musteri belgeleri: User Guide + Commercial License (A4 PDF, Outfit OFL gomulu)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN002');
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const dOf = m => fs.readFileSync(path.join(U, '01-SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const css = `@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')})}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')})}
@font-face{font-family:GV;src:url(data:font/woff2;base64,${f64('greatvibes.woff2')})}
@page{size:A4;margin:18mm 18mm 20mm}body{font-family:O4;color:#3A1F24;font-size:10.5pt;line-height:1.5}
h1{font-family:GV;font-weight:normal;color:#C2303A;font-size:40pt;margin:0 0 2mm}h2{font-family:O7;font-size:13pt;margin:7mm 0 2mm;letter-spacing:.5px}
.sub{font-family:O7;letter-spacing:2px;font-size:11pt;margin-bottom:6mm}.brand{font-family:O7;font-size:12pt}.brand span{font-family:O4}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #eadfd6;padding:2mm 1.5mm;text-align:left;vertical-align:top}th{font-family:O7;font-weight:normal}b{font-family:O7;font-weight:normal}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:4mm 0}.g div{text-align:center;font-size:9pt}.g svg{height:22mm;max-width:100%}
.box{background:#F8E8E4;padding:4mm 5mm;border-radius:3mm;margin:4mm 0}ul{margin:1mm 0;padding-left:5mm}li{margin:.8mm 0}.small{font-size:9pt;color:#6b5a5d}`;
const head = `<div class="brand">enar<span>studio</span></div>`;
const guide = `${head}<h1>Valentine Hearts</h1><div class="sub">12 SVG CUT FILES BUNDLE · USER GUIDE</div>
<p>Thank you for your purchase! This bundle contains 12 single-color cut designs. Every design comes in 5 formats, 60 files in total.</p>
<div class="g">${META.map(m => `<div><svg viewBox="0 0 ${m.w} ${m.h}"><path fill="#C2303A" fill-rule="evenodd" d="${dOf(m)}"/></svg><br>${m.no} · ${m.baslik.replace('&', '&amp;')}</div>`).join('')}</div>
<h2>WHAT'S IN THE ZIP</h2>
<table><tr><th>Folder</th><th>Format</th><th>Use it with</th></tr>
<tr><td>SVG</td><td>Scalable vector</td><td>Cricut Design Space, Silhouette Studio Designer Edition or higher, Inkscape, Illustrator, Glowforge, xTool</td></tr>
<tr><td>DXF</td><td>AutoCAD R12 polylines</td><td>Silhouette Studio Basic Edition, CAD, laser and CNC software</td></tr>
<tr><td>EPS</td><td>Vector (PostScript)</td><td>Adobe Illustrator, CorelDRAW, sign-making software</td></tr>
<tr><td>PDF</td><td>Vector page</td><td>Illustrator, CorelDRAW, Inkscape, print/cut software</td></tr>
<tr><td>PNG</td><td>Transparent, 3000 px long side</td><td>Print then Cut, sublimation, digital crafts</td></tr></table>
<p class="small">Each file is 100 mm (3.94 in) on its long side and can be resized freely. Designs are one color, built from closed paths with no overlapping lines.</p>
<h2>CRICUT DESIGN SPACE</h2><ul><li>Upload &gt; Upload Image &gt; choose the <b>SVG</b> file &gt; Upload &gt; add to canvas.</li>
<li>Resize with the lock icon closed to keep the proportions.</li>
<li>Multi-piece designs (for example 01 Striped Heart) keep their layout because they are one layer. Keep them <b>Attached</b> before cutting. Do not Weld.</li>
<li>Make sure the operation is set to <b>Basic Cut</b>, not Draw or Print.</li></ul>
<h2>SILHOUETTE STUDIO</h2><ul><li>Basic Edition: File &gt; Open &gt; <b>DXF</b>. Designer Edition or higher: open the <b>SVG</b>.</li>
<li>Open the Cut Settings panel and check that the lines are set to Cut.</li></ul>
<h2>LASER, VINYL PLOTTERS AND SIGN SOFTWARE</h2><ul><li>Open the <b>EPS</b>, <b>PDF</b> or <b>DXF</b> file. The design is a filled shape. Most software cuts the outline automatically. If your software needs it, create a contour/cut line from the shape.</li>
<li>Check the size after import (100 mm long side) and adjust it if your software uses a different unit.</li></ul>
<h2>SIZE TIPS</h2>
<div class="box">At 100 mm (4 in), the thinnest detail is about 1.2 mm and the narrowest gap is about 1.0 mm. For adhesive vinyl and HTV we recommend <b>75 mm (3 in) or larger</b>. The text designs (06, 08, 09) look best at 100 mm or wider. Always do a small test cut on your own machine and material first.</div>
<h2>NEED HELP?</h2><p>Send us a message on Etsy and we will be happy to help. Please read the separate <b>Commercial License</b> file before selling finished products.</p>
<p class="small">EnarStudio · Designs created with AI assistance and finished by EnarStudio. Script lettering is based on the Pacifico typeface and XOXO on Outfit (both SIL Open Font License 1.1). Fonts are converted to outlines, so no font installation is needed.</p>`;
const lisans = `${head}<h1>Commercial License</h1><div class="sub">VALENTINE HEARTS · 12 SVG CUT FILES BUNDLE (EN-002)</div>
<p>This license is granted by <b>EnarStudio</b> to the buyer of this digital bundle. By downloading the files you agree to these terms.</p>
<h2>YOU MAY</h2><ul>
<li>Use the designs for personal projects.</li>
<li>Make and sell <b>physical products</b> with the designs: for example vinyl decals, t-shirts and HTV apparel, mugs, tumblers, cards, signs, wood, acrylic and laser-cut items, stickers and printed products. There is no limit on the number of products you make and sell.</li>
<li>Resize, recolor, crop and combine the designs with your own artwork.</li>
<li>Use the designs on print-on-demand platforms <b>only when the design is part of your own finished product design</b> and the original file cannot be downloaded by your customers.</li></ul>
<h2>YOU MAY NOT</h2><ul>
<li>Sell, share, give away or redistribute the digital files, in whole or in part, in their original or modified form. This includes SVG, DXF, EPS, PDF, PNG and any other digital format.</li>
<li>Include the files in other digital products, bundles, templates, clip art packs or cut file collections.</li>
<li>Upload the files to sharing sites, Facebook groups, cloud folders or any place where others can download them.</li>
<li>Use the designs as part of a logo or trademark, or claim the designs as your own.</li>
<li>Use the designs in products that are illegal, hateful or that infringe on the rights of others.</li></ul>
<h2>GENERAL</h2><ul>
<li>The license is personal and cannot be transferred. If you work for a company, one purchase covers one person or small shop.</li>
<li>All rights not expressly granted remain with EnarStudio.</li>
<li>The files are provided as they are. Please do a test cut before producing larger quantities.</li></ul>
<p class="small">Fonts: lettering in designs 06, 08 and 09 is based on Pacifico and design 07 on Outfit, both under the SIL Open Font License 1.1, which allows use in commercial artwork. The designs were created with AI assistance and finished by EnarStudio.</p>
<p class="small">Questions about extended or special licensing: contact EnarStudio through Etsy messages.</p>`;
(async () => {
  const out = path.join(U, '06-User-Guide'); fs.mkdirSync(out, { recursive: true });
  const out2 = path.join(U, '07-Commercial-License'); fs.mkdirSync(out2, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [html, dosya] of [[guide, path.join(out, 'EN002-Valentine-Hearts-User-Guide.pdf')], [lisans, path.join(out2, 'EN002-Valentine-Hearts-Commercial-License.pdf')]]) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${html}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: dosya, format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log(dosya);
  }
  await b.close();
})();
