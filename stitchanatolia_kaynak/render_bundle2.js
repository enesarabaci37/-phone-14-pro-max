// Üçlü paketler: node render_bundle2.js noel nazar
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const CFG = {
  noel: { folder: '14_Noel_Paketi', pdf: 'Kilim_Christmas_Collection_3_Cross_Stitch_Patterns.pdf', parts: ['noel_susleri', 'noel_agaci', 'yildiz'], vids: ['10_Noel_Susleri', '11_Noel_Agaci', '9_Yildiz'] },
  nazar: { folder: '15_Nazar_Paketi', pdf: 'Evil_Eye_Collection_3_Cross_Stitch_Patterns.pdf', parts: ['nazar', 'mini_nazar', 'goz_seti'], vids: ['1_Nazar_Madalyonu', '5_Mini_Nazar_Seti', '7_Goz_Seti'] },
};
const PROD = path.join(__dirname, '..', 'StitchAnatolia_TUM_DOSYALAR', '1_URUNLER');
(async () => {
  const b = await chromium.launch();
  for (const key of process.argv.slice(2)) {
    const c = CFG[key], D = path.join(PROD, c.folder), TMP = path.join(__dirname, 'bundle_out', key);
    fs.mkdirSync(D + '/Etsy', { recursive: true }); fs.mkdirSync(D + '/Pinterest', { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
    const p = await b.newPage({ viewport: { width: 2100, height: 1800 } });
    await p.goto('file://' + path.join(__dirname, 'bundle2.html') + '#' + key);
    await p.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
    await p.waitForTimeout(500);
    await (await p.$('#e1')).screenshot({ path: D + '/Etsy/etsy_gorsel_1_kapak.png' });
    await (await p.$('#e2')).screenshot({ path: D + '/Etsy/etsy_gorsel_2_icerik.png' });
    await (await p.$('#pin')).screenshot({ path: D + `/Pinterest/pin_${key}_paket_dikey.png` });
    await (await p.$('#p_cover')).screenshot({ path: TMP + '/_prev_cover.png' });
    await (await p.$('#p_contents')).screenshot({ path: TMP + '/_prev_contents.png' });
    await p.evaluate(() => { document.querySelectorAll('.img,.pin').forEach(e => e.remove()); document.body.style.background = '#fff'; });
    await p.pdf({ path: TMP + '/_front.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
    await p.close();
    // PDF birleştir (ürün klasörlerindeki güncel PDF'lerden)
    const parts = c.vids.map(f => { const d = path.join(PROD, f); return path.join(d, fs.readdirSync(d).find(x => x.endsWith('.pdf'))); });
    const out = path.join(D, c.pdf);
    execFileSync('pdfunite', [TMP + '/_front.pdf', ...parts, out]);
    execFileSync('python3', [path.join(__dirname, 'compress_pdf.py'), out], { stdio: 'inherit' });
    // Video: her desenin videosundan son 4 saniye (bitmiş desen kartı) -> 12 sn
    const vids = c.vids.map(f => path.join(PROD, f, 'Etsy', fs.readdirSync(path.join(PROD, f, 'Etsy')).find(x => x.endsWith('.mp4'))));
    const args = ['-y', '-loglevel', 'error'];
    vids.forEach(v => args.push('-ss', '8', '-t', '4', '-i', v));
    args.push('-filter_complex', '[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]', '-map', '[v]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', path.join(D, 'Etsy', `${c.folder}_video.mp4`));
    execFileSync('ffmpeg', args);
    console.log('done', key);
  }
  await b.close();
})();
