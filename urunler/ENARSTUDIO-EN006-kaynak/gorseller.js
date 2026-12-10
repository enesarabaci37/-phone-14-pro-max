// EN-006 Etsy ilan gorselleri (3000x2400) ve Pinterest pinleri (1500x2250).
// Tasarimlar teslim edilen SVG'lerden cizilir. Tisort/canta DIJITAL mockup'tir.
const path = require('path');
const G = require('../vektor/gorsel');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN006');
const { META, M, img } = G.urun({ kaynak: K, urun: U });
const C = { KIRMIZI: '#E63946', MAVI: '#1F6FD1', SARI: '#F6B51E', YESIL: '#2BA84A', PEMBE: '#EF5DA8', KOYU: '#1B2440', KREM: '#FFF8EC', BEYAZ: '#FFFFFF', GRI: '#D9D6D2', ACIKMAVI: '#CFE3F7', KANVAS: '#E9DEC8' };
const clip = META.filter(m => m.clipart);
const konfeti = (op) => `<svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 150 120" preserveAspectRatio="none">${Array.from({ length: 70 }, (_, i) => {
  const x = (i * 37.3) % 150, y = (i * 23.7) % 120, r = (i * 47) % 180, c = [C.KIRMIZI, C.MAVI, C.SARI, C.YESIL, C.PEMBE][i % 5];
  return `<rect x="${x}" y="${y}" width="3" height="1.2" rx=".6" fill="${c}" opacity="${op}" transform="rotate(${r} ${x} ${y})"/>`; }).join('')}</svg>`;
const etiket = (t, bg, fg = '#fff', px = 22) => `<span style="display:inline-block;padding:${px * .45}px ${px * .9}px;border-radius:99px;background:${bg};color:${fg};font-family:O7;font-size:${px}px;letter-spacing:${px / 12}px">${t}</span>`;
const kart = (icerik, w, h, bg = '#fff') => `<div style="width:${w}px;height:${h}px;background:${bg};border-radius:${w * .06}px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(27,36,64,.10)">${icerik}</div>`;
const alt = (t, renk = C.KOYU, px = 17) => `<div style="position:absolute;left:0;right:0;bottom:${px * 1.4}px;text-align:center;font-size:${px}px;letter-spacing:${px / 6}px;color:${renk};opacity:.75">${t}</div>`;
const baslik = (px) => `<span style="color:${C.KIRMIZI}">1</span><span style="color:${C.MAVI}">0</span><span style="color:${C.SARI}">0</span> <span style="color:${C.YESIL}">Days</span>`;
const B = (px, st = '') => `<div style="font-family:FR;font-size:${px}px;line-height:1.05;text-shadow:0 ${px / 22}px 0 ${C.KOYU};${st}">${baslik()} <span style="color:${C.PEMBE}">of School</span></div>`;

const kapak = {
'01-Cover': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:50px 70px;display:flex;flex-direction:column;justify-content:space-between">${konfeti(.35)}
 <div style="position:relative;display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}${etiket('INSTANT DOWNLOAD', C.KIRMIZI, '#fff', 20)}</div>
 <div style="position:relative;text-align:center">${B(104)}<div style="font-family:O7;font-size:38px;letter-spacing:6px;color:${C.KOYU};margin-top:10px">SVG + PNG BUNDLE · 18 DESIGNS</div></div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(4,320px);gap:26px;justify-content:center">
 ${['01', '02', '03', '06', '05', '04', '10', '07'].map(n => kart(img(n, 280, 230), 320, 285)).join('')}</div>
 <div style="position:relative;display:flex;gap:14px;justify-content:center">${['SVG', 'PNG 300 DPI', 'DXF', 'EPS', 'PDF', 'LAYERED BY COLOR'].map((t, i) => etiket(t, [C.MAVI, C.YESIL, C.KIRMIZI, C.SARI, C.PEMBE, C.KOYU][i], '#fff', 20)).join('')}</div></div>`,

'02-Whats-Included': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:46px 60px 70px;color:${C.KOYU};display:flex;flex-direction:column;justify-content:space-between">
 <div style="display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}<div style="font-family:O7;font-size:22px;letter-spacing:4px">WHAT'S INCLUDED</div></div>
 <div style="font-family:FR;font-size:60px;text-align:center;color:${C.MAVI}">12 shirt designs + 6 clipart</div>
 <div style="display:grid;grid-template-columns:repeat(6,220px);gap:26px 18px;justify-content:center">
 ${META.map(m => `<div>${kart(img(m.no, 195, 170), 220, 205)}<div style="font-size:16px;margin-top:6px;text-align:center;line-height:1.25"><b style="font-family:O7">${m.no}</b> · ${m.baslik.replace('Clipart ', '')}</div></div>`).join('')}</div>
 ${alt('EACH DESIGN IN SVG · PNG · DXF · EPS · PDF  =  90 FILES')}</div>`,

'03-Tshirt-Mockup': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(160deg,#e6f0fb,#d3e4f6);padding:40px 60px">
 <div style="position:absolute;top:44px;left:0;right:0;text-align:center;font-family:FR;font-size:58px;color:${C.MAVI}">Ready for the 100th day</div>
 <div style="display:flex;justify-content:center;align-items:flex-end;gap:20px;margin-top:230px">
 ${G.tisort(C.BEYAZ, (w, h) => img('02', w, h * .85), 450)}${G.tisort(C.GRI, (w, h) => img('03', w, h * .85), 520)}${G.tisort(C.BEYAZ, (w, h) => img('06', w, h * .85), 450)}</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 02, 03, 06')}</div>`,

'04-Teacher-Shirt': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px 60px">${konfeti(.25)}
 <div style="position:relative;text-align:center;font-family:FR;font-size:60px;color:${C.KIRMIZI};margin-top:10px">For teachers and kids</div>
 <div style="position:relative;text-align:center;font-size:24px;color:${C.KOYU};margin-top:4px">Matching shirts for the whole classroom</div>
 <div style="position:relative;display:flex;justify-content:center;align-items:flex-end;gap:50px;margin-top:30px">
 ${G.tisort(C.BEYAZ, (w, h) => img('08', w, h * .9), 700)}${G.tisort(C.ACIKMAVI, (w, h) => img('01', w, h * .9), 470)}</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 08 AND 01')}</div>`,

'05-Tote-And-Tee': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(160deg,#fde8f2,#f7d3e5);padding:40px 60px">
 <div style="display:flex;justify-content:center;align-items:center;gap:70px;margin-top:20px">
 ${G.canta(C.KANVAS, (w, h) => img('10', w, h), 600)}${G.tisort(C.BEYAZ, (w, h) => img('07', w, h * .85), 640)}</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 10 AND 07 · ALSO GREAT FOR STICKERS, CARDS AND CLASSROOM DECOR')}</div>`,

'06-Bonus-Clipart': `<div style="position:relative;width:100%;height:100%;background:${C.MAVI};padding:46px 60px;color:#fff">${konfeti(.25)}
 <div style="position:relative;text-align:center;font-family:FR;font-size:64px;color:#fff">Bonus school clipart</div>
 <div style="position:relative;text-align:center;font-size:24px;margin-top:6px">Stickers · classroom decor · cards · cupcake toppers · invitations</div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(3,410px);gap:30px;justify-content:center;margin-top:46px">
 ${clip.map(m => kart(img(m.no, 330, 280), 410, 350)).join('')}</div>
 ${alt('DESIGNS 13 TO 18 · SVG + PNG + DXF + EPS + PDF', '#fff')}</div>`,

'07-Formats-And-Quality': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:60px 80px;display:flex;gap:60px;align-items:center;color:${C.KOYU}">
 <div style="width:640px;display:flex;flex-direction:column;gap:30px;justify-content:center">${kart(img('01', 560, 420), 640, 500)}
  <div style="display:flex;gap:14px;justify-content:center">${M('01').renkler.map(r => `<div style="width:56px;height:56px;border-radius:14px;background:${r};box-shadow:0 2px 6px rgba(0,0,0,.2)"></div>`).join('')}</div>
  <div style="text-align:center;font-size:20px">Each color is its own layer in the SVG</div></div>
 <div style="flex:1">${G.marka(C.KOYU, 26)}
  <div style="font-family:FR;font-size:70px;color:${C.MAVI};margin:20px 0 30px;line-height:1.1">Print or cut,<br>your choice</div>
  ${[['SVG', 'Cricut Design Space, Silhouette Designer+, Inkscape, Illustrator. Layered by color.'], ['PNG', '300 DPI, transparent background, 10 in on the long side. Sublimation, DTF, print then cut.'], ['DXF', 'Silhouette Studio Basic Edition and laser software'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign and print shops']].map(([a, b]) =>
   `<div style="margin-bottom:18px"><div style="font-family:O7;font-size:26px;color:${C.KIRMIZI}">${a}</div><div style="font-size:20px;margin-top:4px;line-height:1.35">${b}</div></div>`).join('')}
  <div style="font-size:19px;line-height:1.6;margin-top:20px;border-top:2px solid #eadfcd;padding-top:18px">· 18 designs, 90 files · 10 in (254 mm) long side, resize freely<br>· Fonts used are SIL Open Font License, converted to shapes<br>· Commercial use for physical products included</div></div></div>`,
};

const pin = {
'01-Bundle-Cover': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px">${konfeti(.35)}
 <div style="position:relative;display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}${etiket('INSTANT DOWNLOAD', C.KIRMIZI, '#fff', 18)}</div>
 <div style="position:relative;text-align:center;margin-top:36px">${B(84)}</div>
 <div style="position:relative;text-align:center;font-family:O7;font-size:32px;letter-spacing:5px;color:${C.KOYU};margin-top:8px">SVG + PNG BUNDLE</div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(2,420px);gap:24px;justify-content:center;margin-top:34px">
 ${['02', '03', '06', '05', '01', '07'].map(n => kart(img(n, 360, 250), 420, 300)).join('')}</div>
 ${alt('18 DESIGNS · SVG PNG DXF EPS PDF', C.KOYU, 18)}</div>`,
'02-Smarter-Shirt': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(170deg,#e6f0fb,#cfe0f4);padding:40px">
 <div style="text-align:center;font-family:FR;font-size:70px;color:${C.MAVI};margin-top:30px;line-height:1.1">100th day of school shirt</div>
 <div style="display:flex;justify-content:center;margin-top:50px">${G.tisort(C.BEYAZ, (w, h) => img('02', w, h * .85), 760)}</div>
 <div style="text-align:center;font-size:28px;color:${C.KOYU};margin-top:30px">Cut with Cricut or print as sublimation and DTF</div>
 ${alt('DIGITAL MOCKUP · DESIGN 02', C.KOYU, 16)}</div>`,
'03-Loved-Shirt': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(170deg,#fde8f2,#f6cfe2);padding:40px">
 <div style="text-align:center;font-family:FR;font-size:72px;color:${C.KIRMIZI};margin-top:30px;line-height:1.1">100 Days Loved</div>
 <div style="text-align:center;font-size:30px;color:${C.KOYU}">perfect for February</div>
 <div style="display:flex;justify-content:center;margin-top:50px">${G.tisort(C.BEYAZ, (w, h) => img('03', w, h * .85), 760)}</div>
 ${alt('DIGITAL MOCKUP · DESIGN 03', C.KOYU, 16)}</div>`,
'04-Whats-Included': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px;color:${C.KOYU}">
 <div style="text-align:center;font-family:FR;font-size:58px;color:${C.MAVI};margin:20px 0 26px">18 designs in one bundle</div>
 <div style="display:grid;grid-template-columns:repeat(3,290px);gap:14px;justify-content:center">${META.map(m => kart(img(m.no, 250, 165), 290, 190)).join('')}</div>
 ${alt('12 SHIRT DESIGNS + 6 CLIPART · INSTANT DOWNLOAD', C.KOYU, 16)}</div>`,
'05-Teacher-Shirt': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px">${konfeti(.25)}
 <div style="position:relative;text-align:center;font-family:FR;font-size:70px;color:${C.KIRMIZI};margin-top:30px;line-height:1.1">Teacher shirt for<br>the 100th day</div>
 <div style="position:relative;display:flex;justify-content:center;margin-top:50px">${G.tisort(C.BEYAZ, (w, h) => img('08', w, h * .9), 760)}</div>
 ${alt('DIGITAL MOCKUP · DESIGN 08', C.KOYU, 16)}</div>`,
'06-School-Clipart': `<div style="position:relative;width:100%;height:100%;background:${C.MAVI};padding:40px;color:#fff">${konfeti(.25)}
 <div style="position:relative;text-align:center;font-family:FR;font-size:70px;margin-top:30px;line-height:1.1">School clipart</div>
 <div style="position:relative;text-align:center;font-size:28px;margin-top:6px">pencil · apple · glasses · donut · rainbow · books</div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(2,400px);gap:24px;justify-content:center;margin-top:50px">${clip.map(m => kart(img(m.no, 320, 250), 400, 320)).join('')}</div></div>`,
};

(async () => {
  const sec = process.argv.slice(2);
  await G.ciz(kapak, '', 1500, 1200, 2, path.join(U, 'Etsy', '1-Kapak-Gorselleri'), 'EN006-', sec);
  await G.ciz(pin, '', 1000, 1500, 1.5, path.join(U, 'Pinterest', '1-Pinler'), 'EN006-Pin-', sec);
})();
