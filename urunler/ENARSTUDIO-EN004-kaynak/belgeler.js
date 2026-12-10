// EN-004 musteri belgeleri: User Guide + Commercial License (A4 PDF, Outfit OFL gomulu)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN004');
const META = JSON.parse(fs.readFileSync(path.join(K, 'referans', 'meta.json')));
const f64 = n => fs.readFileSync(path.join(K, 'font', n)).toString('base64');
const dOf = m => fs.readFileSync(path.join(U, 'Etsy', 'SVG', m.ad + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const css = `@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O4;src:url(data:font/woff2;base64,${f64('outfit400-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:O7;src:url(data:font/woff2;base64,${f64('outfit700-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant.woff2')});unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:CG;src:url(data:font/woff2;base64,${f64('cormorant600-ext.woff2')});unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF}
@page{size:A4;margin:15mm 17mm 15mm}body{font-family:O4;color:#3B1E25;font-size:10pt;line-height:1.42}
h1{font-family:CG;font-weight:600;color:#B8192F;font-size:34pt;margin:0 0 2mm}h2{font-family:O7;font-size:12pt;margin:5mm 0 1.5mm;letter-spacing:.5px}
.sub{font-family:O7;letter-spacing:2px;font-size:11pt;margin-bottom:6mm}.brand{font-family:O7;font-size:12pt}.brand span{font-family:O4}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #dde2ea;padding:1.4mm 1.5mm;text-align:left;vertical-align:top}th{font-family:O7;font-weight:normal}b{font-family:O7;font-weight:normal}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:4mm 0}.g div{text-align:center;font-size:9pt}.g svg{height:13mm;max-width:100%}
.box{background:#FBEFF1;padding:4mm 5mm;border-radius:3mm;margin:4mm 0}ul{margin:1mm 0;padding-left:5mm}li{margin:.8mm 0}.small{font-size:9pt;color:#6b5a5d}`;
const head = `<div class="brand">enar<span>studio</span></div>`;
const guide = `${head}<h1>Valentine Earrings</h1><div class="sub">12 EARRING SVG CUT FILES · REAL SIZE PAIRS · USER GUIDE</div>
<p>Thank you for your purchase! This bundle contains 12 Valentine earring designs. Every file holds <b>one pair at real size</b> with 2.0 mm holes for jump rings. Each design comes in 5 formats, 60 files in total.</p>
<div class="g">${META.map(m => `<div><svg viewBox="0 0 ${m.w} ${m.h}"><path fill="#6B1A2C" fill-rule="evenodd" d="${dOf(m)}"/></svg><br>${m.no} · ${m.baslik}<br><span class="small">pair ${Math.round(m.w)} x ${Math.round(m.h)} mm</span></div>`).join('')}</div>
<h2>WHAT'S IN THE ZIP</h2>
<table><tr><th>Folder</th><th>Format</th><th>Use it with</th></tr>
<tr><td>SVG</td><td>Scalable vector, millimeters</td><td>Cricut Design Space, Silhouette Studio Designer Edition or higher, Inkscape, Illustrator, Glowforge</td></tr>
<tr><td>DXF</td><td>AutoCAD R12 polylines, millimeters</td><td>Silhouette Studio Basic Edition, LightBurn, xTool Creative Space and other laser/CNC software</td></tr>
<tr><td>EPS</td><td>Vector (PostScript)</td><td>Adobe Illustrator, CorelDRAW</td></tr>
<tr><td>PDF</td><td>Vector page at real size</td><td>Illustrator, CorelDRAW, Inkscape, laser software</td></tr>
<tr><td>PNG</td><td>Transparent, 3000 px long side</td><td>Previews, Print then Cut, sublimation earring blanks</td></tr></table>
<h2>SIZES</h2>
<div class="box">The files open at real size: most earrings are <b>30 to 44 mm (1.2 to 1.7 in)</b> wide or tall. The holes are <b>2.0 mm</b> wide and at least about 1.8 mm away from the edge. At this size the thinnest detail is at least 1.5 mm and the narrowest gap at least 1.0 mm. If you make the earrings smaller, the holes and details get smaller too, so we suggest you do not go below about 80% of the original size. <b>Design 04 Heart Dangle</b> has two pieces per earring: link them with a jump ring of about 8 to 10 mm. <b>Design 08 Heart Lock</b> has no small hole: put the jump ring through the lock opening.</div>
<h2>CRICUT DESIGN SPACE</h2><ul><li>Upload &gt; Upload Image &gt; choose the <b>SVG</b> file &gt; Upload &gt; add to canvas. Check the size: the pair should match the size shown under each design on page 1 (for example 82 x 35 mm for design 01).</li>
<li>If the size looks different, resize with the lock icon closed. Keep the design <b>Attached</b>, do not Weld.</li>
<li>Faux leather usually needs a Cricut Maker or Maker 3 with the Fine-Point or Knife blade and the "Faux Leather" material setting. Use a StrongGrip mat and tape thin leather down. Small holes can also be punched by hand after cutting.</li></ul>
<h2>SILHOUETTE STUDIO</h2><ul><li>Basic Edition: File &gt; Open &gt; <b>DXF</b>. Designer Edition or higher: open the <b>SVG</b>.</li>
<li>Check that the lines are set to Cut and choose the material setting for your leather or cardstock.</li></ul>
<h2>LASER (GLOWFORGE, XTOOL, LIGHTBURN AND OTHERS)</h2><ul><li>Open the <b>SVG</b> or <b>DXF</b> file. The design is a filled shape: set the outline to <b>Cut</b> (in LightBurn, the shape lines are cut lines).</li>
<li>Check the size after import: the files are in millimeters. Some programs import SVG at 72 or 96 DPI; if the size is wrong, use the DXF or scale it to the pair size shown on page 1.</li>
<li>Good materials: 3 mm wood or MDF, 3 mm acrylic, faux leather, cork. Do a test cut first to find your own power and speed settings.</li></ul>
<h2>FINISHING</h2><ul><li>Add a jump ring (6 to 8 mm) and an ear wire. For faux leather, a little edge paint or a dab of glue on the cut edges gives a clean finish.</li>
<li>For wood, sand lightly and seal the earrings before attaching the hardware.</li></ul>
<h2>NEED HELP?</h2><p>Send us a message on Etsy and we will be happy to help. Please read the separate <b>Commercial License</b> file before selling finished earrings.</p>
<p class="small">Always do a test cut with your own machine and material first. The files are checked digitally; cutting results depend on your machine, blade and material.</p>
<p class="small">EnarStudio · Designs created with AI assistance and finished by EnarStudio, a small print and cut studio in Taşköprü, Turkey.</p>`;
const lisans = `${head}<h1>Commercial License</h1><div class="sub">VALENTINE EARRINGS · 12 SVG CUT FILES (EN-004)</div>
<p>This license is granted by <b>EnarStudio</b> to the buyer of this digital bundle. By downloading the files you agree to these terms.</p>
<h2>YOU MAY</h2><ul>
<li>Use the designs for personal projects.</li>
<li>Make and sell <b>physical products</b> with the designs: for example faux leather, wood, acrylic, cork or clay earrings, keychains, pendants, ornaments, gift tags and stickers. There is no limit on the number of products you make and sell.</li>
<li>Resize, recolor and combine the designs with your own artwork.</li>
<li>Show the designs in photos of your finished products in your shop and on social media.</li></ul>
<h2>YOU MAY NOT</h2><ul>
<li>Sell, share, give away or redistribute the digital files, in whole or in part, in their original or modified form. This includes SVG, DXF, EPS, PDF, PNG and any other digital format.</li>
<li>Sell the designs as cut files, laser files, templates or printables, or include them in other digital products or bundles.</li>
<li>Upload the files to sharing sites, Facebook groups, cloud folders or any place where others can download them.</li>
<li>Use the designs as part of a logo or trademark, or claim the designs as your own.</li>
<li>Use the designs in products that are illegal, hateful or that infringe on the rights of others.</li></ul>
<h2>GENERAL</h2><ul>
<li>The license is personal and cannot be transferred. One purchase covers one person or small shop.</li>
<li>All rights not expressly granted remain with EnarStudio.</li>
<li>The files are provided as they are. Please do a test cut before producing larger quantities.</li></ul>
<p class="small">No fonts are used in the cut files. The designs were created with AI assistance and finished by EnarStudio.</p>
<p class="small">Questions about extended or special licensing: contact EnarStudio through Etsy messages.</p>`;
(async () => {
  const out = path.join(U, 'Etsy'); fs.mkdirSync(out, { recursive: true });
  const out2 = path.join(U, 'Etsy'); fs.mkdirSync(out2, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [html, dosya] of [[guide, path.join(out, 'EN004-Valentine-Earrings-User-Guide.pdf')], [lisans, path.join(out2, 'EN004-Valentine-Earrings-Commercial-License.pdf')]]) {
    await p.setContent(`<html><head><style>${css}</style></head><body>${html}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: dosya, format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log(dosya);
  }
  await b.close();
})();
