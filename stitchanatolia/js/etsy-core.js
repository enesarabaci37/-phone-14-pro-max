/* StitchAnatolia — Etsy Paketi: ayarlar, dil, istatistik, listing metni */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const E = (SA.etsy = {});

  /* ---------------- ayarlar ---------------- */
  E.PHOTOS = [
    ['cover', 'Kapak (kasnak)'],
    ['closeup', 'İlmek yakın çekim'],
    ['blackframe', 'Siyah çerçeve'],
    ['woodframe', 'Ahşap çerçeve'],
    ['flatlay', 'Masa üstü (ipliklerle)'],
    ['tote', 'Bez çanta'],
    ['pdfpreview', 'PDF önizleme'],
    ['inside', 'PDF içeriği'],
    ['chartclose', 'Şema yakın çekim'],
    ['included', 'Pakette neler var'],
    ['colorkey', 'Renk anahtarı'],
    ['size', 'Bitmiş ölçü'],
    ['thanks', 'Teşekkür'],
  ];
  E.PDFS = [
    ['color', 'Renkli sembollü şema'],
    ['bw', 'Siyah-beyaz sembollü şema'],
    ['onecolor', 'Tek sayfa renkli'],
    ['onebw', 'Tek sayfa siyah-beyaz'],
    ['quick', 'Hızlı başvuru sayfası'],
    ['pk', 'Sade şema (tablet uygulamaları)'],
  ];
  E.opt = {
    lang: 'en',
    title: '',
    shop: 'StitchAnatolia',
    keywords: 'turkish kilim, ethnic, folk art',
    photos: Object.fromEntries(E.PHOTOS.map(([k]) => [k, true])),
    pdfs: Object.fromEntries(E.PDFS.map(([k]) => [k, true])),
    studio: true,
    video: true,
    full: true,
    wm: false,
    crop: false,
    origin: 'designer', // designer | test | ai
    aiUsed: false,
    aiDisclosure: '',
    pkTested: false,
    simLabel: true,
    paper: 'a4',
    year: new Date().getFullYear(),
  };
  try {
    const o = JSON.parse(localStorage.getItem('sa-etsy') || 'null');
    if (o) {
      Object.assign(E.opt, o, { photos: { ...E.opt.photos, ...(o.photos || {}) }, pdfs: { ...E.opt.pdfs, ...(o.pdfs || {}) } });
    }
  } catch (e) { /* yok */ }
  E.saveOpt = () => {
    const { title, ...rest } = E.opt; // başlık desene özel
    localStorage.setItem('sa-etsy', JSON.stringify(rest));
  };

  /* ---------------- dil ---------------- */
  const TX = {
    en: {
      pattern: 'Cross Stitch Pattern',
      counted: 'Counted Cross Stitch Pattern',
      pdfDigital: 'PDF  ·  Instant Download',
      details: 'Pattern Details',
      patternSize: 'Pattern size',
      stitchesWH: (w, h) => `${w} W × ${h} H stitches`,
      colors: 'Colours',
      dmcColors: (n) => `${n} DMC colours`,
      totalStitches: 'Total stitches',
      skeins: 'Skeins',
      skeinN: (n) => `${n} skein${n > 1 ? 's' : ''}`,
      stitchTypes: 'Stitch types',
      full: 'Full cross',
      half: 'Half stitch',
      three: '¾ stitch',
      back: 'Backstitch',
      knot: 'French knot',
      finished: 'Finished size',
      fabric: 'Fabric',
      recFabric: 'Recommended fabric',
      designer: 'Design',
      disclaimer: 'For personal use only. This pattern may not be copied, shared, redistributed or resold in digital or physical form. Finished pieces may be shared and gifted for non-commercial purposes.',
      finishedDims: 'Finished Dimensions',
      fabricCount: 'Fabric count',
      sizeIn: 'Size (inches)',
      sizeCm: 'Size (cm)',
      bestFor: 'Best for',
      addFabric: 'Add 3" (7.5 cm) of fabric on every side for framing.',
      strands: 'Strands of Floss',
      fullCross: 'Full cross',
      backstitch: 'Backstitch',
      nStrands: (n) => `${n} strand${n > 1 ? 's' : ''}`,
      strandNote: 'Recommended strand counts. Adjust to your own stitching style.',
      howTo: 'How to Read the Chart',
      howList: [
        'Each square on the chart is one cross stitch on the fabric.',
        'Bold lines every 10 stitches help you count. Numbers on the edges show the stitch coordinates.',
        'Red arrows on the edges mark the centre of the design. Start stitching from the centre for perfect placement.',
        'Every symbol matches one DMC colour in the key. Colour and black & white charts use the same symbols.',
        'Each chart page shows a mini map of where it sits in the whole design, and the colours used on that page.',
      ],
      howHalf: 'Half-coloured squares are half stitches. Lines are backstitch, dots are French knots.',
      key: 'Thread & Symbol Key',
      sym: 'Symbol',
      bw: 'B&W',
      code: 'DMC',
      name: 'Colour name',
      st: 'Stitches',
      sk: 'Skeins',
      total: 'Total',
      chartMap: 'Chart Map',
      chartMapSub: (n, nx, ny) => `The chart is split across ${n} pages (${nx} across × ${ny} down). Work them in reading order.`,
      chart: 'Chart',
      chartOf: (i, n) => `Chart ${i} of ${n}`,
      colsRows: (x0, x1, y0, y1) => `Columns ${x0}–${x1}  ·  Rows ${y0}–${y1}`,
      onThisPage: 'Colours on this page',
      page: (i, n) => `Page ${i} of ${n}`,
      thanksTitle: 'Happy Stitching!',
      thanksText: 'Thank you for choosing our pattern. We hope you enjoy every stitch.',
      share: 'Stitched it? We would love to see it! Send us a photo of your finished piece through Etsy Messages.',
      help: 'Need help reading the chart, or have a question about your order? Contact us any time through Etsy.',
      humanMade: (shop) => `Original design by ${shop}`,
      simLabel: 'Digital preview · stitch simulation',
      quickRef: 'Quick Reference',
      onePage: 'One Page Chart',
      colourChart: 'Colour Symbol Chart',
      bwChart: 'Black & White Symbol Chart',
      pkTitle: (ok) => (ok ? 'Pattern Keeper Chart' : 'Plain Chart for Chart-Reader Apps'),
      pkNote: (ok) => (ok ? 'Plain chart tested with the Pattern Keeper app.' : 'Plain chart with text symbols, made for tablet chart-reader apps. Compatibility with a specific app is not guaranteed.'),
      // listing görselleri
      instantPdf: 'Instant PDF download',
      pagesPdf: (n) => `${n}-page PDF  ·  print at home or use on a tablet`,
      insideTitle: 'Inside the PDF',
      insideSub: 'Everything you need to start stitching',
      insideLabels: ['Cover & details', 'Sizes & thread key', 'Chart map', 'Large print chart'],
      easyChart: 'Easy-to-read chart',
      easyChartSub: 'Colour and black & white symbol charts included',
      colourLbl: 'COLOUR',
      bwLbl: 'BLACK & WHITE',
      included: "What's included",
      includedSub: 'Digital PDF pattern  ·  no physical item is shipped',
      incList: (n) => ['Colour symbol chart', 'Black & white symbol chart', 'One page charts (colour and B&W)', 'Quick reference sheet', E.opt.pkTested ? 'Pattern Keeper compatible chart' : 'Plain chart for tablet chart-reader apps', `Thread key with ${n} DMC colours & skein counts`],
      instant: 'Instant download',
      findFiles: 'Find your files in your Etsy email or under Purchases',
      threadColours: 'Thread colours',
      finishedTitle: 'Finished size',
      stitchesN: (w, h) => `${w} × ${h} stitches`,
      thanksBig: 'Thank you!',
      stitchStory: 'Stitch your story',
      shopOrders: 'Shop & orders',
      helpSupport: 'Help & support',
      shareTitle: 'Share your finished piece',
      closeupBadge: 'Digital preview · stitch simulation',
      // listing metni
      listingTitle: (t, kw) => `${t} Cross Stitch Pattern, ${kw}Counted Cross Stitch Chart, PDF Instant Download${E.opt.pkTested ? ', Pattern Keeper' : ''}`,
      descIntro: (t) => `${t} — a counted cross stitch pattern, ready to download and stitch from a clear PDF chart.`,
      descDetails: '📐 Pattern Details',
      descSizes: '📏 Finished Size',
      descIncludes: '✅ Each Pattern Includes',
      descDigital: 'This is a digital PDF pattern. No physical item will be shipped. Fabric, floss and hoop are not included.',
      descDownload: '💻 How to Download Your Files',
      descDownloadList: ['Log in to your Etsy account in a web browser.', 'Go to Purchases & Reviews.', 'Click "Download Files" next to your order.', 'Etsy also emails you a download link after purchase.', 'Downloads are not supported in the Etsy mobile app.'],
      descCopy: '⚠️ Copyright & Shop Policy',
      descFinal: 'Because this is a digital item, all sales are final. If you have any questions or need help with your files, please message me through Etsy.',
      descOriginal: (shop) => (E.opt.origin === 'designer' ? `Original design by ${shop}. ` : '') + 'Preview images are digital stitch simulations made from the actual chart, not photos of a stitched piece, unless labelled as a photo.',
      descAi: 'AI disclosure: ',
      descThanks: 'Thank you for visiting — happy stitching!',
      alt: (t) => `${t} cross stitch pattern, digital stitch simulation in an embroidery hoop`,
      baseTags: ['cross stitch pattern', 'counted cross stitch', 'cross stitch chart', 'pdf pattern', 'xstitch pattern', 'embroidery pattern', 'printable pattern', 'instant download', 'diy cross stitch', 'modern cross stitch', 'stitching pattern', 'cross stitch gift', 'needlework chart'],
      tagSuffix: ' cross stitch',
      tagSuffix2: ' pattern',
    },
    tr: {
      pattern: 'Kanaviçe Deseni',
      counted: 'Sayarak İşlenen Kanaviçe Deseni',
      pdfDigital: 'PDF  ·  Anında İndirme',
      details: 'Desen Bilgileri',
      patternSize: 'Desen boyutu',
      stitchesWH: (w, h) => `${w} G × ${h} Y ilmek`,
      colors: 'Renkler',
      dmcColors: (n) => `${n} DMC rengi`,
      totalStitches: 'Toplam ilmek',
      skeins: 'Çile',
      skeinN: (n) => `${n} çile`,
      stitchTypes: 'İlmek türleri',
      full: 'Tam çarpı',
      half: 'Yarım ilmek',
      three: '¾ ilmek',
      back: 'Kenar ilmeği',
      knot: 'Fransız düğümü',
      finished: 'Bitmiş ölçü',
      fabric: 'Kumaş',
      recFabric: 'Önerilen kumaş',
      designer: 'Tasarım',
      disclaimer: 'Yalnızca kişisel kullanım içindir. Bu desen dijital ya da basılı olarak kopyalanamaz, paylaşılamaz, dağıtılamaz veya satılamaz. İşlenmiş eserler ticari olmayan amaçlarla paylaşılabilir ve hediye edilebilir.',
      finishedDims: 'Bitmiş Ölçüler',
      fabricCount: 'Kumaş sıklığı',
      sizeIn: 'Ölçü (inç)',
      sizeCm: 'Ölçü (cm)',
      bestFor: 'Kimler için',
      addFabric: 'Çerçeveleme için her kenara 7,5 cm (3") kumaş payı ekleyin.',
      strands: 'İplik Tel Sayısı',
      fullCross: 'Tam çarpı',
      backstitch: 'Kenar ilmeği',
      nStrands: (n) => `${n} tel`,
      strandNote: 'Önerilen tel sayılarıdır. Kendi işleme tarzınıza göre değiştirebilirsiniz.',
      howTo: 'Şema Nasıl Okunur',
      howList: [
        'Şemadaki her kare, kumaş üzerindeki bir çarpı ilmeğe karşılık gelir.',
        'Her 10 ilmekte bir kalın çizgi sayımı kolaylaştırır. Kenarlardaki sayılar ilmek koordinatlarıdır.',
        'Kenarlardaki kırmızı oklar desenin merkezini gösterir. Doğru yerleşim için ortadan başlayın.',
        'Her sembol, renk anahtarındaki bir DMC rengine karşılık gelir. Renkli ve siyah-beyaz şemalar aynı sembolleri kullanır.',
        'Her şema sayfasında desenin neresinde olduğunuzu gösteren mini harita ve o sayfadaki renkler vardır.',
      ],
      howHalf: 'Yarısı boyalı kareler yarım ilmektir. Çizgiler kenar ilmeği, noktalar Fransız düğümüdür.',
      key: 'İplik ve Sembol Anahtarı',
      sym: 'Sembol',
      bw: 'S/B',
      code: 'DMC',
      name: 'Renk adı',
      st: 'İlmek',
      sk: 'Çile',
      total: 'Toplam',
      chartMap: 'Şema Haritası',
      chartMapSub: (n, nx, ny) => `Şema ${n} sayfaya bölünmüştür (${nx} yatay × ${ny} dikey). Sayfaları okuma sırasıyla işleyin.`,
      chart: 'Şema',
      chartOf: (i, n) => `Şema ${i} / ${n}`,
      colsRows: (x0, x1, y0, y1) => `Sütun ${x0}–${x1}  ·  Satır ${y0}–${y1}`,
      onThisPage: 'Bu sayfadaki renkler',
      page: (i, n) => `Sayfa ${i} / ${n}`,
      thanksTitle: 'Keyifli işlemeler!',
      thanksText: 'Desenimizi seçtiğiniz için teşekkür ederiz. Her ilmekten keyif almanızı dileriz.',
      share: 'İşlediniz mi? Görmeyi çok isteriz! Bitmiş eserinizin fotoğrafını Etsy mesajlarıyla gönderin.',
      help: 'Şemayı okumakta yardıma mı ihtiyacınız var, ya da siparişinizle ilgili bir sorunuz mu var? Etsy üzerinden bize her zaman yazabilirsiniz.',
      humanMade: (shop) => `Özgün tasarım: ${shop}`,
      simLabel: 'Dijital önizleme · ilmek simülasyonu',
      quickRef: 'Hızlı Başvuru',
      onePage: 'Tek Sayfa Şema',
      colourChart: 'Renkli Sembollü Şema',
      bwChart: 'Siyah-Beyaz Sembollü Şema',
      pkTitle: (ok) => (ok ? 'Pattern Keeper Şeması' : 'Tablet Uygulamaları İçin Sade Şema'),
      pkNote: (ok) => (ok ? 'Pattern Keeper uygulamasıyla test edilmiş sade şema.' : 'Tablet şema uygulamaları için metin sembollü sade şema. Belirli bir uygulamayla uyumluluk garanti edilmez.'),
      instantPdf: 'Anında PDF indirme',
      pagesPdf: (n) => `${n} sayfalık PDF  ·  evde yazdırın ya da tablette kullanın`,
      insideTitle: 'PDF\'in içinde',
      insideSub: 'İşlemeye başlamak için gereken her şey',
      insideLabels: ['Kapak ve bilgiler', 'Ölçüler ve renk anahtarı', 'Şema haritası', 'Büyük baskı şema'],
      easyChart: 'Kolay okunan şema',
      easyChartSub: 'Renkli ve siyah-beyaz sembollü şemalar dahil',
      colourLbl: 'RENKLİ',
      bwLbl: 'SİYAH-BEYAZ',
      included: 'Pakette neler var',
      includedSub: 'Dijital PDF desen  ·  fiziksel ürün gönderilmez',
      incList: (n) => ['Renkli sembollü şema', 'Siyah-beyaz sembollü şema', 'Tek sayfa şemalar (renkli ve S/B)', 'Hızlı başvuru sayfası', E.opt.pkTested ? 'Pattern Keeper uyumlu şema' : 'Tablet uygulamaları için sade şema', `${n} DMC rengi ve çile sayılarıyla renk anahtarı`],
      instant: 'Anında indirme',
      findFiles: 'Dosyalarınız Etsy e-postanızda ve Satın Alınanlar bölümünde',
      threadColours: 'İplik renkleri',
      finishedTitle: 'Bitmiş ölçü',
      stitchesN: (w, h) => `${w} × ${h} ilmek`,
      thanksBig: 'Teşekkürler!',
      stitchStory: 'Hikâyeni işle',
      shopOrders: 'Mağaza ve siparişler',
      helpSupport: 'Yardım ve destek',
      shareTitle: 'Eserini paylaş',
      closeupBadge: 'Dijital önizleme · ilmek simülasyonu',
      listingTitle: (t, kw) => `${t} Kanaviçe Deseni, ${kw}Etamin Şeması, PDF Anında İndirme${E.opt.pkTested ? ', Pattern Keeper' : ''}`,
      descIntro: (t) => `${t}: net bir PDF şemayla hemen indirip işlemeye başlayabileceğiniz sayarak işlenen kanaviçe deseni.`,
      descDetails: '📐 Desen Bilgileri',
      descSizes: '📏 Bitmiş Ölçü',
      descIncludes: '✅ Pakette Neler Var',
      descDigital: 'Bu bir dijital PDF desendir. Fiziksel ürün gönderilmez. Kumaş, iplik ve kasnak dahil değildir.',
      descDownload: '💻 Dosyalarınızı Nasıl İndirirsiniz',
      descDownloadList: ['Etsy hesabınıza web tarayıcısından giriş yapın.', 'Satın Alınanlar ve Değerlendirmeler bölümüne gidin.', 'Siparişinizin yanındaki "Dosyaları İndir"e tıklayın.', 'Etsy satın alma sonrası e-postayla da indirme bağlantısı gönderir.', 'Etsy mobil uygulamasında indirme desteklenmez.'],
      descCopy: '⚠️ Telif ve Mağaza Politikası',
      descFinal: 'Dijital ürün olduğu için iade yapılmamaktadır. Dosyalarla ilgili sorunuz olursa Etsy üzerinden mesaj atabilirsiniz.',
      descOriginal: (shop) => (E.opt.origin === 'designer' ? `Özgün tasarım: ${shop}. ` : '') + 'Önizleme görselleri gerçek şemadan üretilmiş dijital ilmek simülasyonlarıdır; fotoğraf olarak belirtilmedikçe işlenmiş bir ürünün fotoğrafı değildir.',
      descAi: 'Yapay zekâ açıklaması: ',
      descThanks: 'Ziyaretiniz için teşekkürler. Keyifli işlemeler!',
      alt: (t) => `${t} kanaviçe deseni, kasnakta dijital ilmek simülasyonu`,
      baseTags: ['kanaviçe deseni', 'etamin şeması', 'kanaviçe şeması', 'pdf desen', 'cross stitch', 'nakış deseni', 'yazdırılabilir desen', 'anında indirme', 'el işi desen', 'modern kanaviçe', 'işleme deseni', 'hediye kanaviçe', 'etamin desen'],
      tagSuffix: ' kanaviçe',
      tagSuffix2: ' desen',
    },
  };
  E.T = () => TX[E.opt.lang] || TX.en;
  E.originLine = () => (E.opt.origin === 'designer' ? E.T().humanMade(E.opt.shop) : '');

  /* ---------------- kumaş tablosu ---------------- */
  E.FAB = [
    { k: '11', label: '11 CT', count: 11, en: 'Beginners, larger stitches', tr: 'Yeni başlayanlar, iri ilmek' },
    { k: '14', label: '14 CT', count: 14, en: 'Everyday stitching', tr: 'Günlük işleme' },
    { k: '16', label: '16 CT', count: 16, en: 'More detail', tr: 'Daha fazla detay' },
    { k: '18', label: '18 CT', count: 18, en: 'Fine details', tr: 'İnce detaylar' },
    { k: '20', label: '20 CT', count: 20, en: 'Very fine details', tr: 'Çok ince detay' },
    { k: '22', label: '22 CT', count: 22, en: 'Tiny designs, Hardanger', tr: 'Minik desenler, Hardanger' },
    { k: '25/2', label: '25 CT over 2', count: 12.5, en: 'Evenweave', tr: 'Etamin (2 iplik üstü)' },
    { k: '28/2', label: '28 CT over 2', count: 14, en: 'Linen / evenweave (= 14 CT)', tr: 'Keten / etamin (= 14 CT)' },
    { k: '32/2', label: '32 CT over 2', count: 16, en: 'Fine linen (= 16 CT)', tr: 'İnce keten (= 16 CT)' },
  ];
  E.strandsFor = (count) => (count <= 11 ? [3, 2] : count <= 17 ? [2, 1] : [1, 1]);
  E.fabLabel = (f) => (E.opt.lang === 'tr' ? f.label.replace('over 2', '(2 üstü)') : f.label);
  E.sizeOf = (w, h, count) => {
    const iw = w / count, ih = h / count;
    return { in: `${iw.toFixed(1)}" × ${ih.toFixed(1)}"`, cm: `${(iw * 2.54).toFixed(1)} × ${(ih * 2.54).toFixed(1)} cm`, cmN: [iw * 2.54, ih * 2.54], inN: [iw, ih] };
  };
  E.currentFab = (p) => {
    const lbl = p.fabric.countLabel || '';
    return E.FAB.find((f) => lbl.startsWith(f.k) || lbl === f.label) || E.FAB.find((f) => f.count === p.fabric.count && !f.k.includes('/')) || E.FAB[1];
  };

  /* ---------------- satılacak desen (boş kenarlar kırpılmış) ---------------- */
  // Satılacak desen: ölçü ANA VERİDEKİ GİBİ kalır. Kırpma yalnızca açıkça istenirse (editörde boş kenar) yapılır.
  E.prepare = (src, o = {}) => {
    const crop = o.crop ?? E.opt.crop ?? false;
    const b = (crop && src.bounds()) || { x: 0, y: 0, w: src.w, h: src.h };
    const p = new SA.Pattern(b.w, b.h);
    p.code = src.code || '';
    p.name = (E.opt.title || src.name || 'Pattern').trim();
    p.fabric = { ...src.fabric };
    // yalnızca kullanılan renkler
    const used = new Map();
    const take = (c) => {
      if (c < 0) return -1;
      if (!used.has(c)) { used.set(c, p.palette.length); p.palette.push({ ...src.palette[c] }); }
      return used.get(c);
    };
    for (let y = 0; y < b.h; y++)
      for (let x = 0; x < b.w; x++) {
        const i = (y + b.y) * src.w + x + b.x;
        const v = src.cells[i];
        if (v >= 0) { p.cells[y * b.w + x] = take(v); p.kind[y * b.w + x] = src.kind[i]; }
      }
    p.back = src.back.map((s) => ({ x1: s.x1 - b.x, y1: s.y1 - b.y, x2: s.x2 - b.x, y2: s.y2 - b.y, c: take(s.c) }));
    p.knots = src.knots.map((k) => ({ x: k.x - b.x, y: k.y - b.y, c: take(k.c) }));
    // palet sırası: en çok kullanılan önce (sembolleri koru)
    return p;
  };

  E.stats = (p) => {
    const counts = p.counts(), sk = p.skeins();
    const n = p.palette.length;
    const per = p.palette.map((c, i) => ({
      i, c,
      full: Math.round(counts.full[i]),
      half: counts.half[i],
      back: counts.backLen[i],
      knots: counts.knots[i],
      skeins: Math.max(1, Math.ceil(sk[i].skeins)),
    }));
    const types = [];
    let hasHalf = false, hasThree = false;
    for (let k = 0; k < p.cells.length; k++) if (p.cells[k] >= 0) { if (p.kind[k] === 1 || p.kind[k] === 2) hasHalf = true; if (p.kind[k] === 3) hasThree = true; }
    const T = E.T();
    types.push(T.full);
    if (hasHalf) types.push(T.half);
    if (hasThree) types.push(T.three);
    if (p.back.length) types.push(T.back);
    if (p.knots.length) types.push(T.knot);
    return {
      w: p.w, h: p.h, n,
      stitches: p.stitchCount(),
      skeins: per.reduce((a, b) => a + b.skeins, 0),
      per, types,
      fab: E.currentFab(p),
    };
  };
  E.num = (v) => Math.round(v).toLocaleString(E.opt.lang === 'tr' ? 'tr-TR' : 'en-US');

  /* ---------------- listing metni ---------------- */
  E.tags = (p) => {
    const T = E.T();
    const kws = (E.opt.keywords || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    const out = [];
    const add = (s) => { s = s.replace(/\s+/g, ' ').trim(); if (s && s.length <= 20 && !out.includes(s)) out.push(s); };
    const nm = (p.name || '').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
    for (const k of kws) { add(k + T.tagSuffix); add(k + T.tagSuffix2); add(k); }
    add(nm + T.tagSuffix); add(nm);
    for (const t of T.baseTags) add(t);
    // anahtar kelimeleri ön sıralarda tut, 13 etiket
    return out.slice(0, 13);
  };
  E.listingText = (p) => {
    const T = E.T(), s = E.stats(p);
    const kws = (E.opt.keywords || '').split(',').map((x) => x.trim()).filter(Boolean);
    const cap = (x) => x.replace(/(^|\s)\p{L}/gu, (m) => m.toLocaleUpperCase(E.opt.lang === 'tr' ? 'tr-TR' : 'en-US'));
    let title = T.listingTitle(p.name, kws.length ? kws.slice(0, 2).map(cap).join(' ') + ' ' + (E.opt.lang === 'tr' ? 'Desen, ' : 'Pattern, ') : '');
    if (title.length > 140) title = title.slice(0, 140).replace(/,[^,]*$/, '');
    const L = [];
    L.push(T.descIntro(p.name), '');
    L.push(T.descDetails);
    L.push(`${T.patternSize}: ${T.stitchesWH(s.w, s.h)}`);
    L.push(`${T.colors}: ${T.dmcColors(s.n)}`);
    L.push(`${T.totalStitches}: ${E.num(s.stitches)}`);
    L.push(`${T.skeins}: ${s.skeins}`);
    L.push(`${T.stitchTypes}: ${s.types.join(', ')}`, '');
    L.push(T.descSizes);
    for (const f of E.FAB) {
      const z = E.sizeOf(s.w, s.h, f.count);
      L.push(`${E.fabLabel(f)}: ${z.in} | ${z.cm} (${f[E.opt.lang] || f.en})`);
    }
    L.push(T.addFabric, '');
    L.push(T.descIncludes);
    for (const x of T.incList(s.n)) L.push('✔ ' + x);
    L.push('', T.descDigital, '');
    L.push(T.descDownload);
    T.descDownloadList.forEach((x, i) => L.push(`${i + 1}. ${x}`));
    L.push('', T.descCopy);
    L.push(`© ${E.opt.year} ${E.opt.shop}. ${T.disclaimer}`);
    L.push(T.descFinal);
    L.push(T.descOriginal(E.opt.shop));
    if (E.opt.aiUsed && E.opt.aiDisclosure) L.push(T.descAi + E.opt.aiDisclosure);
    L.push('');
    L.push(T.descThanks);
    const tags = E.tags(p);
    const head = E.opt.lang === 'tr'
      ? { t: 'BAŞLIK', g: 'ETİKETLER (13 adet, virgülle)', d: 'AÇIKLAMA', a: 'ANA FOTOĞRAF ALT METNİ' }
      : { t: 'TITLE', g: 'TAGS (13, comma separated)', d: 'DESCRIPTION', a: 'MAIN PHOTO ALT TEXT' };
    return `${head.t}\n${title}\n\n${head.g}\n${tags.join(', ')}\n\n${head.d}\n${L.join('\n')}\n\n${head.a}\n${T.alt(p.name)}\n`;
  };

  E.readme = (p, files) => {
    const s = E.stats(p);
    return [
      `${p.name} · Etsy Paketi (StitchAnatolia ile hazırlandı)`,
      '',
      '1 Listing Fotograflari ve Video - ILANA YUKLE/',
      '  Etsy ilanınızın fotoğrafları (2000 × 2000). 01 ilk sırada olacak şekilde sırayla yükleyin:',
      ...files.photos.map((f) => '    ' + f),
      files.video ? `  Video (ilanın video alanına yükleyin):\n    ${files.video}` : null,
      files.full ? `  Yedek: tam çözünürlüklü işlenmiş görsel\n    ${files.full}` : null,
      '',
      '2 Alici Dosyalari - DIJITAL DOSYA OLARAK YUKLE/',
      '  Alıcının indireceği dosyalar. Etsy bir ilana en fazla 5 dosya (her biri 20 MB) kabul eder.',
      '  6 dosya varsa birini (ör. tek sayfa S/B) çıkarın ya da ikisini bir ZIP içinde verin:',
      ...files.pdfs.map((f) => '    ' + f),
      '',
      '3 Listing Metni - KOPYALA YAPISTIR.txt',
      '  Başlık, 13 etiket, açıklama ve ana fotoğraf alt metni.',
      '',
      '4 Listing Onizleme - SADECE SIZIN ICIN.pdf',
      '  Tüm görseller ve metin tek dosyada: kontrol etmek için. Alıcı dosyası olarak YÜKLEMEYİN.',
      '',
      `Desen: ${s.w} × ${s.h} ilmek · ${s.n} DMC rengi · ${E.num(s.stitches)} ilmek · ${s.skeins} çile`,
      '',
      'ÖNEMLİ: Etsy artık her ilanda en az bir gerçek (düzenlenmemiş) işlenmiş fotoğraf istiyor.',
      'Deseni kendiniz işleyip çektiğiniz fotoğrafı ilk sıraya koymanız önerilir.',
      'Satışa açmadan önce PDF\'leri bir kez açıp kontrol edin.',
    ].filter((x) => x !== null).join('\n').replace(/\n/g, '\r\n');
  };
})();
