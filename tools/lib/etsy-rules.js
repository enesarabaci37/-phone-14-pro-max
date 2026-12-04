/* Etsy sınırları ve kuralları: tek yer. "verified" = resmi Etsy kaynağında bu proje sırasında doğrulandı.
   Doğrulanmamış değerler QC raporunda "tekrar doğrulanmalı" notuyla gösterilir. Kaynaklar: ETSY_PUBLISHING_RULES.md */
'use strict';
module.exports = {
  checkedAt: '2026-12-04',
  photos: { max: 20, minShortSide: 2000, maxBytes: 10e6, verified: true, note: 'En fazla 20 fotoğraf; kısa kenar ≥ 2000 px önerilir; 1:1 veya 4:3 kırpılır. Bayt sınırı doğrulanmadı.' },
  video: { minSec: 5, maxSec: 15, maxBytes: 100e6, audio: false, verified: true, note: '1 video, 5–15 sn (bazı kaynaklar 3 sn der: güvenli taraf 5 sn), en fazla 100 MB, ses oynatılmaz.' },
  listing: { titleMax: 140, tagsMax: 13, tagMax: 20, verified: true },
  digitalFiles: { maxFiles: 5, maxBytes: 20e6, verified: true, note: 'İlan başına en fazla 5 dosya, dosya başına en fazla 20 MB (Etsy Yardım: How to Manage Your Digital Listings).' },
  api: { base: 'https://api.etsy.com/v3/application', apiKeyFormat: 'keystring:shared_secret', verified: true, note: 'x-api-key başlığı 9 Şubat 2026\'dan beri keystring:shared_secret biçiminde zorunlu.' },
  fees: { listingUsd: 0.2, verified: false, note: 'İlan ücreti; yayın öncesi Etsy Seller Fees sayfasından doğrulanmalı.' },
  // Etsy Ekim 2026 kuralları (yapay zekâ ve desenler) — bkz. ETSY_PUBLISHING_RULES.md
  policy2026: {
    aiPatternsBanned: true,
    realStitchedPhotoRequired: true,
    massAutomationProhibited: true,
    note: 'Yapay zekâ ile üretilmiş nakış/kanaviçe desenleri yasak; desenle yapılmış gerçek sonucun fotoğrafı gerekir; bireysel insan katkısı olmadan toplu otomatik ürün/ilan oluşturma yasak.',
  },
  forbiddenClaims: [
    [/hand[\s-]?stitched|el işlemesi|elde işlenmiş/i, '"Hand stitched / el işlemesi" iddiası (görseller simülasyon)'],
    [/human[\s-]?made|no ai used|ai[\s-]?free|yapay zekâ kullanılmadı|yapay zeka kullanilmadi/i, '"Human-made / AI kullanılmadı" iddiası doğrulanmadı'],
    [/\bphoto of (the )?(finished|stitched)|gerçek fotoğraf\b/i, 'Gerçek işlenmiş fotoğraf iddiası (fotoğraf yoksa)'],
    [/\bbestseller\b|\b#1\b|en çok satan/i, 'Doğrulanmamış satış iddiası'],
    [/\bfree shipping\b|ücretsiz kargo/i, 'Dijital üründe kargo ifadesi'],
  ],
};
