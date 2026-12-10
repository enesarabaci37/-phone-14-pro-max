// EN-005 musteri belgeleri: User Guide + Commercial License (A4 PDF, Outfit OFL gomulu)
const path = require('path');
const G = require('../vektor/gorsel');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN006');
const { META, img } = G.urun({ kaynak: K, urun: U });
const css = `@page{size:A4;margin:14mm 16mm}body{font-family:O4;color:#1B2440;font-size:9.6pt;line-height:1.42}
h1{font-family:SH;font-weight:normal;color:#1F6FD1;font-size:30pt;margin:0 0 1mm}h2{font-family:O7;font-size:11.5pt;margin:4.5mm 0 1.2mm;letter-spacing:.5px;color:#E63946}
.sub{font-family:O7;letter-spacing:2px;font-size:10pt;margin-bottom:4mm}.brand{font-family:O7;font-size:12pt}.brand span{font-family:O4}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e5dccd;padding:1.2mm 1.5mm;text-align:left;vertical-align:top}th,b{font-family:O7;font-weight:normal}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:2.5mm;margin:3mm 0}.g div{text-align:center;font-size:7.4pt;line-height:1.2}.g .k{height:20mm;display:flex;align-items:center;justify-content:center;background:#FBF5EA;border-radius:2mm;margin-bottom:1mm}
.box{background:#E8F1FB;padding:3.5mm 5mm;border-radius:3mm;margin:3mm 0}ul{margin:1mm 0;padding-left:5mm}li{margin:.7mm 0}.small{font-size:8.4pt;color:#5d6680}`;
const head = `<div class="brand">enar<span>studio</span></div>`;
const guide = `${head}<h1>100 Days of School</h1><div class="sub">SVG + PNG BUNDLE · 12 SHIRT DESIGNS + 6 CLIPART · USER GUIDE</div>
<p>Thank you for your purchase! This bundle has <b>18 designs</b>, each in 5 formats (90 files). Every design opens at <b>10 in (254 mm) on its long side</b>, and the PNG files are <b>300 DPI</b> with a transparent background.</p>
<div class="g">${META.map(m => `<div><div class="k">${img(m.no, 80, 62)}</div>${m.no} · ${m.baslik.replace('Clipart ', '')}<br><span class="small">${(m.w / 25.4).toFixed(1)} x ${(m.h / 25.4).toFixed(1)} in</span></div>`).join('')}</div>
<h2>WHAT'S IN THE ZIP</h2>
<table><tr><th>Folder</th><th>Format</th><th>Use it with</th></tr>
<tr><td>SVG</td><td>Vector, layered by color</td><td>Cricut Design Space, Silhouette Studio Designer Edition or higher, Inkscape, Illustrator</td></tr>
<tr><td>PNG</td><td>300 DPI, transparent</td><td>Sublimation, DTF and DTG printing, Print Then Cut, stickers, mugs, digital crafts</td></tr>
<tr><td>DXF</td><td>AutoCAD R12, one layer per color</td><td>Silhouette Studio Basic Edition, laser and sign software</td></tr>
<tr><td>EPS / PDF</td><td>Vector, full color</td><td>Adobe Illustrator, CorelDRAW, print and sign shops</td></tr></table>
<h2>HOW THE LAYERS WORK</h2>
<div class="box">Each color is a separate layer: <b>dark navy outline</b> plus one layer for each fill color (red, blue, yellow, green, pink and more). The layers fit next to each other like a puzzle and do not overlap, so the design prints cleanly and every color can be cut on its own. Want a <b>one-color</b> design? Hide or delete the dark outline layer and give the other layers the same color, then Attach them. Want only the outline look? Keep the outline layer and weld the rest.</div>
<h2>CRICUT DESIGN SPACE</h2><ul><li>Upload &gt; Upload Image &gt; choose the <b>SVG</b> &gt; Upload. The design comes in with its color layers.</li>
<li>Resize with the lock closed. For heat transfer vinyl (HTV), <b>mirror</b> every mat before cutting and place the shiny side down.</li>
<li>For layered HTV, press the bottom colors first for a few seconds, then add the next colors and do the final press. Follow your vinyl's own time and temperature.</li>
<li>For <b>Print Then Cut</b>, use the <b>PNG</b> (Cricut limits Print Then Cut to about 6.75 x 9.25 in).</li></ul>
<h2>SILHOUETTE STUDIO</h2><ul><li>Basic Edition: open the <b>DXF</b> (Silhouette Basic cannot open SVG). Designer Edition or higher: open the <b>SVG</b>.</li></ul>
<h2>SUBLIMATION, DTF AND PRINTING</h2><ul><li>Use the <b>PNG</b> at 100% size, or scale it down. PNGs are 300 DPI at 10 in, so they stay sharp for adult shirts; for big prints use the SVG, EPS or PDF, which scale without losing quality.</li>
<li>Remember to mirror the image for sublimation printing if your software does not do it for you.</li></ul>
<h2>NEED HELP?</h2><p>Send us a message on Etsy and we will be happy to help. Please read the separate <b>Commercial License</b> file before selling finished products.</p>
<p class="small">Colors on screen and on vinyl or ink can look a little different. Always test with your own machine and material first. Fonts used in the designs are licensed under the SIL Open Font License and are converted to shapes, so you do not need to install any font. Designs created with AI assistance and finished by EnarStudio.</p>`;
const lisans = `${head}<h1>Commercial License</h1><div class="sub">100 DAYS OF SCHOOL SVG + PNG BUNDLE · 18 DESIGNS (EN-006)</div>
<p>This license is granted by <b>EnarStudio</b> to the buyer of this digital bundle. By downloading the files you agree to these terms.</p>
<h2>YOU MAY</h2><ul><li>Use the designs for personal projects.</li>
<li>Make and sell <b>physical products</b> with the designs, for example shirts, tote bags, mugs, tumblers, stickers, signs, classroom decorations, cards and school gifts. There is no limit on the number of products.</li>
<li>Resize, recolor and combine the designs with your own artwork.</li>
<li>Show the designs in photos of your finished products in your shop and on social media.</li></ul>
<h2>YOU MAY NOT</h2><ul><li>Sell, share, give away or redistribute the digital files, in whole or in part, in their original or modified form (SVG, PNG, DXF, EPS, PDF or any other digital format).</li>
<li>Sell the designs as digital downloads, cut files, printables, print-on-demand templates or include them in other digital products or bundles.</li>
<li>Upload the files to sharing sites, groups, cloud folders or anywhere others can download them.</li>
<li>Use the designs as part of a logo or trademark, or claim them as your own.</li>
<li>Use the designs in products that are illegal, hateful or that infringe on the rights of others.</li></ul>
<h2>PRINT ON DEMAND</h2><p>You may use the designs on print-on-demand products (for example on Etsy or your own website) as long as the design is printed on a physical product and the file itself cannot be downloaded by customers.</p>
<h2>GENERAL</h2><ul><li>The license is personal and cannot be transferred. One purchase covers one person or small shop.</li>
<li>All rights not expressly granted remain with EnarStudio.</li><li>The files are provided as they are. Please test before producing larger quantities.</li></ul>
<p class="small">The fonts in the designs are licensed under the SIL Open Font License 1.1 and are converted to shapes. The designs were created with AI assistance and finished by EnarStudio. Questions about extended licensing: contact EnarStudio through Etsy messages.</p>`;
(async () => {
  await G.pdf([[guide, path.join(U, 'Etsy', 'EN006-100-Days-Of-School-User-Guide.pdf')], [lisans, path.join(U, 'Etsy', 'EN006-100-Days-Of-School-Commercial-License.pdf')]], css);
})();
