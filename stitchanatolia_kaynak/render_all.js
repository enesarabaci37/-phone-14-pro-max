const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const FILE = {
  nazar: 'Anatolian_Kilim_Nazar_Cross_Stitch_Pattern.pdf',
  tree_of_life: 'Anatolian_Kilim_Tree_of_Life_Cross_Stitch_Pattern.pdf',
  elibelinde: 'Anatolian_Kilim_Elibelinde_Cross_Stitch_Pattern.pdf',
  bereket: 'Anatolian_Kilim_Bereket_Cross_Stitch_Pattern.pdf',
  mini_nazar: 'Mini_Nazar_Evil_Eye_Cross_Stitch_Set.pdf',
  goz_seti: 'Kilim_Goz_Evil_Eye_Sampler_Cross_Stitch_Pattern.pdf',
  kurt_agzi: 'Anatolian_Kilim_Kurt_Agzi_Wolf_Cross_Stitch_Pattern.pdf',
  yildiz: 'Anatolian_Kilim_Yildiz_Star_Cross_Stitch_Pattern.pdf',
  noel_susleri: 'Kilim_Christmas_Ornaments_Cross_Stitch_Pattern.pdf',
  noel_agaci: 'Anatolian_Kilim_Christmas_Tree_Cross_Stitch_Pattern.pdf',
  kus: 'Anatolian_Kilim_Kus_Birds_Cross_Stitch_Pattern.pdf',
  pitrak: 'Anatolian_Kilim_Pitrak_Cross_Stitch_Pattern.pdf',
  kocboynuzu: 'Anatolian_Kilim_Kocboynuzu_Rams_Horn_Cross_Stitch_Pattern.pdf',
  ayrac_seti: 'Kilim_Bookmark_Cross_Stitch_Pattern_Set.pdf',
  altlik_seti: 'Kilim_Coaster_Cross_Stitch_Pattern_Set.pdf',
  iznik: 'Iznik_Tile_Cross_Stitch_Pattern.pdf',
  lale: 'Ottoman_Tulip_Lale_Cross_Stitch_Pattern.pdf',
  kediler: 'Istanbul_Cats_Cross_Stitch_Pattern.pdf',
};
const ONLY = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const slug of Object.keys(FILE)) {
    if (ONLY.length && !ONLY.includes(slug)) continue;
    const OUT = path.join(__dirname, 'out', slug);
    fs.mkdirSync(OUT, { recursive: true });
    const p = await b.newPage({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 1.5 });
    await p.goto('file://' + path.join(__dirname, 'pattern2.html') + '#' + slug);
    await p.waitForSelector('body[data-ready="1"]');
    await p.waitForTimeout(400);
    await p.pdf({ path: path.join(OUT, FILE[slug]), format: 'A4', printBackground: true, preferCSSPageSize: true });
    const pages = await p.$$('.page');
    for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(OUT, 'page_' + (i + 1) + '.png') });
    await p.close();
    const q = await b.newPage({ viewport: { width: 2100, height: 1700 } });
    await q.goto('file://' + path.join(__dirname, 'listing2.html') + '#' + slug);
    await q.waitForSelector('body[data-ready="1"]');
    await q.waitForTimeout(400);
    await (await q.$('#m1')).screenshot({ path: path.join(OUT, 'etsy_gorsel_1_kapak.png') });
    await (await q.$('#m2')).screenshot({ path: path.join(OUT, 'etsy_gorsel_2_icerik.png') });
    await q.close();
    console.log('done', slug);
  }
  await b.close();
})();
