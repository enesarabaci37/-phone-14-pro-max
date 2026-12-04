/* StitchAnatolia — Anadolu motif kütüphanesi + Türkçe piksel yazı tipi
   Motif ızgarası: '.' boş, 'A' 'B' 'C' renk yuvaları. colors: varsayılan DMC kodları */
(function () {
  'use strict';
  const SA = window.SA;

  function diamond(n, rings) {
    // n: yarıçap; rings: dıştan içe renk harfleri ('.' = boş halka)
    const size = n * 2 + 1, rows = [];
    for (let y = 0; y < size; y++) {
      let r = '';
      for (let x = 0; x < size; x++) {
        const d = Math.abs(x - n) + Math.abs(y - n);
        if (d > n) { r += '.'; continue; }
        const ring = n - d;
        r += rings[Math.min(ring, rings.length - 1)];
      }
      rows.push(r);
    }
    return rows;
  }
  function star8(n) {
    const size = n * 2 + 1, rows = [];
    for (let y = 0; y < size; y++) {
      let r = '';
      for (let x = 0; x < size; x++) {
        const dx = Math.abs(x - n), dy = Math.abs(y - n);
        const inSq = dx <= n * 0.62 && dy <= n * 0.62;
        const inDi = dx + dy <= n;
        const core = dx + dy <= n * 0.45;
        r += core ? (dx + dy === 0 ? 'C' : 'B') : inSq || inDi ? 'A' : '.';
      }
      rows.push(r);
    }
    return rows;
  }

  SA.MOTIFS = [
    {
      id: 'goz', name: 'Göz (Nazar)', note: 'Kötü bakıştan korunma', colors: ['311', '3809', '712'],
      rows: diamond(6, ['A', 'B', 'B', 'C', 'A', 'C', 'A']),
    },
    {
      id: 'kocboynuzu', name: 'Koçboynuzu', note: 'Güç, kahramanlık, bereket', colors: ['347'],
      rows: [
        '.AAAA.....AAAA.',
        'A....A...A....A',
        'A.AA..A.A..AA.A',
        'A.A...AAA...A.A',
        'A..A...A...A..A',
        '.AA....A....AA.',
        '.......A.......',
        '......AAA......',
        '.....A.A.A.....',
        '.......A.......',
      ],
    },
    {
      id: 'elibelinde', name: 'Elibelinde', note: 'Kadınlık, annelik, doğurganlık', colors: ['347', '938'],
      rows: [
        '.....AAA.....',
        '....AABAA....',
        '.....AAA.....',
        '......A......',
        '.AAAAAAAAAAA.',
        'A.....A.....A',
        'A....AAA....A',
        '.A..AABAA..A.',
        '..AAABBBAAA..',
        '....AABAA....',
        '.....AAA.....',
        '....A...A....',
        '...A.....A...',
        '..AA.....AA..',
      ],
    },
    {
      id: 'bereket', name: 'Bereket', note: 'Bolluk ve çoğalma', colors: ['347', '729'],
      rows: [
        '....A.....A....',
        '...AAA...AAA...',
        '..A.A.A.A.A.A..',
        '.....AABAA.....',
        '....AABBBAA....',
        'AAAAABBBBBAAAAA',
        '....AABBBAA....',
        '.....AABAA.....',
        '..A.A.A.A.A.A..',
        '...AAA...AAA...',
        '....A.....A....',
      ],
    },
    {
      id: 'yildiz', name: 'Yıldız', note: 'Mutluluk ve talih', colors: ['311', '729', '347'],
      rows: star8(7),
    },
    {
      id: 'hayatagaci', name: 'Hayat Ağacı', note: 'Ölümsüzlük, soy, sonsuzluk', colors: ['3809', '938', '347'],
      rows: [
        '.......C.......',
        '......AAA......',
        '.....A.A.A.....',
        '....A..A..A....',
        '.C.A..AAA..A.C.',
        '..A..A.A.A..A..',
        '.A..A..A..A..A.',
        'A..A..AAA..A..A',
        '..A..A.B.A..A..',
        '.A..A..B..A..A.',
        'A..A...B...A..A',
        '.......B.......',
        '.......B.......',
        '.....BBBBB.....',
        '...BB.....BB...',
      ],
    },
    {
      id: 'muska', name: 'Muska', note: 'Koruyucu tılsım', colors: ['311', '347', '729'],
      rows: [
        '......A......',
        '.....A.A.....',
        '....A.B.A....',
        '...A.BCB.A...',
        '..A.B.C.B.A..',
        '.A.BBBBBBB.A.',
        'AAAAAAAAAAAAA',
        '....A...A....',
        '...A.A.A.A...',
        '....A...A....',
      ],
    },
    {
      id: 'pitrak', name: 'Pıtrak', note: 'Nazara karşı koruma', colors: ['938', '347'],
      rows: [
        '...A.....A...',
        '..A...A...A..',
        '.A...AAA...A.',
        '.A.AA.B.AA.A.',
        '..A..BBB..A..',
        '...ABB.BBA...',
        '.AAB.B.B.BAA.',
        '...ABB.BBA...',
        '..A..BBB..A..',
        '.A.AA.B.AA.A.',
        '.A...AAA...A.',
        '..A...A...A..',
        '...A.....A...',
      ],
    },
    {
      id: 'akrep', name: 'Akrep', note: 'Tehlikeden korunma', colors: ['938', '347'],
      rows: [
        '.A.........A.',
        'A.A...B...A.A',
        '.A.A..B..A.A.',
        '....AAAAA....',
        '..AA.ABA.AA..',
        '.A...ABA...A.',
        '..AA.ABA.AA..',
        '....AAAAA....',
        '.A.A..B..A.A.',
        'A.A...B...A.A',
        '.A.........A.',
      ],
    },
    {
      id: 'kupe', name: 'Küpe', note: 'Evlilik isteği', colors: ['729', '347'],
      rows: [
        '....A....',
        '...A.A...',
        '....A....',
        '...AAA...',
        '..ABBBA..',
        '.ABB.BBA.',
        'ABB...BBA',
        '.ABB.BBA.',
        '..ABBBA..',
        '...AAA...',
        '..A.A.A..',
        '.A..A..A.',
        '....A....',
      ],
    },
    {
      id: 'sacbagi', name: 'Saç Bağı', note: 'Evlenme arzusu', colors: ['347', '311'],
      rows: [
        'A...A...A...A',
        '.A.A.A.A.A.A.',
        '..A...A...A..',
        '..B...B...B..',
        '..B...B...B..',
        '.BBB.BBB.BBB.',
        'BB.BBB.BBB.BB',
      ],
    },
    {
      id: 'bukagi', name: 'Bukağı', note: 'Birlik ve beraberlik', colors: ['311', '347'],
      rows: [
        '.AAA...AAA.',
        'A...A.A...A',
        'A.B.AAA.B.A',
        'A...A.A...A',
        '.AAA...AAA.',
      ],
    },
    {
      id: 'kurtizi', name: 'Kurt İzi', note: 'Sürüyü kurttan koruma', colors: ['938'],
      rows: [
        '.A...A.',
        'AAA.AAA',
        '.A...A.',
        '...A...',
        '..AAA..',
        '.AAAAA.',
        '..AAA..',
      ],
    },
    {
      id: 'kosegul', name: 'Köşe Gülü', note: 'Kilim köşesi (çerçeve köşesi)', colors: ['347', '729', '712'],
      rows: [
        'AAAAAAAAA',
        'A.......A',
        'A.C.A.C.A',
        'A..ABA..A',
        'A.ABBBA.A',
        'A..ABA..A',
        'A.C.A.C.A',
        'A.......A',
        'AAAAAAAAA',
      ],
    },
    {
      id: 'suyolu', name: 'Su Yolu (bordür)', note: 'Hayatın akışı — yan yana tekrarlanır', colors: ['347'], border: true,
      rows: [
        'A.......A.......',
        '.A.....A.A.....A',
        '..A...A...A...A.',
        '...A.A.....A.A..',
        '....A.......A...',
      ],
    },
    {
      id: 'zigzag', name: 'Kilim Zikzak (bordür)', note: 'Dağ / sıra dağlar', colors: ['347', '729'], border: true,
      rows: [
        '...A.......A....',
        '..AAA.....AAA...',
        '.AA.AA...AA.AA..',
        'AA.B.AA.AA.B.AA.',
        'A..B..AAA..B..AA',
      ],
    },
    {
      id: 'cengel', name: 'Çengel (bordür)', note: 'Koruma, kötülüğü uzak tutma', colors: ['311'], border: true,
      rows: [
        'AAAA.AAAA.',
        'A..A.A..A.',
        'A.AAAA.AAA',
        'A......A..',
      ],
    },
  ];

  /* Motifi damga (stamp) yapısına çevir: renk yuvalarını palet indekslerine eşle */
  SA.motifToStamp = (m, pattern, slotIdx) => {
    const h = m.rows.length, w = Math.max(...m.rows.map((r) => r.length));
    const cells = new Int16Array(w * h).fill(-1);
    const map = {};
    ['A', 'B', 'C'].forEach((ch, i) => {
      if (slotIdx && slotIdx[i] != null && slotIdx[i] >= 0) map[ch] = slotIdx[i];
      else if (m.colors[i]) map[ch] = pattern.addColor(m.colors[i]);
      else map[ch] = slotIdx && slotIdx[0] >= 0 ? slotIdx[0] : pattern.addColor(m.colors[0]);
    });
    m.rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) if (map[r[x]] != null) cells[y * w + x] = map[r[x]];
    });
    return { w, h, cells, kind: new Uint8Array(w * h) };
  };

  /* ---------------- 5x7 piksel yazı tipi (Türkçe karakterli) ---------------- */
  const G = {
    A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
    C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
    E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
    G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
    I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
    K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
    M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
    O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
    Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
    U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
    W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
    0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
    2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.',
    4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
    6: '..##.|.#...|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
    8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
    '.': '.....|.....|.....|.....|.....|.##..|.##..', ',': '.....|.....|.....|.....|.##..|..#..|.#...',
    '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..', '?': '.###.|#...#|....#|...#.|..#..|.....|..#..',
    '-': '.....|.....|.....|#####|.....|.....|.....', ':': '.....|.##..|.##..|.....|.##..|.##..|.....',
    "'": '..#..|..#..|.#...|.....|.....|.....|.....', '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#',
    '♥': '.....|.#.#.|#####|#####|.###.|..#..|.....', ' ': '.....|.....|.....|.....|.....|.....|.....',
  };
  const ACC = { // [üst iki satır, alt satır]
    'Ç': ['C', null, '..#..'], 'Ş': ['S', null, '..#..'], 'Ö': ['O', '.#.#.', null], 'Ü': ['U', '.#.#.', null],
    'Ğ': ['G', '.###.', null], 'İ': ['I', '..#..', null],
  };
  SA.textToStamp = (text, colorIdx, spacing = 1) => {
    text = String(text || '').replace(/i/g, 'İ').replace(/ı/g, 'I').toLocaleUpperCase('tr-TR');
    const lines = text.split('\n');
    const glyphs = lines.map((l) => [...l].map((ch) => {
      if (ACC[ch]) { const [b, top, bot] = ACC[ch]; return { body: G[b].split('|'), top, bot }; }
      return { body: (G[ch] || G['?']).split('|'), top: null, bot: null };
    }));
    const anyTop = glyphs.some((l) => l.some((g) => g.top)), anyBot = glyphs.some((l) => l.some((g) => g.bot));
    const lh = 7 + (anyTop ? 2 : 0) + (anyBot ? 1 : 0);
    const w = Math.max(1, ...glyphs.map((l) => l.length * (5 + spacing) - spacing));
    const h = glyphs.length * lh + (glyphs.length - 1) * 2;
    const cells = new Int16Array(w * h).fill(-1);
    glyphs.forEach((l, li) => {
      const oy = li * (lh + 2);
      l.forEach((g, gi) => {
        const ox = gi * (5 + spacing);
        const put = (row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '#') cells[(oy + y) * w + ox + x] = colorIdx; };
        const by = anyTop ? 2 : 0;
        g.body.forEach((row, y) => put(row, by + y));
        if (g.top) put(g.top, 0);
        if (g.bot) put(g.bot, by + 7);
      });
    });
    return { w, h, cells, kind: new Uint8Array(w * h) };
  };
})();
