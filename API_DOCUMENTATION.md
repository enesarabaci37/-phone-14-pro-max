# API belgeleri

Üç katman var:

1. **CLI**: `node tools/sa.js …`
2. **MCP sunucusu**: `node tools/mcp-server.js` (stdio)
3. **Tarayıcı içi API**: `window.SA.auto`

Hepsi aynı ana veriyi kullanır. Çıktılar JSON'dur; CLI'da `--json` makine okunur çıktı verir.

## CLI

Çıkış kodları: `0` başarılı · `1` hata · `2` QC FAIL · `3` QC REVIEW REQUIRED

| Komut | Örnek | Açıklama |
|---|---|---|
| `list` | `sa list --json` | Tüm ürünler |
| `status <kod>` | `sa status SA-001` | Adımlar, hatalar, QC, sıradaki işler |
| `stats <kod>` | `sa stats SA-001` | Ölçü, ilmek, boş hücre, renk başına sayılar |
| `create <dosya>` | `sa create inbox\gul.stitchanatolia.json --name "Anadolu Gülü" --keywords "rose, kilim" --lang en` | Yeni ürün. Biçim: `.pattern.json`, `.stitchanatolia.json` veya `.oxs`. Deneme ürünü için `--origin test` (SA-9##). |
| `adopt <klasör>` | `sa adopt SA-001_Nazar` | Var olan ürün klasörünü kayda al |
| `build <kod>` | `sa build SA-002`<br>`sa build SA-002 --only pdfs,qc`<br>`sa build SA-002 --redo photos`<br>`sa build SA-002 --force --8k` | Derleme (devam ettirilebilir) |
| `batch <kod…>` | `sa batch SA-002 SA-003 SA-004` | Toplu derleme |
| `qc <kod>` | `sa qc SA-002` | Yalnız kalite kontrol |
| `approve <kod>` | `sa approve SA-002 --design --by "Ad Soyad"` | İnsan onayı (yapay zekâ çağırmaz) |
| `export <kod> <biçim>` | `sa export SA-001 oxs --out nazar.oxs` | Biçim: oxs, svg, csv, png, png10, json |
| `dashboard` | `sa dashboard` | `dashboard.html` üretir |
| `etsy auth` | `sa etsy auth` | Bir kez: tarayıcıda Etsy izni (OAuth PKCE) |
| `etsy check <kod>` | `sa etsy check SA-002` | Taslak ve yayın engelleri. Etsy'ye istek atmaz. |
| `etsy draft <kod>` | `sa etsy draft SA-002` | Taslak ilan + görseller + video + dosyalar |
| `etsy publish <kod>` | `sa etsy publish SA-002 --confirm --by "Ad"` | Tüm kapılar geçilirse yayımlar |
| `etsy status <kod>` | `sa etsy status SA-002` | Kayıtlı Etsy bilgisi |

Derleme adımları: `exports, pdfs, render, photos, mockups, video, listing, package, qc`

## MCP araçları

Kurulum (Claude Code):

```bash
claude mcp add stitchanatolia -- node C:/yol/tools/mcp-server.js
```

| Araç | Girdi | Açıklama |
|---|---|---|
| `sa_list` | — | Ürünler |
| `sa_status` | `code` | Durum ve sıradaki işler |
| `sa_stats` | `code` | Ana veri istatistikleri |
| `sa_inbox` | — | Bekleyen tasarımlar |
| `sa_create_from_inbox` | `file`, `name?`, `keywords?`, `lang?` | Tasarımdan ürün |
| `sa_build` | `code`, `force?`, `only?`, `skip?`, `render8k?` | Derleme |
| `sa_batch` | `codes[]` | Toplu derleme |
| `sa_qc` | `code` | Kalite kontrol |
| `sa_export` | `code`, `format` | Tek biçim çıktı |
| `sa_dashboard` | — | Panel |
| `sa_etsy_check` | `code` | Engeller |
| `sa_etsy_draft` | `code` | Etsy taslağı |
| `sa_etsy_publish` | `code`, `confirm: true` | Yayın (kapılarla korunur) |

Hata durumunda araç `isError: true` ve `{ ok: false, error, step, browserLogs }` döndürür.

Bilerek **olmayan** araçlar:

- İnsan onayı (`approve`)
- Yayın izni ve bütçe ayarı

## Tarayıcı API'si: `window.SA.auto`

Uygulama sayfası açıkken kullanılır. Node aracı da bunu görünmez tarayıcıda çağırır.

| Fonksiyon | Dönen değer |
|---|---|
| `options(o)` | Etsy paketi ayarları. Kullanıcının tarayıcı ayarlarına yazılmaz. |
| `load(master)` | `{code, name, stats, checksum}`. Sağlama toplamı tutmazsa hata verir. |
| `photo(key)` | Görsel. `key`: cover, closeup, blackframe, woodframe, flatlay, tote, pdfpreview, inside, chartclose, included, colorkey, size, thanks. |
| `render({maxPx, transparent, style})` | 4K/8K PNG |
| `flat(cellPx)` | Düz renkli kontrol görüntüsü |
| `pdf(kind, {paper})` | `kind`: color, bw, onecolor, onebw, quick, pk. `paper`: a4, letter. |
| `listing()` | `{title, tags, description, alt, text}` |
| `video(keys)` | MP4/WebM. Önce `photo` ile sahneler üretilmelidir. |
| `mockup(b64, fileName, {settings, maxPx})` | PSD veya görsel mockup + `unsupported` listesi |
| `inspectMockup(b64, fileName)` | Render etmeden PSD incelemesi |
| `sampleImage(b64, mime, cols, rows, cell)` | QC için hücre merkez renkleri |

İkili çıktılar `{name, mime, b64, …}` biçimindedir.

## Ortam değişkenleri

| Değişken | Ne için |
|---|---|
| `ETSY_KEYSTRING`, `ETSY_SHARED_SECRET` | Etsy uygulama anahtarı. Bunun yerine `.secrets/etsy-app.json` da kullanılabilir. |
| `SA_BROWSER` | Belirli bir Chrome/Edge yolu |
| `SA_MOCKUP_DIR` | Mockup kütüphanesi başka bir klasördeyse |
| `SA_DATA_ROOT` | Yalnızca testler: ayrı veri klasörü |
| `ETSY_API_BASE` | Yalnızca testler: sahte Etsy sunucusu |
