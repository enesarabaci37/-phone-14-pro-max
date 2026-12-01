"""Haftalık Pinterest planı: görselleri numaralı kopyalar + PIN_PLANI txt (UTF-8 BOM, CRLF) yazar.
Kullanım: PLAN listesini düzenle, `python3 pin_week.py` çalıştır."""
import os, re, shutil
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'StitchAnatolia_TUM_DOSYALAR')
U = ROOT + '/1_URUNLER/'
SHOP = 'https://stitchanatolia.etsy.com'
XMAS = 'Christmas Cross Stitch Patterns'
WEEK = '1-7_ARALIK'

def info(folder):
    s = open(U + folder + '/URUN_BILGILERI.txt', encoding='utf-8-sig').read().replace('\r\n', '\n').split('==== PINTEREST')[1]
    return (re.search(r'Link: (https://\S+)', s).group(1),
            re.search(r'BAŞLIK \(\d+/100\):\n(.+)', s).group(1).strip(),
            re.search(r'AÇIKLAMA:\n(.+)', s).group(1).strip())

GENEL = {  # ürün klasörü olmayan genel pinler: dosya -> (başlık, açıklama)
 'pin_collection_dikey.png': ('Turkish Kilim Cross Stitch Patterns | Anatolian Folk Art Collection',
   "Modern cross stitch patterns inspired by Turkish kilim weaving: evil eye, tree of life, elibelinde, wolf's mouth, birds, stars and Christmas designs. Every motif has a meaning. Large print charts, DMC keys, instant PDF downloads. #crossstitch #kilim #crossstitchpattern #folkart #evileye"),
 'pin_meanings_2_dikey.png': ('More Turkish Kilim Motifs & Meanings | Anatolian Symbols Part 2',
   "Every motif in a Turkish kilim carries a wish. Kurt Ağzı (wolf's mouth) protects the flock and the family, the bird brings happiness and good news, the star means good fortune, pıtrak (burdock) keeps the evil eye away and the muska is a charm for protection. Save this guide and discover cross stitch patterns inspired by these symbols. #kilim #turkishsymbols #folkart #crossstitch #anatolia"),
}
# (gün, saat, ürün klasörü ya da None, dosya, başlık ya da None, açıklama öneki ya da None, pano, konular)
PLAN = [
 ('1 Aralık Salı','21:00','10_Noel_Susleri','Pinterest/pin_noel_susleri_a_dikey.png',None,None,XMAS,'Noel Temalı Kanaviçe · Noel Topları'),
 ('1 Aralık Salı','22:30','12_Kus','Pinterest/pin_kus_a_dikey.png',None,None,'Anatolian Symbols & Meanings','Kanaviçe · Kuş · Halk Sanatı'),
 ('2 Aralık Çarşamba','21:00','11_Noel_Agaci','Etsy/11_Noel_Agaci_video.mp4','Watch a Kilim Christmas Tree Stitch Itself 🎄 | Cross Stitch Pattern','Watch this Anatolian kilim Christmas tree come to life stitch by stitch. ',XMAS,'Noel Temalı Kanaviçe · Noel Ağacı'),
 ('2 Aralık Çarşamba','22:30',None,'pin_meanings_2_dikey.png',None,None,'Anatolian Symbols & Meanings','Kilim · Semboller · Halk Sanatı'),
 ('3 Aralık Perşembe','21:00','10_Noel_Susleri','Etsy/10_Noel_Susleri_video.mp4','Christmas Ornament Cross Stitch Patterns Coming to Life 🎄 | 6 Kilim Minis','Watch six tiny kilim Christmas ornaments stitch themselves. ',XMAS,'Noel Temalı Kanaviçe · Noel Topları'),
 ('3 Aralık Perşembe','22:30','8_Kurt_Agzi','Etsy/8_Kurt_Agzi_video.mp4','Watch the Wolf’s Mouth Kilim Motif Stitch Itself 🐺 | Cross Stitch PDF','Watch the Kurt Ağzı motif come to life stitch by stitch. ','Anatolian Symbols & Meanings','Kanaviçe · Kurt'),
 ('4 Aralık Cuma','21:00','11_Noel_Agaci','Pinterest/pin_noel_agaci_b_dikey.png','Kilim Christmas Tree Cross Stitch Chart | Folk Art Holiday Decor PDF',None,XMAS,'Noel Temalı Kanaviçe · Noel Ağacı'),
 ('4 Aralık Cuma','22:30','12_Kus','Etsy/12_Kus_video.mp4','Folk Birds Stitching to Life 🐦 | Turkish Kilim Cross Stitch Pattern','Watch three pairs of kilim birds come to life stitch by stitch. ','Boho Cross Stitch Ideas','Kanaviçe · Kuş'),
 ('5 Aralık Cumartesi','21:00','10_Noel_Susleri','Pinterest/pin_noel_susleri_b_dikey.png','Mini Christmas Cross Stitch Ornaments | Star, Tree, Snowflake, Bell PDF',None,XMAS,'Noel Temalı Kanaviçe · Noel Topları'),
 ('5 Aralık Cumartesi','22:30',None,'pin_collection_dikey.png',None,None,'Turkish Kilim Cross Stitch Patterns','Kanaviçe · Kilim'),
 ('6 Aralık Pazar','21:00','9_Yildiz','Etsy/9_Yildiz_video.mp4','Watch a Kilim Star Stitch Itself ⭐ | Turkish Cross Stitch Pattern','Watch this eight-pointed kilim star come to life stitch by stitch. ',XMAS,'Noel Temalı Kanaviçe · Yıldız'),
 ('6 Aralık Pazar','22:30','13_Pitrak','Etsy/13_Pitrak_video.mp4','Watch a Kilim Medallion Stitch Itself | Turkish Pıtrak Cross Stitch','Watch the Pıtrak (burdock) medallion come to life stitch by stitch. ','Anatolian Symbols & Meanings','Kanaviçe · Kilim'),
 ('7 Aralık Pazartesi','21:00','9_Yildiz','Pinterest/pin_yildiz_b_dikey.png','Eight Pointed Star Cross Stitch Pattern | Turkish Kilim Pillow PDF',None,'Boho Cross Stitch Ideas','Kanaviçe · Yıldız'),
 ('7 Aralık Pazartesi','22:30','13_Pitrak','Pinterest/pin_pitrak_a_dikey.png',None,None,'Turkish Kilim Cross Stitch Patterns','Kanaviçe · Kilim'),
]
HEAD = """STITCHANATOLIA · PİNTEREST HAFTALIK PLAN · {week}
==========================================================

BİR KERELİK HAZIRLIK (2 dakika):
Pinterest'te yeni pano aç -> Oluştur -> Pano
  Pano adı : Christmas Cross Stitch Patterns
  Açıklama : Christmas and holiday cross stitch patterns in Turkish kilim style: ornaments, trees and stars. Instant PDF downloads.
Noel pinleri bu panoya gidecek.

HER PİN İÇİN:
  Oluştur -> Pin -> dosyayı yükle -> Başlık, Açıklama, Bağlantı, Pano doldur
  -> Etiketlenen konular (çıkmazsa boş bırak)
  -> "Yapay zeka ile değiştirildi" AÇIK
  -> "Daha sonraki bir tarihte yayınla" AÇ -> aşağıdaki TARİH ve SAATİ seç
  -> Yayınla
  ✏️ kalem editörüne BASMA.
Saati geçmiş bir pin varsa zamanlama açmadan hemen yayınla.

Dosyalar bu klasörde sırayla numaralı (01, 02, ...).
"""
if __name__ == '__main__':
    OUT = ROOT + '/PIN_HAFTASI_' + WEEK
    shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
    txt = HEAD.format(week=WEEK.replace('_', ' '))
    for n, (day, tm, folder, src, title, pre, board, topics) in enumerate(PLAN, 1):
        if folder:
            link, t0, d0 = info(folder); srcp = U + folder + '/' + src
        else:
            link = SHOP; t0, d0 = GENEL[src]; srcp = ROOT + '/3_PINTEREST_GENEL/' + src
        title = title or t0; desc = (pre or '') + d0
        assert len(title) <= 100, (title, len(title))
        name = f"{n:02d}_{day.split()[0]}Aralik_{tm.replace(':', '')}_{os.path.basename(srcp)}"
        shutil.copy(srcp, OUT + '/' + name)
        kind = 'VİDEO' if srcp.endswith('.mp4') else 'GÖRSEL'
        txt += f"""
──────────────────────────────────────────
PİN {n:02d}  ·  {day}  ·  saat {tm}   ({kind})
──────────────────────────────────────────
Dosya     : {name}
Başlık    : {title}
Açıklama  : {desc}
Bağlantı  : {link}
Pano      : {board}
Konular   : {topics}
"""
    txt += '\nVideolarda "Kapak" seçeneği çıkarsa kaydırıcıyı en sona çek (bitmiş desen + başlık).\n'
    open(OUT + f'/PIN_PLANI_{WEEK}.txt', 'w', encoding='utf-8-sig', newline='\r\n').write(txt)
    print(len(PLAN), 'pin ->', OUT)
