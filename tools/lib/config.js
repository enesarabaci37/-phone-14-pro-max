/* Ayarlar: depo kökündeki sa.config.json (gizli bilgi İÇERMEZ). Gizli bilgiler: ortam değişkenleri veya .secrets/ */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const FILE = path.join(ROOT, 'sa.config.json');

const DEFAULTS = {
  shop: 'StitchAnatolia',
  lang: 'en',
  year: new Date().getFullYear(),
  defaultKeywords: 'turkish kilim, ethnic, folk art',
  pkTested: false,
  pricing: { base: 4.5, stitchSteps: [[3000, 1.5], [8000, 3], [15000, 4.5], [30000, 6.5]], manyColors: 25, manyColorsAdd: 1 },
  mockupLibrary: 'mockup-library',
  etsy: {
    shopId: null,
    taxonomyId: null,
    whoMade: 'i_did',
    whenMade: null,
    isSupply: false,
    allowPublish: false,
    budgetUsd: 0,
    redirectUri: 'http://localhost:3003/oauth/redirect',
    scopes: ['listings_r', 'listings_w', 'shops_r'],
  },
};

let cache = null;
function get() {
  if (cache) return cache;
  let user = {};
  if (fs.existsSync(FILE)) user = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  cache = { ...DEFAULTS, ...user, etsy: { ...DEFAULTS.etsy, ...(user.etsy || {}) }, pricing: { ...DEFAULTS.pricing, ...(user.pricing || {}) } };
  cache.buildHash = JSON.stringify([cache.shop, cache.lang, cache.year, cache.pkTested]);
  return cache;
}

/* Mockup kütüphanesi: mockup-library/library.json
   { "templates": [ { "name": "Ahşap kasnak duvarda", "type": "hoop", "path": "freepik/hoop-wall.psd", "license": "Freepik Premium – ticari kullanım", "enabled": true, "settings": {} } ] }
   path göreli ise kütüphane klasörüne göredir; SA_MOCKUP_DIR ortam değişkeni farklı bir klasör gösterebilir. */
function mockupLibrary() {
  const dir = process.env.SA_MOCKUP_DIR || path.join(ROOT, get().mockupLibrary);
  const f = path.join(dir, 'library.json');
  if (!fs.existsSync(f)) return { dir, templates: [] };
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  return { dir, templates: (j.templates || []).map((t) => ({ ...t, path: path.isAbsolute(t.path) ? t.path : path.join(dir, t.path) })) };
}

module.exports = { get, mockupLibrary, FILE, DEFAULTS, reset: () => (cache = null) };
