// Sevgililer gunu PNG bundle'lari (EN-007 / EN-008) icin ortak kapak + pin sablonu.
// Tasarimlar teslim edilen SVG'lerden cizilir. Tisort/canta DIJITAL mockup'tir.
const path = require('path');
const G = require('./gorsel');

module.exports = async function (K, kod, cfg) {
  const U = path.join(K, '..', 'ENARSTUDIO-' + kod);
  const { META, M, img } = G.urun({ kaynak: K, urun: U });
  const C = { KIRMIZI: '#E63946', PEMBE: '#F25C8A', ACIK: '#F9A8C9', KOYU: '#2E1A2B', KREM: '#FFF5F7', BEYAZ: '#FFFFFF', GRI: '#D9D6D2', VURGU: cfg.vurgu, KANVAS: '#E9DEC8' };
  const clip = META.filter(m => m.clipart);
  const kalpler = (op) => `<svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 150 120" preserveAspectRatio="none">${Array.from({ length: 34 }, (_, i) => {
    const x = (i * 37.3) % 150, y = (i * 23.7) % 120, s = 1.2 + (i % 3) * .6, c = [C.KIRMIZI, C.PEMBE, C.ACIK][i % 3];
    return `<path transform="translate(${x} ${y}) scale(${s / 10})" d="M5 9 C4.5 8.6 .8 6.2 .3 3.8 C-.1 1.8 1.2 .4 2.8 .4 C3.9 .4 4.6 1 5 1.8 C5.4 1 6.1 .4 7.2 .4 C8.8 .4 10.1 1.8 9.7 3.8 C9.2 6.2 5.5 8.6 5 9Z" fill="${c}" opacity="${op}"/>`; }).join('')}</svg>`;
  const etiket = (t, bg, fg = '#fff', px = 22) => `<span style="display:inline-block;padding:${px * .45}px ${px * .9}px;border-radius:99px;background:${bg};color:${fg};font-family:O7;font-size:${px}px;letter-spacing:${px / 12}px">${t}</span>`;
  const kart = (icerik, w, h, bg = '#fff') => `<div style="width:${w}px;height:${h}px;background:${bg};border-radius:${w * .06}px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(46,26,43,.10)">${icerik}</div>`;
  const alt = (t, renk = C.KOYU, px = 17) => `<div style="position:absolute;left:0;right:0;bottom:${px * 1.4}px;text-align:center;font-size:${px}px;letter-spacing:${px / 6}px;color:${renk};opacity:.75">${t}</div>`;
  const B = (px) => `<div style="font-family:PA;font-size:${px}px;line-height:1.25;color:${C.KIRMIZI};text-shadow:0 ${px / 24}px 0 ${C.KOYU}">${cfg.baslik}</div>`;
  const s = cfg.sec;  // one cikan tasarim numaralari

  const kapak = {
  '01-Cover': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:50px 70px;display:flex;flex-direction:column;justify-content:space-between">${kalpler(.25)}
   <div style="position:relative;display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}${etiket('INSTANT DOWNLOAD', C.KIRMIZI, '#fff', 20)}</div>
   <div style="position:relative;text-align:center">${B(100)}<div style="font-family:O7;font-size:38px;letter-spacing:6px;color:${C.KOYU};margin-top:6px">PNG + SVG BUNDLE · 18 DESIGNS</div></div>
   <div style="position:relative;display:grid;grid-template-columns:repeat(4,320px);gap:26px;justify-content:center">
   ${s.kapak.map(n => kart(img(n, 280, 230), 320, 285)).join('')}</div>
   <div style="position:relative;display:flex;gap:14px;justify-content:center">${['PNG 300 DPI', 'TRANSPARENT', 'SUBLIMATION', 'DTF', 'SVG', 'DXF · EPS · PDF'].map((t, i) => etiket(t, [C.KIRMIZI, C.PEMBE, C.VURGU, C.KOYU, C.PEMBE, C.KIRMIZI][i], '#fff', 20)).join('')}</div></div>`,

  '02-Whats-Included': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:46px 60px 70px;color:${C.KOYU};display:flex;flex-direction:column;justify-content:space-between">
   <div style="display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}<div style="font-family:O7;font-size:22px;letter-spacing:4px">WHAT'S INCLUDED</div></div>
   <div style="font-family:PA;font-size:56px;text-align:center;color:${C.KIRMIZI}">12 shirt designs + 6 clipart</div>
   <div style="display:grid;grid-template-columns:repeat(6,220px);gap:26px 18px;justify-content:center">
   ${META.map(m => `<div>${kart(img(m.no, 195, 170), 220, 205)}<div style="font-size:16px;margin-top:6px;text-align:center;line-height:1.25"><b style="font-family:O7">${m.no}</b> · ${m.baslik.replace('Clipart ', '')}</div></div>`).join('')}</div>
   ${alt('EACH DESIGN IN PNG · SVG · DXF · EPS · PDF  =  90 FILES')}</div>`,

  '03-Tshirt-Mockup': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(160deg,#fde8f0,#f7d3e2);padding:40px 60px">
   <div style="position:absolute;top:44px;left:0;right:0;text-align:center;font-family:PA;font-size:58px;color:${C.KIRMIZI}">${cfg.mockup1}</div>
   <div style="display:flex;justify-content:center;align-items:flex-end;gap:20px;margin-top:230px">
   ${G.tisort(C.BEYAZ, (w, h) => img(s.uc[0], w, h * .85), 450)}${G.tisort(C.GRI, (w, h) => img(s.uc[1], w, h * .85), 520)}${G.tisort(C.BEYAZ, (w, h) => img(s.uc[2], w, h * .85), 450)}</div>
   ${alt('DIGITAL MOCKUP · DESIGNS ' + s.uc.join(', '))}</div>`,

  '04-Shirt-Close-Up': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px 60px">${kalpler(.2)}
   <div style="position:relative;text-align:center;font-family:PA;font-size:58px;color:${C.KIRMIZI};margin-top:10px">${cfg.mockup2}</div>
   <div style="position:relative;text-align:center;font-size:24px;color:${C.KOYU};margin-top:4px">${cfg.mockup2alt}</div>
   <div style="position:relative;display:flex;justify-content:center;align-items:flex-end;gap:50px;margin-top:30px">
   ${G.tisort(C.BEYAZ, (w, h) => img(s.iki[0], w, h * .9), 700)}${G.tisort(cfg.tisort2, (w, h) => img(s.iki[1], w, h * .9), 470)}</div>
   ${alt('DIGITAL MOCKUP · DESIGNS ' + s.iki.join(' AND '))}</div>`,

  '05-Tote-And-Tee': `<div style="position:relative;width:100%;height:100%;background:linear-gradient(160deg,#fde8f2,#f7d3e5);padding:40px 60px">
   <div style="display:flex;justify-content:center;align-items:center;gap:70px;margin-top:20px">
   ${G.canta(C.KANVAS, (w, h) => img(s.canta[0], w, h), 600)}${G.tisort(C.BEYAZ, (w, h) => img(s.canta[1], w, h * .85), 640)}</div>
   ${alt('DIGITAL MOCKUP · DESIGNS ' + s.canta.join(' AND ') + ' · ALSO GREAT FOR MUGS, TUMBLERS, STICKERS AND CARDS')}</div>`,

  '06-Bonus-Clipart': `<div style="position:relative;width:100%;height:100%;background:${C.KIRMIZI};padding:46px 60px;color:#fff">${kalpler(.18)}
   <div style="position:relative;text-align:center;font-family:PA;font-size:62px;color:#fff">${cfg.clipBaslik}</div>
   <div style="position:relative;text-align:center;font-size:24px;margin-top:6px">Stickers · cards · gift tags · mugs · tumblers</div>
   <div style="position:relative;display:grid;grid-template-columns:repeat(3,410px);gap:30px;justify-content:center;margin-top:40px">
   ${clip.map(m => kart(img(m.no, 330, 280), 410, 350)).join('')}</div>
   ${alt('DESIGNS 13 TO 18 · PNG + SVG + DXF + EPS + PDF', '#fff')}</div>`,

  '07-Formats-And-Quality': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:60px 80px;display:flex;gap:60px;align-items:center;color:${C.KOYU}">
   <div style="width:640px;display:flex;flex-direction:column;gap:30px;justify-content:center">${kart(img(s.kalite, 560, 420), 640, 500)}
    <div style="display:flex;gap:14px;justify-content:center">${M(s.kalite).renkler.map(r => `<div style="width:56px;height:56px;border-radius:14px;background:${r};box-shadow:0 2px 6px rgba(0,0,0,.2)"></div>`).join('')}</div>
    <div style="text-align:center;font-size:20px">Each color is its own layer in the SVG</div></div>
   <div style="flex:1">${G.marka(C.KOYU, 26)}
    <div style="font-family:PA;font-size:64px;color:${C.KIRMIZI};margin:20px 0 30px;line-height:1.3">Print or cut,<br>your choice</div>
    ${[['PNG', '300 DPI, transparent background, 10 in on the long side. Sublimation, DTF, DTG, print then cut, stickers.'], ['SVG', 'Cricut Design Space, Silhouette Designer+, Inkscape, Illustrator. Layered by color for HTV.'], ['DXF', 'Silhouette Studio Basic Edition and laser software'], ['EPS / PDF', 'Illustrator, CorelDRAW, sign and print shops']].map(([a, b]) =>
     `<div style="margin-bottom:18px"><div style="font-family:O7;font-size:26px;color:${C.PEMBE}">${a}</div><div style="font-size:20px;margin-top:4px;line-height:1.35">${b}</div></div>`).join('')}
    <div style="font-size:19px;line-height:1.6;margin-top:20px;border-top:2px solid #f0d9e2;padding-top:18px">· 18 designs, 90 files · 10 in (254 mm) long side, resize freely<br>· Fonts used are SIL Open Font License, converted to shapes<br>· Commercial use for physical products included</div></div></div>`,
  };

  const pin = {
  '01-Bundle-Cover': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px">${kalpler(.25)}
   <div style="position:relative;display:flex;justify-content:space-between;align-items:center">${G.marka(C.KOYU, 26)}${etiket('INSTANT DOWNLOAD', C.KIRMIZI, '#fff', 18)}</div>
   <div style="position:relative;text-align:center;margin-top:30px">${B(80)}</div>
   <div style="position:relative;text-align:center;font-family:O7;font-size:30px;letter-spacing:5px;color:${C.KOYU};margin-top:4px">PNG + SVG BUNDLE</div>
   <div style="position:relative;display:grid;grid-template-columns:repeat(2,420px);gap:24px;justify-content:center;margin-top:30px">
   ${s.pin.map(n => kart(img(n, 360, 250), 420, 300)).join('')}</div>
   ${alt('18 DESIGNS · PNG SVG DXF EPS PDF', C.KOYU, 18)}</div>`,
  ...Object.fromEntries(cfg.pinTisort.map(([ad, no, bas, alt1, bg]) => [ad, `<div style="position:relative;width:100%;height:100%;background:${bg};padding:40px">
   <div style="text-align:center;font-family:PA;font-size:66px;color:${C.KIRMIZI};margin-top:30px;line-height:1.25">${bas}</div>
   <div style="text-align:center;font-size:30px;color:${C.KOYU}">${alt1}</div>
   <div style="display:flex;justify-content:center;margin-top:40px">${G.tisort(C.BEYAZ, (w, h) => img(no, w, h * .85), 760)}</div>
   ${alt('DIGITAL MOCKUP · DESIGN ' + no, C.KOYU, 16)}</div>`])),
  '04-Whats-Included': `<div style="position:relative;width:100%;height:100%;background:${C.KREM};padding:40px;color:${C.KOYU}">
   <div style="text-align:center;font-family:PA;font-size:54px;color:${C.KIRMIZI};margin:14px 0 22px">18 designs in one bundle</div>
   <div style="display:grid;grid-template-columns:repeat(3,290px);gap:14px;justify-content:center">${META.map(m => kart(img(m.no, 250, 165), 290, 190)).join('')}</div>
   ${alt('12 SHIRT DESIGNS + 6 CLIPART · INSTANT DOWNLOAD', C.KOYU, 16)}</div>`,
  '06-Clipart': `<div style="position:relative;width:100%;height:100%;background:${C.KIRMIZI};padding:40px;color:#fff">${kalpler(.18)}
   <div style="position:relative;text-align:center;font-family:PA;font-size:66px;margin-top:30px;line-height:1.25">${cfg.clipBaslik}</div>
   <div style="position:relative;text-align:center;font-size:28px;margin-top:6px">${cfg.clipListe}</div>
   <div style="position:relative;display:grid;grid-template-columns:repeat(2,400px);gap:24px;justify-content:center;margin-top:44px">${clip.map(m => kart(img(m.no, 320, 250), 400, 320)).join('')}</div></div>`,
  };

  const sec = process.argv.slice(2);
  await G.ciz(kapak, '', 1500, 1200, 2, path.join(U, 'Etsy', '1-Kapak-Gorselleri'), kod + '-', sec);
  await G.ciz(pin, '', 1000, 1500, 1.5, path.join(U, 'Pinterest', '1-Pinler'), kod + '-Pin-', sec);
};
