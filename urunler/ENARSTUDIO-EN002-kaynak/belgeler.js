// EN-002 musteri belgeleri: User Guide + Commercial License (A4 PDF, Outfit OFL gomulu)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN002');
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const ANLAM = JSON.parse(fs.readFileSync(path.join(K, 'anlam.json')));
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const css = `@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant600-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@page{size:A4;margin:15mm 17mm 15mm}body{font-family:O4;color:#3A2A22;font-size:10pt;line-height:1.42}
h1{font-family:CG;font-weight:600;color:#A63A2B;font-size:34pt;margin:0 0 2mm}h2{font-family:O7;font-size:12pt;margin:5mm 0 1.5mm;letter-spacing:.5px}
.sub{font-family:O7;letter-spacing:2px;font-size:11pt;margin-bottom:6mm}.brand{font-family:O7;font-size:12pt}.brand span{font-family:O4}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e6d9c2;padding:1.4mm 1.5mm;text-align:left;vertical-align:top}th{font-family:O7;font-weight:normal}b{font-family:O7;font-weight:normal}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:4mm 0}.g div{text-align:center;font-size:9pt}.g svg{height:17mm;max-width:100%}
.box{background:#F2E6CF;padding:4mm 5mm;border-radius:3mm;margin:4mm 0}ul{margin:1mm 0;padding-left:5mm}li{margin:.8mm 0}.small{font-size:9pt;color:#6b5a5d}`;
const head = `<div class="brand">enar<span>studio</span></div>`;
const guide = `${head}<h1>Kilim Motifs</h1><div class="sub">12 ANATOLIAN SYMBOL SVG CUT FILES · USER GUIDE</div>
<p>Thank you for your purchase! This bundle contains 12 single-color cut designs inspired by traditional Anatolian kilim symbols. Every design comes in 5 formats, 60 files in total.</p>
<div class="g">${META.map(m => `<div><svg viewBox="0 0 ${m.w} ${m.h}"><path fill="#A63A2B" fill-rule="evenodd" d="${dOf(m)}"/></svg><br>${m.no} · ${m.baslik}</div>`).join('')}</div>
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
<li>Multi-piece designs (for example 01 Evil Eye or 08 Burdock) keep their layout because they are one layer. Keep them <b>Attached</b> before cutting. Do not Weld.</li>
<li>Make sure the operation is set to <b>Basic Cut</b>, not Draw or Print.</li></ul>
<h2>SILHOUETTE STUDIO</h2><ul><li>Basic Edition: File &gt; Open &gt; <b>DXF</b>. Designer Edition or higher: open the <b>SVG</b>.</li>
<li>Open the Cut Settings panel and check that the lines are set to Cut.</li></ul>
<h2>LASER, VINYL PLOTTERS AND SIGN SOFTWARE</h2><ul><li>Open the <b>EPS</b>, <b>PDF</b> or <b>DXF</b> file. The design is a filled shape. Most software cuts the outline automatically. If your software needs it, create a contour/cut line from the shape.</li>
<li>Check the size after import (100 mm long side) and adjust it if your software uses a different unit.</li></ul>
<h2>SIZE TIPS</h2>
<div class="box">At 100 mm (4 in), the thinnest detail is about 1.2 mm and the narrowest gap is about 1.0 mm. Most lines in these designs are 5 to 8 mm wide, so they weed easily. For adhesive vinyl and HTV we recommend <b>60 mm (2.4 in) or larger</b>. Always do a small test cut on your own machine and material first.</div>
<h2>THE SYMBOLS</h2>
<p>Kilim weavers in Anatolia have used these symbols for generations. The meanings below are the ones traditionally associated with each motif. Interpretations vary from region to region.</p>
<table>${META.map(m => `<tr><td style="width:48%"><b>${m.no}</b> · ${m.baslik}</td><td>${ANLAM[m.no]}</td></tr>`).join('')}</table>
<h2>NEED HELP?</h2><p>Send us a message on Etsy and we will be happy to help. Please read the separate <b>Commercial License</b> file before selling finished products.</p>
<p class="small">EnarStudio · Designs created with AI assistance and finished by EnarStudio, a small print and cut studio in Taşköprü, Turkey.</p>`;
const lisans = `${head}<h1>Commercial License</h1><div class="sub">KILIM MOTIFS · 12 ANATOLIAN SYMBOL SVG CUT FILES (EN-002)</div>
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
<p class="small">The motifs are based on traditional Anatolian kilim symbols, which are part of a shared cultural heritage. This license covers these specific EnarStudio drawings and files, not the traditional symbols themselves. The designs were created with AI assistance and finished by EnarStudio.</p>
<p class="small">Questions about extended or special licensing: contact EnarStudio through Etsy messages.</p>`;
(async () => {
  const out = path.join(U, 'Etsy'); fs.mkdirSync(out, { recursive: true });
  const out2 = path.join(U, 'Etsy'); fs.mkdirSync(out2, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [html, dosya] of [[guide, path.join(out, 'EN002-Kilim-Motifs-User-Guide.pdf')], [lisans, path.join(out2, 'EN002-Kilim-Motifs-Commercial-License.pdf')]]) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${html}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: dosya, format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log(dosya);
  }
  await b.close();
})();
