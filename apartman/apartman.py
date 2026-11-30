"""Apartman Yönetimi 2 - sade Windows masaüstü programı.

Ana ekranda seçilen ay için "kim ödedi, kim ödemedi" tablosu; ödeme al, gider ekle, ek para topla.
Dört sade PDF rapor: aylık rapor, yıllık ödeme çizelgesi, borçlu listesi, daire hesap dökümü (+ makbuz).
Veri dosyası 1. sürümle aynıdır (%APPDATA%\\ApartmanYonetimi\\apartman.json); eski kayıtlar olduğu gibi açılır.
"""

import calendar
import datetime
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import tkinter as tk
import tkinter.font as tkfont
import urllib.parse
import uuid
import webbrowser
from tkinter import filedialog, messagebox, ttk

try:
    from reportlab.lib import colors
    from reportlab.lib.enums import TA_CENTER, TA_RIGHT
    from reportlab.lib.pagesizes import A4, landscape
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
    PDF_VAR = True
except ImportError:  # pragma: no cover
    PDF_VAR = False

UYGULAMA_ADI = "Apartman Yönetimi"
SURUM = "2.2.0"
SIFRE_TUZ = "apartman-yonetimi::"
APP_ID = "ArabaciReklam.ApartmanYonetimi"
TABLOLAR = ["daireler", "sakinler", "tarifeler", "borclar", "odemeler", "giderler", "ekler", "duzenliler", "kategoriler"]
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
VARSAYILAN_KATEGORILER = ["Temizlikçi", "Asansör bakımı", "Asansör tamiri", "Ortak elektrik", "Ortak su",
                          "Temizlik malzemesi", "Tamirat", "Diğer"]

KIRMIZI = "#d62828"
YESIL = "#1e8e3e"
MAVI = "#1f5fbf"
GRI = "#666666"
TURUNCU = "#c76a00"


# ================================================================ yardımcılar

def sayi_oku(metin):
    s = (str(metin) if metin is not None else "").strip().replace(" ", "").replace("TL", "").replace("%", "")
    if not s:
        return None
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    else:
        s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return None


def yuv(x):
    return round(x + 0.0, 2)


def sayi_yaz(x, basamak=2):
    return f"{x:,.{basamak}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def para(x):
    return f"{sayi_yaz(yuv(x))} TL"


def para_kisa(x):
    x = yuv(x)
    return f"{sayi_yaz(x, 0)} TL" if float(x).is_integer() else f"{sayi_yaz(x)} TL"


def bugun():
    return datetime.date.today().isoformat()


def bu_donem():
    return bugun()[:7]


def donem_adi(d):
    if not d:
        return ""
    y, a = d.split("-")
    return f"{AYLAR[int(a) - 1]} {y}"


def donem_kaydir(d, n):
    y, a = map(int, d.split("-"))
    a = a - 1 + n
    y += a // 12
    a = a % 12
    return f"{y}-{a + 1:02d}"


def donemler(bas, son):
    r, d = [], bas
    while d <= son:
        r.append(d)
        d = donem_kaydir(d, 1)
    return r


def ay_son_gunu(d):
    y, a = map(int, d.split("-"))
    return f"{d}-{calendar.monthrange(y, a)[1]:02d}"


def tarih_yaz(t):
    if not t:
        return ""
    y, a, g = t.split("-")
    return f"{g}.{a}.{y}"


def tarih_oku(metin):
    """'09.11.2026', '9.11.2026', '2026-11-09' -> '2026-11-09'. Hatalıysa None."""
    s = (metin or "").strip()
    try:
        if "-" in s:
            return datetime.date.fromisoformat(s).isoformat()
        g, a, y = s.replace("/", ".").split(".")
        return datetime.date(int(y), int(a), int(g)).isoformat()
    except Exception:
        return None


def uid():
    return uuid.uuid4().hex[:10]


def sifre_ozet(s):
    return hashlib.sha256((SIFRE_TUZ + s).encode("utf-8")).hexdigest()


def tel_no(t):
    s = "".join(ch for ch in str(t or "") if ch.isdigit())
    if not s:
        return ""
    if s.startswith("90") and len(s) == 12:
        return s
    if s.startswith("0"):
        s = s[1:]
    return "90" + s if len(s) == 10 else s


def wa_ac(tel, metin):
    adres = "https://wa.me/" + tel_no(tel) + "?text=" + urllib.parse.quote(metin)
    webbrowser.open(adres)


def kaynak_yolu(ad):
    taban = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(taban, ad)


def dosya_ac(yol):
    try:
        if sys.platform.startswith("win"):
            os.startfile(yol)  # noqa: S606
        elif sys.platform == "darwin":
            subprocess.Popen(["open", yol])
        else:
            subprocess.Popen(["xdg-open", yol], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass


def yerel_klasor():
    k = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "ApartmanYonetimi")
    os.makedirs(k, exist_ok=True)
    return k


def yerel_ayar_oku():
    try:
        with open(os.path.join(yerel_klasor(), "bu_bilgisayar.json"), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def yerel_ayar_yaz(ayar):
    try:
        with open(os.path.join(yerel_klasor(), "bu_bilgisayar.json"), "w", encoding="utf-8") as f:
            json.dump(ayar, f, ensure_ascii=False, indent=2)
    except Exception:
        pass


def pdf_klasoru():
    k = os.path.join(os.path.expanduser("~"), "Documents", "Apartman Yonetimi")
    os.makedirs(k, exist_ok=True)
    return k


# ================================================================ veri

def birlestir(a, b):
    """İki veri kopyasını birleştirir: kayıtlarda en son değiştirilen kazanır, silinenler geri gelmez."""
    if not b:
        return a
    if not a:
        return b
    sonuc = {"surum": 1}
    silinen = {}
    for kaynak in (a, b):
        for t, ids in kaynak.get("_silinen", {}).items():
            hedef = silinen.setdefault(t, {})
            for i, z in ids.items():
                hedef[i] = max(z, hedef.get(i, 0))
    sonuc["_silinen"] = silinen
    for t in TABLOLAR:
        hepsi = {}
        for kaynak in (a, b):
            for k in kaynak.get(t, []):
                eski = hepsi.get(k["id"])
                if eski is None or k.get("_z", 0) > eski.get("_z", 0):
                    hepsi[k["id"]] = k
        sil = silinen.get(t, {})
        sonuc[t] = [k for i, k in hepsi.items() if i not in sil]
    for alan in ("ayarlar", "sifre"):
        za, zb = a.get(alan + "_z", 0), b.get(alan + "_z", 0)
        kazanan = a if za >= zb else b
        sonuc[alan] = kazanan.get(alan)
        sonuc[alan + "_z"] = max(za, zb)
    return sonuc


class Veri:
    """Bütün kayıtlar: <veri klasörü>\\apartman.json"""

    def __init__(self, klasor=None):
        self.klasor = klasor or yerel_klasor()
        os.makedirs(self.klasor, exist_ok=True)
        self.yol = os.path.join(self.klasor, "apartman.json")
        d = self._oku()
        if d is None:
            try:
                os.replace(self.yol, self.yol + f".bozuk-{datetime.datetime.now():%Y%m%d%H%M%S}")
            except Exception:
                pass
            d = {}
        self.d = self._tamamla(d)
        self._zaman = self._dosya_zamani()

    @staticmethod
    def _tamamla(d):
        for t in TABLOLAR:
            d.setdefault(t, [])
        d.setdefault("_silinen", {})
        d.setdefault("ayarlar", {})
        d.setdefault("ayarlar_z", 0)
        d.setdefault("sifre", None)
        d.setdefault("sifre_z", 0)
        return d

    def _oku(self):
        if not os.path.exists(self.yol):
            return {}
        for _ in range(3):
            try:
                with open(self.yol, encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                time.sleep(0.3)
        return None

    def _dosya_zamani(self):
        try:
            return os.path.getmtime(self.yol)
        except OSError:
            return None

    @property
    def kurulu(self):
        return bool(self.d.get("sifre"))

    def yenile(self):
        z = self._dosya_zamani()
        if z is None or z == self._zaman:
            return False
        disk = self._oku()
        if not disk:
            return False
        self.d = self._tamamla(birlestir(self.d, self._tamamla(disk)))
        self._zaman = z
        return True

    def kaydet(self):
        disk = self._oku()
        if disk:
            self.d = self._tamamla(birlestir(self.d, self._tamamla(disk)))
        metin = json.dumps(self.d, ensure_ascii=False, indent=1)
        gecici = self.yol + ".tmp"
        try:
            with open(gecici, "w", encoding="utf-8") as f:
                f.write(metin)
            os.replace(gecici, self.yol)
        except OSError:
            with open(self.yol, "w", encoding="utf-8") as f:
                f.write(metin)
        self._zaman = self._dosya_zamani()

    # ---------------------------------------------------------------- kayıt işlemleri
    def yaz(self, tablo, kayit, kaydet=True):
        kayit = dict(kayit)
        kayit.setdefault("id", uid())
        kayit["_z"] = time.time()
        liste = self.d[tablo]
        for i, k in enumerate(liste):
            if k["id"] == kayit["id"]:
                liste[i] = kayit
                break
        else:
            liste.append(kayit)
        if kaydet:
            self.kaydet()
        return kayit

    def sil(self, tablo, kimlik, kaydet=True):
        self.d[tablo] = [k for k in self.d[tablo] if k["id"] != kimlik]
        self.d["_silinen"].setdefault(tablo, {})[kimlik] = time.time()
        if kaydet:
            self.kaydet()

    def ayar(self, ad, varsayilan=""):
        v = self.d["ayarlar"].get(ad)
        return varsayilan if v in (None, "") else v

    def ayarlari_yaz(self, yeni):
        self.d["ayarlar"] = dict(self.d["ayarlar"], **yeni)
        self.d["ayarlar_z"] = time.time()
        self.kaydet()

    def sifre_yaz(self, sifre):
        self.d["sifre"] = sifre_ozet(sifre)
        self.d["sifre_z"] = time.time()
        self.kaydet()

    def sifre_dogru(self, sifre):
        return sifre_ozet(sifre) == self.d.get("sifre")

    def kurulum(self, v):
        self.d["ayarlar"] = {
            "apartman_adi": v["apartman_adi"], "adres": v.get("adres", ""), "yonetici_ad": v.get("yonetici_ad", ""),
            "yonetici_tel": v.get("yonetici_tel", ""), "iban": v.get("iban", ""), "iban_ad": v.get("iban_ad", ""),
            "baslangic_donem": v["baslangic_donem"], "son_odeme_gunu": v.get("son_odeme_gunu", "10"),
            "acilis_banka": 0, "acilis_nakit": 0, "rapor_borc_tablosu": True,
        }
        self.d["ayarlar_z"] = time.time()
        self.yaz("tarifeler", {"baslangic_donem": v["baslangic_donem"], "tutar": v["aidat"], "aciklama": "İlk aidat"}, False)
        for i in range(1, int(v["daire_sayisi"]) + 1):
            self.yaz("daireler", {"no": str(i), "kat": "", "aktif": True, "baslangic_donem": v["baslangic_donem"],
                                  "ozel_aidat": None, "pay_orani": 1, "ev_sahibi_ad": "", "ev_sahibi_tel": "", "not": ""}, False)
        for k in VARSAYILAN_KATEGORILER:
            self.yaz("kategoriler", {"ad": k}, False)
        self.d["sifre"] = sifre_ozet(v["sifre"])
        self.d["sifre_z"] = time.time()
        self.kaydet()

    # ---------------------------------------------------------------- sorgular
    def bul(self, tablo, kimlik):
        return next((k for k in self.d[tablo] if k["id"] == kimlik), None)

    @staticmethod
    def _daire_sira(d):
        try:
            return (0, float(d["no"]), "")
        except ValueError:
            return (1, 0, d["no"])

    def tum_daireler(self):
        return sorted(self.d["daireler"], key=self._daire_sira)

    def aktif_daireler(self):
        return [d for d in self.tum_daireler() if d.get("aktif")]

    def aktif_sakin(self, daire_id):
        l = [s for s in self.d["sakinler"] if s["daire_id"] == daire_id and not s.get("cikis")]
        l.sort(key=lambda s: s.get("giris", ""), reverse=True)
        return l[0] if l else None

    def odeyen_adi(self, sakin_id, daire):
        s = self.bul("sakinler", sakin_id) if sakin_id else None
        if s:
            return s["ad"]
        if daire and daire.get("ev_sahibi_ad"):
            return daire["ev_sahibi_ad"] + " (ev sahibi)"
        return "Boş daire / ev sahibi"

    def oturan_adi(self, d):
        s = self.aktif_sakin(d["id"])
        if s:
            return s["ad"]
        return d["ev_sahibi_ad"] + " (boş, ev sahibi)" if d.get("ev_sahibi_ad") else "Boş"

    def oturan_tel(self, d):
        s = self.aktif_sakin(d["id"])
        return s.get("tel", "") if s else d.get("ev_sahibi_tel", "")

    def tarife_tutari(self, donem):
        hepsi = sorted(self.d["tarifeler"], key=lambda t: t["baslangic_donem"])
        once = [t for t in hepsi if t["baslangic_donem"] <= donem]
        if once:
            return once[-1]["tutar"]
        return hepsi[0]["tutar"] if hepsi else 0

    def aidat_tutari(self, donem, d):
        if d.get("ozel_aidat") is not None:
            return d["ozel_aidat"]
        return self.tarife_tutari(donem)

    def hesap(self, daire_id):
        """Dairenin hesabı. Ödemeler aynı kişinin borçlarına eskiden yeniye dağıtılır.
        bakiye > 0: alacaklı (ön ödeme), < 0: borçlu."""
        borclar = [dict(b, kalan=b["tutar"]) for b in self.d["borclar"] if b["daire_id"] == daire_id]
        odemeler = [o for o in self.d["odemeler"] if o["daire_id"] == daire_id]
        kisiler = {}
        for b in borclar:
            k = kisiler.setdefault(b.get("sakin_id", ""), {"borc": 0.0, "odeme": 0.0, "borclar": []})
            k["borc"] += b["tutar"]
            k["borclar"].append(b)
        for o in odemeler:
            k = kisiler.setdefault(o.get("sakin_id", ""), {"borc": 0.0, "odeme": 0.0, "borclar": []})
            k["odeme"] += o["tutar"]
        for k in kisiler.values():
            k["borclar"].sort(key=lambda b: (b["donem"], b.get("tarih", ""), 0 if b["tur"] == "Aidat" else 1))
            kalan = k["odeme"]
            for b in k["borclar"]:
                p = max(0.0, min(b["kalan"], kalan))
                b["kalan"] = yuv(b["kalan"] - p)
                kalan -= p
            k["bakiye"] = yuv(k["odeme"] - k["borc"])
            k["acik"] = [b for b in k["borclar"] if b["kalan"] > 0.004]
        s = self.aktif_sakin(daire_id)
        aktif_id = s["id"] if s else ""
        ana = kisiler.get(aktif_id, {"bakiye": 0.0, "acik": [], "borclar": []})
        d = self.bul("daireler", daire_id)
        eskiler = [{"sakin_id": i, "ad": self.odeyen_adi(i, d), "bakiye": k["bakiye"], "acik": k["acik"]}
                   for i, k in kisiler.items() if i != aktif_id and abs(k["bakiye"]) > 0.004]
        toplam = yuv(sum(o["tutar"] for o in odemeler) - sum(b["tutar"] for b in borclar))
        tum_acik = [b for k in kisiler.values() for b in k["acik"]]
        return {"bakiye": ana["bakiye"], "acik": ana["acik"], "eskiler": eskiler, "toplam": toplam,
                "aktif_sakin_id": aktif_id, "tum_acik": tum_acik}

    def kasa(self, son_tarih=None):
        banka = sayi_oku(self.ayar("acilis_banka", 0)) or 0
        nakit = sayi_oku(self.ayar("acilis_nakit", 0)) or 0
        for o in self.d["odemeler"]:
            if son_tarih and o["tarih"] > son_tarih:
                continue
            if o["yontem"] == "Nakit":
                nakit += o["tutar"]
            else:
                banka += o["tutar"]
        for g in self.d["giderler"]:
            if son_tarih and g["tarih"] > son_tarih:
                continue
            if g["odeme"] == "Nakit":
                nakit -= g["tutar"]
            else:
                banka -= g["tutar"]
        return {"banka": yuv(banka), "nakit": yuv(nakit), "toplam": yuv(banka + nakit)}

    def donem_ozeti(self, donem):
        borclar = [b for b in self.d["borclar"] if b["donem"] == donem]
        odemeler = [o for o in self.d["odemeler"] if o["tarih"][:7] == donem]
        giderler = [g for g in self.d["giderler"] if g["tarih"][:7] == donem]
        return {
            "aidat_istenen": yuv(sum(b["tutar"] for b in borclar if b["tur"] == "Aidat")),
            "ek_istenen": yuv(sum(b["tutar"] for b in borclar if b["tur"] != "Aidat")),
            "toplanan": yuv(sum(o["tutar"] for o in odemeler)),
            "harcanan": yuv(sum(g["tutar"] for g in giderler)),
            "odemeler": odemeler, "giderler": giderler, "borclar": borclar,
        }

    def donem_tahsilat(self, donem):
        istenen = kalan = 0.0
        hesaplar = {}
        for b in self.d["borclar"]:
            if b["donem"] != donem:
                continue
            istenen += b["tutar"]
            h = hesaplar.get(b["daire_id"]) or hesaplar.setdefault(b["daire_id"], self.hesap(b["daire_id"]))
            ac = next((x for x in h["tum_acik"] if x["id"] == b["id"]), None)
            kalan += ac["kalan"] if ac else 0
        return {"istenen": yuv(istenen), "odenen": yuv(istenen - kalan), "kalan": yuv(kalan)}

    def aidatlari_yaz(self):
        """Başlangıçtan bu aya kadar yazılmamış aidatları yazar. Yazılan ay adlarını döner."""
        bas, son, yazilan = self.ayar("baslangic_donem", bu_donem()), bu_donem(), set()
        if self.ayar("aidat_yontemi", "sabit") == "gider":
            son = min(son, donem_kaydir(self.ayar("gider_baslangic", bu_donem()), -1))  # bu aydan sonrası giderlerden hesaplanır
        elif self.ayar("sabit_baslangic"):
            bas = max(bas, self.ayar("sabit_baslangic"))
        for d in self.aktif_daireler():
            b = max(bas, d.get("baslangic_donem") or bas)
            for m in donemler(b, son):
                kimlik = f"aidat-{d['id']}-{m}"
                if self.bul("borclar", kimlik) or kimlik in self.d["_silinen"].get("borclar", {}):
                    continue
                tutar = self.aidat_tutari(m, d)
                if not tutar or tutar <= 0:
                    continue
                s = self.aktif_sakin(d["id"])
                self.yaz("borclar", {"id": kimlik, "daire_id": d["id"], "sakin_id": s["id"] if s else "", "donem": m,
                                     "tur": "Aidat", "baslik": f"{donem_adi(m)} aidatı", "tutar": tutar, "ek_id": "",
                                     "tarih": m + "-01"}, False)
                yazilan.add(m)
        if yazilan:
            self.kaydet()
        return sorted(yazilan)

    def bekleyen_duzenliler(self):
        m, gun = bu_donem(), datetime.date.today().day
        return [z for z in self.d["duzenliler"] if z.get("aktif") and gun >= int(z.get("gun") or 1)
                and not any(g.get("duzenli_id") == z["id"] and g["tarih"][:7] == m for g in self.d["giderler"])]

    def hareketler(self, daire_id):
        """Dairenin bütün hareketleri, eskiden yeniye, yürüyen bakiyeyle."""
        l = []
        for b in self.d["borclar"]:
            if b["daire_id"] == daire_id and abs(b["tutar"]) > 0.004:
                l.append({"tarih": b.get("tarih") or b["donem"] + "-01", "sira": 0, "ad": b["baslik"], "tutar": -b["tutar"],
                          "kisi": b.get("sakin_id", ""), "borc": b})
        for o in self.d["odemeler"]:
            if o["daire_id"] == daire_id:
                ad = ("İade" if o["tutar"] < 0 else f"Ödeme ({o['yontem']})") + (f" – {o['aciklama']}" if o.get("aciklama") else "")
                l.append({"tarih": o["tarih"], "sira": 1, "ad": ad, "tutar": o["tutar"], "kisi": o.get("sakin_id", ""), "odeme": o})
        l.sort(key=lambda x: (x["tarih"], x["sira"]))
        bakiye = 0.0
        for x in l:
            bakiye = yuv(bakiye + x["tutar"])
            x["bakiye"] = bakiye
        return l

    # ---------------------------------------------------------------- metinler
    def durum_yazi(self, bakiye):
        if bakiye < -0.004:
            return f"Borç {para(-bakiye)}"
        if bakiye > 0.004:
            return f"Ön ödeme +{para(bakiye)}"
        return "Borcu yok"

    def hatirlatma_metni(self, d):
        h, s = self.hesap(d["id"]), self.aktif_sakin(d["id"])
        ad = s["ad"] if s else d.get("ev_sahibi_ad", "")
        t = f"Merhaba{' ' + ad if ad else ''},\n{self.ayar('apartman_adi', 'Apartman')} Daire {d['no']} aidat bilginiz:\n\n"
        if h["bakiye"] < -0.004:
            for b in h["acik"]:
                t += f"• {b['baslik']}: {para_kisa(b['kalan'])}\n"
            t += f"\nToplam ödenecek: {para(-h['bakiye'])}\n"
            if self.ayar("iban"):
                t += f"\nIBAN: {self.ayar('iban')}" + (f"\nAlıcı: {self.ayar('iban_ad')}" if self.ayar("iban_ad") else "")
                t += f"\nAçıklamaya \"Daire {d['no']}\" yazmanızı rica ederim.\n"
        elif h["bakiye"] > 0.004:
            a = self.aidat_tutari(bu_donem(), d)
            ay = f" (yaklaşık {int(h['bakiye'] // a)} aylık aidat)" if a else ""
            t += f"Ön ödeme bakiyeniz: +{para(h['bakiye'])}{ay}.\nHer ay aidat bu bakiyeden düşülmektedir.\n"
        else:
            t += "Borcunuz bulunmamaktadır, teşekkür ederiz.\n"
        return t + f"\nTeşekkürler,\n{self.ayar('yonetici_ad', 'Apartman Yönetimi')}"

    def ek_duyuru_metni(self, e):
        bl = [b for b in self.d["borclar"] if b.get("ek_id") == e["id"]]
        esit = bl and all(abs(b["tutar"] - bl[0]["tutar"]) < 0.01 for b in bl)
        t = f"Sayın {self.ayar('apartman_adi', 'apartman')} sakinleri,\n\n{e['baslik']} için toplam {para(e['toplam'])} gerekmektedir.\n"
        if e.get("aciklama"):
            t += e["aciklama"] + "\n"
        if esit:
            t += f"\nDaire başına düşen pay: {para(bl[0]['tutar'])}\n"
        else:
            t += "\n" + "\n".join(f"Daire {self.bul('daireler', b['daire_id'])['no']}: {para_kisa(b['tutar'])}" for b in bl) + "\n"
        t += f"Bu tutar {donem_adi(e['donem'])} aidatıyla birlikte hesabınıza yazılmıştır.\n"
        if self.ayar("iban"):
            t += f"\nIBAN: {self.ayar('iban')}" + (f" ({self.ayar('iban_ad')})" if self.ayar("iban_ad") else "") + "\n"
        return t + f"\nTeşekkürler,\n{self.ayar('yonetici_ad', 'Apartman Yönetimi')}"


def ek_dagit(veri, daire_idler, tutar, oranli, daire_basi):
    """Ek toplamayı dairelere böler: (toplam, [(daire_id, tutar)])"""
    if not daire_idler or not tutar or tutar <= 0:
        return None
    paylar = []
    for i in daire_idler:
        d = veri.bul("daireler", i)
        p = d.get("pay_orani", 1) if oranli else 1
        paylar.append(p if p is not None and p >= 0 else 1)
    toplam_pay = sum(paylar)
    if toplam_pay <= 0:
        return None
    toplam = yuv(tutar * (toplam_pay if oranli else len(daire_idler))) if daire_basi else tutar
    dagilim, dagitilan = [], 0.0
    for n, (i, p) in enumerate(zip(daire_idler, paylar)):
        t = yuv(toplam - dagitilan) if n == len(daire_idler) - 1 else yuv(toplam * p / toplam_pay)
        dagitilan = yuv(dagitilan + t)
        dagilim.append((i, t))
    return toplam, dagilim




# ================================================================ sade hesaplar (ekranlar ve raporlar için)

def gider_modu(v):
    """Aidat her ay o ayın giderlerinden mi hesaplanıyor?"""
    return v.ayar("aidat_yontemi", "sabit") == "gider"


def bolusum_hepsi(v):
    """True: giderler bütün dairelere bölünür (boşların payını ev sahibi öder). False: sadece dolu dairelere."""
    return v.ayar("gider_bolusum", "hepsi") == "hepsi"


def sakin_o_ay(v, daire_id, donem):
    """O ay dairede oturan kişi (yoksa None)."""
    l = [s for s in v.d["sakinler"] if s["daire_id"] == daire_id and (s.get("giris") or "")[:7] <= donem
         and (not s.get("cikis") or s["cikis"][:7] >= donem)]
    l.sort(key=lambda s: s.get("giris", ""))
    return l[-1] if l else None


def gider_bolusumu(v, donem):
    """(o ayın gider toplamı, [(daire, oturan)] bölüşüme katılanlar)"""
    toplam = yuv(sum(g["tutar"] for g in v.d["giderler"] if g["tarih"][:7] == donem))
    hepsi = bolusum_hepsi(v)
    kat = []
    for d in v.aktif_daireler():
        if (d.get("baslangic_donem") or "0000-00") > donem:
            continue
        if d.get("ozel_aidat") is not None and d["ozel_aidat"] <= 0:
            continue  # bu daire muaf tutulmuş
        s = sakin_o_ay(v, d["id"], donem)
        if s or hepsi:
            kat.append((d, s))
    return toplam, kat


def gider_ozeti(v, donem):
    """'Asansör bakımı 1.500 TL, Temizlikçi 1.600 TL' gibi (aynı kalemler toplanır)."""
    kat = {}
    for g in v.d["giderler"]:
        if g["tarih"][:7] == donem:
            kat[g["kategori"]] = kat.get(g["kategori"], 0) + g["tutar"]
    return ", ".join(f"{k} {para_kisa(t)}" for k, t in sorted(kat.items(), key=lambda x: -x[1]))


def duzenli_giderleri_yaz(v):
    """Her ay tekrarlanan giderleri, başladıkları aydan bu aya kadar eksik olan aylara ekler. Eklenen sayısını döner."""
    eklenen = 0
    silinen = v.d["_silinen"].get("giderler", {})
    for z in list(v.d["duzenliler"]):
        if not z.get("aktif", True):
            continue
        if not z.get("baslangic"):
            z = v.yaz("duzenliler", dict(z, baslangic=bu_donem()), False)
        for m in donemler(z["baslangic"], bu_donem()):
            kimlik = f"duz-{z['id']}-{m}"
            if v.bul("giderler", kimlik) or kimlik in silinen:
                continue
            if any(g.get("duzenli_id") == z["id"] and g["tarih"][:7] == m for g in v.d["giderler"]):
                continue
            elle = next((g for g in v.d["giderler"] if g["tarih"][:7] == m and not g.get("duzenli_id")
                         and g["kategori"].strip().lower() == z["kategori"].strip().lower()), None)
            if elle:  # o ay aynı gider elle girilmiş: tekrar eklenmez, ona bağlanır
                v.yaz("giderler", dict(elle, duzenli_id=z["id"]), False)
                continue
            gun = min(28, max(1, int(z.get("gun") or 1)))
            v.yaz("giderler", {"id": kimlik, "kategori": z["kategori"], "aciklama": z.get("aciklama", ""), "tutar": z["tutar"],
                               "odeme": z.get("odeme", "Nakit"), "tarih": f"{m}-{gun:02d}", "duzenli_id": z["id"]}, False)
            eklenen += 1
    if eklenen:
        v.kaydet()
    return eklenen


def giderleri_bol(v):
    """Giderlere göre aidat: her ayın giderlerini dairelere böler, borçları günceller. Değişiklik olduysa True."""
    if not gider_modu(v):
        return False
    bas = v.ayar("gider_baslangic", bu_donem())
    son = max([bu_donem()] + [g["tarih"][:7] for g in v.d["giderler"]])
    degisti = False
    for m in donemler(bas, son):
        toplam, kat = gider_bolusumu(v, m)
        hedef = {}
        if toplam > 0.004 and kat:
            pay, kalan = yuv(toplam / len(kat)), toplam
            for n, (d, o) in enumerate(kat):
                t = yuv(kalan) if n == len(kat) - 1 else pay
                kalan = yuv(kalan - t)
                hedef[d["id"]] = (t, o["id"] if o else "")
        mevcut = {b["daire_id"]: b for b in v.d["borclar"] if b["id"].startswith("gider-") and b["donem"] == m}
        for di, b in mevcut.items():
            if di not in hedef and b["tutar"]:
                v.yaz("borclar", dict(b, tutar=0), False)  # silmek yerine sıfırlanır (iki bilgisayar eşitlemesi için)
                degisti = True
        for di, (t, sid) in hedef.items():
            eski = mevcut.get(di)
            yeni = {"id": f"gider-{di}-{m}", "daire_id": di, "sakin_id": eski["sakin_id"] if eski and eski["tutar"] else sid,
                    "donem": m, "tur": "Aidat", "baslik": f"{donem_adi(m)} gider payı ({gider_ozeti(v, m)})", "tutar": t, "ek_id": "",
                    "tarih": m + "-01"}
            if eski and all(eski.get(k) == x for k, x in yeni.items()):
                continue
            v.yaz("borclar", yeni, False)
            degisti = True
    if degisti:
        v.kaydet()
    return degisti

def daire_ay(v, d, donem, h=None):
    """Bir dairenin bir aydaki durumu: odedi / eksik / odemedi / yok (o ay istenen para yok)."""
    bl = [b for b in v.d["borclar"] if b["daire_id"] == d["id"] and b["donem"] == donem]
    istenen = yuv(sum(b["tutar"] for b in bl))
    if istenen <= 0.004:
        return {"istenen": 0.0, "odenen": 0.0, "kalan": 0.0, "durum": "yok"}
    h = h or v.hesap(d["id"])
    acik = {b["id"]: b["kalan"] for b in h["tum_acik"]}
    kalan = yuv(sum(acik.get(b["id"], 0) for b in bl))
    odenen = yuv(istenen - kalan)
    durum = "odedi" if kalan <= 0.004 else ("eksik" if odenen > 0.004 else "odemedi")
    if durum != "odedi" and not sakin_o_ay(v, d["id"], donem):
        durum = "bos"  # daire boş: payı ev sahibi öder
    return {"istenen": istenen, "odenen": odenen, "kalan": kalan, "durum": durum}


def ay_tablosu(v, donem):
    """Seçilen ay için bütün dairelerin satırları."""
    satirlar = []
    for d in v.tum_daireler():
        h = v.hesap(d["id"])
        a = daire_ay(v, d, donem, h)
        if not d.get("aktif") and a["durum"] == "yok":
            continue
        satirlar.append(dict(a, daire=d, oturan=v.oturan_adi(d), tel=v.oturan_tel(d), bakiye=h["toplam"], acik=h["tum_acik"],
                             bos_daire=not sakin_o_ay(v, d["id"], donem)))
    return satirlar


def kisa_borc_listesi(acik):
    """['Ekim 2026 aidatı', 'Kasım 2026 aidatı', 'Çatı tamiri'] gibi."""
    return [b["baslik"] + (f" (kalan {para_kisa(b['kalan'])})" if abs(b["kalan"] - b["tutar"]) > 0.004 else "") for b in acik]


def toplam_durum_yazi(bakiye):
    if bakiye < -0.004:
        return f"Borcu {para(-bakiye)}"
    if bakiye > 0.004:
        return f"Peşin ödemiş +{para(bakiye)}"
    return "Borcu yok"


def genel_kisa(bakiye):
    if bakiye < -0.004:
        return f"Borç {para_kisa(-bakiye)}"
    if bakiye > 0.004:
        return f"+{para_kisa(bakiye)} peşin"
    return "Borcu yok"


DURUM_YAZI = {"odedi": "ÖDEDİ", "eksik": "EKSİK ÖDEDİ", "odemedi": "ÖDEMEDİ", "bos": "EV SAHİBİ", "yok": "—"}
SAYILMAYAN = ("yok", "bos")


# ================================================================ PDF raporlar

LACI = "#1f3a5f"
ACIK_LACI = "#eef2f7"
CIZGI = "#dde2e8"
YESIL_ZEMIN, YESIL_YAZI = "#e3f3e6", "#1b5e20"
KIRMIZI_ZEMIN, KIRMIZI_YAZI = "#fde8e8", "#b71c1c"
TURUNCU_ZEMIN, TURUNCU_YAZI = "#fff1dc", "#9a5800"
DURUM_RENK = {"odedi": (YESIL_ZEMIN, YESIL_YAZI), "eksik": (TURUNCU_ZEMIN, TURUNCU_YAZI),
              "odemedi": (KIRMIZI_ZEMIN, KIRMIZI_YAZI), "bos": ("#eceff3", "#5b6573"), "yok": ("#ffffff", GRI)}

_FONT = None


def fontlar():
    global _FONT
    if _FONT:
        return _FONT
    for normal, kalin in ((kaynak_yolu("fonts/DejaVuSans.ttf"), kaynak_yolu("fonts/DejaVuSans-Bold.ttf")),
                          (r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\arialbd.ttf")):
        if os.path.exists(normal) and os.path.exists(kalin):
            pdfmetrics.registerFont(TTFont("TR", normal))
            pdfmetrics.registerFont(TTFont("TR-B", kalin))
            pdfmetrics.registerFontFamily("TR", normal="TR", bold="TR-B", italic="TR", boldItalic="TR-B")
            _FONT = ("TR", "TR-B")
            return _FONT
    _FONT = ("Helvetica", "Helvetica-Bold")
    return _FONT


def esc(s):
    return str(s if s is not None else "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def renkli(metin, renk, kalin=False):
    m = f'<font color="{renk}">{metin}</font>'
    return f"<b>{m}</b>" if kalin else m


class Rapor:
    """Üstte lacivert başlık bandı, altta yönetici / IBAN / sayfa numarası olan sade PDF."""

    def __init__(self, veri, baslik, alt="", yatay=False):
        F, FB = fontlar()
        self.v = veri
        self.F, self.FB = F, FB
        self.sayfa = landscape(A4) if yatay else A4
        self.gen = self.sayfa[0] - 30 * mm
        self.st = {
            "baslik": ParagraphStyle("b", fontName=FB, fontSize=19, leading=23, textColor=colors.HexColor(LACI), spaceAfter=2),
            "alt": ParagraphStyle("a", fontName=F, fontSize=10, leading=13, textColor=colors.HexColor(GRI), spaceAfter=10),
            "h2": ParagraphStyle("h", fontName=FB, fontSize=12.5, leading=16, spaceBefore=14, spaceAfter=6, textColor=colors.HexColor(LACI)),
            "p": ParagraphStyle("p", fontName=F, fontSize=10, leading=14),
            "not": ParagraphStyle("n", fontName=F, fontSize=8.5, leading=11.5, textColor=colors.HexColor(GRI), spaceBefore=4),
            "kutu": ParagraphStyle("k", fontName=F, fontSize=10.5, leading=15, backColor=colors.HexColor(ACIK_LACI),
                                   borderColor=colors.HexColor("#cfd9e6"), borderWidth=0.6, borderPadding=9, spaceBefore=14, spaceAfter=14),
            "kart_d": ParagraphStyle("kd", fontName=FB, fontSize=15, leading=19, alignment=TA_CENTER),
            "kart_e": ParagraphStyle("ke", fontName=F, fontSize=8.5, leading=11, alignment=TA_CENTER, textColor=colors.HexColor(GRI)),
            "h": ParagraphStyle("c", fontName=F, fontSize=9.5, leading=12),
            "h_r": ParagraphStyle("cr", fontName=F, fontSize=9.5, leading=12, alignment=TA_RIGHT),
            "h_c": ParagraphStyle("cc", fontName=F, fontSize=9.5, leading=12, alignment=TA_CENTER),
            "hb": ParagraphStyle("cb", fontName=FB, fontSize=9.5, leading=12),
            "hb_r": ParagraphStyle("cbr", fontName=FB, fontSize=9.5, leading=12, alignment=TA_RIGHT),
            "hb_c": ParagraphStyle("cbc", fontName=FB, fontSize=9.5, leading=12, alignment=TA_CENTER),
            "bas": ParagraphStyle("t", fontName=FB, fontSize=9, leading=11, textColor=colors.white),
            "bas_r": ParagraphStyle("tr", fontName=FB, fontSize=9, leading=11, textColor=colors.white, alignment=TA_RIGHT),
            "bas_c": ParagraphStyle("tc", fontName=FB, fontSize=9, leading=11, textColor=colors.white, alignment=TA_CENTER),
        }
        self.ogeler = [Paragraph(esc(baslik), self.st["baslik"])]
        if alt:
            self.ogeler.append(Paragraph(esc(alt), self.st["alt"]))
        else:
            self.ogeler.append(Spacer(1, 8))

    # ---------------------------------------------------------------- parçalar
    def kutu(self, html):
        self.ogeler.append(Paragraph(html, self.st["kutu"]))

    def h2(self, metin):
        self.ogeler.append(Paragraph(esc(metin), self.st["h2"]))

    def p(self, html, stil="p"):
        self.ogeler.append(Paragraph(html, self.st[stil]))

    def bosluk(self, yukseklik=8):
        self.ogeler.append(Spacer(1, yukseklik))

    def kartlar(self, liste):
        """[(büyük değer, açıklama, renk)] -> yan yana özet kartları."""
        hucreler = [[Paragraph(renkli(esc(d), r or LACI), self.st["kart_d"]), Paragraph(esc(e), self.st["kart_e"])] for d, e, r in liste]
        ic = [Table([[a], [b]], colWidths=[self.gen / len(liste) - 6]) for a, b in hucreler]
        for t in ic:
            t.setStyle(TableStyle([("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
        t = Table([ic], colWidths=[self.gen / len(liste)] * len(liste))
        stil = [("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]
        for i in range(len(liste)):
            stil += [("BOX", (i, 0), (i, 0), 0.8, colors.HexColor(CIZGI)), ("BACKGROUND", (i, 0), (i, 0), colors.HexColor("#fafbfc"))]
        t.setStyle(TableStyle(stil))
        self.ogeler += [t, Spacer(1, 6)]

    def tablo(self, basliklar, satirlar, hizalar, genislikler, toplam=None, hucre_renk=None, satir_renk=None, kucuk=False):
        """hizalar: '', 'r', 'c'.  hucre_renk: {(satır, sütun): (zemin, yazı)}  satir_renk: {satır: zemin}"""
        hucre_renk = hucre_renk or {}
        ek = {"": "", "r": "_r", "c": "_c"}

        def h(m, i, stil):
            return Paragraph(str(m), self.st[stil + ek[hizalar[i]]])

        veri = [[h(esc(b), i, "bas") for i, b in enumerate(basliklar)]]
        for n, s in enumerate(satirlar):
            satir = []
            for i, c in enumerate(s):
                if (n, i) in hucre_renk:
                    c = renkli(c, hucre_renk[(n, i)][1], kalin=True)
                satir.append(h(c, i, "h"))
            veri.append(satir)
        if toplam:
            veri.append([h(c, i, "hb") for i, c in enumerate(toplam)])
        t = Table(veri, colWidths=[self.gen * g for g in genislikler], repeatRows=1)
        p = 3 if kucuk else 5
        stil = [("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(LACI)),
                ("LINEBELOW", (0, 1), (-1, -1), 0.4, colors.HexColor(CIZGI)),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), p), ("BOTTOMPADDING", (0, 0), (-1, -1), p),
                ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5)]
        for n in range(len(satirlar)):
            if n % 2 == 1:
                stil.append(("BACKGROUND", (0, n + 1), (-1, n + 1), colors.HexColor("#f7f9fb")))
        for n, zemin in (satir_renk or {}).items():
            stil.append(("BACKGROUND", (0, n + 1), (-1, n + 1), colors.HexColor(zemin)))
        for (n, i), (zemin, _y) in hucre_renk.items():
            stil.append(("BACKGROUND", (i, n + 1), (i, n + 1), colors.HexColor(zemin)))
        if toplam:
            stil += [("LINEABOVE", (0, -1), (-1, -1), 1.2, colors.HexColor(LACI)), ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor(ACIK_LACI))]
        t.setStyle(TableStyle(stil))
        self.ogeler.append(t)

    def aciklama(self, parcalar):
        """Renk açıklaması: [(zemin, yazı, metin)]"""
        hucre = []
        for zemin, yazi, metin in parcalar:
            hucre.append(Paragraph(renkli(esc(metin), yazi, True), self.st["h_c"]))
        t = Table([hucre], colWidths=[min(42 * mm, self.gen / len(parcalar))] * len(parcalar), hAlign="LEFT")
        stil = [("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]
        for i, (zemin, _y, _m) in enumerate(parcalar):
            stil.append(("BACKGROUND", (i, 0), (i, 0), colors.HexColor(zemin)))
            stil.append(("BOX", (i, 0), (i, 0), 2, colors.white))
        t.setStyle(TableStyle(stil))
        self.ogeler += [Spacer(1, 4), t]

    # ---------------------------------------------------------------- sayfa süsü
    def _sayfa_cerceve(self, c, doc):
        v = self.v
        g, y = self.sayfa
        c.saveState()
        c.setFillColor(colors.HexColor(LACI))
        c.rect(0, y - 17 * mm, g, 17 * mm, stroke=0, fill=1)
        c.setFillColor(colors.white)
        c.setFont(self.FB, 13)
        c.drawString(15 * mm, y - 10.5 * mm, v.ayar("apartman_adi", "Apartman"))
        c.setFont(self.F, 8.5)
        if v.ayar("adres"):
            c.drawString(15 * mm, y - 14.3 * mm, v.ayar("adres")[:110])
        c.drawRightString(g - 15 * mm, y - 10.5 * mm, f"Rapor tarihi: {tarih_yaz(bugun())}")
        c.setStrokeColor(colors.HexColor(CIZGI))
        c.setLineWidth(0.6)
        c.line(15 * mm, 14 * mm, g - 15 * mm, 14 * mm)
        c.setFillColor(colors.HexColor(GRI))
        c.setFont(self.F, 8)
        sol = []
        if v.ayar("yonetici_ad"):
            sol.append(f"Yönetici: {v.ayar('yonetici_ad')}" + (f"  ·  {v.ayar('yonetici_tel')}" if v.ayar("yonetici_tel") else ""))
        if v.ayar("iban"):
            sol.append(f"Aidat IBAN: {v.ayar('iban')}" + (f"  ({v.ayar('iban_ad')})" if v.ayar("iban_ad") else ""))
        for n, s in enumerate(sol):
            c.drawString(15 * mm, 10 * mm - n * 3.6 * mm, s)
        c.drawRightString(g - 15 * mm, 10 * mm, f"Sayfa {doc.page}")
        c.restoreState()

    def kaydet(self, yol):
        doc = SimpleDocTemplate(yol, pagesize=self.sayfa, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=24 * mm,
                                bottomMargin=20 * mm, title=os.path.splitext(os.path.basename(yol))[0],
                                author=self.v.ayar("yonetici_ad", UYGULAMA_ADI))
        doc.build(self.ogeler, onFirstPage=self._sayfa_cerceve, onLaterPages=self._sayfa_cerceve)


def _ad(v, satir_ad, isim):
    return esc(satir_ad) if isim else ""


def rapor_aylik(v, donem, yol, isim=True):
    """Aylık rapor: kim ödedi kim ödemedi + harcamalar + kasa."""
    satirlar = ay_tablosu(v, donem)
    sayilan = [s for s in satirlar if s["durum"] not in SAYILMAYAN and not s["bos_daire"]]
    odeyen = sum(1 for s in sayilan if s["durum"] == "odedi")
    o = v.donem_ozeti(donem)
    onceki, sonra = v.kasa(ay_son_gunu(donem_kaydir(donem, -1))), v.kasa(ay_son_gunu(donem))
    eksik_para = yuv(sum(s["kalan"] for s in sayilan))

    r = Rapor(v, f"{donem_adi(donem)} Aidat Raporu", "Kim ödedi, kim ödemedi, apartman parası nereye harcandı?")
    r.kartlar([(f"{odeyen} / {len(sayilan)}", "aidatını ödeyen daire", YESIL_YAZI if odeyen == len(sayilan) else LACI),
               (para_kisa(o["toplanan"]), "bu ay toplanan", YESIL_YAZI),
               (para_kisa(o["harcanan"]), "bu ay harcanan", KIRMIZI_YAZI),
               (para_kisa(sonra["toplam"]), "ay sonu kasada", LACI)])

    odemeyenler = [s for s in sayilan if s["durum"] != "odedi"]
    if not odemeyenler:
        ozet = f"{donem_adi(donem)} ayında <b>bütün daireler ödemesini yaptı.</b> Teşekkürler!"
    else:
        ozet = (f"{donem_adi(donem)} ayında {len(sayilan)} daireden <b>{odeyen}</b> tanesi ödemesini tamamladı. "
                f"<b>{renkli(str(len(odemeyenler)) + ' daire', KIRMIZI_YAZI)}</b> henüz ödemedi ya da eksik ödedi "
                f"(bu aydan kalan toplam {renkli(para(eksik_para), KIRMIZI_YAZI, True)}).")
    bos = [s for s in satirlar if s["durum"] == "bos"]
    if bos:
        ozet += f" Boş {len(bos)} dairenin payını ({para(sum(s['kalan'] for s in bos))}) ev sahibi karşılar."
    if gider_modu(v) and donem >= v.ayar("gider_baslangic", bu_donem()):
        toplam, kat = gider_bolusumu(v, donem)
        if toplam > 0.004 and kat:
            ozet = (f"<b>Aidat nasıl hesaplandı?</b> Bu ayın ortak giderleri toplam <b>{para(toplam)}</b>; "
                    f"bu tutar {len(kat)} daireye eşit bölündü, daire başı <b>{para(toplam / len(kat))}</b>.<br/>" + ozet)
    r.kutu(ozet)

    r.h2("1. Kim ödedi, kim ödemedi?")
    tab, renk = [], {}
    for n, s in enumerate(satirlar):
        d = s["daire"]
        tab.append([f"<b>{esc(d['no'])}</b>", _ad(v, s["oturan"], isim),
                    para(s["istenen"]) if s["istenen"] else "—", para(s["odenen"]) if s["odenen"] else "—",
                    DURUM_YAZI[s["durum"]], genel_kisa(s["bakiye"])])
        renk[(n, 4)] = DURUM_RENK[s["durum"]]
        if s["bakiye"] < -0.004:
            renk[(n, 5)] = ("#ffffff", KIRMIZI_YAZI)
        elif s["bakiye"] > 0.004:
            renk[(n, 5)] = ("#ffffff", YESIL_YAZI)
    if isim:
        r.tablo(["Daire", "Oturan", "Bu ay istenen", "Ödenen", "Bu ay", "Genel durum"], tab,
                ["c", "", "r", "r", "c", "r"], [0.08, 0.23, 0.15, 0.15, 0.17, 0.22], hucre_renk=renk, kucuk=True,
                toplam=["", "Toplam", para(sum(s["istenen"] for s in satirlar)), para(sum(s["odenen"] for s in satirlar)), "", ""])
    else:
        tab = [[x[0]] + x[2:] for x in tab]
        renk = {(n, i - 1): c for (n, i), c in renk.items()}
        r.tablo(["Daire", "Bu ay istenen", "Ödenen", "Bu ay", "Genel durum"], tab,
                ["c", "r", "r", "c", "r"], [0.12, 0.2, 0.2, 0.2, 0.28], hucre_renk=renk, kucuk=True,
                toplam=["Toplam", para(sum(s["istenen"] for s in satirlar)), para(sum(s["odenen"] for s in satirlar)), "", ""])
    r.aciklama([(YESIL_ZEMIN, YESIL_YAZI, "ÖDEDİ"), (TURUNCU_ZEMIN, TURUNCU_YAZI, "EKSİK ÖDEDİ"), (KIRMIZI_ZEMIN, KIRMIZI_YAZI, "ÖDEMEDİ")]
               + ([("#eceff3", "#5b6573", "EV SAHİBİ")] if any(s["durum"] == "bos" for s in satirlar) else []))
    r.p("“Genel durum” sütunu bugüne kadarki bütün ayları kapsar: geçmiş aylardan kalan borcu ya da peşin ödenmiş tutarı gösterir.", "not")

    no = 2
    gecmis = {}
    for s_ in satirlar:
        for b in s_["acik"]:
            if b["donem"] < donem:
                gecmis.setdefault((b["donem"], b["id"].split("-")[0], b["baslik"]), []).append((s_["daire"], b["kalan"]))
    if gecmis:
        r.h2(f"{no}. Geçen aylardan kalan borçlar")
        no += 1
        tab = []
        for (m, tur, baslik), l in sorted(gecmis.items()):
            ne = f"Gider payı: {esc(gider_ozeti(v, m))}" if tur == "gider" else esc(baslik)
            tutarlar = {round(t, 2) for _d, t in l}
            kim = ", ".join(esc(d["no"]) for d, _t in l)
            kim = (f"Daire {kim}" + (f" (her biri {para_kisa(l[0][1])})" if len(tutarlar) == 1 else "")) if len(tutarlar) == 1 else \
                ", ".join(f"Daire {esc(d['no'])}: {para_kisa(t)}" for d, t in l)
            tab.append([donem_adi(m), ne, kim, renkli(para(sum(t for _d, t in l)), KIRMIZI_YAZI, True)])
        r.tablo(["Ay", "Ne için", "Ödemeyen", "Kalan"], tab, ["", "", "", "r"], [0.14, 0.38, 0.32, 0.16], kucuk=True,
                toplam=["", "", "Toplam", para(sum(t for l in gecmis.values() for _d, t in l))])

    ekler = [e for e in v.d["ekler"] if e["donem"] == donem]
    if ekler:
        r.p("Bu ay aidata ek olarak istenenler: " + "; ".join(f"<b>{esc(e['baslik'])}</b> (toplam {para(e['toplam'])})" for e in ekler), "not")

    r.h2(f"{no}. Bu ay ne harcandı?")
    no += 1
    if o["giderler"]:
        r.tablo(["Tarih", "Ne için", "Açıklama", "Tutar"],
                [[tarih_yaz(g["tarih"]), esc(g["kategori"]), esc(g.get("aciklama", "")), para(g["tutar"])]
                 for g in sorted(o["giderler"], key=lambda g: g["tarih"])],
                ["", "", "", "r"], [0.14, 0.26, 0.42, 0.18], toplam=["", "Toplam harcama", "", para(o["harcanan"])], kucuk=True)
    else:
        r.p("Bu ay harcama yapılmadı.", "not")

    r.h2(f"{no}. Kasa")
    om = donem_kaydir(donem, -1)
    oo = v.donem_ozeti(om)
    devir = v.kasa(ay_son_gunu(donem_kaydir(donem, -2)))["toplam"]
    detay = []
    if abs(devir) > 0.004:
        detay.append(f"{donem_adi(donem_kaydir(donem, -2))} sonu kasa {para_kisa(devir)}")
    detay.append(f"{donem_adi(om)} ayında toplanan {para_kisa(oo['toplanan'])}")
    if oo["harcanan"]:
        detay.append(f"harcanan {para_kisa(oo['harcanan'])} ({gider_ozeti(v, om)})")
    gecen = f"Geçen aydan kalan<br/><font size=8 color='{GRI}'>{esc(' · '.join(detay))}</font>"
    if onceki["toplam"] < -0.004:
        gecen += f"<br/><font size=8 color='{GRI}'>Eksi tutar: bu para apartman adına cepten ödendi, aidatlar toplandıkça kapanır.</font>"
    r.tablo(["Kasa hesabı", "Tutar"], [[gecen, para(onceki["toplam"])],
                            ["Bu ay gelen para (aidat ödemeleri)", renkli("+ " + para(o["toplanan"]), YESIL_YAZI)],
                            [f"Bu ay harcanan para<br/><font size=8 color='{GRI}'>{esc(gider_ozeti(v, donem))}</font>"
                             if o["harcanan"] else "Bu ay harcanan para", renkli("− " + para(o["harcanan"]), KIRMIZI_YAZI)]],
            ["", "r"], [0.7, 0.3], toplam=[f"Ay sonunda kasada kalan <font size=8 color='{GRI}'>(bankada {para_kisa(sonra['banka'])}, "
                                f"elde {para_kisa(sonra['nakit'])})</font>", para(sonra["toplam"])], kucuk=True)
    r.kaydet(yol)


def rapor_yillik(v, yil, yol, isim=True):
    """12 ay tek sayfada: her daire için her ay ✔ / ✘ çizelgesi + yılın gelir-gideri."""
    yil = str(yil)
    aylar = [f"{yil}-{i:02d}" for i in range(1, 13)]
    simdi = bu_donem()
    daireler = []
    for d in v.tum_daireler():
        h = v.hesap(d["id"])
        hucreler = [daire_ay(v, d, m, h) for m in aylar]
        if not d.get("aktif") and all(x["durum"] == "yok" for x in hucreler):
            continue
        daireler.append((d, h, hucreler))

    r = Rapor(v, f"{yil} Yılı Aidat Çizelgesi", "Her daire için her ayın aidatı ödendi mi? Bir bakışta.", yatay=True)
    tab, renk = [], {}
    sembol = {"odedi": "✔", "eksik": "◐", "odemedi": "✘", "bos": "ES", "yok": "–"}
    for n, (d, h, hucreler) in enumerate(daireler):
        sat = [f"<b>{esc(d['no'])}</b>"]
        if isim:
            sat.append(esc(v.oturan_adi(d)))
        bas = len(sat)
        for i, (m, x) in enumerate(zip(aylar, hucreler)):
            if m > simdi and x["durum"] == "yok":
                sat.append("")
                continue
            sat.append(sembol[x["durum"]])
            if x["durum"] != "yok":
                renk[(n, bas + i)] = DURUM_RENK[x["durum"]]
        odenen_yil = yuv(sum(x["odenen"] for x in hucreler))
        sat += [para_kisa(odenen_yil), "Borcu yok" if abs(h["toplam"]) <= 0.004 else
                (para_kisa(-h["toplam"]) if h["toplam"] < 0 else "+" + para_kisa(h["toplam"]) + " peşin")]
        renk[(n, len(sat) - 1)] = ("#ffffff", KIRMIZI_YAZI if h["toplam"] < -0.004 else YESIL_YAZI)
        tab.append(sat)
    toplam = (["", "Ödeyen daire sayısı"] if isim else ["Ödeyen"])
    for i, m in enumerate(aylar):
        say = [x[2][i]["durum"] for x in daireler if x[2][i]["durum"] not in SAYILMAYAN and sakin_o_ay(v, x[0]["id"], m)]
        toplam.append(f"{say.count('odedi')}/{len(say)}" if say else "")
    toplam += [para_kisa(sum(sum(x["odenen"] for x in t[2]) for t in daireler)), ""]
    ay_bas = [a[:3] for a in AYLAR]
    if isim:
        gen = [0.055, 0.17] + [0.045] * 12 + [0.095, 0.14]
        r.tablo(["Daire", "Oturan"] + ay_bas + ["Yıl içinde ödenen", "Bugünkü borç"], tab,
                ["c", ""] + ["c"] * 12 + ["r", "r"], gen, toplam=toplam, hucre_renk=renk, kucuk=True)
    else:
        gen = [0.08] + [0.053] * 12 + [0.12, 0.164]
        r.tablo(["Daire"] + ay_bas + ["Yıl içinde ödenen", "Bugünkü borç"], tab,
                ["c"] + ["c"] * 12 + ["r", "r"], gen, toplam=toplam, hucre_renk=renk, kucuk=True)
    r.aciklama([(YESIL_ZEMIN, YESIL_YAZI, "✔  Ödedi"), (TURUNCU_ZEMIN, TURUNCU_YAZI, "◐  Eksik ödedi"),
                (KIRMIZI_ZEMIN, KIRMIZI_YAZI, "✘  Ödemedi"), ("#eceff3", "#5b6573", "ES  Boş, ev sahibi"), ("#f4f4f4", GRI, "–  İstenmedi")])
    r.p("“Bugünkü borç” sütununda yeşil tutar, daireye ait peşin ödenmiş (sonraki aylardan düşülecek) parayı gösterir.", "not")

    satirlar, top_t, top_h, son_ay = [], 0.0, 0.0, None
    for i, m in enumerate(aylar):
        if m > simdi:
            break
        o = v.donem_ozeti(m)
        top_t += o["toplanan"]
        top_h += o["harcanan"]
        son_ay = m
        satirlar.append([AYLAR[i], para(o["toplanan"]), para(o["harcanan"]), para(v.kasa(ay_son_gunu(m))["toplam"])])
    if satirlar:
        bas_kasa = v.kasa(ay_son_gunu(donem_kaydir(f"{yil}-01", -1)))["toplam"]
        son_kasa = v.kasa(ay_son_gunu(son_ay))["toplam"]
        r.ogeler.append(PageBreak())
        r.ogeler.append(Paragraph(f"{yil} Yılı Gelir – Gider Özeti", r.st["baslik"]))
        r.bosluk(6)
        r.kartlar([(para_kisa(bas_kasa), "yıl başında kasada", LACI), (para_kisa(top_t), "yıl içinde toplanan", YESIL_YAZI),
                   (para_kisa(top_h), "yıl içinde harcanan", KIRMIZI_YAZI), (para_kisa(son_kasa), "şu an kasada", LACI)])
        r.h2("Ay ay gelen ve giden para")
        r.tablo(["Ay", "Gelen (ödemeler)", "Giden (harcamalar)", "Ay sonu kasa"], satirlar, ["", "r", "r", "r"],
                [0.25, 0.25, 0.25, 0.25], toplam=["Toplam", para(top_t), para(top_h), ""], kucuk=True)
        kat = {}
        for g in v.d["giderler"]:
            if g["tarih"][:4] == yil:
                kat[g["kategori"]] = kat.get(g["kategori"], 0) + g["tutar"]
        if kat:
            r.h2("Para en çok nereye harcandı?")
            r.tablo(["Ne için", "Tutar", "Payı"], [[esc(k), para(kat[k]), f"%{round(kat[k] / top_h * 100) if top_h else 0}"]
                                                 for k in sorted(kat, key=lambda k: -kat[k])],
                    ["", "r", "r"], [0.6, 0.25, 0.15], toplam=["Toplam", para(top_h), "%100"], kucuk=True)
    r.kaydet(yol)


def rapor_borclular(v, yol, isim=True):
    satirlar, toplam, bos_toplam = [], 0.0, 0.0
    for d in v.tum_daireler():
        h = v.hesap(d["id"])
        if h["toplam"] >= -0.004:
            continue
        if not v.aktif_sakin(d["id"]):
            bos_toplam += -h["toplam"]  # boş dairenin payı: ev sahibi
            continue
        toplam += -h["toplam"]
        satirlar.append((d, h))
    r = Rapor(v, "Borcu Olan Daireler", f"{tarih_yaz(bugun())} itibarıyla ödenmemiş aidat ve ek toplamalar")
    if not satirlar:
        r.kutu(f"<b>{renkli('Borcu olan daire yok.', YESIL_YAZI)}</b> Bütün daireler ödemelerini yapmış durumda. Teşekkürler!")
        r.kaydet(yol)
        return
    r.kartlar([(str(len(satirlar)), "borcu olan daire", KIRMIZI_YAZI), (para_kisa(toplam), "toplam ödenmemiş para", KIRMIZI_YAZI)])
    if bos_toplam > 0.004:
        r.p(f"Boş dairelerin ödenmemiş payı ({para(bos_toplam)}) ev sahibine aittir, bu listede gösterilmez.", "not")
    tab = []
    for d, h in satirlar:
        sat = [f"<b>{esc(d['no'])}</b>"]
        if isim:
            sat.append(esc(v.oturan_adi(d)))
        sat += ["<br/>".join(esc(x) for x in kisa_borc_listesi(h["tum_acik"])) or "—", renkli(para(-h["toplam"]), KIRMIZI_YAZI, True)]
        tab.append(sat)
    if isim:
        r.tablo(["Daire", "Oturan", "Ödenmeyenler", "Toplam borç"], tab, ["c", "", "", "r"], [0.09, 0.27, 0.43, 0.21],
                toplam=["", "", "Toplam", para(toplam)])
    else:
        r.tablo(["Daire", "Ödenmeyenler", "Toplam borç"], tab, ["c", "", "r"], [0.12, 0.6, 0.28], toplam=["", "Toplam", para(toplam)])
    if v.ayar("iban"):
        r.kutu(f"Ödemeler için IBAN: <b>{esc(v.ayar('iban'))}</b>" + (f" ({esc(v.ayar('iban_ad'))})" if v.ayar("iban_ad") else "")
               + "<br/>Lütfen açıklamaya daire numaranızı yazınız.")
    r.kaydet(yol)


def rapor_dokum(v, daire_id, yol):
    d, h = v.bul("daireler", daire_id), v.hesap(daire_id)
    r = Rapor(v, f"Daire {d['no']} – Hesap Dökümü", f"{v.oturan_adi(d)}  ·  {tarih_yaz(bugun())} itibarıyla")
    if h["toplam"] < -0.004:
        durum = renkli(f"{para(-h['toplam'])} borcu var", KIRMIZI_YAZI, True)
        if h["tum_acik"]:
            durum += "<br/>Ödenmeyenler: " + esc(", ".join(kisa_borc_listesi(h["tum_acik"])))
    elif h["toplam"] > 0.004:
        durum = renkli(f"{para(h['toplam'])} peşin ödemiş", YESIL_YAZI, True) + " – sonraki aidatlar bu paradan düşülecek."
    else:
        durum = renkli("Borcu yok", YESIL_YAZI, True)
    r.kutu(f"<b>Durum:</b> {durum}")
    for e in h["eskiler"]:
        r.p(f"Eski oturan {esc(e['ad'])}: {esc(toplam_durum_yazi(e['bakiye']))}", "not")
    tab, renk = [], {}
    for n, x in enumerate(v.hareketler(daire_id)):
        tab.append([tarih_yaz(x["tarih"]), esc(x["ad"]), para(-x["tutar"]) if x["tutar"] < 0 else "",
                    para(x["tutar"]) if x["tutar"] > 0 else "",
                    ("Borç " + para(-x["bakiye"])) if x["bakiye"] < -0.004 else ("+" + para(x["bakiye"]) if x["bakiye"] > 0.004 else "Borcu yok")])
        renk[(n, 4)] = ("#ffffff", KIRMIZI_YAZI if x["bakiye"] < -0.004 else YESIL_YAZI)
    r.h2("Bütün hareketler")
    r.tablo(["Tarih", "Ne", "İstenen", "Ödenen", "Kalan durum"], tab, ["", "", "r", "r", "r"], [0.13, 0.33, 0.15, 0.15, 0.24],
            hucre_renk=renk, kucuk=True)
    r.kaydet(yol)


def rapor_makbuz(v, odeme_id, yol):
    o = v.bul("odemeler", odeme_id)
    d, h = v.bul("daireler", o["daire_id"]), v.hesap(o["daire_id"])
    r = Rapor(v, "Tahsilat Makbuzu", f"Makbuz no: {o['id'].upper()}")
    sat = [["Tarih", tarih_yaz(o["tarih"])], ["Daire", f"Daire {esc(d['no'])}"],
           ["Ödeyen", esc(v.odeyen_adi(o.get("sakin_id"), d))], ["Ödeme şekli", esc(o["yontem"])]]
    if o.get("aciklama"):
        sat.append(["Açıklama", esc(o["aciklama"])])
    r.tablo(["Makbuz bilgisi", ""], sat, ["", "r"], [0.5, 0.5], toplam=["Alınan tutar", para(o["tutar"])])
    r.bosluk(10)
    r.kutu(f"Yukarıdaki tutar {esc(v.ayar('apartman_adi', 'apartman'))} aidat / ortak gider ödemesi olarak teslim alınmıştır.<br/>"
           f"Güncel hesap durumu: <b>{esc(toplam_durum_yazi(h['bakiye']))}</b>")
    r.bosluk(36)
    r.p(f"Teslim alan: <b>{esc(v.ayar('yonetici_ad'))}</b><br/><br/><font color='{GRI}'>İmza: ..............................</font>")
    r.kaydet(yol)


def guvenli_ad(s):
    return "".join(ch if ch.isalnum() or ch in " -_." else "_" for ch in s).strip()


# ================================================================ pencere yardımcıları

ARKA = "#f3f5f8"
KART = "#ffffff"
YAN = "#1f3a5f"
YAN_SECILI = "#2f5584"
YAZI = "#1d2733"


def windows_simge_ayarla():
    if sys.platform.startswith("win"):
        try:
            import ctypes
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID(APP_ID)
        except Exception:
            pass
        try:
            import ctypes
            ctypes.windll.shcore.SetProcessDpiAwareness(1)
        except Exception:
            pass


def simge_uygula(p):
    try:
        p.iconbitmap(default=kaynak_yolu("icon.ico"))
    except Exception:
        pass
    try:
        if not hasattr(p, "_simge"):
            p._simge = tk.PhotoImage(master=p, file=kaynak_yolu("icon.png"))
        p.iconphoto(True, p._simge)
    except Exception:
        pass


def dugme(ust, metin, komut, renk=MAVI, buyuk=False, yazi="white"):
    """Düz, renkli, büyük düğme."""
    koyu = {MAVI: "#174a94", YESIL: "#166b2e", KIRMIZI: "#a61e1e", LACI: "#142740", "#e9edf2": "#d5dce5"}.get(renk, renk)
    fa = "Segoe UI" if sys.platform.startswith("win") else "DejaVu Sans"
    return tk.Button(ust, text=metin, command=komut, bg=renk, fg=yazi, activebackground=koyu, activeforeground=yazi,
                     relief="flat", bd=0, highlightthickness=0, cursor="hand2", font=(fa, 12 if buyuk else 10, "bold"),
                     padx=18 if buyuk else 12, pady=9 if buyuk else 5)


def gri_dugme(ust, metin, komut):
    return dugme(ust, metin, komut, "#e9edf2", yazi=YAZI)


class Form(tk.Toplevel):
    """Basit form penceresi: etiket solda, kutu sağda."""

    def __init__(self, ana, baslik, genislik=520):
        super().__init__(ana)
        self.ana = ana
        self.title(baslik)
        self.configure(bg=KART)
        if ana.winfo_viewable():
            self.transient(ana)
        self.resizable(True, False)
        simge_uygula(self)
        self.govde = tk.Frame(self, bg=KART, padx=22, pady=18)
        self.govde.pack(fill="both", expand=True)
        self.govde.columnconfigure(1, weight=1)
        self.satir = 0
        self.minsize(genislik, 100)
        self.bind("<Escape>", lambda _e: self.destroy())

    def baslik(self, metin, alt=None):
        tk.Label(self.govde, text=metin, bg=KART, fg=LACI, font=(self.ana.fa, 15, "bold")).grid(
            row=self.satir, column=0, columnspan=3, sticky="w", pady=(0, 2 if alt else 10))
        self.satir += 1
        if alt:
            self.not_(alt)

    def _etiket(self, metin):
        tk.Label(self.govde, text=metin, bg=KART, fg=YAZI, font=(self.ana.fa, 10)).grid(row=self.satir, column=0, sticky="w", pady=5, padx=(0, 14))

    def giris(self, etiket, deger="", sag=False, show=None, genislik=28):
        v = tk.StringVar(value=deger)
        self._etiket(etiket)
        e = ttk.Entry(self.govde, textvariable=v, width=genislik, font=(self.ana.fa, 11), justify="right" if sag else "left", show=show)
        e.grid(row=self.satir, column=1, columnspan=2, sticky="we", pady=5)
        self.satir += 1
        v.entry = e
        return v

    def secim(self, etiket, degerler, deger="", serbest=False, genislik=26):
        v = tk.StringVar(value=deger)
        self._etiket(etiket)
        c = ttk.Combobox(self.govde, textvariable=v, values=degerler, state="normal" if serbest else "readonly", width=genislik,
                         font=(self.ana.fa, 11))
        c.grid(row=self.satir, column=1, columnspan=2, sticky="we", pady=5)
        self.satir += 1
        v.combo = c
        return v

    def radyo(self, etiket, secenekler, deger):
        v = tk.StringVar(value=deger)
        self._etiket(etiket)
        f = tk.Frame(self.govde, bg=KART)
        f.grid(row=self.satir, column=1, columnspan=2, sticky="w", pady=5)
        for s in secenekler:
            tk.Radiobutton(f, text=s, value=s, variable=v, bg=KART, activebackground=KART, font=(self.ana.fa, 10)).pack(side="left", padx=(0, 14))
        self.satir += 1
        return v

    def onay(self, metin, deger=True):
        v = tk.BooleanVar(value=deger)
        tk.Checkbutton(self.govde, text=metin, variable=v, bg=KART, activebackground=KART, font=(self.ana.fa, 10)).grid(
            row=self.satir, column=0, columnspan=3, sticky="w", pady=4)
        self.satir += 1
        return v

    def bilgi(self, textvariable=None, metin="", renk=LACI, kalin=True):
        l = tk.Label(self.govde, text=metin, textvariable=textvariable, bg=ACIK_LACI, fg=renk, font=(self.ana.fa, 11, "bold" if kalin else "normal"),
                     justify="left", anchor="w", padx=10, pady=8, wraplength=480)
        l.grid(row=self.satir, column=0, columnspan=3, sticky="we", pady=(2, 8))
        self.satir += 1
        return l

    def not_(self, metin):
        l = tk.Label(self.govde, text=metin, bg=KART, fg=GRI, font=(self.ana.fa, 9), justify="left", wraplength=480)
        l.grid(row=self.satir, column=0, columnspan=3, sticky="w", pady=(0, 6))
        self.satir += 1
        return l

    def cerceve(self):
        f = tk.Frame(self.govde, bg=KART)
        f.grid(row=self.satir, column=1, columnspan=2, sticky="w", pady=(0, 4))
        self.satir += 1
        return f

    def dugmeler(self, *liste):
        f = tk.Frame(self.govde, bg=KART)
        f.grid(row=self.satir, column=0, columnspan=3, sticky="we", pady=(16, 0))
        for metin, komut, renk in liste:
            (dugme(f, metin, komut, renk) if renk else gri_dugme(f, metin, komut)).pack(side="left", padx=(0, 8))
        self.satir += 1
        return f

    def ac(self):
        self.update_idletasks()
        if self.ana.winfo_viewable():
            x = self.ana.winfo_rootx() + max(0, (self.ana.winfo_width() - self.winfo_width()) // 2)
            y = self.ana.winfo_rooty() + 60
        else:
            x = max(0, (self.winfo_screenwidth() - self.winfo_width()) // 2)
            y = max(0, (self.winfo_screenheight() - self.winfo_height()) // 3)
        self.geometry(f"+{x}+{y}")
        self.deiconify()
        self.lift()
        self.attributes("-topmost", True)
        self.after(300, lambda: self.winfo_exists() and self.attributes("-topmost", False))
        try:
            self.grab_set()
        except tk.TclError:
            pass
        self.focus_force()


def sayi_al(v, etiket, bos_olabilir=False, pozitif=True, ebeveyn=None):
    s = v.get().strip()
    if not s and bos_olabilir:
        return None
    n = sayi_oku(s)
    if n is None or (pozitif and n < 0):
        messagebox.showwarning("Hatalı giriş", f"{etiket} için geçerli bir sayı yazın.", parent=ebeveyn)
        raise ValueError
    return n


def ay_listesi(geri=24, ileri=3):
    return [donem_kaydir(bu_donem(), i) for i in range(-geri, ileri + 1)]


# ================================================================ ana pencere

class Uygulama(tk.Tk):
    SAYFALAR = (("buay", "🏠  Bu Ay"), ("daireler", "🚪  Daireler"), ("giderler", "🧾  Giderler"),
                ("raporlar", "📄  Raporlar (PDF)"), ("ayarlar", "⚙  Ayarlar"))

    def __init__(self, veri=None, giris_yok=False):
        windows_simge_ayarla()
        super().__init__()
        self.withdraw()
        self.title(UYGULAMA_ADI)
        simge_uygula(self)
        self._stil()
        self.yerel = yerel_ayar_oku()
        self.v = veri or self._veri_ac()
        if self.v is None:
            self.destroy()
            return
        if not self.v.kurulu:
            if not self._kurulum():
                self.destroy()
                return
        elif not giris_yok and not self._giris():
            self.destroy()
            return
        self.geometry("1220x800")
        self.minsize(1080, 700)
        self.donem = bu_donem()
        self._arayuz()
        self.deiconify()
        self.after(100, self.otomatik)
        self.after(5000, self._senkron)
        self.protocol("WM_DELETE_WINDOW", self._kapat)

    # ------------------------------------------------------------ açılış
    def _veri_ac(self):
        k = self.yerel.get("klasor")
        while k and not os.path.isdir(k):
            if not messagebox.askretrycancel(
                    "Veri klasörü", f"Ortak veri klasörüne ulaşılamıyor:\n{k}\n\nGoogle Drive açık mı? Açtıktan sonra “Yeniden dene”ye basın.\n\n"
                    "“İptal” derseniz bu seferlik bu bilgisayardaki veriler kullanılır."):
                k = None
        return Veri(k)

    def _giris(self):
        f = Form(self, UYGULAMA_ADI, 380)
        f.baslik(f"🏢 {self.v.ayar('apartman_adi', 'Apartman')}", "Devam etmek için şifrenizi yazın.")
        sifre = f.giris("Şifre", show="•", genislik=22)
        v_hata = tk.StringVar()
        tk.Label(f.govde, textvariable=v_hata, bg=KART, fg=KIRMIZI).grid(row=f.satir, column=0, columnspan=3, sticky="w")
        f.satir += 1
        sonuc = {"tamam": False, "deneme": 0}

        def dene(_e=None):
            if self.v.sifre_dogru(sifre.get()):
                sonuc["tamam"] = True
                f.destroy()
                return
            sonuc["deneme"] += 1
            sifre.set("")
            v_hata.set("Şifre yanlış.")
            if sonuc["deneme"] >= 5:
                f.destroy()

        f.dugmeler(("Giriş", dene, MAVI), ("Çıkış", f.destroy, None))
        sifre.entry.bind("<Return>", dene)
        f.ac()
        sifre.entry.focus_set()
        self.wait_window(f)
        return sonuc["tamam"]

    def _kurulum(self):
        f = Form(self, "Apartman Yönetimi – İlk kurulum", 560)
        f.baslik("🏢 Hoş geldiniz", "Birkaç bilgiyi doldurun, hepsini sonradan Ayarlar'dan değiştirebilirsiniz.")
        ad = f.giris("Apartman adı")
        yon = f.giris("Yönetici adı soyadı")
        tel = f.giris("Yönetici telefonu")
        iban = f.giris("Aidatın yatırılacağı IBAN")
        iban_ad = f.giris("IBAN hesap sahibi")
        daire = f.giris("Kaç daire var?", "8", sag=True)
        aidat = f.giris("Aylık aidat (TL, her daire)", "", sag=True)
        aylar = ay_listesi(12, 3)
        bas = f.secim("Aidat hangi aydan başlıyor?", [donem_adi(a) for a in aylar], donem_adi(bu_donem()))
        s1 = f.giris("Program şifresi (en az 4 karakter)", show="•")
        s2 = f.giris("Şifre (tekrar)", show="•")
        sonuc = {"tamam": False}

        def kaydet():
            try:
                ds = int(sayi_al(daire, "Daire sayısı", ebeveyn=f))
                a = sayi_al(aidat, "Aylık aidat", ebeveyn=f)
            except ValueError:
                return
            if not ad.get().strip():
                return messagebox.showwarning("Eksik", "Apartman adını yazın.", parent=f)
            if not 1 <= ds <= 200:
                return messagebox.showwarning("Eksik", "Daire sayısı 1 ile 200 arasında olmalı.", parent=f)
            if len(s1.get()) < 4 or s1.get() != s2.get():
                return messagebox.showwarning("Şifre", "Şifreler aynı değil ya da çok kısa (en az 4 karakter).", parent=f)
            self.v.kurulum({"apartman_adi": ad.get().strip(), "adres": "", "yonetici_ad": yon.get().strip(),
                            "yonetici_tel": tel.get().strip(), "iban": iban.get().strip(), "iban_ad": iban_ad.get().strip(),
                            "daire_sayisi": ds, "aidat": a, "baslangic_donem": aylar[[donem_adi(x) for x in aylar].index(bas.get())],
                            "son_odeme_gunu": "10", "sifre": s1.get()})
            sonuc["tamam"] = True
            f.destroy()

        f.dugmeler(("Kurulumu tamamla", kaydet, MAVI))
        f.ac()
        self.wait_window(f)
        return sonuc["tamam"]

    def otomatik(self):
        yazilan = self.v.aidatlari_yaz()
        if duzenli_giderleri_yaz(self.v):
            self.durum("Bu ayın tekrarlanan giderleri eklendi.")
        giderleri_bol(self.v)
        if yazilan:
            self.durum(", ".join(donem_adi(m) for m in yazilan) + " aidatları dairelere yazıldı.")
        self.ciz()

    def _senkron(self):
        try:
            if self.v.yenile():
                self.v.aidatlari_yaz()
                duzenli_giderleri_yaz(self.v)
                giderleri_bol(self.v)
                self.ciz()
        except Exception:
            pass
        self.after(5000, self._senkron)

    def _kapat(self):
        yerel_ayar_yaz(self.yerel)
        self.destroy()

    # ------------------------------------------------------------ görünüm
    def _stil(self):
        fa = "Segoe UI" if sys.platform.startswith("win") else "DejaVu Sans"
        self.fa = fa
        for ad in ("TkDefaultFont", "TkTextFont", "TkMenuFont", "TkHeadingFont"):
            try:
                tkfont.nametofont(ad).configure(family=fa, size=10)
            except tk.TclError:
                pass
        self.configure(bg=ARKA)
        s = ttk.Style(self)
        s.theme_use("clam")
        s.configure(".", background=ARKA, font=(fa, 10))
        s.configure("Treeview", rowheight=34, font=(fa, 11), background=KART, fieldbackground=KART, borderwidth=0)
        s.configure("Treeview.Heading", font=(fa, 10, "bold"), background=ACIK_LACI, foreground=LACI, relief="flat", padding=(6, 8))
        s.map("Treeview.Heading", background=[("active", "#dde5ef")])
        s.map("Treeview", background=[("selected", "#bcd3f2")], foreground=[("selected", YAZI)])
        s.configure("TEntry", padding=5)
        s.configure("TCombobox", padding=5)
        s.configure("Vertical.TScrollbar", background="#d5dce5", troughcolor=ARKA, borderwidth=0, arrowsize=14)

    def kart(self, ust, **kw):
        return tk.Frame(ust, bg=KART, highlightbackground="#e1e6ec", highlightthickness=1, **kw)

    def yazi(self, ust, metin="", boyut=10, kalin=False, renk=YAZI, bg=None, **kw):
        return tk.Label(ust, text=metin, bg=bg or ust["bg"], fg=renk, font=(self.fa, boyut, "bold" if kalin else "normal"), **kw)

    def tablo(self, ust, sutunlar, yukseklik=10):
        cer = tk.Frame(ust, bg=KART)
        t = ttk.Treeview(cer, columns=[s[0] for s in sutunlar], show="headings", height=yukseklik, selectmode="browse")
        for a, b, g, h in sutunlar:
            t.heading(a, text=b, anchor=h)
            t.column(a, width=g, anchor=h, stretch=True)
        kay = ttk.Scrollbar(cer, orient="vertical", command=t.yview)
        t.configure(yscrollcommand=kay.set)
        t.pack(side="left", fill="both", expand=True)
        kay.pack(side="right", fill="y")
        t.tag_configure("odedi", background=YESIL_ZEMIN, foreground=YESIL_YAZI)
        t.tag_configure("eksik", background=TURUNCU_ZEMIN, foreground=TURUNCU_YAZI)
        t.tag_configure("odemedi", background=KIRMIZI_ZEMIN, foreground=KIRMIZI_YAZI)
        t.tag_configure("bos", background="#eceff3", foreground="#5b6573")
        t.tag_configure("borc", foreground=KIRMIZI_YAZI)
        t.tag_configure("alacak", foreground=YESIL_YAZI)
        t.tag_configure("soluk", foreground=GRI)
        return cer, t

    def ozet_karti(self, ust, baslik, renk):
        k = self.kart(ust, padx=16, pady=12)
        deger = tk.StringVar()
        tk.Label(k, textvariable=deger, bg=KART, fg=renk, font=(self.fa, 20, "bold"), anchor="w").pack(fill="x")
        alt = tk.StringVar(value=baslik)
        tk.Label(k, textvariable=alt, bg=KART, fg=GRI, font=(self.fa, 10), anchor="w").pack(fill="x")
        return k, deger, alt

    def durum(self, mesaj):
        self.v_durum.set("✓  " + mesaj if mesaj else "")
        if mesaj:
            self.after(8000, lambda m=self.v_durum.get(): self.v_durum.get() == m and self.v_durum.set(""))

    def _arayuz(self):
        yan = tk.Frame(self, bg=YAN, width=220)
        yan.pack(side="left", fill="y")
        yan.pack_propagate(False)
        self.v_ap = tk.StringVar()
        tk.Label(yan, text="🏢", bg=YAN, fg="white", font=(self.fa, 26)).pack(pady=(22, 0))
        tk.Label(yan, textvariable=self.v_ap, bg=YAN, fg="white", font=(self.fa, 13, "bold"), wraplength=190, justify="center").pack(pady=(4, 22), padx=10)
        self.menu = {}
        for anahtar, ad in self.SAYFALAR:
            b = tk.Button(yan, text=ad, anchor="w", bg=YAN, fg="white", activebackground=YAN_SECILI, activeforeground="white",
                          relief="flat", bd=0, highlightthickness=0, font=(self.fa, 12), padx=22, pady=12, cursor="hand2",
                          command=lambda a=anahtar: self.git(a))
            b.pack(fill="x")
            self.menu[anahtar] = b
        tk.Label(yan, text=f"Sürüm {SURUM}", bg=YAN, fg="#9fb3cc", font=(self.fa, 8)).pack(side="bottom", pady=10)

        sag = tk.Frame(self, bg=ARKA)
        sag.pack(side="left", fill="both", expand=True)
        ust = tk.Frame(sag, bg=ARKA)
        ust.pack(fill="x", padx=24, pady=(18, 6))
        self.v_sayfa = tk.StringVar()
        tk.Label(ust, textvariable=self.v_sayfa, bg=ARKA, fg=LACI, font=(self.fa, 20, "bold")).pack(side="left")
        self.ay_secici = tk.Frame(ust, bg=ARKA)
        gri_dugme(self.ay_secici, "◀", lambda: self.ay_degis(-1)).pack(side="left")
        self.v_ay = tk.StringVar()
        tk.Label(self.ay_secici, textvariable=self.v_ay, bg=ARKA, fg=YAZI, font=(self.fa, 14, "bold"), width=13).pack(side="left", padx=6)
        gri_dugme(self.ay_secici, "▶", lambda: self.ay_degis(1)).pack(side="left")
        self.b_buay = tk.Button(self.ay_secici, text="Bu aya dön", command=lambda: self.ay_degis(0), bg=ARKA, fg=MAVI, relief="flat", bd=0,
                                cursor="hand2", font=(self.fa, 9, "underline"), activebackground=ARKA)
        self.b_buay.pack(side="left", padx=(10, 0))
        self.v_durum = tk.StringVar()
        tk.Label(sag, textvariable=self.v_durum, bg=ARKA, fg=YESIL, font=(self.fa, 10, "bold"), anchor="w").pack(fill="x", padx=26)
        self.icerik = tk.Frame(sag, bg=ARKA)
        self.icerik.pack(fill="both", expand=True, padx=24, pady=(6, 18))
        self.sayfalar = {}
        for anahtar, _ad in self.SAYFALAR:
            f = tk.Frame(self.icerik, bg=ARKA)
            f.place(relx=0, rely=0, relwidth=1, relheight=1)
            self.sayfalar[anahtar] = f
        self._buay_kur()
        self._daireler_kur()
        self._giderler_kur()
        self._raporlar_kur()
        self._ayarlar_kur()
        self.git("buay")

    def git(self, anahtar):
        self.aktif = anahtar
        for a, b in self.menu.items():
            b.configure(bg=YAN_SECILI if a == anahtar else YAN, font=(self.fa, 12, "bold" if a == anahtar else "normal"))
        self.sayfalar[anahtar].tkraise()
        self.v_sayfa.set(dict(self.SAYFALAR)[anahtar].split("  ", 1)[1])
        if anahtar in ("buay", "giderler"):
            self.ay_secici.pack(side="right")
        else:
            self.ay_secici.pack_forget()
        self.ciz()

    def ay_degis(self, n):
        self.donem = bu_donem() if n == 0 else donem_kaydir(self.donem, n)
        self.ciz()

    def ciz(self):
        if not hasattr(self, "sayfalar"):
            return
        self.v_ap.set(self.v.ayar("apartman_adi", UYGULAMA_ADI))
        self.v_ay.set(donem_adi(self.donem))
        if self.donem == bu_donem():
            self.b_buay.pack_forget()
        else:
            self.b_buay.pack(side="left", padx=(10, 0))
        {"buay": self.buay_ciz, "daireler": self.daireler_ciz, "giderler": self.giderler_ciz,
         "raporlar": self.raporlar_ciz, "ayarlar": self.ayarlari_doldur}[self.aktif]()

    # ------------------------------------------------------------ BU AY
    def _buay_kur(self):
        p = self.sayfalar["buay"]
        kartlar = tk.Frame(p, bg=ARKA)
        kartlar.pack(fill="x")
        self.k = {}
        for n, (a, b, r) in enumerate((("odeyen", "daire aidatını ödedi", LACI), ("toplanan", "bu ay toplanan para", YESIL_YAZI),
                                       ("bekleyen", "bu aydan beklenen para", KIRMIZI_YAZI), ("kasa", "şu an kasada", LACI))):
            k, deger, alt = self.ozet_karti(kartlar, b, r)
            k.grid(row=0, column=n, sticky="nsew", padx=(0 if n == 0 else 10, 0))
            kartlar.columnconfigure(n, weight=1)
            self.k[a] = (deger, alt)

        serit = tk.Frame(p, bg=ACIK_LACI, highlightbackground="#cfd9e6", highlightthickness=1)
        serit.pack(fill="x", pady=(12, 0))
        self.v_hesap = tk.StringVar()
        tk.Label(serit, textvariable=self.v_hesap, bg=ACIK_LACI, fg=LACI, font=(self.fa, 11), anchor="w", justify="left").pack(
            side="left", padx=12, pady=8, fill="x", expand=True)
        sd = tk.Frame(serit, bg=ACIK_LACI)
        sd.pack(side="right", padx=8)
        self.b_yontem = gri_dugme(sd, "Yöntemi değiştir", self.yontem_formu)
        self.b_yontem.pack(side="right", pady=6)
        self.b_bos = dugme(sd, "Ev sahibi payını öde", self.bos_payi_ode, "#5b6573")

        islem = tk.Frame(p, bg=ARKA)
        islem.pack(fill="x", pady=(12, 10))
        dugme(islem, "＋  Ödeme Al", lambda: self.odeme_formu(self._secili(self.t_ay)), YESIL, True).pack(side="left")
        dugme(islem, "－  Gider Ekle", self.gider_formu, KIRMIZI, True).pack(side="left", padx=10)
        dugme(islem, "📄  Bu Ayın Raporu", lambda: self.pdf(lambda y: rapor_aylik(self.v, self.donem, y, self.isim_goster.get()),
                                                           f"{donem_adi(self.donem)} Aidat Raporu"), MAVI, True).pack(side="left")
        gri_dugme(islem, "＋ Ek para topla", self.ek_formu).pack(side="right")

        kutu = self.kart(p)
        kutu.pack(fill="both", expand=True)
        bas = tk.Frame(kutu, bg=KART)
        bas.pack(fill="x", padx=14, pady=(10, 6))
        self.v_tablo_baslik = tk.StringVar()
        tk.Label(bas, textvariable=self.v_tablo_baslik, bg=KART, fg=LACI, font=(self.fa, 13, "bold")).pack(side="left")
        tk.Label(bas, text="Bir satıra çift tıklayın → o daireden ödeme alın", bg=KART, fg=GRI, font=(self.fa, 9)).pack(side="right")
        cer, self.t_ay = self.tablo(kutu, [("daire", "Daire", 70, "center"), ("oturan", "Oturan", 230, "w"),
                                          ("istenen", "Bu ay istenen", 130, "e"), ("odenen", "Ödenen", 120, "e"),
                                          ("durum", "Bu ay", 140, "center"), ("genel", "Genel durum", 210, "e")])
        cer.pack(fill="both", expand=True, padx=14)
        self.t_ay.bind("<Double-1>", lambda _e: self._secili(self.t_ay) and self.odeme_formu(self._secili(self.t_ay)))
        alt = tk.Frame(kutu, bg=KART)
        alt.pack(fill="x", padx=14, pady=10)
        tk.Label(alt, text="Seçili daire:", bg=KART, fg=GRI).pack(side="left", padx=(0, 8))
        gri_dugme(alt, "💬 WhatsApp ile hatırlat", self.whatsapp_hatirlat).pack(side="left")
        gri_dugme(alt, "📄 Hesap dökümü", self.daire_dokum).pack(side="left", padx=8)
        self.b_ekler = tk.Button(alt, text="", command=self.ekler_penceresi, bg=KART, fg=MAVI, relief="flat", bd=0, cursor="hand2",
                                 font=(self.fa, 9, "underline"), activebackground=KART, highlightthickness=0)

    def _secili(self, t):
        s = t.selection()
        return s[0] if s else None

    def buay_ciz(self):
        v, m = self.v, self.donem
        satirlar = ay_tablosu(v, m)
        sayilan = [s for s in satirlar if s["durum"] not in SAYILMAYAN and not s["bos_daire"]]
        odeyen = sum(1 for s in sayilan if s["durum"] == "odedi")
        o = v.donem_ozeti(m)
        bos = [s for s in satirlar if s["durum"] == "bos"]
        self.bos_kalan = [(s["daire"], yuv(sum(x["kalan"] for x in v.hesap(s["daire"]["id"])["tum_acik"] if x["donem"] <= m)))
                          for s in bos]
        if gider_modu(v) and m >= v.ayar("gider_baslangic", bu_donem()):
            toplam, kat = gider_bolusumu(v, m)
            if toplam > 0.004 and kat:
                yazi = (f"Aidat = bu ayın giderleri:  {para(toplam)} ÷ {len(kat)} daire = {para(toplam / len(kat))}  (her daire)")
            else:
                yazi = f"Aidat bu ayın giderlerinden hesaplanır. {donem_adi(m)} için henüz gider girilmedi."
        else:
            yazi = (f"Aidat sabit: her daire ayda {para_kisa(v.tarife_tutari(m))}.  "
                    "Giderlere göre otomatik hesaplansın isterseniz sağdaki düğmeye basın.")
        if bos:
            yazi += f"\nBoş {len(bos)} dairenin ödenmemiş payı ({para(sum(t for _d, t in self.bos_kalan))}) ev sahibine ait."
            self.b_bos.pack(side="right", padx=(0, 6), pady=6)
        else:
            self.b_bos.pack_forget()
        self.v_hesap.set(yazi)
        self.k["odeyen"][0].set(f"{odeyen} / {len(sayilan)}")
        self.k["toplanan"][0].set(para_kisa(o["toplanan"]))
        self.k["bekleyen"][0].set(para_kisa(sum(s["kalan"] for s in sayilan)))
        self.k["kasa"][0].set(para_kisa(v.kasa()["toplam"]))
        self.k["kasa"][1].set("şu an kasada" if m == bu_donem() else "şu an kasada (bugün)")
        self.v_tablo_baslik.set(f"{donem_adi(m)} – kim ödedi, kim ödemedi?")
        secili = self._secili(self.t_ay)
        self.t_ay.delete(*self.t_ay.get_children())
        for s in satirlar:
            d = s["daire"]
            self.t_ay.insert("", "end", iid=d["id"], tags=(s["durum"],) if s["durum"] != "yok" else ("soluk",),
                             values=(d["no"], s["oturan"], para(s["istenen"]) if s["istenen"] else "—",
                                     para(s["odenen"]) if s["odenen"] else "—",
                                     {"odedi": "✔  ÖDEDİ", "eksik": "◐  EKSİK", "odemedi": "✘  ÖDEMEDİ", "bos": "EV SAHİBİ",
                                      "yok": "—"}[s["durum"]],
                                     toplam_durum_yazi(s["bakiye"])))
        if secili and self.t_ay.exists(secili):
            self.t_ay.selection_set(secili)
        ekler = [e for e in v.d["ekler"] if e["donem"] == m]
        self.b_ekler.configure(text=("Bu ay ek toplama: " + ", ".join(e["baslik"] for e in ekler) + " (düzenle)") if ekler
                               else ("Ek toplamaları gör" if v.d["ekler"] else ""))
        if v.d["ekler"]:
            self.b_ekler.pack(side="right")
        else:
            self.b_ekler.pack_forget()

    def bos_payi_ode(self):
        v, liste = self.v, [x for x in getattr(self, "bos_kalan", []) if x[1] > 0.004]
        if not liste:
            return
        toplam = sum(t for _d, t in liste)
        f = Form(self, "Ev sahibi payı", 500)
        f.baslik("Boş dairelerin payını öde", f"{donem_adi(self.donem)}: " + ", ".join(f"Daire {d['no']} {para_kisa(t)}" for d, t in liste)
                 + f"  →  toplam {para(toplam)}. Bu para ev sahibi olarak kasaya konulmuş sayılır.")
        yontem = f.radyo("Nasıl?", ["Havale", "Nakit"], "Nakit")
        tarih = f.giris("Tarih", tarih_yaz(bugun()))

        def kaydet():
            tr = tarih_oku(tarih.get())
            if not tr:
                return messagebox.showwarning("Tarih", "Tarihi gün.ay.yıl şeklinde yazın.", parent=f)
            for d, t in liste:
                v.yaz("odemeler", {"daire_id": d["id"], "sakin_id": v.hesap(d["id"])["aktif_sakin_id"], "tarih": tr, "tutar": t,
                                   "yontem": yontem.get(), "aciklama": "Ev sahibi payı (boş daire)"}, False)
            v.kaydet()
            f.destroy()
            self.ciz()
            self.durum(f"Ev sahibi payı {para(toplam)} kasaya eklendi.")

        f.dugmeler(("Öde", kaydet, YESIL), ("Vazgeç", f.destroy, None))
        f.ac()

    def yontem_formu(self):
        v = self.v
        f = Form(self, "Aidat nasıl hesaplansın?", 600)
        f.baslik("Aidat nasıl hesaplansın?")
        yontem = f.radyo("Yöntem", ["Giderlere göre (otomatik)", "Sabit tutar"], "Sabit tutar" if not gider_modu(v) and v.ayar("aidat_yontemi") else "Giderlere göre (otomatik)")
        f.not_("Giderlere göre: o ay girdiğiniz bütün giderler (temizlikçi, asansör, malzeme…) toplanır ve dairelere eşit bölünür. "
               "Gider ekledikçe dairelerin borcu kendiliğinden güncellenir.")
        bolus = f.radyo("Kaç daireye bölünsün?", ["Bütün dairelere", "Sadece dolu dairelere"],
                        "Bütün dairelere" if bolusum_hepsi(v) else "Sadece dolu dairelere")
        f.not_("Bütün dairelere: boş dairelerin payını ev sahibi öder (Kat Mülkiyeti Kanunu'ndaki kural). "
               "Sadece dolu dairelere: masrafın tamamını oturanlar öder.")
        tutar = f.giris("Sabit aidat (TL, sadece sabitte)", sayi_yaz(v.tarife_tutari(bu_donem())), sag=True)
        aylar = ay_listesi(12, 3)
        ay = f.secim("Hangi aydan itibaren?", [donem_adi(a) for a in aylar],
                     donem_adi(v.ayar("gider_baslangic", bu_donem()) if gider_modu(v) else bu_donem()))
        v_on = tk.StringVar()
        f.bilgi(v_on, kalin=False)

        def secilen_ay():
            return aylar[[donem_adi(x) for x in aylar].index(ay.get())]

        def onizle(*_):
            m = secilen_ay()
            if yontem.get() == "Sabit tutar":
                v_on.set(f"{donem_adi(m)} ayından itibaren her daire ayda {tutar.get() or '?'} TL öder.")
                return
            toplam = yuv(sum(g["tutar"] for g in v.d["giderler"] if g["tarih"][:7] == m))
            n = len([d for d in v.aktif_daireler() if bolus.get() == "Bütün dairelere" or v.aktif_sakin(d["id"])])
            v_on.set(f"Örnek – {donem_adi(m)}: giderler {para(toplam)} ÷ {n} daire = {para(toplam / n) if n else '-'} (her daire)")

        for x in (yontem, bolus, ay, tutar):
            x.trace_add("write", onizle)
        onizle()

        def kaydet():
            m = secilen_ay()
            if yontem.get() == "Giderlere göre (otomatik)":
                for b in v.d["borclar"]:
                    if b["id"].startswith("aidat-") and b["donem"] >= m and b["tutar"]:
                        v.yaz("borclar", dict(b, tutar=0), False)  # sabit aidat yerine gider payı gelecek
                v.ayarlari_yaz({"aidat_yontemi": "gider", "gider_baslangic": m,
                                "gider_bolusum": "hepsi" if bolus.get() == "Bütün dairelere" else "dolu"})
                mesaj = f"{donem_adi(m)} ayından itibaren aidat giderlerden otomatik hesaplanıyor."
            else:
                try:
                    t = sayi_al(tutar, "Sabit aidat", ebeveyn=f)
                except ValueError:
                    return
                if not t:
                    return messagebox.showwarning("Eksik", "Sabit aidat tutarını yazın.", parent=f)
                for b in v.d["borclar"]:
                    if b["id"].startswith("gider-") and b["donem"] >= m and b["tutar"]:
                        v.yaz("borclar", dict(b, tutar=0), False)
                ayni = next((x for x in v.d["tarifeler"] if x["baslangic_donem"] == m), None)
                v.yaz("tarifeler", dict(ayni or {}, baslangic_donem=m, tutar=t, aciklama=""), False)
                for b in v.d["borclar"]:
                    if b["id"].startswith("aidat-") and b["donem"] >= m:
                        d = v.bul("daireler", b["daire_id"])
                        if d:
                            v.yaz("borclar", dict(b, tutar=v.aidat_tutari(b["donem"], d)), False)
                v.ayarlari_yaz({"aidat_yontemi": "sabit", "sabit_baslangic": m})
                mesaj = f"{donem_adi(m)} ayından itibaren aidat sabit {para_kisa(t)}."
            v.kaydet()
            f.destroy()
            self.otomatik()
            self.durum(mesaj)

        f.dugmeler(("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None))
        f.ac()

    def whatsapp_hatirlat(self):
        i = self._secili(self.t_ay)
        if not i:
            return messagebox.showinfo("Daire seçin", "Önce tablodan bir daire seçin.", parent=self)
        d = self.v.bul("daireler", i)
        self.mesaj_penceresi(f"Daire {d['no']} – hatırlatma", self.v.hatirlatma_metni(d), self.v.oturan_tel(d))

    def daire_dokum(self, i=None):
        i = i or self._secili(self.t_ay)
        if not i:
            return messagebox.showinfo("Daire seçin", "Önce tablodan bir daire seçin.", parent=self)
        d = self.v.bul("daireler", i)
        self.pdf(lambda y: rapor_dokum(self.v, i, y), f"Daire {d['no']} Hesap Dökümü")

    def mesaj_penceresi(self, baslik, metin, tel=None):
        f = Form(self, baslik, 520)
        f.baslik(baslik, "Metni isterseniz değiştirin, sonra WhatsApp'ta açın ya da kopyalayın.")
        t = tk.Text(f.govde, height=12, width=56, font=(self.fa, 11), wrap="word", relief="solid", borderwidth=1)
        t.insert("1.0", metin)
        t.grid(row=f.satir, column=0, columnspan=3, sticky="we")
        f.satir += 1

        def kopyala():
            self.clipboard_clear()
            self.clipboard_append(t.get("1.0", "end").strip())
            self.durum("Mesaj kopyalandı.")

        dug = [("📋 Kopyala", kopyala, None), ("Kapat", f.destroy, None)]
        if tel:
            dug.insert(0, ("💬 WhatsApp'ta aç", lambda: wa_ac(tel, t.get("1.0", "end").strip()), YESIL))
        else:
            f.not_("Bu dairede kayıtlı telefon yok. “Daireler” bölümünden ekleyebilirsiniz.")
        f.dugmeler(*dug)
        f.ac()

    # ------------------------------------------------------------ ödeme
    def odeme_formu(self, daire_id=None, odeme_id=None):
        v = self.v
        o = v.bul("odemeler", odeme_id) if odeme_id else None
        daire_id = o["daire_id"] if o else daire_id
        daireler = [d for d in v.tum_daireler() if d.get("aktif") or d["id"] == daire_id]
        if not daireler:
            return messagebox.showinfo("Daire yok", "Önce “Daireler” bölümünden daire ekleyin.", parent=self)
        adlar = [f"Daire {d['no']} – {v.oturan_adi(d)}" for d in daireler]
        f = Form(self, "Ödemeyi düzelt" if o else "Ödeme al", 560)
        f.baslik("Ödemeyi düzelt" if o else "💰 Ödeme al")
        secilen = next((n for n, d in enumerate(daireler) if d["id"] == daire_id), 0)
        dv = f.secim("Hangi daire?", adlar, adlar[secilen])
        v_bilgi = tk.StringVar()
        bilgi = f.bilgi(v_bilgi)
        tutar = f.giris("Ne kadar? (TL)", sayi_yaz(abs(o["tutar"])) if o else "", sag=True)
        hizli = f.cerceve()
        yontem = f.radyo("Nasıl ödedi?", ["Havale", "Nakit"], o["yontem"] if o else "Havale")
        tarih = f.giris("Tarih", tarih_yaz(o["tarih"] if o else bugun()))
        aciklama = f.giris("Not (isteğe bağlı)", o.get("aciklama", "") if o else "")
        iade = f.onay("Bu bir iade (daireye para geri verildi)", bool(o and o["tutar"] < 0)) if o and o["tutar"] < 0 else None

        def guncelle(*_):
            d = daireler[adlar.index(dv.get())]
            h = v.hesap(d["id"])
            if h["bakiye"] < -0.004:
                v_bilgi.set(f"Borcu: {para(-h['bakiye'])}\n" + ", ".join(kisa_borc_listesi(h["acik"])))
                bilgi.configure(fg=KIRMIZI_YAZI, bg=KIRMIZI_ZEMIN)
            elif h["bakiye"] > 0.004:
                v_bilgi.set(f"Borcu yok. Peşin ödemiş: +{para(h['bakiye'])}")
                bilgi.configure(fg=YESIL_YAZI, bg=YESIL_ZEMIN)
            else:
                v_bilgi.set("Borcu yok.")
                bilgi.configure(fg=YESIL_YAZI, bg=YESIL_ZEMIN)
            for w in hizli.winfo_children():
                w.destroy()
            a = 0 if gider_modu(v) else v.aidat_tutari(bu_donem(), d)
            if h["bakiye"] < -0.004:
                gri_dugme(hizli, f"Borcun tamamı ({para_kisa(-h['bakiye'])})", lambda: tutar.set(sayi_yaz(-h["bakiye"]))).pack(side="left", padx=(0, 6))
            if a:
                for n in (1, 3, 6):
                    gri_dugme(hizli, f"{n} aylık", lambda n=n: tutar.set(sayi_yaz(a * n))).pack(side="left", padx=(0, 6))
            if not o:
                tutar.set(sayi_yaz(-h["bakiye"]) if h["bakiye"] < -0.004 else (sayi_yaz(a) if a else ""))

        dv.trace_add("write", guncelle)
        guncelle()

        def kaydet():
            try:
                t = sayi_al(tutar, "Tutar", ebeveyn=f)
            except ValueError:
                return
            tr = tarih_oku(tarih.get())
            if not t or not tr:
                return messagebox.showwarning("Eksik", "Tutarı ve tarihi (gün.ay.yıl, örn. 05.11.2026) yazın.", parent=f)
            d = daireler[adlar.index(dv.get())]
            sid = o.get("sakin_id", "") if o and o["daire_id"] == d["id"] else v.hesap(d["id"])["aktif_sakin_id"]
            geri = bool(iade and iade.get())
            k = v.yaz("odemeler", dict(o or {}, daire_id=d["id"], sakin_id=sid, tarih=tr, tutar=-t if geri else t,
                                       yontem=yontem.get(), aciklama=aciklama.get().strip()))
            f.destroy()
            self.ciz()
            if not o:
                self.odeme_sonrasi(k)
            else:
                self.durum("Ödeme düzeltildi.")

        def sil():
            if messagebox.askyesno("Sil", f"{para(abs(o['tutar']))} tutarındaki ödeme kaydı silinsin mi?", parent=f):
                v.sil("odemeler", o["id"])
                f.destroy()
                self.ciz()
                self.durum("Ödeme silindi.")

        dug = [("✔ Kaydet", kaydet, YESIL), ("Vazgeç", f.destroy, None)]
        if o:
            dug.insert(1, ("Bu ödemeyi sil", sil, KIRMIZI))
        f.dugmeler(*dug)
        f.ac()
        tutar.entry.focus_set()
        tutar.entry.select_range(0, "end")

    def odeme_sonrasi(self, o):
        v = self.v
        d, h = v.bul("daireler", o["daire_id"]), v.hesap(o["daire_id"])
        s = v.bul("sakinler", o.get("sakin_id")) if o.get("sakin_id") else None
        metin = (f"Merhaba{' ' + s['ad'] if s else ''},\n{v.ayar('apartman_adi')} Daire {d['no']} için {tarih_yaz(o['tarih'])} tarihli "
                 f"{para(o['tutar'])} ödemeniz alınmıştır. Teşekkür ederiz.\nGüncel durum: {toplam_durum_yazi(h['bakiye'])}\n\n"
                 f"{v.ayar('yonetici_ad', 'Apartman Yönetimi')}")
        f = Form(self, "Ödeme kaydedildi", 480)
        f.baslik(f"✅ {para(o['tutar'])} kaydedildi")
        f.bilgi(metin=f"Daire {d['no']} · {v.odeyen_adi(o.get('sakin_id'), d)}\nGüncel durum: {toplam_durum_yazi(h['bakiye'])}",
                renk=YESIL_YAZI if h["bakiye"] >= -0.004 else KIRMIZI_YAZI)
        f.dugmeler(("💬 Teşekkür mesajı", lambda: (f.destroy(), self.mesaj_penceresi("Teşekkür mesajı", metin, v.oturan_tel(d))), YESIL),
                   ("🧾 Makbuz (PDF)", lambda: self.pdf(lambda y: rapor_makbuz(v, o["id"], y), f"Makbuz Daire {d['no']} {o['tarih']}"), None),
                   ("Tamam", f.destroy, None))
        f.ac()

    # ------------------------------------------------------------ ek toplama
    def ek_formu(self, ek_id=None):
        v = self.v
        e = v.bul("ekler", ek_id) if ek_id else None
        aktif = v.aktif_daireler()
        if not aktif:
            return messagebox.showinfo("Daire yok", "Önce daire ekleyin.", parent=self)
        f = Form(self, "Ek para topla", 560)
        f.baslik("Ek para topla", "Asansör tamiri, boya, çatı gibi aidat dışı bir masraf için her daireden para isteyin. "
                                  "Tutar dairelerin hesabına o ayın borcu olarak yazılır.")
        baslik = f.giris("Ne için?", e["baslik"] if e else "")
        bl = [b for b in v.d["borclar"] if b.get("ek_id") == e["id"]] if e else []
        nasil = f.radyo("Tutarı nasıl yazacaksınız?", ["Daire başı", "Toplam"], "Daire başı" if not e else "Toplam")
        tutar = f.giris("Tutar (TL)", sayi_yaz(e["toplam"]) if e else "", sag=True)
        ay = f.secim("Hangi aya yazılsın?", [donem_adi(a) for a in ay_listesi(6, 3)], donem_adi(e["donem"] if e else self.donem))
        v_on = tk.StringVar()
        f.bilgi(v_on, kalin=False)

        def hesapla():
            return ek_dagit(v, [d["id"] for d in aktif], sayi_oku(tutar.get()), False, nasil.get() == "Daire başı")

        def onizle(*_):
            r = hesapla()
            v_on.set(f"{len(aktif)} daire × {para_kisa(r[1][0][1])}  =  toplam {para(r[0])}" if r else "Tutarı yazın.")

        tutar.trace_add("write", onizle)
        nasil.trace_add("write", onizle)
        onizle()

        def kaydet():
            r = hesapla()
            if not baslik.get().strip():
                return messagebox.showwarning("Eksik", "Ne için toplandığını yazın.", parent=f)
            if not r:
                return messagebox.showwarning("Eksik", "Tutarı yazın.", parent=f)
            aylar = ay_listesi(6, 3)
            donem = aylar[[donem_adi(x) for x in aylar].index(ay.get())]
            kayit = v.yaz("ekler", dict(e or {}, tarih=e["tarih"] if e else bugun(), donem=donem, baslik=baslik.get().strip(),
                                        aciklama=e.get("aciklama", "") if e else "", toplam=r[0], dagitim="esit",
                                        daireler=[i for i, _ in r[1]]), False)
            yeni = {i for i, _ in r[1]}
            for b in [b for b in v.d["borclar"] if b.get("ek_id") == kayit["id"] and b["daire_id"] not in yeni]:
                v.sil("borclar", b["id"], False)
            for i, t in r[1]:
                kimlik = f"ek-{kayit['id']}-{i}"
                eski = v.bul("borclar", kimlik)
                s = v.aktif_sakin(i)
                v.yaz("borclar", {"id": kimlik, "daire_id": i, "sakin_id": eski["sakin_id"] if eski else (s["id"] if s else ""), "donem": donem,
                                  "tur": "Ek toplama", "baslik": kayit["baslik"], "tutar": t, "ek_id": kayit["id"],
                                  "tarih": eski["tarih"] if eski else bugun()}, False)
            v.kaydet()
            f.destroy()
            self.donem = donem
            self.ciz()
            self.durum(f"“{kayit['baslik']}” dairelerin hesabına yazıldı.")

        def sil():
            if messagebox.askyesno("Sil", f"“{e['baslik']}” ek toplaması ve dairelere yazılan payları silinsin mi?\n"
                                          "(Daireler bunun için ödeme yaptıysa o para peşin ödeme olarak kalır.)", parent=f):
                for b in bl:
                    v.sil("borclar", b["id"], False)
                v.sil("ekler", e["id"])
                f.destroy()
                self.ciz()

        dug = [("Kaydet" if e else "Dairelere yaz", kaydet, MAVI), ("Vazgeç", f.destroy, None)]
        if e:
            dug.insert(1, ("Sil", sil, KIRMIZI))
        f.dugmeler(*dug)
        f.ac()

    def ekler_penceresi(self):
        v = self.v
        f = Form(self, "Ek toplamalar", 520)
        f.baslik("Ek toplamalar", "Düzeltmek ya da silmek için birine tıklayın.")
        for e in sorted(v.d["ekler"], key=lambda e: e["donem"], reverse=True)[:30]:
            tk.Button(f.govde, text=f"{donem_adi(e['donem'])}  ·  {e['baslik']}  ·  toplam {para_kisa(e['toplam'])}", anchor="w",
                      command=lambda i=e["id"]: (f.destroy(), self.ek_formu(i)), bg=ACIK_LACI, fg=YAZI, relief="flat", bd=0,
                      font=(self.fa, 10), padx=10, pady=6, cursor="hand2").grid(row=f.satir, column=0, columnspan=3, sticky="we", pady=2)
            f.satir += 1
        f.dugmeler(("Kapat", f.destroy, None))
        f.ac()

    # ------------------------------------------------------------ DAİRELER
    def _daireler_kur(self):
        p = self.sayfalar["daireler"]
        p.columnconfigure(0, weight=3, uniform="d")
        p.columnconfigure(1, weight=2, uniform="d")
        p.rowconfigure(0, weight=1)
        sol = self.kart(p)
        sol.grid(row=0, column=0, sticky="nsew", padx=(0, 10))
        tk.Label(sol, text="Daireler ve oturanlar", bg=KART, fg=LACI, font=(self.fa, 13, "bold")).pack(anchor="w", padx=14, pady=(10, 6))
        cer, self.t_daire = self.tablo(sol, [("no", "Daire", 58, "center"), ("oturan", "Oturan", 145, "w"), ("tip", "", 75, "w"),
                                             ("tel", "Telefon", 115, "w"), ("durum", "Durum", 150, "e")], 14)
        cer.pack(fill="both", expand=True, padx=14)
        self.t_daire.bind("<<TreeviewSelect>>", lambda _e: self.daire_detay_ciz())
        self.t_daire.bind("<Double-1>", lambda _e: self.daire_formu(self._secili(self.t_daire)))
        d = tk.Frame(sol, bg=KART)
        d.pack(fill="x", padx=14, pady=10)
        dugme(d, "✎ Düzenle", lambda: self.daire_formu(self._daire_gerekli()), MAVI).pack(side="left")
        gri_dugme(d, "⇄ Kiracı değişti", self.kiraci_degisti).pack(side="left", padx=6)
        gri_dugme(d, "＋ Daire ekle", lambda: self.daire_formu(None, yeni=True)).pack(side="left")
        gri_dugme(d, "Çıkar", self.daire_cikar).pack(side="right")

        sag = self.kart(p)
        sag.grid(row=0, column=1, sticky="nsew")
        self.v_detay = tk.StringVar(value="Soldan bir daire seçin")
        tk.Label(sag, textvariable=self.v_detay, bg=KART, fg=LACI, font=(self.fa, 13, "bold")).pack(anchor="w", padx=14, pady=(10, 0))
        self.l_detay_durum = tk.Label(sag, text="", bg=KART, font=(self.fa, 11, "bold"), anchor="w", justify="left", wraplength=360)
        self.l_detay_durum.pack(fill="x", padx=14, pady=(2, 6))
        cer, self.t_har = self.tablo(sag, [("tarih", "Tarih", 95, "w"), ("ne", "Ne", 160, "w"), ("tutar", "Tutar", 95, "e")], 12)
        cer.pack(fill="both", expand=True, padx=14)
        self.t_har.bind("<Double-1>", lambda _e: self.hareket_duzelt())
        d = tk.Frame(sag, bg=KART)
        d.pack(fill="x", padx=14, pady=10)
        dugme(d, "＋ Ödeme al", lambda: self.odeme_formu(self._secili(self.t_daire)), YESIL).pack(side="left")
        gri_dugme(d, "Ödemeyi düzelt", self.hareket_duzelt).pack(side="left", padx=6)
        gri_dugme(d, "📄 Döküm", lambda: self.daire_dokum(self._daire_gerekli())).pack(side="right")

    def _daire_gerekli(self):
        i = self._secili(self.t_daire)
        if not i:
            messagebox.showinfo("Daire seçin", "Önce listeden bir daire seçin.", parent=self)
        return i

    def daireler_ciz(self):
        v = self.v
        secili = self._secili(self.t_daire)
        self.t_daire.delete(*self.t_daire.get_children())
        for d in v.tum_daireler():
            h = v.hesap(d["id"])
            s = v.aktif_sakin(d["id"])
            tip = ("Çıkarıldı" if not d.get("aktif") else (s.get("tip", "Kiracı") if s else ("Boş" if not d.get("ev_sahibi_ad") else "Boş")))
            etiket = "soluk" if not d.get("aktif") else ("borc" if h["toplam"] < -0.004 else "alacak")
            self.t_daire.insert("", "end", iid=d["id"], tags=(etiket,),
                                values=(d["no"], v.oturan_adi(d), tip, v.oturan_tel(d), genel_kisa(h["toplam"])))
        if secili and self.t_daire.exists(secili):
            self.t_daire.selection_set(secili)
        self.daire_detay_ciz()

    def daire_detay_ciz(self):
        v = self.v
        self.t_har.delete(*self.t_har.get_children())
        i = self._secili(self.t_daire)
        if not i:
            self.v_detay.set("Soldan bir daire seçin")
            self.l_detay_durum.configure(text="")
            return
        d, h = v.bul("daireler", i), v.hesap(i)
        self.v_detay.set(f"Daire {d['no']} – {v.oturan_adi(d)}")
        if h["toplam"] < -0.004:
            self.l_detay_durum.configure(text=f"Borcu {para(-h['toplam'])}:  " + ", ".join(kisa_borc_listesi(h["tum_acik"])), fg=KIRMIZI_YAZI)
        elif h["toplam"] > 0.004:
            self.l_detay_durum.configure(text=f"Borcu yok · peşin ödemiş +{para(h['toplam'])}", fg=YESIL_YAZI)
        else:
            self.l_detay_durum.configure(text="Borcu yok ✔", fg=YESIL_YAZI)
        for n, x in enumerate(reversed(v.hareketler(i))):
            if "odeme" in x:
                iid = "o:" + x["odeme"]["id"]
                self.t_har.insert("", "end", iid=iid, tags=("alacak",), values=(tarih_yaz(x["tarih"]), "💰 " + x["ad"], "+" + para(x["tutar"])))
            else:
                self.t_har.insert("", "end", iid=f"b{n}", tags=("soluk",), values=(tarih_yaz(x["tarih"]), x["ad"], para(-x["tutar"])))

    def hareket_duzelt(self):
        s = self._secili(self.t_har)
        if not s or not s.startswith("o:"):
            return messagebox.showinfo("Ödeme seçin", "Sağdaki listeden bir ödemeyi (💰 ile başlayan satır) seçin.", parent=self)
        self.odeme_formu(odeme_id=s[2:])

    def daire_formu(self, daire_id, yeni=False):
        v = self.v
        if not daire_id and not yeni:
            return
        d = v.bul("daireler", daire_id) if daire_id else None
        s = v.aktif_sakin(daire_id) if d else None
        yeni_no = str(int(max([sayi_oku(x["no"]) or 0 for x in v.aktif_daireler()] + [0])) + 1)
        f = Form(self, f"Daire {d['no']}" if d else "Yeni daire", 540)
        f.baslik(f"Daire {d['no']} bilgileri" if d else "Yeni daire")
        no = f.giris("Daire numarası", d["no"] if d else yeni_no)
        tip = f.radyo("Kim oturuyor?", ["Kiracı", "Ev sahibi", "Boş"], (s.get("tip", "Kiracı") if s else ("Boş" if d else "Kiracı")))
        ad = f.giris("Oturanın adı soyadı", s["ad"] if s else "")
        tel = f.giris("Telefonu (WhatsApp)", s.get("tel", "") if s else "")
        sahip = f.giris("Ev sahibi adı (kiracı varsa)", d.get("ev_sahibi_ad", "") if d else "")
        sahip_tel = f.giris("Ev sahibi telefonu", d.get("ev_sahibi_tel", "") if d else "")
        oz = f.giris("Bu daireye özel aidat (TL)", "" if not d or d.get("ozel_aidat") is None else sayi_yaz(d["ozel_aidat"]), sag=True)
        if gider_modu(v):
            f.not_("Genelde boş bırakın. 0 yazarsanız bu daire aidattan muaf olur, giderler ona bölünmez.")
        else:
            f.not_(f"Genelde boş bırakın: herkes gibi {para_kisa(v.tarife_tutari(bu_donem()))} öder. "
                   "Bu daire farklı ödüyorsa yazın; 0 yazarsanız bu daireye aidat yazılmaz.")
        if d and s:
            f.not_("Başka biri taşındıysa burada adı değiştirmeyin; “Kiracı değişti” düğmesini kullanın ki eski kiracının hesabı karışmasın.")

        def kaydet():
            try:
                ozel = sayi_al(oz, "Özel aidat", bos_olabilir=True, ebeveyn=f)
            except ValueError:
                return
            if not no.get().strip():
                return messagebox.showwarning("Eksik", "Daire numarasını yazın.", parent=f)
            if tip.get() != "Boş" and not ad.get().strip():
                return messagebox.showwarning("Eksik", "Oturanın adını yazın (daire boşsa “Boş” seçin).", parent=f)
            k = dict(d or {"pay_orani": 1, "not": "", "kat": "", "aktif": True, "baslangic_donem": bu_donem()},
                     no=no.get().strip(), ev_sahibi_ad=sahip.get().strip(), ev_sahibi_tel=sahip_tel.get().strip(), ozel_aidat=ozel)
            if tip.get() == "Ev sahibi" and not k["ev_sahibi_ad"]:
                k["ev_sahibi_ad"], k["ev_sahibi_tel"] = ad.get().strip(), tel.get().strip()
            k = v.yaz("daireler", k, False)
            if tip.get() == "Boş":
                if s:
                    v.yaz("sakinler", dict(s, cikis=bugun()), False)
            elif s:
                v.yaz("sakinler", dict(s, ad=ad.get().strip(), tel=tel.get().strip(), tip=tip.get()), False)
            else:
                yid = v.yaz("sakinler", {"daire_id": k["id"], "tip": tip.get(), "ad": ad.get().strip(), "tel": tel.get().strip(),
                                         "giris": bugun(), "cikis": "", "not": ""}, False)["id"]
                # Daha önce kimseye ait olmayan borç ve ödemeler bu kişiye geçer (ilk kez oturan yazılıyorsa)
                if not any(x["daire_id"] == k["id"] for x in v.d["sakinler"] if x["id"] != yid):
                    for b in [b for b in v.d["borclar"] if b["daire_id"] == k["id"] and not b.get("sakin_id")]:
                        v.yaz("borclar", dict(b, sakin_id=yid), False)
                    for o in [o for o in v.d["odemeler"] if o["daire_id"] == k["id"] and not o.get("sakin_id")]:
                        v.yaz("odemeler", dict(o, sakin_id=yid), False)
            if d and d.get("ozel_aidat") != ozel:
                for b in [b for b in v.d["borclar"] if b["daire_id"] == d["id"] and b["tur"] == "Aidat" and b["donem"] >= bu_donem()]:
                    v.yaz("borclar", dict(b, tutar=v.aidat_tutari(b["donem"], k)), False)
            v.kaydet()
            f.destroy()
            self.otomatik()
            if self.t_daire.exists(k["id"]):
                self.t_daire.selection_set(k["id"])
            self.durum("Daire bilgileri kaydedildi.")

        f.dugmeler(("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None))
        f.ac()

    def kiraci_degisti(self):
        v, i = self.v, self._daire_gerekli()
        if not i:
            return
        d, eski = v.bul("daireler", i), v.aktif_sakin(i)
        f = Form(self, f"Daire {d['no']} – kiracı değişti", 540)
        f.baslik(f"Daire {d['no']} – yeni oturan")
        if eski:
            h = v.hesap(i)
            f.bilgi(metin=f"Çıkan: {eski['ad']} · {toplam_durum_yazi(h['bakiye'])}",
                    renk=KIRMIZI_YAZI if h["bakiye"] < -0.004 else YESIL_YAZI)
            f.not_("Çıkan kişinin borcu ya da peşin ödemesi kendi adına ayrı kalır; yeni gelen temiz bir hesapla başlar. "
                   "Taşınma ayından itibaren aidatlar yeni oturana yazılır.")
        tip = f.radyo("Yeni oturan", ["Kiracı", "Ev sahibi", "Daire boş kaldı"], "Kiracı")
        ad = f.giris("Adı soyadı")
        tel = f.giris("Telefonu (WhatsApp)")
        tarih = f.giris("Taşınma tarihi", tarih_yaz(bugun()))

        def kaydet():
            t = tarih_oku(tarih.get())
            if not t:
                return messagebox.showwarning("Tarih", "Tarihi gün.ay.yıl şeklinde yazın (örn. 01.11.2026).", parent=f)
            if tip.get() != "Daire boş kaldı" and not ad.get().strip():
                return messagebox.showwarning("Eksik", "Yeni oturanın adını yazın.", parent=f)
            if eski:
                v.yaz("sakinler", dict(eski, cikis=t), False)
            yid = ""
            if tip.get() != "Daire boş kaldı":
                yid = v.yaz("sakinler", {"daire_id": i, "tip": tip.get(), "ad": ad.get().strip(), "tel": tel.get().strip(),
                                         "giris": t, "cikis": "", "not": ""}, False)["id"]
            if eski:
                for b in [b for b in v.d["borclar"] if b["daire_id"] == i and b["tur"] == "Aidat" and b["donem"] >= t[:7]]:
                    v.yaz("borclar", dict(b, sakin_id=yid), False)
            v.kaydet()
            f.destroy()
            self.otomatik()
            self.durum("Yeni oturan kaydedildi.")

        f.dugmeler(("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None))
        f.ac()

    def daire_cikar(self):
        v, i = self.v, self._daire_gerekli()
        if not i:
            return
        d, h = v.bul("daireler", i), v.hesap(i)
        if not d.get("aktif"):
            if messagebox.askyesno("Daire", f"Daire {d['no']} yeniden listeye eklensin mi?", parent=self):
                v.yaz("daireler", dict(d, aktif=True, baslangic_donem=bu_donem()))
                self.otomatik()
            return
        if not any(o["daire_id"] == i for o in v.d["odemeler"]):
            if not messagebox.askyesno("Daire sil", f"Daire {d['no']} tamamen silinsin mi?\n\nBu daireden hiç ödeme alınmamış; "
                                       "daire ve ona yazılmış aidatlar silinir.", parent=self):
                return
            for s in [s for s in v.d["sakinler"] if s["daire_id"] == i]:
                v.sil("sakinler", s["id"], False)
            for b in [b for b in v.d["borclar"] if b["daire_id"] == i]:
                v.sil("borclar", b["id"], False)
            v.sil("daireler", i)
        else:
            if not messagebox.askyesno("Daire çıkar", f"Daire {d['no']} listeden çıkarılsın mı?\n\nGeçmiş kayıtları silinmez. "
                                       "Bundan sonra aidat yazılmaz." +
                                       (f"\n\nDikkat: {toplam_durum_yazi(h['toplam'])}." if abs(h["toplam"]) > 0.004 else ""), parent=self):
                return
            v.yaz("daireler", dict(d, aktif=False))
        self.otomatik()

    # ------------------------------------------------------------ GİDERLER
    def _giderler_kur(self):
        p = self.sayfalar["giderler"]
        kartlar = tk.Frame(p, bg=ARKA)
        kartlar.pack(fill="x")
        self.g = {}
        for n, (a, b, r) in enumerate((("harcanan", "bu ay harcanan", KIRMIZI_YAZI), ("gelen", "bu ay gelen", YESIL_YAZI),
                                       ("banka", "bankada", LACI), ("nakit", "elde (nakit)", LACI))):
            k, deger, alt = self.ozet_karti(kartlar, b, r)
            k.grid(row=0, column=n, sticky="nsew", padx=(0 if n == 0 else 10, 0))
            kartlar.columnconfigure(n, weight=1)
            self.g[a] = deger
        tek = self.kart(p, padx=14, pady=10)
        tek.pack(fill="x", pady=(12, 0))
        ust = tk.Frame(tek, bg=KART)
        ust.pack(fill="x")
        tk.Label(ust, text="🔁  Her ay tekrarlanan giderler", bg=KART, fg=LACI, font=(self.fa, 12, "bold")).pack(side="left")
        tk.Label(ust, text="Her ayın başında kendiliğinden eklenir. Değiştirmek için üstüne tıklayın.", bg=KART, fg=GRI,
                 font=(self.fa, 9)).pack(side="left", padx=12)
        self.f_duzenli = tk.Frame(tek, bg=KART)
        self.f_duzenli.pack(fill="x", pady=(8, 0))
        islem = tk.Frame(p, bg=ARKA)
        islem.pack(fill="x", pady=(12, 10))
        dugme(islem, "－  Ekstra Gider Ekle", self.gider_formu, KIRMIZI, True).pack(side="left")
        kutu = self.kart(p)
        kutu.pack(fill="both", expand=True)
        self.v_gider_baslik = tk.StringVar()
        tk.Label(kutu, textvariable=self.v_gider_baslik, bg=KART, fg=LACI, font=(self.fa, 13, "bold")).pack(anchor="w", padx=14, pady=(10, 6))
        cer, self.t_gider = self.tablo(kutu, [("tarih", "Tarih", 100, "w"), ("kat", "Ne için", 200, "w"), ("ac", "Açıklama", 300, "w"),
                                              ("nereden", "Nereden", 90, "center"), ("tutar", "Tutar", 130, "e")], 12)
        cer.pack(fill="both", expand=True, padx=14)
        self.t_gider.bind("<Double-1>", lambda _e: self._secili(self.t_gider) and self.gider_formu(self._secili(self.t_gider)))
        alt = tk.Frame(kutu, bg=KART)
        alt.pack(fill="x", padx=14, pady=10)
        gri_dugme(alt, "Seçili gideri düzelt / sil", lambda: self.gider_formu(self._secili(self.t_gider)) if self._secili(self.t_gider)
                  else messagebox.showinfo("Gider seçin", "Önce listeden bir gider seçin.", parent=self)).pack(side="left")
        self.v_gider_top = tk.StringVar()
        tk.Label(alt, textvariable=self.v_gider_top, bg=KART, fg=KIRMIZI_YAZI, font=(self.fa, 12, "bold")).pack(side="right")

    def giderler_ciz(self):
        v, m = self.v, self.donem
        o = v.donem_ozeti(m)
        k = v.kasa()
        self.g["harcanan"].set(para_kisa(o["harcanan"]))
        self.g["gelen"].set(para_kisa(o["toplanan"]))
        self.g["banka"].set(para_kisa(k["banka"]))
        self.g["nakit"].set(para_kisa(k["nakit"]))
        self.v_gider_baslik.set(f"{donem_adi(m)} harcamaları")
        self.t_gider.delete(*self.t_gider.get_children())
        for g in sorted(o["giderler"], key=lambda g: g["tarih"], reverse=True):
            self.t_gider.insert("", "end", iid=g["id"], values=(tarih_yaz(g["tarih"]), ("🔁 " if g.get("duzenli_id") else "") + g["kategori"],
                                                                g.get("aciklama", ""), g["odeme"], para(g["tutar"])))
        for w in self.f_duzenli.winfo_children():
            w.destroy()
        for z in sorted(v.d["duzenliler"], key=lambda z: z["kategori"]):
            if not z.get("aktif", True):
                continue
            tk.Button(self.f_duzenli, text=f"{z['kategori']}  ·  {para_kisa(z['tutar'])}  ✎", command=lambda i=z["id"]: self.duzenli_formu(i),
                      bg=ACIK_LACI, fg=YAZI, relief="flat", bd=0, highlightthickness=0, font=(self.fa, 11), padx=12, pady=6,
                      cursor="hand2", activebackground="#dde5ef").pack(side="left", padx=(0, 8))
        gri_dugme(self.f_duzenli, "＋ Tekrarlanan gider ekle", self.duzenli_formu).pack(side="left")
        self.v_gider_top.set(f"Toplam: {para(o['harcanan'])}" if o["giderler"] else "Bu ay harcama yok")

    def duzenli_formu(self, zid=None):
        v = self.v
        z = v.bul("duzenliler", zid) if zid else None
        kategoriler = [k["ad"] for k in v.d["kategoriler"]]
        f = Form(self, "Her ay tekrarlanan gider", 520)
        f.baslik("🔁 Her ay tekrarlanan gider", "Temizlikçi, asansör bakımı gibi her ay aynı olan giderler. "
                                               "Bir kere yazın, her ayın başında kendiliğinden giderlere eklenir.")
        kat = f.secim("Ne için?", kategoriler, z["kategori"] if z else "", serbest=True)
        tutar = f.giris("Aylık tutar (TL)", sayi_yaz(z["tutar"]) if z else "", sag=True)
        odeme = f.radyo("Nereden ödeniyor?", ["Banka", "Nakit"], z.get("odeme", "Nakit") if z else "Nakit")
        gun = f.giris("Her ayın kaçında?", str(z.get("gun", 1)) if z else "1", sag=True)
        aylar = ay_listesi(12, 3)
        ay = f.secim("Hangi aydan başlasın?", [donem_adi(a) for a in aylar], donem_adi(z.get("baslangic") or bu_donem()) if z else donem_adi(bu_donem()))
        if z:
            f.not_("Tutarı değiştirirseniz bu ayın ve sonraki ayların gideri yeni tutarla güncellenir; geçmiş aylar değişmez.")
        else:
            f.not_("Başladığı ayda aynı gideri zaten elle girdiyseniz ikinci kez eklenmez.")

        def kaydet():
            try:
                t = sayi_al(tutar, "Tutar", ebeveyn=f)
                gn = int(sayi_al(gun, "Gün", ebeveyn=f) or 1)
            except ValueError:
                return
            if not t or not kat.get().strip():
                return messagebox.showwarning("Eksik", "Ne için ve tutarı yazın.", parent=f)
            bas = aylar[[donem_adi(x) for x in aylar].index(ay.get())]
            k = v.yaz("duzenliler", dict(z or {}, kategori=kat.get().strip(), aciklama=z.get("aciklama", "") if z else "", tutar=t,
                                         gun=min(28, max(1, gn)), odeme=odeme.get(), aktif=True, baslangic=bas), False)
            if kat.get().strip() not in kategoriler:
                v.yaz("kategoriler", {"ad": kat.get().strip()}, False)
            if z:
                for g in v.d["giderler"]:
                    if g.get("duzenli_id") == k["id"] and g["tarih"][:7] >= bu_donem():
                        v.yaz("giderler", dict(g, tutar=t, kategori=k["kategori"], odeme=k["odeme"]), False)
            v.kaydet()
            f.destroy()
            self.otomatik()
            self.durum(f"“{k['kategori']}” her ay {para_kisa(t)} olarak eklenecek.")

        def sil():
            if messagebox.askyesno("Kaldır", f"“{z['kategori']}” bundan sonra her ay eklenmesin mi?\n"
                                             "Daha önce eklenmiş aylar silinmez (isterseniz gider listesinden tek tek silebilirsiniz).", parent=f):
                v.yaz("duzenliler", dict(z, aktif=False))
                f.destroy()
                self.otomatik()

        dug = [("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None)]
        if z:
            dug.insert(1, ("Artık eklenmesin", sil, KIRMIZI))
        f.dugmeler(*dug)
        f.ac()

    def gider_formu(self, gider_id=None):
        v = self.v
        g = v.bul("giderler", gider_id) if gider_id else None
        kategoriler = [k["ad"] for k in v.d["kategoriler"]]
        if g and g["kategori"] not in kategoriler:
            kategoriler.append(g["kategori"])
        f = Form(self, "Gideri düzelt" if g else "Gider ekle")
        f.baslik("Gideri düzelt" if g else "🧾 Gider ekle")
        kat = f.secim("Ne için?", kategoriler, g["kategori"] if g else (kategoriler[0] if kategoriler else ""), serbest=True)
        f.not_("Listede yoksa kutuya kendiniz yazabilirsiniz.")
        tutar = f.giris("Ne kadar? (TL)", sayi_yaz(g["tutar"]) if g else "", sag=True)
        odeme = f.radyo("Nereden ödendi?", ["Banka", "Nakit"], g["odeme"] if g else "Nakit")
        tarih = f.giris("Tarih", tarih_yaz(g["tarih"] if g else (bugun() if self.donem == bu_donem() else self.donem + "-01")))
        ac = f.giris("Açıklama (isteğe bağlı)", g.get("aciklama", "") if g else "")

        def kaydet():
            try:
                t = sayi_al(tutar, "Tutar", ebeveyn=f)
            except ValueError:
                return
            tr = tarih_oku(tarih.get())
            if not t or not tr or not kat.get().strip():
                return messagebox.showwarning("Eksik", "Ne için, tutar ve tarihi (gün.ay.yıl) yazın.", parent=f)
            k = dict(g or {}, kategori=kat.get().strip(), aciklama=ac.get().strip(), tutar=t, odeme=odeme.get(), tarih=tr)
            if kat.get().strip() not in [x["ad"] for x in v.d["kategoriler"]]:
                v.yaz("kategoriler", {"ad": kat.get().strip()}, False)
            v.yaz("giderler", k)
            f.destroy()
            self.donem = tr[:7]
            self.otomatik()
            self.durum("Gider kaydedildi.")

        def sil():
            if messagebox.askyesno("Sil", "Bu gider silinsin mi?", parent=f):
                v.sil("giderler", g["id"])
                f.destroy()
                self.otomatik()
                self.durum("Gider silindi.")

        dug = [("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None)]
        if g:
            dug.insert(1, ("Gideri sil", sil, KIRMIZI))
        f.dugmeler(*dug)
        f.ac()
        tutar.entry.focus_set()

    # ------------------------------------------------------------ RAPORLAR
    def _raporlar_kur(self):
        p = self.sayfalar["raporlar"]
        self.isim_goster = tk.BooleanVar(value=True)
        ust = self.kart(p, padx=16, pady=10)
        ust.pack(fill="x")
        tk.Checkbutton(ust, text="Oturanların adları raporlarda yazılsın", variable=self.isim_goster, bg=KART, activebackground=KART,
                       font=(self.fa, 11, "bold"), fg=YAZI).pack(anchor="w")
        tk.Label(ust, text="Raporu apartman panosuna asacak ya da gruba atacaksanız işareti kaldırın; o zaman sadece daire numaraları görünür.",
                 bg=KART, fg=GRI, font=(self.fa, 9)).pack(anchor="w")

        izgara = tk.Frame(p, bg=ARKA)
        izgara.pack(fill="both", expand=True, pady=12)
        for c in range(2):
            izgara.columnconfigure(c, weight=1, uniform="r")
        for r in range(2):
            izgara.rowconfigure(r, weight=1, uniform="r")
        self.r_sec = {}

        def kart(sira, sutun, simge, baslik, aciklama, secenek, komut, renk):
            k = self.kart(izgara, padx=18, pady=14)
            k.grid(row=sira, column=sutun, sticky="nsew", padx=(0 if sutun == 0 else 6, 6 if sutun == 0 else 0), pady=(0 if sira == 0 else 6, 6 if sira == 0 else 0))
            tk.Label(k, text=f"{simge}  {baslik}", bg=KART, fg=renk, font=(self.fa, 14, "bold"), anchor="w").pack(fill="x")
            tk.Label(k, text=aciklama, bg=KART, fg=YAZI, font=(self.fa, 10), anchor="w", justify="left", wraplength=430).pack(fill="x", pady=(4, 10))
            alt = tk.Frame(k, bg=KART)
            alt.pack(fill="x", side="bottom")
            if secenek:
                v = tk.StringVar()
                c = ttk.Combobox(alt, textvariable=v, state="readonly", font=(self.fa, 11), width=22)
                c.pack(side="left", padx=(0, 10))
                self.r_sec[secenek] = (v, c)
            dugme(alt, "PDF oluştur", komut, renk).pack(side="left")

        kart(0, 0, "📅", "Aylık Rapor", "Seçtiğiniz ayda kim ödedi, kim ödemedi (yeşil / kırmızı), o ay ne harcandı ve kasada ne kaldı. "
             "Her ay sonunda paylaşmak için en uygun rapor.", "ay", self.r_aylik, MAVI)
        kart(0, 1, "🗓", "Yıllık Ödeme Çizelgesi", "Bütün daireler ve 12 ay tek sayfada: her ay için ✔ ödedi / ✘ ödemedi. "
             "Arkasında yılın gelir-gider özeti.", "yil", self.r_yillik, LACI)
        kart(1, 0, "⚠", "Borçlu Listesi", "Sadece borcu olan daireler, hangi ayları ödemedikleri ve toplam borçları. "
             "Hatırlatma için kullanın.", None, self.r_borclu, KIRMIZI)
        kart(1, 1, "🧾", "Daire Hesap Dökümü", "Tek bir dairenin bütün aidatları ve ödemeleri, tarih tarih. "
             "“Ben ödemiştim” tartışmaları için.", "daire", self.r_dokum, "#5a4a8a")

        alt = tk.Frame(p, bg=ARKA)
        alt.pack(fill="x")
        tk.Label(alt, text="PDF'ler şu klasöre kaydedilir:  Belgeler › Apartman Yonetimi", bg=ARKA, fg=GRI, font=(self.fa, 10)).pack(side="left")
        gri_dugme(alt, "📂 Klasörü aç", lambda: dosya_ac(pdf_klasoru())).pack(side="left", padx=10)

    def raporlar_ciz(self):
        v = self.v
        aylar = ay_listesi(24, 0)[::-1]
        self._r_aylar = aylar
        va, ca = self.r_sec["ay"]
        ca.configure(values=[donem_adi(a) for a in aylar])
        if va.get() not in ca["values"]:
            va.set(donem_adi(self.donem if self.donem in aylar else bu_donem()))
        yillar = sorted({b["donem"][:4] for b in v.d["borclar"]} | {bu_donem()[:4]}, reverse=True)
        vy, cy = self.r_sec["yil"]
        cy.configure(values=yillar)
        if vy.get() not in yillar:
            vy.set(yillar[0])
        self._r_daireler = v.tum_daireler()
        vd, cd = self.r_sec["daire"]
        cd.configure(values=[f"Daire {d['no']} – {v.oturan_adi(d)}" for d in self._r_daireler])
        if vd.get() not in cd["values"] and self._r_daireler:
            vd.set(cd["values"][0])

    def r_aylik(self):
        va, ca = self.r_sec["ay"]
        m = self._r_aylar[list(ca["values"]).index(va.get())]
        self.pdf(lambda y: rapor_aylik(self.v, m, y, self.isim_goster.get()), f"{donem_adi(m)} Aidat Raporu")

    def r_yillik(self):
        y_ = self.r_sec["yil"][0].get()
        self.pdf(lambda y: rapor_yillik(self.v, y_, y, self.isim_goster.get()), f"{y_} Yillik Aidat Cizelgesi")

    def r_borclu(self):
        self.pdf(lambda y: rapor_borclular(self.v, y, self.isim_goster.get()), f"Borclu Listesi {bugun()}")

    def r_dokum(self):
        vd, cd = self.r_sec["daire"]
        if not self._r_daireler or vd.get() not in cd["values"]:
            return
        d = self._r_daireler[list(cd["values"]).index(vd.get())]
        self.daire_dokum(d["id"])

    def pdf(self, uret, ad):
        if not PDF_VAR:
            return messagebox.showerror("PDF", "PDF kütüphanesi bulunamadı.", parent=self)
        yol = os.path.join(pdf_klasoru(), guvenli_ad(f"{self.v.ayar('apartman_adi', 'Apartman')} - {ad}") + ".pdf")
        try:
            uret(yol)
        except PermissionError:
            return messagebox.showerror("PDF", "PDF kaydedilemedi. Aynı PDF şu an açıksa kapatıp tekrar deneyin.", parent=self)
        except Exception as hata:
            return messagebox.showerror("PDF oluşturulamadı", str(hata), parent=self)
        self.durum(f"PDF hazır: {os.path.basename(yol)}")
        dosya_ac(yol)

    # ------------------------------------------------------------ AYARLAR
    def _ayarlar_kur(self):
        p = self.sayfalar["ayarlar"]
        p.columnconfigure(0, weight=1)
        p.columnconfigure(1, weight=1)
        sol = self.kart(p, padx=18, pady=14)
        sol.grid(row=0, column=0, rowspan=2, sticky="nsew", padx=(0, 10))
        sol.columnconfigure(1, weight=1)
        tk.Label(sol, text="Apartman bilgileri", bg=KART, fg=LACI, font=(self.fa, 13, "bold")).grid(row=0, column=0, columnspan=2, sticky="w", pady=(0, 4))
        tk.Label(sol, text="Bu bilgiler PDF raporlarının üstünde ve altında görünür.", bg=KART, fg=GRI, font=(self.fa, 9)).grid(
            row=1, column=0, columnspan=2, sticky="w", pady=(0, 8))
        self.ay = {}
        for n, (a, e) in enumerate((("apartman_adi", "Apartman adı"), ("adres", "Adres"), ("yonetici_ad", "Yönetici adı soyadı"),
                                    ("yonetici_tel", "Yönetici telefonu"), ("iban", "Aidat IBAN"), ("iban_ad", "IBAN hesap sahibi"),
                                    ("acilis_banka", "Başlangıçta bankadaki para"), ("acilis_nakit", "Başlangıçta eldeki para")), start=2):
            tk.Label(sol, text=e, bg=KART, fg=YAZI).grid(row=n, column=0, sticky="w", pady=4, padx=(0, 12))
            self.ay[a] = tk.StringVar()
            ttk.Entry(sol, textvariable=self.ay[a], font=(self.fa, 11)).grid(row=n, column=1, sticky="we", pady=4)
        tk.Label(sol, text="“Başlangıçta … para”: programı kullanmaya başladığınızda kasada para varsa yazın, yoksa 0 bırakın.",
                 bg=KART, fg=GRI, font=(self.fa, 9), wraplength=420, justify="left").grid(row=10, column=0, columnspan=2, sticky="w", pady=(4, 0))
        dugme(sol, "💾 Kaydet", self.ayar_kaydet, MAVI).grid(row=11, column=0, sticky="w", pady=(12, 0))

        sag = self.kart(p, padx=18, pady=14)
        sag.grid(row=0, column=1, sticky="nsew")
        tk.Label(sag, text="Aidat", bg=KART, fg=LACI, font=(self.fa, 13, "bold")).pack(anchor="w")
        self.v_aidat = tk.StringVar()
        tk.Label(sag, textvariable=self.v_aidat, bg=KART, fg=YAZI, font=(self.fa, 16, "bold")).pack(anchor="w", pady=(4, 8))
        dugme(sag, "Aidat yöntemini değiştir", self.yontem_formu, MAVI).pack(anchor="w")

        alt = self.kart(p, padx=18, pady=14)
        alt.grid(row=1, column=1, sticky="nsew", pady=(10, 0))
        tk.Label(alt, text="Şifre ve veriler", bg=KART, fg=LACI, font=(self.fa, 13, "bold")).pack(anchor="w")
        gri_dugme(alt, "🔑 Şifreyi değiştir", self.sifre_degistir).pack(anchor="w", pady=(6, 10))
        self.v_klasor = tk.StringVar()
        tk.Label(alt, textvariable=self.v_klasor, bg=KART, fg=YAZI, wraplength=430, justify="left").pack(anchor="w")
        d = tk.Frame(alt, bg=KART)
        d.pack(anchor="w", pady=6)
        gri_dugme(d, "📁 Google Drive klasörü seç", self.klasor_sec).pack(side="left")
        gri_dugme(d, "💻 Bu bilgisayara dön", self.yerele_don).pack(side="left", padx=6)
        tk.Label(alt, text="İki bilgisayardan kullanmak için: iki bilgisayarda da Google Drive uygulamasını aynı hesapla açın, sonra burada "
                 "Drive'daki aynı klasörü seçin.", bg=KART, fg=GRI, font=(self.fa, 9), wraplength=430, justify="left").pack(anchor="w")

    def ayarlari_doldur(self):
        v = self.v
        for a, x in self.ay.items():
            deger = v.ayar(a, "")
            x.set(sayi_yaz(sayi_oku(deger) or 0) if a.startswith("acilis") else str(deger))
        if gider_modu(v):
            self.v_aidat.set("Her ay o ayın giderleri bölünür\n(" + ("bütün dairelere, boşların payı ev sahibinde)" if bolusum_hepsi(v)
                                                                    else "sadece dolu dairelere)"))
        else:
            self.v_aidat.set(f"Sabit: her daire ayda {para_kisa(v.tarife_tutari(bu_donem()))}")
        ortak = bool(self.yerel.get("klasor"))
        self.v_klasor.set(("Veriler ortak klasörde: " if ortak else "Veriler bu bilgisayarda: ") + v.klasor)

    def ayar_kaydet(self):
        v = self.v
        b, n = sayi_oku(self.ay["acilis_banka"].get()), sayi_oku(self.ay["acilis_nakit"].get())
        if b is None and self.ay["acilis_banka"].get().strip() or n is None and self.ay["acilis_nakit"].get().strip():
            return messagebox.showwarning("Hatalı giriş", "Başlangıç parası sayı olmalı.", parent=self)
        if not self.ay["apartman_adi"].get().strip():
            return messagebox.showwarning("Eksik", "Apartman adını yazın.", parent=self)
        yeni = {a: x.get().strip() for a, x in self.ay.items()}
        yeni.update(acilis_banka=b or 0, acilis_nakit=n or 0)
        v.ayarlari_yaz(yeni)
        self.ciz()
        self.durum("Ayarlar kaydedildi.")

    def tarife_formu(self):
        v = self.v
        f = Form(self, "Aidatı değiştir")
        f.baslik("Aidatı değiştir", f"Şu anki aidat: {para_kisa(v.tarife_tutari(bu_donem()))}")
        tutar = f.giris("Yeni aylık aidat (TL)", "", sag=True)
        aylar = ay_listesi(12, 12)
        ay = f.secim("Hangi aydan itibaren?", [donem_adi(a) for a in aylar], donem_adi(donem_kaydir(bu_donem(), 1)))
        f.not_("Seçtiğiniz aydan önceki aylar değişmez.")

        def kaydet():
            try:
                t = sayi_al(tutar, "Tutar", ebeveyn=f)
            except ValueError:
                return
            if t is None:
                return
            donem = aylar[[donem_adi(x) for x in aylar].index(ay.get())]
            ayni = next((x for x in v.d["tarifeler"] if x["baslangic_donem"] == donem), None)
            v.yaz("tarifeler", dict(ayni or {}, baslangic_donem=donem, tutar=t, aciklama=""), False)
            sonra = sorted(x["baslangic_donem"] for x in v.d["tarifeler"] if x["baslangic_donem"] > donem)
            for b in v.d["borclar"]:
                if b["tur"] == "Aidat" and b["donem"] >= donem and (not sonra or b["donem"] < sonra[0]):
                    d = v.bul("daireler", b["daire_id"])
                    if d and d.get("ozel_aidat") is None:
                        v.yaz("borclar", dict(b, tutar=t), False)
            v.kaydet()
            f.destroy()
            self.otomatik()
            self.durum(f"Aidat {donem_adi(donem)} ayından itibaren {para_kisa(t)} oldu.")

        f.dugmeler(("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None))
        f.ac()

    def sifre_degistir(self):
        f = Form(self, "Şifreyi değiştir")
        f.baslik("Şifreyi değiştir")
        s1 = f.giris("Şu anki şifre", show="•")
        s2 = f.giris("Yeni şifre", show="•")
        s3 = f.giris("Yeni şifre (tekrar)", show="•")

        def kaydet():
            if not self.v.sifre_dogru(s1.get()):
                return messagebox.showerror("Şifre", "Şu anki şifre yanlış.", parent=f)
            if len(s2.get()) < 4 or s2.get() != s3.get():
                return messagebox.showerror("Şifre", "Yeni şifreler aynı değil ya da çok kısa (en az 4 karakter).", parent=f)
            self.v.sifre_yaz(s2.get())
            f.destroy()
            self.durum("Şifre değiştirildi.")

        f.dugmeler(("Kaydet", kaydet, MAVI), ("Vazgeç", f.destroy, None))
        f.ac()

    def _klasore_gec(self, hedef, ortak):
        eski = self.v
        eski.kaydet()
        vardi = os.path.exists(os.path.join(hedef, "apartman.json"))
        yeni = Veri(hedef)
        if vardi and ortak:
            yeni.d = yeni._tamamla(birlestir(yeni.d, eski.d))
            mesaj = "Bu klasörde zaten veri vardı; iki taraftaki kayıtlar birleştirildi."
        else:
            yeni.d = json.loads(json.dumps(eski.d))
            mesaj = "Veriler yeni klasöre kopyalandı."
        kaynak_fis = os.path.join(eski.klasor, "fisler")
        if os.path.isdir(kaynak_fis):
            os.makedirs(os.path.join(hedef, "fisler"), exist_ok=True)
            for ad in os.listdir(kaynak_fis):
                h = os.path.join(hedef, "fisler", ad)
                if not os.path.exists(h):
                    shutil.copyfile(os.path.join(kaynak_fis, ad), h)
        yeni.kaydet()
        self.yerel["klasor"] = hedef if ortak else None
        yerel_ayar_yaz(self.yerel)
        self.v = yeni
        self.otomatik()
        messagebox.showinfo("Veri klasörü", mesaj, parent=self)

    def klasor_sec(self):
        s = filedialog.askdirectory(parent=self, title="Google Drive'daki klasörü seçin (örn. Drive'ım)")
        if not s:
            return
        hedef = s if (os.path.basename(os.path.normpath(s)).lower() == "apartmanyonetimi" or os.path.exists(os.path.join(s, "apartman.json"))) \
            else os.path.join(s, "ApartmanYonetimi")
        hedef = os.path.normpath(hedef)
        if os.path.normcase(hedef) == os.path.normcase(self.v.klasor):
            return messagebox.showinfo("Veri klasörü", "Bu klasör zaten kullanılıyor.", parent=self)
        try:
            self._klasore_gec(hedef, True)
        except Exception as hata:
            messagebox.showerror("Veri klasörü", f"Klasör kullanılamadı:\n{hata}", parent=self)

    def yerele_don(self):
        if not self.yerel.get("klasor"):
            return messagebox.showinfo("Veri klasörü", "Zaten bu bilgisayarın kendi klasörü kullanılıyor.", parent=self)
        if messagebox.askyesno("Veri klasörü", "Bu bilgisayar ortak klasörü bırakıp kendi klasörünü kullansın mı?\n"
                               "Ortak klasördeki güncel veriler bu bilgisayara kopyalanır.", parent=self):
            self._klasore_gec(yerel_klasor(), False)


if __name__ == "__main__":
    uyg = Uygulama()
    try:
        if uyg.winfo_exists():
            uyg.mainloop()
    except tk.TclError:
        pass
