/* StitchAnatolia — uygulama: arayüz bağlantıları */
(function () {
  'use strict';
  const SA = window.SA;
  const U = SA.util;
  const E = SA.editor;
  const S = SA.state;
  const $ = (id) => document.getElementById(id);
  const app = (SA.app = { mode: 'editor' });

  const KILIM = ['347', '311', '938', '712', '729', '3809'];

  /* ---------- örnek kilim deseni ---------- */
  function stampAt(p, st, x, y) {
    for (let j = 0; j < st.h; j++)
      for (let i = 0; i < st.w; i++) { const v = st.cells[j * st.w + i]; if (v >= 0) p.set(x + i, y + j, v); }
  }
  function demoPattern() {
    const p = new SA.Pattern(81, 101);
    p.name = 'Anadolu Kilimi';
    const [red, blue, brown, cream, gold, teal] = KILIM.map((c) => p.addColor(c));
    const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p.set(x, y, c); };
    // zemin + çerçeveler
    for (let x = 0; x <= 80; x++) { p.set(x, 0, brown); p.set(x, 100, brown); }
    for (let y = 0; y <= 100; y++) { p.set(0, y, brown); p.set(80, y, brown); }
    for (let x = 9; x <= 71; x++) { p.set(x, 12, blue); p.set(x, 88, blue); }
    for (let y = 12; y <= 88; y++) { p.set(9, y, blue); p.set(71, y, blue); }
    // zikzak bordür (üst/alt/yan)
    for (let x = 1; x < 80; x++) {
      const yz = 3 + Math.abs(((x + 3) % 8) - 4);
      p.set(x, yz, red); p.set(x, 100 - yz, red);
      if ((x + 7) % 8 === 0) { p.set(x, 9, gold); p.set(x, 91, gold); }
    }
    for (let y = 12; y < 89; y++) {
      const xz = 2 + Math.abs(((y + 2) % 8) - 4);
      p.set(xz, y, red); p.set(80 - xz, y, red);
    }
    // köşe gülleri
    const kg = SA.motifToStamp(SA.MOTIFS.find((m) => m.id === 'kosegul'), p, [red, gold, cream]);
    [[0, 0], [72, 0], [0, 92], [72, 92]].forEach(([x, y]) => stampAt(p, kg, x, y));
    // merkez göz (iç içe elmaslar)
    const rings = ['B', 'A', 'A', 'C', 'C', 'B', 'A', 'A', 'D', 'B', 'B', 'A', 'A', 'C', 'A', 'B', 'C'];
    const map = { A: red, B: blue, C: cream, D: gold };
    const n = 17, cx = 40, cy = 50;
    for (let y = -n; y <= n; y++)
      for (let x = -n; x <= n; x++) {
        const d = Math.abs(x) + Math.abs(y);
        if (d > n) continue;
        p.set(cx + x, cy + y, map[rings[Math.min(n - d, rings.length - 1)]]);
      }
    // yan kancalar
    for (const s of [-1, 1]) { p.set(cx + s * 19, cy, teal); p.set(cx + s * 20, cy, teal); p.set(cx + s * 21, cy, teal); }
    // koçboynuzu (üst / alt)
    const kb = SA.motifToStamp(SA.MOTIFS.find((m) => m.id === 'kocboynuzu'), p, [brown]);
    stampAt(p, kb, 33, 18);
    const kb2 = { ...kb, cells: new Int16Array(kb.w * kb.h) };
    for (let y = 0; y < kb.h; y++) for (let x = 0; x < kb.w; x++) kb2.cells[(kb.h - 1 - y) * kb.w + x] = kb.cells[y * kb.w + x];
    stampAt(p, kb2, 33, 73);
    // yıldızlar
    const g = SA.motifToStamp({ rows: ['...A...', '..A.A..', '.A.B.A.', 'A.BCB.A', '.A.B.A.', '..A.A..', '...A...'], colors: [] }, p, [teal, gold, red]);
    [[14, 17], [60, 17], [14, 77], [60, 77], [22, 26], [52, 26], [22, 68], [52, 68]].forEach(([x, y]) => stampAt(p, g, x, y));
    return p;
  }

  /* ---------- başlat ---------- */
  function boot() {
    E.init($('cv'));
    SA.mockup.init();
    let p = null;
    try {
      const saved = localStorage.getItem('sa-project');
      if (saved) p = SA.Pattern.fromJSON(JSON.parse(saved));
    } catch (e) { console.warn(e); }
    E.setPattern(p || demoPattern());
    bindTop();
    bindTools();
    bindTabs();
    bindSettings();
    bindModals();
    buildMotifs();
    E.onChange(onChange);
    E.onTool = () => { syncTools(); renderOptbar(); };
    E.onSelection = () => renderOptbar();
    E.onZoom = () => ($('zoomV').textContent = Math.round((S.view.cell / 12) * 100) + '%');
    E.onHover = (c) => {
      const p2 = S.pattern;
      if (!c || !p2.inside(c.x, c.y)) { $('stPos').textContent = '—'; return; }
      const v = p2.get(c.x, c.y);
      $('stPos').innerHTML = `Sütun <b>${c.x + 1}</b> · Satır <b>${c.y + 1}</b>${v >= 0 && p2.palette[v] ? ` · DMC <b>${p2.palette[v].code}</b> ${p2.palette[v].name}` : ''}`;
    };
    onChange(true);
    syncTools();
    renderOptbar();
    E.onZoom();
    SA.mockup.loadTemplates().then(() => { if (app.mode === 'mockup') SA.mockup.refreshUI(); });
  }

  const autosave = U.debounce(() => {
    try { localStorage.setItem('sa-project', JSON.stringify(S.pattern.toJSON())); } catch (e) { console.warn('kayıt', e); }
  }, 700);
  const lightUpdate = U.debounce(() => renderPalette(), 120);
  function onChange(structural) {
    if (structural) { renderPalette(); syncSettings(); } else lightUpdate();
    renderCurColors();
    autosave();
    updateStatus();
  }
  function updateStatus() {
    const p = S.pattern;
    const fs = SA.exporter.finishedSize(p);
    $('stSize').innerHTML = `<b>${p.w} × ${p.h}</b> ilmek`;
    $('stFinished').innerHTML = `Bitmiş ölçü <b>${fs.cm}</b> (${p.fabric.countLabel || p.fabric.count + ' Aida'})`;
  }

  /* ---------- üst çubuk ---------- */
  function bindTop() {
    document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    $('bNew').onclick = () => openModal('mNew');
    $('bOpen').onclick = () => $('openFile').click();
    $('openFile').onchange = async () => {
      const f = $('openFile').files[0];
      $('openFile').value = '';
      if (!f) return;
      try { E.setPattern(await SA.exporter.readProject(f)); SA.toast('Proje açıldı'); } catch (e) { SA.toast('Dosya okunamadı: ' + e.message); }
    };
    $('bSave').onclick = () => app.saveProject();
    $('bImport').onclick = () => openModal('mImport');
    $('bUndo').onclick = E.undo;
    $('bRedo').onclick = E.redo;
    $('bZoomIn').onclick = () => E.zoomBy(1.25);
    $('bZoomOut').onclick = () => E.zoomBy(0.8);
    $('bFit').onclick = E.fit;
    $('bGrid').onclick = () => { S.showGrid = !S.showGrid; $('bGrid').style.opacity = S.showGrid ? 1 : 0.45; E.render(); };
    document.querySelectorAll('#styleSeg button').forEach((b) => b.addEventListener('click', () => {
      S.style = b.dataset.style;
      document.querySelectorAll('#styleSeg button').forEach((x) => x.classList.toggle('active', x === b));
      E.render();
    }));
    $('bExport').onclick = () => {
      if (app.mode === 'mockup') { const t = SA.mockup.st.templates.find((x) => x.id === SA.mockup.st.selected); if (t) SA.mockup.exportOne(t); }
      else openModal('mExport');
    };
  }
  app.saveProject = () => { SA.exporter.saveProject(S.pattern); SA.toast('Proje dosyası indirildi'); };
  function setMode(m) {
    app.mode = m;
    document.querySelectorAll('.modes button').forEach((b) => b.classList.toggle('active', b.dataset.mode === m));
    $('editorView').classList.toggle('hidden', m !== 'editor');
    $('mockupView').classList.toggle('hidden', m !== 'mockup');
    $('editorTop').style.visibility = m === 'editor' ? 'visible' : 'hidden';
    $('bExport').textContent = m === 'mockup' ? '⬇ Mockup İndir' : '⬇ Dışa Aktar';
    if (m === 'mockup') SA.mockup.refreshUI();
    else E.render();
  }

  /* ---------- araçlar ---------- */
  function bindTools() {
    document.querySelectorAll('.tool').forEach((b) => b.addEventListener('click', () => E.setTool(b.dataset.tool)));
    $('swP').onclick = () => { switchTab('palette'); };
    $('swS').onclick = () => { [S.primary, S.secondary] = [S.secondary, S.primary]; E.changed(); };
    $('bSwap').onclick = () => { [S.primary, S.secondary] = [S.secondary, S.primary]; E.changed(); };
  }
  function syncTools() {
    const active = S.tool === 'stamp' && S.stampSource === 'text' ? 'text' : S.tool;
    document.querySelectorAll('.tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === active));
  }
  function renderCurColors() {
    const p = S.pattern;
    const sw = (el, i) => {
      const c = p.palette[i];
      el.style.background = c ? c.hex : 'repeating-linear-gradient(45deg,#555 0 4px,#444 4px 8px)';
      el.textContent = c ? c.symbol : '';
      el.style.color = c && U.luma(c.hex) > 0.55 ? '#111' : '#fff';
    };
    sw($('swP'), S.primary);
    sw($('swS'), S.secondary);
    const c = p.palette[S.primary];
    $('curName').textContent = c ? `DMC ${c.code} · ${c.name}` : 'Renk yok';
  }

  function symSelect() {
    return `<label>Simetri <select id="oSym"><option value="none">Yok</option><option value="h">Yatay ⟷</option><option value="v">Dikey ↕</option><option value="both">Dört yön ✛</option></select></label>`;
  }
  function renderOptbar() {
    const o = $('optbar');
    const t = S.tool;
    const names = { pencil: 'Tam çarpı ilmek', half1: 'Yarım ilmek /', half2: 'Yarım ilmek \\', quarter: '¾ ilmek', back: 'Kenar ilmeği', knot: 'Fransız düğümü', line: 'Çizgi', rect: 'Dikdörtgen', ellipse: 'Elips', diamond: 'Baklava (elmas)', fill: 'Boya kovası', eraser: 'Silgi', picker: 'Damlalık', replace: 'Renk değiştir', select: 'Seçim', pan: 'El', stamp: S.stampSource === 'text' ? 'Yazı' : S.stampSource === 'paste' ? 'Yapıştır' : 'Motif yerleştir' };
    let h = `<b>${names[t] || t}</b>`;
    if (t === 'pencil' || t === 'eraser') h += `<label>Fırça <input type="number" id="oBrush" min="1" max="9" value="${S.brush}"></label>` + symSelect();
    if (['half1', 'half2', 'quarter', 'back', 'knot'].includes(t)) h += symSelect();
    if (t === 'back') h += `<span>Düğüm noktadan noktaya sürükleyin (yarım hücreye de oturur). Shift: tam köşe.</span>`;
    if (['line', 'rect', 'ellipse', 'diamond'].includes(t)) h += `<label><input type="checkbox" id="oFill" ${S.shapeFill ? 'checked' : ''}> Dolu</label>` + symSelect() + `<span>Shift: eşit oran</span>`;
    if (t === 'fill') h += `<label>Mod <select id="oFillMode"><option value="contig">Bitişik alan</option><option value="global">Aynı renkteki tüm ilmekler</option></select></label>`;
    if (t === 'stamp') {
      if (S.stampSource === 'text') h += `<label>Yazı <input type="text" id="oText" value="${S.text.replace(/"/g, '&quot;')}"></label>`;
      h += `<button class="btn small" id="oRot">⟳ Döndür (R)</button><button class="btn small" id="oFH">⟷ Aynala (H)</button><button class="btn small" id="oFV">↕ Aynala (V)</button><span>Tıkla: yerleştir · Esc: bitir</span>`;
    }
    if (t === 'select') {
      const s = S.selection;
      h += s ? `<span>${s.w} × ${s.h}</span><button class="btn small" id="oCopy">Kopyala</button><button class="btn small" id="oCut">Kes</button><button class="btn small" id="oPaste">Yapıştır</button><button class="btn small" id="oDel">Sil</button><button class="btn small" id="oFlipH">⟷ Aynala</button><button class="btn small" id="oFlipV">↕ Aynala</button><button class="btn small" id="oCropSel">Seçime kırp</button>` : `<span>Sürükleyerek alan seçin · Ctrl+A tümü</span><button class="btn small" id="oPaste">Yapıştır</button>`;
    }
    if (t === 'replace') h += `<span>Bir ilmeğe tıklayın: o renkteki tüm ilmekler birincil renge döner</span>`;
    if (t === 'picker') h += `<span>Sol tık: birincil · Sağ tık: ikincil</span>`;
    o.innerHTML = h;
    const sym = $('oSym');
    if (sym) { sym.value = S.symmetry; sym.onchange = () => { S.symmetry = sym.value; E.render(); }; }
    const br = $('oBrush'); if (br) br.oninput = () => (S.brush = U.clamp(+br.value || 1, 1, 9));
    const fl = $('oFill'); if (fl) fl.onchange = () => (S.shapeFill = fl.checked);
    const fm = $('oFillMode'); if (fm) { fm.value = S.fillMode; fm.onchange = () => (S.fillMode = fm.value); }
    const tx = $('oText'); if (tx) tx.oninput = () => { S.text = tx.value || ' '; if (S.primary >= 0) { S.stamp = SA.textToStamp(S.text, S.primary); E.render(); } };
    const on = (id, fn) => { const e = $(id); if (e) e.onclick = fn; };
    on('oRot', () => E.transformStamp('rot')); on('oFH', () => E.transformStamp('h')); on('oFV', () => E.transformStamp('v'));
    on('oCopy', () => E.copySelection(false) && SA.toast('Kopyalandı'));
    on('oCut', () => E.copySelection(true) && SA.toast('Kesildi'));
    on('oPaste', () => E.paste());
    on('oDel', () => E.deleteSelection());
    on('oFlipH', () => E.flipSelection('h'));
    on('oFlipV', () => E.flipSelection('v'));
    on('oCropSel', () => E.cropToSelection());
  }

  /* ---------- sekmeler ---------- */
  function bindTabs() {
    document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  }
  function switchTab(t) {
    document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
    ['palette', 'motifs', 'settings'].forEach((x) => $('tab-' + x).classList.toggle('hidden', x !== t));
  }

  /* ---------- palet ---------- */
  function renderPalette() {
    const p = S.pattern;
    const counts = p.counts(), sk = p.skeins();
    const total = p.stitchCount();
    const skTotal = sk.reduce((s, x) => s + Math.max(1, Math.ceil(x.skeins)), 0);
    $('palSummary').innerHTML = `<b>${p.palette.length}</b> renk · <b>${total.toLocaleString('tr-TR')}</b> ilmek · ~<b>${skTotal}</b> çile (tahmini)`;
    const L = $('palList');
    L.innerHTML = '';
    p.palette.forEach((c, i) => {
      const d = document.createElement('div');
      d.className = 'pal-item' + (i === S.primary ? ' primary' : '') + (i === S.secondary ? ' secondary' : '');
      const n = Math.round(counts.full[i] + counts.half[i]);
      d.innerHTML = `<div class="sw" style="background:${c.hex};color:${U.luma(c.hex) > 0.55 ? '#111' : '#fff'}">${c.symbol}</div>
        <div class="nm"><b>DMC ${c.code} · ${c.name}</b><small>${n.toLocaleString('tr-TR')} ilmek · ~${Math.max(1, Math.ceil(sk[i].skeins))} çile${counts.backLen[i] ? ' · kenar ilmeği' : ''}</small></div>
        <div class="acts"><button title="Bu rengi başka bir DMC rengiyle değiştir" data-a="rep">⇄</button><button title="Sembolü değiştir" data-a="sym">◈</button><button title="Rengi ve ilmeklerini sil" data-a="del">✕</button></div>`;
      d.addEventListener('click', (e) => {
        const a = e.target.dataset && e.target.dataset.a;
        if (a === 'rep') return openColors('replace', i);
        if (a === 'sym') {
          const used = new Set(p.palette.map((x) => x.symbol));
          const free = SA.SYMBOLS.filter((s) => !used.has(s));
          const v = prompt(`"${c.code}" için yeni sembol (boşta olanlar: ${free.slice(0, 30).join(' ')})`, c.symbol);
          if (v && v.trim()) { c.symbol = [...v.trim()][0]; E.changed(true); }
          return;
        }
        if (a === 'del') {
          if (n && !confirm(`DMC ${c.code} ve ${n} ilmeği silinsin mi?`)) return;
          S.history.push(p);
          p.removeColor(i);
          if (S.primary === i) S.primary = p.palette.length ? 0 : -1; else if (S.primary > i) S.primary--;
          if (S.secondary === i) S.secondary = -1; else if (S.secondary > i) S.secondary--;
          E.changed(true);
          return;
        }
        S.primary = i;
        if (S.tool === 'stamp' && S.stampSource === 'text') S.stamp = SA.textToStamp(S.text, i);
        E.changed(true);
      });
      d.addEventListener('contextmenu', (e) => { e.preventDefault(); S.secondary = i; E.changed(true); });
      L.appendChild(d);
    });
  }

  /* ---------- DMC kataloğu ---------- */
  let colorMode = { mode: 'add', idx: -1 };
  function openColors(mode, idx) {
    colorMode = { mode, idx };
    $('dmcMode').textContent = mode === 'replace' ? `DMC ${S.pattern.palette[idx].code} yerine kullanılacak rengi seçin` : 'Tıklayarak palete ekleyin (birden fazla seçebilirsiniz)';
    $('dmcSearch').value = '';
    renderDmc();
    openModal('mColors');
    setTimeout(() => $('dmcSearch').focus(), 50);
  }
  function renderDmc() {
    const q = $('dmcSearch').value;
    let list = SA.dmc.search(q);
    if (/^#?[0-9a-f]{6}$/i.test(q.trim())) {
      const [r, g, b] = U.hexToRgb(q.trim().replace('#', ''));
      const lab = SA.color.rgbToLab(r, g, b);
      list = [...SA.dmc.list].sort((a, b2) => SA.color.de2000(lab, a.lab) - SA.color.de2000(lab, b2.lab)).slice(0, 24);
    }
    $('dmcCount').textContent = `${list.length} / ${SA.dmc.list.length} renk`;
    const inPal = new Set(S.pattern.palette.map((c) => c.code));
    const G = $('dmcGrid');
    G.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (const d of list) {
      const el = document.createElement('div');
      el.className = 'dmc' + (inPal.has(d.code) ? ' in' : '');
      el.innerHTML = `<div class="c" style="background:${d.hex}"></div><div class="t"><b>${d.code}</b>${d.name}</div>`;
      el.onclick = () => {
        const p = S.pattern;
        if (colorMode.mode === 'replace') {
          S.history.push(p);
          const ex = p.palette.findIndex((c) => c.code === d.code);
          if (ex >= 0 && ex !== colorMode.idx) {
            p.replaceColor(colorMode.idx, ex);
            p.removeColor(colorMode.idx);
            S.primary = ex > colorMode.idx ? ex - 1 : ex;
          } else {
            const c = p.palette[colorMode.idx];
            Object.assign(c, { code: d.code, name: d.name, hex: d.hex });
          }
          closeModal('mColors');
          E.changed(true);
          SA.toast(`DMC ${d.code} uygulandı`);
          return;
        }
        S.history.push(p);
        const i = p.addColor(d.code);
        S.primary = i;
        el.classList.add('in');
        E.changed(true);
      };
      frag.appendChild(el);
    }
    G.appendChild(frag);
  }

  /* ---------- motifler ---------- */
  function buildMotifs() {
    const G = $('motifGrid');
    for (const m of SA.MOTIFS) {
      const el = document.createElement('div');
      el.className = 'motif';
      const h = m.rows.length, w = Math.max(...m.rows.map((r) => r.length));
      const c = U.canvas(w * 8 + 16, h * 8 + 16);
      const x = c.getContext('2d');
      x.fillStyle = '#F3EEE2'; x.fillRect(0, 0, c.width, c.height);
      const cols = m.colors.map((code) => SA.dmc.get(code).hex);
      m.rows.forEach((r, yy) => [...r].forEach((ch, xx) => {
        const k = 'ABC'.indexOf(ch);
        if (k < 0) return;
        x.fillStyle = cols[k] || cols[0];
        x.fillRect(8 + xx * 8, 8 + yy * 8, 8, 8);
      }));
      el.appendChild(c);
      const b = document.createElement('b'); b.textContent = m.name; el.appendChild(b);
      const s = document.createElement('small'); s.textContent = m.note; el.appendChild(s);
      el.onclick = () => {
        const p = S.pattern;
        S.history.push(p);
        const own = $('motifOwn').checked;
        const slots = own ? [S.primary, S.secondary >= 0 ? S.secondary : S.primary, S.primary] : null;
        if (own && S.primary < 0) return SA.toast('Önce paletten renk seçin');
        const before = p.palette.length;
        const st = SA.motifToStamp(m, p, slots);
        if (p.palette.length === before) S.history.undoStack.pop();
        E.setStamp(st, 'motif');
        E.changed(true);
        SA.toast(`${m.name}: desene tıklayarak yerleştirin`);
      };
      G.appendChild(el);
    }
  }

  /* ---------- ayarlar ---------- */
  function bindSettings() {
    const sw = $('fabricSw');
    SA.FABRICS.forEach((f) => {
      const b = document.createElement('button');
      b.style.background = f.color;
      b.title = f.name;
      b.onclick = () => { S.pattern.fabric.color = f.color; S.pattern.fabric.name = f.name; SA.render.clearCache(); E.changed(true); };
      sw.appendChild(b);
    });
    $('pName').onchange = () => { S.pattern.name = $('pName').value || 'Desen'; autosave(); };
    $('fColor').oninput = () => { S.pattern.fabric.color = $('fColor').value.toUpperCase(); S.pattern.fabric.name = 'Özel'; E.changed(true); };
    $('fCount').onchange = () => {
      const v = $('fCount').value;
      S.pattern.fabric.count = v.includes('/') ? +v.split('/')[0] / +v.split('/')[1] : +v;
      S.pattern.fabric.countLabel = $('fCount').selectedOptions[0].textContent;
      E.changed(true);
    };
    $('fStrands').onchange = () => { S.pattern.fabric.strands = +$('fStrands').value; E.changed(true); };
    $('bResize').onclick = () => {
      const w = U.clamp(+$('pW').value | 0, 5, 1000), h = U.clamp(+$('pH').value | 0, 5, 1000);
      const [ax, ay] = $('pAnchor').value.split(',').map(Number);
      S.history.push(S.pattern);
      S.pattern.resize(w, h, ax, ay);
      E.changed(true); E.fit();
    };
    $('bCrop').onclick = () => {
      const b = S.pattern.bounds();
      if (!b) return SA.toast('Desen boş');
      S.selection = b; E.cropToSelection();
    };
    $('bCenter').onclick = () => {
      const p = S.pattern, b = p.bounds();
      if (!b) return;
      S.history.push(p);
      const dx = Math.floor((p.w - b.w) / 2) - b.x, dy = Math.floor((p.h - b.h) / 2) - b.y;
      const w = p.w, h = p.h;
      p.resize(w + Math.abs(dx), h + Math.abs(dy), dx > 0 ? 1 : 0, dy > 0 ? 1 : 0);
      p.resize(w, h, dx > 0 ? 0 : 1, dy > 0 ? 0 : 1);
      E.changed(true);
    };
  }
  function syncSettings() {
    const p = S.pattern;
    $('pName').value = p.name;
    $('pW').value = p.w; $('pH').value = p.h;
    const cnt = $('fCount');
    const match = [...cnt.options].find((o) => o.textContent === p.fabric.countLabel) || [...cnt.options].find((o) => +o.value === p.fabric.count);
    if (match) cnt.value = match.value;
    $('fStrands').value = String(p.fabric.strands);
    $('fColor').value = p.fabric.color.length === 7 ? p.fabric.color.toLowerCase() : '#f3eee2';
    [...$('fabricSw').children].forEach((b, i) => b.classList.toggle('active', SA.FABRICS[i].color === p.fabric.color));
    const fs = SA.exporter.finishedSize(p);
    $('finishedInfo').innerHTML = `Bitmiş ölçü: <b>${fs.cm}</b> (${fs.inch}). Çerçeveleme için her kenara +5 cm kumaş payı bırakın.`;
  }

  /* ---------- modallar ---------- */
  function openModal(id) { $(id).classList.add('open'); if (id === 'mNew') $('nName').select(); }
  function closeModal(id) { $(id).classList.remove('open'); }
  function bindModals() {
    document.querySelectorAll('.modal-bg').forEach((bg) => {
      bg.addEventListener('mousedown', (e) => { if (e.target === bg) closeModal(bg.id); });
      bg.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => closeModal(bg.id)));
    });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.modal-bg.open').forEach((m) => closeModal(m.id)); });
    // renkler
    $('bAddColor').onclick = () => openColors('add');
    $('dmcSearch').oninput = U.debounce(renderDmc, 120);
    $('bCleanPal').onclick = () => {
      const p = S.pattern;
      const used = new Set(p.cells);
      p.back.forEach((b) => used.add(b.c)); p.knots.forEach((k) => used.add(k.c));
      S.history.push(p);
      let n = 0;
      for (let i = p.palette.length - 1; i >= 0; i--) if (!used.has(i)) { p.removeColor(i); n++; }
      S.primary = Math.min(S.primary, p.palette.length - 1); S.secondary = Math.min(S.secondary, p.palette.length - 1);
      E.changed(true);
      SA.toast(n ? `${n} kullanılmayan renk kaldırıldı` : 'Kullanılmayan renk yok');
    };
    // yeni
    $('nPreset').onchange = () => { const v = $('nPreset').value; if (v) { const [w, h] = v.split(','); $('nW').value = w; $('nH').value = h; } };
    $('nCreate').onclick = () => {
      const p = new SA.Pattern(U.clamp(+$('nW').value | 0, 5, 1000), U.clamp(+$('nH').value | 0, 5, 1000));
      p.name = $('nName').value || 'Yeni Desen';
      p.fabric = { ...S.pattern.fabric };
      if ($('nPal').value === 'kilim') KILIM.forEach((c) => p.addColor(c));
      E.setPattern(p);
      closeModal('mNew');
    };
    bindImport();
    // dışa aktar
    $('bEtsy').onclick = () => SA.etsy.open();
    $('xEtsy').onclick = () => { closeModal('mExport'); SA.etsy.open(); };
    $('xPdf').onclick = () => SA.exporter.pdf(S.pattern, { colored: $('xColored').checked });
    $('xReal').onclick = () => SA.exporter.png(S.pattern, 'real', +$('xCell').value, { crop: $('xCrop').checked });
    $('xChart').onclick = () => SA.exporter.png(S.pattern, 'symbol', 24);
    $('xChartBw').onclick = () => SA.exporter.png(S.pattern, 'symbolbw', 24);
    $('xProj').onclick = () => app.saveProject();
  }

  function bindImport() {
    let img = null, result = null;
    const run = U.debounce(() => {
      if (!img) return;
      const pool = $('iPal').checked && S.pattern.palette.length ? S.pattern.palette.map((c) => c.code) : 'all';
      result = SA.imageToPattern(img, {
        width: +$('iW').value, maxColors: +$('iC').value, dither: $('iDither').checked, removeBg: $('iBg').checked,
        cleanup: $('iClean').checked, pool, fabric: S.pattern.fabric, name: img._name,
      });
      const prev = SA.render.patternImage(result, { cellPx: Math.max(2, Math.floor(560 / Math.max(result.w, result.h))), style: 'flat' });
      const c = $('iPrev');
      c.width = prev.width; c.height = prev.height;
      c.getContext('2d').drawImage(prev, 0, 0);
      const fs = SA.exporter.finishedSize(result);
      $('iInfo').textContent = `${result.w} × ${result.h} ilmek · ${result.palette.length} DMC renk · ${result.stitchCount().toLocaleString('tr-TR')} ilmek · ${fs.cm}`;
      $('iApply').disabled = false;
    }, 200);
    $('iPick').onclick = () => $('iFile').click();
    $('iFile').onchange = () => {
      const f = $('iFile').files[0];
      if (!f) return;
      const im = new Image();
      im.onload = () => { img = im; img._name = f.name.replace(/\.[^.]+$/, ''); $('iHv').textContent = ''; run(); };
      im.src = URL.createObjectURL(f);
    };
    ['iW', 'iC'].forEach((id) => $(id).addEventListener('input', () => { $(id + 'v').textContent = $(id).value; run(); }));
    ['iDither', 'iBg', 'iClean', 'iPal'].forEach((id) => $(id).addEventListener('change', run));
    $('iApply').onclick = () => {
      if (!result) return;
      E.setPattern(result);
      $('mImport').classList.remove('open');
      SA.toast('Desen oluşturuldu — renkleri paletten düzenleyebilirsiniz');
    };
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
