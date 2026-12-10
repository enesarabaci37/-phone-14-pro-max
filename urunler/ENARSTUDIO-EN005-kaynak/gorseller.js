// EN-005 Etsy ilan gorselleri (3000x2400) ve Pinterest pinleri (1500x2250).
// Tasarimlar teslim edilen SVG'lerden cizilir. Tisort/canta DIJITAL mockup'tir.
const path = require('path');
const G = require('../vektor/gorsel');
const K = __dirname, U = path.join(K, '..', 'ENARSTUDIO-EN005');
const { META, M, img } = G.urun({ kaynak: K, urun: U });
const C = { MOR: '#5B2A86', YESIL: '#1E8A44', ALTIN: '#E3A72F', KOYU: '#2B1640', KREM: '#FBF5EA', BEYAZ: '#FFFFFF', GRI: '#D9D6D2', KANVAS: '#E9DEC8' };
const ana = META.filter(m => !m.clipart), clip = META.filter(m => m.clipart);
const desen = (op) => `<svg style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="none" viewBox="0 0 30 24">${Array.from({ length: 12 }, (_, i) => Array.from({ length: 10 }, (_, j) =>
  `<path d="M${i * 3 + (j % 2) * 1.5} ${j * 2.6 - 1.3}l1.5 1.3-1.5 1.3-1.5-1.3z" fill="${[C.YESIL, C.ALTIN, '#7a45a8'][(i + j) % 3]}" opacity="${op}"/>`).join('')).join('')}</svg>`;
const etiket = (t, bg, fg = '#fff', px = 22) => `<span style="display:inline-block;padding:${px * .45}px ${px * .9}px;border-radius:99px;background:${bg};color:${fg};font-family:O7;font-size:${px}px;letter-spacing:${px / 12}px">${t}</span>`;
const kart = (icerik, w, h, bg = '#fff') => `<div style="width:${w}px;height:${h}px;background:${bg};border-radius:${w * .06}px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(43,22,64,.12)">${icerik}</div>`;
const alt = (t, renk = C.KOYU, px = 17) => `<div style="position:absolute;left:0;right:0;bottom:${px * 1.4}px;text-align:center;font-size:${px}px;letter-spacing:${px / 6}px;color:${renk};opacity:.75">${t}</div>`;

const kapak = {
'01-Cover': `<div style="position:relative;width:100%;height:100%;background:radial-gradient(circle at 50% 30%,#6d3aa0,${C.MOR} 55%,#3b1a5c);padding:50px 70px;color:#fff;display:flex;flex-direction:column;justify-content:space-between">${desen(.10)}
 <div style="position:relative;display:flex;justify-content:space-between;align-items:center">${G.marka('#fff', 26)}${etiket('INSTANT DOWNLOAD', C.ALTIN, C.KOYU, 20)}</div>
 <div style="position:relative;text-align:center;margin-top:6px"><div style="font-family:SH;font-size:132px;color:${C.ALTIN};line-height:1.1;text-shadow:0 5px 0 ${C.KOYU}">Mardi Gras</div>
 <div style="font-family:O7;font-size:40px;letter-spacing:6px;margin-top:4px">SVG + PNG BUNDLE · 18 DESIGNS</div></div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(4,320px);gap:26px;justify-content:center">
 ${['01', '02', '06', '09', '05', '08', '10', '04'].map(n => kart(img(n, 280, 230), 320, 285)).join('')}</div>
 <div style="position:relative;display:flex;gap:14px;justify-content:center">${['SVG', 'PNG 300 DPI', 'DXF', 'EPS', 'PDF', 'LAYERED BY COLOR'].map((t, i) => etiket(t, i % 2 ? C.YESIL : '#fff', i % 2 ? '#fff' : C.MOR, 20)).join('')}</div></div>`,

'02-Whats-Included': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:46px 60px 70px;color:${C.KOYU};display:flex;flex-direction:column;justify-content:space-between">
 <div style="display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}<div style="font-family:O7;font-size:22px;letter-spacing:4px">WHAT'S INCLUDED</div></div>
 <div style="font-family:SH;font-size:60px;text-align:center;color:${C.MOR}">12 shirt designs + 6 clipart</div>
 <div style="display:grid;grid-template-columns:repeat(6,220px);gap:26px 18px;justify-content:center">
 ${META.map(m => `<div>${kart(img(m.no, 195, 170), 220, 205)}<div style="font-size:16px;margin-top:6px;text-align:center;line-height:1.25"><b style="font-family:O7">${m.no}</b> · ${m.baslik.replace('Clipart ', '')}</div></div>`).join('')}</div>
 ${alt('EACH DESIGN IN SVG · PNG · DXF · EPS · PDF  =  90 FILES')}</div>`,

'03-Tshirt-Mockup': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(160deg,#efe6f6,#e3d6ee);padding:40px 60px">
 <div style="display:flex;justify-content:center;align-items:flex-end;gap:20px;margin-top:230px">
 ${G.tisort(C.BEYAZ, (w, h) => img('02', w, h * .85), 450)}${G.tisort(C.GRI, (w, h) => img('08', w, h * .85), 520)}${G.tisort(C.BEYAZ, (w, h) => img('05', w * .8, h * .9), 450)}</div>
 <div style="position:absolute;top:44px;left:0;right:0;text-align:center;font-family:SH;font-size:56px;color:${C.MOR}">Ready for parade day</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 02, 08, 05')}</div>`,

'04-Mama-And-Mini': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px 60px">
 <div style="text-align:center;font-family:SH;font-size:60px;color:${C.MOR};margin-top:10px">Matching Mama &amp; Mini</div>
 <div style="text-align:center;font-size:24px;color:${C.KOYU};margin-top:4px">Two designs made to match, for family shirts</div>
 <div style="display:flex;justify-content:center;align-items:flex-end;gap:50px;margin-top:30px">
 ${G.tisort(C.BEYAZ, (w, h) => img('06', w, h * .6), 700)}${G.tisort(C.GRI, (w, h) => img('07', w, h * .6), 470)}</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 06 AND 07')}</div>`,

'05-Tote-And-Tee': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(160deg,#e8f2ea,#d6e8da);padding:40px 60px">
 <div style="display:flex;justify-content:center;align-items:center;gap:70px;margin-top:20px">
 ${G.canta(C.KANVAS, (w, h) => img('09', w, h), 600)}${G.tisort(C.BEYAZ, (w, h) => img('10', w, h * .8), 640)}</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 09 AND 10 · ALSO GREAT FOR MUGS, TUMBLERS AND STICKERS')}</div>`,

'06-Bonus-Clipart': `<div style="position:relative;width:100%;height:100%;background:radial-gradient(circle at 50% 40%,#6d3aa0,${C.MOR} 60%,#3b1a5c);padding:46px 60px;color:#fff">${desen(.08)}
 <div style="position:relative;text-align:center;font-family:SH;font-size:64px;color:${C.ALTIN}">Bonus Mardi Gras clipart</div>
 <div style="position:relative;text-align:center;font-size:24px;margin-top:6px">Stickers · cupcake toppers · party signs · invitations · cards</div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(3,410px);gap:30px;justify-content:center;margin-top:46px">
 ${clip.map(m => kart(img(m.no, 330, 280), 410, 350)).join('')}</div>
 ${alt('DESIGNS 13 TO 18 · SVG + PNG + DXF + EPS + PDF', '#fff')}</div>`,

'07-Formats-And-Quality': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:60px 80px;display:flex;gap:60px;align-items:center;color:${C.KOYU}">
 <div style="width:640px;display:flex;flex-direction:column;gap:30px;justify-content:center">${kart(img('03', 560, 420), 640, 500)}
  <div style="display:flex;gap:14px;justify-content:center">${M('03').renkler.map(r => `<div style="width:60px;height:60px;border-radius:14px;background:${r};box-shadow:0 2px 6px rgba(0,0,0,.2)"></div>`).join('')}</div>
  <div style="text-align:center;font-size:20px">Each color is its own layer in the SVG</div></div>
 <div style="flex:1">${G.marka(C.KOYU, 26)}
  <div style="font-family:SH;font-size:70px;color:${C.MOR};margin:20px 0 30px;line-height:1.1">Print or cut,<br>your choice</div>
  ${[['SVG', 'Cricut Design Space, Silhouette Designer+, Inkscape, Illustrator. Layered by color.'], ['PNG', '300 DPI, transparent background, 10 in on the long side. Sublimation, DTF, print then cut.'], ['DXF', 'Silhouette Studio Basic Edition and laser software'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign and print shops']].map(([a, b]) =>
   `<div style="margin-bottom:18px"><div style="font-family:O7;font-size:26px;color:${C.YESIL}">${a}</div><div style="font-size:20px;margin-top:4px;line-height:1.35">${b}</div></div>`).join('')}
  <div style="font-size:19px;line-height:1.6;margin-top:20px;border-top:2px solid #e5dccd;padding-top:18px">· 18 designs, 90 files · 10 in (254 mm) long side, resize freely<br>· Fonts used are SIL Open Font License, converted to shapes<br>· Commercial use for physical products included</div></div></div>`,
};

const pin = {
'01-Bundle-Cover': `<div style="position:relative;width:100%;height:100%;background:radial-gradient(circle at 50% 30%,#6d3aa0,${C.MOR} 55%,#3b1a5c);padding:40px;color:#fff">${desen(.10)}
 <div style="position:relative;display:flex;justify-content:space-between;align-items:center">${G.marka('#fff', 26)}${etiket('INSTANT DOWNLOAD', C.ALTIN, C.KOYU, 18)}</div>
 <div style="position:relative;text-align:center;font-family:SH;font-size:104px;color:${C.ALTIN};margin-top:40px;text-shadow:0 5px 0 ${C.KOYU}">Mardi Gras</div>
 <div style="position:relative;text-align:center;font-family:O7;font-size:34px;letter-spacing:5px">SVG + PNG BUNDLE</div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(2,420px);gap:24px;justify-content:center;margin-top:40px">
 ${['01', '06', '09', '02', '05', '10'].map(n => kart(img(n, 360, 250), 420, 300)).join('')}</div>
 ${alt('18 DESIGNS · SVG PNG DXF EPS PDF', '#fff', 18)}</div>`,
'02-Parade-Shirts': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(170deg,#efe6f6,#dccbea);padding:40px">
 <div style="text-align:center;font-family:SH;font-size:72px;color:${C.MOR};margin-top:30px;line-height:1.1">Mardi Gras shirt ideas</div>
 <div style="display:flex;justify-content:center;margin-top:50px">${G.tisort(C.BEYAZ, (w, h) => img('02', w, h * .85), 760)}</div>
 <div style="text-align:center;font-size:28px;color:${C.KOYU};margin-top:30px">Cut with Cricut or print as sublimation and DTF</div>
 ${alt('DIGITAL MOCKUP · DESIGN 02', C.KOYU, 16)}</div>`,
'03-Mama-And-Mini': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px">
 <div style="text-align:center;font-family:SH;font-size:76px;color:${C.MOR};margin-top:30px">Mama &amp; Mini</div>
 <div style="text-align:center;font-size:30px;color:${C.KOYU}">matching Mardi Gras shirts</div>
 <div style="display:flex;justify-content:center;align-items:flex-end;gap:10px;margin-top:170px">${G.tisort(C.BEYAZ, (w, h) => img('06', w, h * .6), 540)}${G.tisort(C.GRI, (w, h) => img('07', w, h * .6), 350)}</div>
 ${alt('DIGITAL MOCKUP · DESIGNS 06 AND 07', C.KOYU, 16)}</div>`,
'04-Whats-Included': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px;color:${C.KOYU}">
 <div style="text-align:center;font-family:SH;font-size:58px;color:${C.MOR};margin:20px 0 26px">18 Mardi Gras designs</div>
 <div style="display:grid;grid-template-columns:repeat(3,290px);gap:14px;justify-content:center">${META.map(m => kart(img(m.no, 250, 165), 290, 190)).join('')}</div>
 ${alt('12 SHIRT DESIGNS + 6 CLIPART · INSTANT DOWNLOAD', C.KOYU, 16)}</div>`,
'05-Bonus-Clipart': `<div style="position:relative;width:100%;height:100%;background:radial-gradient(circle at 50% 40%,#6d3aa0,${C.MOR} 60%,#3b1a5c);padding:40px;color:#fff">${desen(.08)}
 <div style="position:relative;text-align:center;font-family:SH;font-size:70px;color:${C.ALTIN};margin-top:30px;line-height:1.1">Mardi Gras clipart</div>
 <div style="position:relative;text-align:center;font-size:28px;margin-top:6px">fleur de lis · mask · crown · beads · jester hat</div>
 <div style="position:relative;display:grid;grid-template-columns:repeat(2,400px);gap:24px;justify-content:center;margin-top:50px">${clip.map(m => kart(img(m.no, 320, 250), 400, 320)).join('')}</div></div>`,
'06-Tote-Bag': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(170deg,#e8f2ea,#d0e4d4);padding:40px">
 <div style="text-align:center;font-family:SH;font-size:64px;color:${C.YESIL};margin-top:30px;line-height:1.1">Laissez les bons<br>temps rouler</div>
 <div style="display:flex;justify-content:center;margin-top:50px">${G.canta(C.KANVAS, (w, h) => img('09', w, h), 640)}</div>
 ${alt('DIGITAL MOCKUP · DESIGN 09', C.KOYU, 16)}</div>`,
};

(async () => {
  const sec = process.argv.slice(2);
  await G.ciz(kapak, '', 1500, 1200, 2, path.join(U, 'Etsy', '1-Kapak-Gorselleri'), 'EN005-', sec);
  await G.ciz(pin, '', 1000, 1500, 1.5, path.join(U, 'Pinterest', '1-Pinler'), 'EN005-Pin-', sec);
})();
