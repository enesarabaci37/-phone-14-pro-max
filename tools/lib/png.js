/* Bağımlılıksız PNG yazıcı (RGBA, filtresiz). Ana veriden birebir piksel çıktısı için. */
'use strict';
const zlib = require('zlib');

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
/* rgba: Uint8Array(w*h*4) */
function encode(w, h, rgba, dpi = 0) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const parts = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr)];
  if (dpi) { const p = Buffer.alloc(9); const ppm = Math.round(dpi / 0.0254); p.writeUInt32BE(ppm, 0); p.writeUInt32BE(ppm, 4); p[8] = 1; parts.push(chunk('pHYs', p)); }
  parts.push(chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}
/* Ana model → PNG. cell: hücre başına piksel; transparent: boş hücre saydam, değilse kumaş rengi.
   Yarım ilmek: hücrenin ilgili üçgeni boyanır (cell ≥ 2 iken). */
function patternPng(m, cell = 1, transparent = true) {
  const W = m.w * cell, H = m.h * cell, px = new Uint8Array(W * H * 4);
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const fab = rgb(m.fabric.color), pal = m.palette.map((c) => rgb(c.hex));
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const v = m.cells[y * m.w + x], k = m.kind[y * m.w + x];
    for (let j = 0; j < cell; j++) for (let i = 0; i < cell; i++) {
      const o = ((y * cell + j) * W + x * cell + i) * 4;
      let on = v >= 0;
      if (on && cell >= 2 && k) {
        const u = (i + 0.5) / cell, w = (j + 0.5) / cell;
        if (k === 1) on = u + w >= 1; else if (k === 2) on = u <= w; else if (k === 3) on = u + w >= 1 || (u < 0.5 && w < 0.5);
      }
      const c = on ? pal[v] : fab;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = on || !transparent ? 255 : 0;
    }
  }
  return encode(W, H, px);
}
/* PNG boyutunu oku (doğrulama için) */
function pngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
/* JPEG boyutu (SOF) */
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const mk = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (mk >= 0xc0 && mk <= 0xcf && mk !== 0xc4 && mk !== 0xc8 && mk !== 0xcc) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
module.exports = { encode, patternPng, pngSize, jpegSize, crc32 };
