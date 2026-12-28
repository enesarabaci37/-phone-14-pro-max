VERSION 5.00
Begin {C62A69F0-16DC-11CE-9E98-00AA00574A4F} frmDizme 
   Caption         =   "Atölye Araçları"
   ClientHeight    =   9600
   ClientLeft      =   45
   ClientTop       =   390
   ClientWidth     =   12900
   StartUpPosition =   1  'CenterOwner
End
Attribute VB_Name = "frmDizme"
Attribute VB_GlobalNameSpace = False
Attribute VB_Creatable = False
Attribute VB_PredeclaredId = True
Attribute VB_Exposed = False
Option Explicit

'=====================================================================
'  ATÖLYE ARAÇLARI - OTOMATİK DİZME (NESTING)
'  Seçili nesneleri malzeme (plaka) ölçüsüne en az fire ile dizer.
'  Tüm hesaplar milimetre ile yapılır, ekranda seçilen birim gösterilir.
'=====================================================================

Private Const EPS As Double = 0.0001
Private Const UYG As String = "AtolyeAraclari"
Private Const MAKS_ONIZLEME As Long = 1500
Private Const ARAMA_SAYISI As Long = 40
Private Const VARSAYILAN_AD As String = "Varsayılan"
Private Const VARSAYILAN_AYAR As String = "birim=1;gen=1000;yuk=700;kenar=5;bosluk=3;adet=1;dondur=1;kalite=1;baslangic=0;kontur=1;sayfa=0;cerceve=1;etiket=1;grupla=0;sayfaboyut=0;plakayer=0;plakaara=50;canli=1;rulo=1;kopya=0"
Private Const FONT_NORMAL As String = "Segoe UI"
Private Const FONT_INCE As String = "Segoe UI Semilight"
Private Const FONT_KALIN As String = "Segoe UI Semibold"

' --- MaxRects boş alan listeleri
Private fx() As Double, fy() As Double, fw() As Double, fh() As Double
Private fc As Long
Private tx() As Double, ty() As Double, tw() As Double, th() As Double
Private tc As Long

' --- Son hesap sonucu
Private hesapOK As Boolean
Private hesapMesaj As String
Private adim As String
Private secS() As Object
Private nItem As Long
Private iSrc() As Long, iKop() As Long
Private iW() As Double, iH() As Double
Private rS() As Long, rX() As Double, rY() As Double, rR() As Boolean
Private rSheets As Long
Private ortaKay() As Double
Private ustY() As Double
Private pRulo As Boolean
Private pMatW As Double, pMatH As Double, pKenar As Double, pGap As Double
Private pSW As Double, pSH As Double, pBasla As Long, pKontur As Boolean
Private gosterPlaka As Long

' --- Durum
Private olaylar As Collection
Private birimEtiketleri As Collection
Private yukleniyor As Boolean
Private birimCarpan As Double
Private birimIdx As Long
Private konumTamam As Boolean
Private kutuDeger(1 To 4) As MSForms.Label

' --- Renkler
Private rAna As Long, rYazi As Long, rAciklama As Long, rCizgi As Long

' --- Kontroller
Private mp As MSForms.MultiPage
Private frOn As MSForms.Frame
Private lblPlaka As MSForms.Label
Private lblBilgi As MSForms.Label
Private WithEvents btnOnceki As MSForms.CommandButton
Private WithEvents btnSonraki As MSForms.CommandButton
Private WithEvents btnOnizle As MSForms.CommandButton
Private WithEvents btnUygula As MSForms.CommandButton
Private WithEvents btnTamam As MSForms.CommandButton
Private WithEvents btnIptal As MSForms.CommandButton
Private WithEvents btnTakas As MSForms.CommandButton
Private WithEvents cmbOnAyar As MSForms.ComboBox
Private WithEvents btnKaydet As MSForms.CommandButton
Private WithEvents btnSil As MSForms.CommandButton
Private WithEvents btnMm As MSForms.CommandButton
Private WithEvents btnCm As MSForms.CommandButton
Private WithEvents btnM As MSForms.CommandButton

Private txtGen As MSForms.TextBox, txtYuk As MSForms.TextBox, txtKenar As MSForms.TextBox
Private txtBosluk As MSForms.TextBox, txtAdet As MSForms.TextBox, txtPlakaAra As MSForms.TextBox
Private chkSayfa As MSForms.CheckBox, chkKontur As MSForms.CheckBox
Private chkCerceve As MSForms.CheckBox, chkEtiket As MSForms.CheckBox, chkGrupla As MSForms.CheckBox
Private chkSayfaBoyut As MSForms.CheckBox, chkCanli As MSForms.CheckBox
Private chkRulo As MSForms.CheckBox, chkKopya As MSForms.CheckBox
Private cmbDondur As MSForms.ComboBox, cmbKalite As MSForms.ComboBox, cmbBasla As MSForms.ComboBox
Private cmbPlakaYer As MSForms.ComboBox

'=====================================================================
'  PENCERE OLUŞTURMA
'=====================================================================
Private Sub UserForm_Initialize()
    Dim pg As Object, lb As MSForms.Label

    yukleniyor = True
    Set olaylar = New Collection
    Set birimEtiketleri = New Collection
    birimCarpan = 1
    birimIdx = 0
    rAna = RGB(20, 169, 154)
    rYazi = RGB(45, 45, 48)
    rAciklama = RGB(130, 130, 130)
    rCizgi = RGB(222, 222, 222)

    Me.Caption = "Atölye Araçları"
    Me.Width = 768
    Me.Height = 600
    Me.BackColor = RGB(247, 247, 247)
    Me.Font.Name = FONT_NORMAL
    Me.Font.Size = 9

    ' ---------- Başlık bandı ----------
    Set lb = Etiket(Me, "", 0, 0, 780, 58)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = RGB(255, 255, 255)
    LogoEkle
    Set lb = Etiket(Me, "Otomatik Dizme", 60, 6, 320, 28)
    YaziStili lb, FONT_KALIN, 16, rYazi
    Set lb = Etiket(Me, "Seçili nesneleri malzemeye en az fire ile yerleştirir", 61, 33, 380, 16)
    YaziStili lb, FONT_INCE, 9, rAciklama

    Set lb = Etiket(Me, "Ölçü birimi", 548, 22, 62, 14)
    YaziStili lb, FONT_INCE, 9, rAciklama
    lb.TextAlign = fmTextAlignRight
    Set btnMm = BirimDugmesi("mm", 616)
    Set btnCm = BirimDugmesi("cm", 660)
    Set btnM = BirimDugmesi("m", 704)

    Set lb = Etiket(Me, "", 0, 58, 780, 2)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = rAna

    ' ---------- Önizleme ----------
    Set frOn = Me.Controls.Add("Forms.Frame.1")
    With frOn
        .Left = 12: .Top = 70: .Width = 400: .Height = 394
        .Caption = ""
        .BackColor = RGB(236, 238, 240)
        .SpecialEffect = fmSpecialEffectFlat
        .BorderStyle = fmBorderStyleSingle
        .BorderColor = rCizgi
    End With

    Set btnOnceki = Dugme(Me, ChrW(&H2039), 12, 470, 26, 22, "Önceki plaka")
    Set lblPlaka = Etiket(Me, "", 42, 473, 100, 16)
    YaziStili lblPlaka, FONT_KALIN, 9, rYazi
    lblPlaka.TextAlign = fmTextAlignCenter
    Set btnSonraki = Dugme(Me, ChrW(&H203A), 146, 470, 26, 22, "Sonraki plaka")
    btnOnceki.Font.Size = 13
    btnSonraki.Font.Size = 13

    RenkKutusu 190, RGB(178, 226, 220), RGB(20, 150, 135)
    Set lb = Etiket(Me, "Normal", 204, 473, 44, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama
    RenkKutusu 252, RGB(214, 232, 160), RGB(120, 150, 30)
    Set lb = Etiket(Me, "Döndürülmüş", 266, 473, 70, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama
    RenkKutusu 340, RGB(255, 255, 255), RGB(220, 40, 40)
    Set lb = Etiket(Me, "Plaka", 354, 473, 50, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama

    ' ---------- Alt çubuk ----------
    Set lb = Etiket(Me, "", 0, 500, 780, 1)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = rCizgi
    KutuEkle 1, "Kullanılan boy", 12
    KutuEkle 2, "Kullanım", 114
    KutuEkle 3, "Fire", 216
    KutuEkle 4, "Nesne / Plaka", 318
    Set lblBilgi = Etiket(Me, "", 12, 552, 736, 14)
    YaziStili lblBilgi, FONT_INCE, 8.5, rAciklama

    Set btnOnizle = Dugme(Me, "Yenile", 424, 510, 70, 28, _
        "Seçimi yeniden okur ve önizlemeyi hesaplar (nesnelere dokunmaz)")
    Set btnUygula = Dugme(Me, "Uygula", 498, 510, 70, 28, _
        "Nesneleri önizlemedeki gibi dizer, pencere açık kalır")
    Set btnTamam = Dugme(Me, "Diz ve Kapat", 572, 510, 102, 28, _
        "Nesneleri dizer ve pencereyi kapatır")
    btnTamam.BackColor = rAna
    btnTamam.ForeColor = RGB(255, 255, 255)
    btnTamam.Font.Name = FONT_KALIN
    btnTamam.Default = True
    btnTamam.ControlTipText = "Nesneleri dizer ve pencereyi kapatır (Enter)"
    Set btnIptal = Dugme(Me, "Kapat", 678, 510, 70, 28, "Hiçbir şey yapmadan kapatır (Esc)")
    btnIptal.Cancel = True

    ' ---------- Ön ayar ----------
    BolumBasligi Me, "ÖN AYAR", 424, 68, 324
    Set cmbOnAyar = Me.Controls.Add("Forms.ComboBox.1")
    With cmbOnAyar
        .Left = 424: .Top = 84: .Width = 170: .Height = 22
        .Style = fmStyleDropDownList
        .SpecialEffect = fmSpecialEffectFlat
        .BorderStyle = fmBorderStyleSingle
        .BorderColor = RGB(190, 190, 190)
        .Font.Name = FONT_NORMAL: .Font.Size = 9
        .ControlTipText = "Kayıtlı ayarlarınız. Seçince tüm ayarlar tek seferde yüklenir."
    End With
    Set btnKaydet = Dugme(Me, "Kaydet", 598, 83, 74, 24, _
        "Şu anki ayarları bir isimle kaydeder (örn. Folyo baskı + kesim)")
    Set btnSil = Dugme(Me, "Sil", 676, 83, 72, 24, "Seçili ön ayarı siler")
    Set lb = Etiket(Me, "Ayarlarınızı isim vererek kaydedin, sonra listeden tek tıkla seçin." & vbCrLf & _
                        "Örnek: Folyo baskı + kesim, Pleksi 3 mm, Branda", 424, 110, 326, 26)
    YaziStili lb, FONT_INCE, 8, rAciklama

    ' ---------- Sekmeler ----------
    Set mp = Me.Controls.Add("Forms.MultiPage.1")
    With mp
        .Left = 424: .Top = 138: .Width = 326: .Height = 356
        .Font.Name = FONT_NORMAL: .Font.Size = 9
    End With
    mp.Pages(0).Caption = "Ayarlar"
    mp.Pages(1).Caption = "Çıktı ve plaka"

    ' ===== SEKME 1: AYARLAR =====
    Set pg = mp.Pages(0)
    BolumBasligi pg, "MALZEME", 10, 6, 296
    Set txtGen = SayiSatiri(pg, "Genişlik", "Plaka / rulo eni", 22, True, False, 0)
    Set txtYuk = SayiSatiri(pg, "Boy (en fazla)", "Rulo / plaka boyu sınırı", 52, True, False, 0)

    Set lb = Etiket(pg, "Yön", 10, 82, 150, 14)
    Set lb = Etiket(pg, "En ile boyu yer değiştirir", 10, 95, 156, 13)
    YaziStili lb, FONT_INCE, 7.5, rAciklama
    Set btnTakas = Dugme(pg, ChrW(&H21C4) & "  Çevir", 168, 83, 86, 22, _
        "Genişlik ile yüksekliği yer değiştirir (plakayı yatay / dikey yapar)")

    Set txtKenar = SayiSatiri(pg, "Kenar payı", "Kenarda boş kalacak pay", 112, True, False, 0)
    Set chkRulo = OnaySatiri(pg, "Boyu işe göre kısalt (rulo)", "", 142, _
        "Açıksa boy sadece üst sınırdır: dizme nerede biterse plaka orada kesilir. Fire, kullanılan boya göre hesaplanır.")

    BolumBasligi pg, "DİZME", 10, 166, 296
    Set txtBosluk = SayiSatiri(pg, "Boşluk", "Nesneler arası mesafe (kesim payı)", 182, True, False, 0)
    Set txtAdet = SayiSatiri(pg, "Adet", "Her nesneden kaç tane dizilsin", 212, False, True, 1)
    Set cmbDondur = ListeSatiri(pg, "Döndürme", "Yan çevirip daha az fire verir", 242, _
        "Döndürme yok|90° döndürebilir", True, _
        "Nesneler 90° çevrilebilirse plakaya daha sıkı yerleşir. Yönü önemli işlerde 'Döndürme yok' seçin.")
    Set cmbKalite = ListeSatiri(pg, "Arama", "Kaç farklı yerleşim denensin", 272, _
        "Hızlı (anında)|Dengeli (önerilen)|En az fire (yavaş)", True, _
        "Hızlı: tek denemede sonuç.  Dengeli: 30 farklı yerleşim dener.  En az fire: 200'den fazla deneme yapar, biraz bekletebilir.")
    Set cmbBasla = ListeSatiri(pg, "Başlangıç", "Dizme hangi köşeden başlasın", 302, _
        "Zemin - sol|Zemin - orta|Zemin - sağ|Üst - sol|Üst - sağ", True, _
        "Zemin: alttan başlar, yukarı doğru dolar. Orta: zemine ortalanır, sağa sola yayılır. Artan malzeme karşı tarafta toplu kalır.")

    ' ===== SEKME 2: ÇIKTI VE PLAKA =====
    Set pg = mp.Pages(1)
    BolumBasligi pg, "PLAKA ÇIKTISI", 10, 6, 296
    Set chkCerceve = OnaySatiri(pg, "Plaka çerçevesi çiz (ince kırmızı)", "", 22, "Plaka sınırı ince kırmızı çizgiyle çizilir")
    Set chkEtiket = OnaySatiri(pg, "Plaka bilgisini altına yaz", "", 42, "Plaka no, ölçü, adet ve kullanım oranı plakanın altına yazılır")
    Set chkGrupla = OnaySatiri(pg, "Her plakayı grupla", "", 62, "Her plakanın nesneleri, çerçeve ve yazıyla birlikte tek grup olur")
    Set chkKopya = OnaySatiri(pg, "Orijinalleri yerinde bırak (kopyasını diz)", "", 82, _
        "Seçtiğiniz nesneler yerinde kalır, dizilen kopyaları olur")
    Set chkKontur = OnaySatiri(pg, "Konturu ölçüye kat", "", 102, "Kalın dış çizgiler de ölçüye dahil edilir")

    BolumBasligi pg, "SAYFA", 10, 132, 296
    Set chkSayfa = OnaySatiri(pg, "Sayfa boyutunu malzeme olarak kullan", "", 148, _
        "Malzeme ölçüsü olarak CorelDRAW sayfa boyutu kullanılır")
    Set chkSayfaBoyut = OnaySatiri(pg, "Sayfayı plakaya eşitle", "", 168, "Dizmeden sonra CorelDRAW sayfa ölçüsü plaka ölçüsü olur")

    BolumBasligi pg, "BİRDEN FAZLA PLAKA", 10, 198, 296
    Set cmbPlakaYer = ListeSatiri(pg, "Yerleşim", "Plakalar nereye konsun", 214, _
        "Yan yana (sağa)|Alt alta (aşağı)|Ayrı sayfalara", True, _
        "Tek plakaya sığmazsa yeni plakalar nereye açılsın?")
    Set txtPlakaAra = SayiSatiri(pg, "Plaka arası", "Plakalar arasındaki boşluk", 244, True, False, 0)

    BolumBasligi pg, "GÖRÜNÜM", 10, 280, 296
    Set chkCanli = OnaySatiri(pg, "Canlı önizleme", "", 296, "Ayar değişince önizleme hemen yenilenir. Çok nesnede kapatabilirsiniz.")

    mp.Value = 0

    ' ---------- Ayarları yükle ----------
    OnAyarListesiDoldur
    AyarYukle GetSetting(UYG, "Genel", "Son", VARSAYILAN_AYAR)
    OnAyarSec GetSetting(UYG, "Genel", "SonOnAyar", VARSAYILAN_AD)

    yukleniyor = False
    AlanDurumlari
    Hesapla
    gosterPlaka = 1
    Ciz
End Sub

'---------------- Kontrol yardımcıları ----------------
Private Function Etiket(kap As Object, ByVal yazi As String, ByVal l As Single, ByVal t As Single, _
                        ByVal w As Single, ByVal h As Single) As MSForms.Label
    Dim lb As MSForms.Label
    Set lb = kap.Controls.Add("Forms.Label.1")
    lb.Caption = yazi
    lb.Left = l: lb.Top = t: lb.Width = w: lb.Height = h
    lb.BackStyle = fmBackStyleTransparent
    lb.Font.Name = FONT_NORMAL
    lb.Font.Size = 9
    lb.ForeColor = rYazi
    Set Etiket = lb
End Function

Private Sub YaziStili(ctl As Object, ByVal fontAdi As String, ByVal boyut As Single, ByVal renk As Long)
    ctl.Font.Name = fontAdi
    ctl.Font.Size = boyut
    ctl.ForeColor = renk
End Sub

Private Function Dugme(kap As Object, ByVal yazi As String, ByVal l As Single, ByVal t As Single, _
                       ByVal w As Single, ByVal h As Single, ByVal ipucu As String) As MSForms.CommandButton
    Dim b As MSForms.CommandButton
    Set b = kap.Controls.Add("Forms.CommandButton.1")
    b.Caption = yazi
    b.Left = l: b.Top = t: b.Width = w: b.Height = h
    b.Font.Name = FONT_NORMAL
    b.Font.Size = 9
    b.ControlTipText = ipucu
    b.TakeFocusOnClick = False
    Set Dugme = b
End Function

Private Function BirimDugmesi(ByVal yazi As String, ByVal l As Single) As MSForms.CommandButton
    Dim b As MSForms.CommandButton
    Set b = Me.Controls.Add("Forms.CommandButton.1")
    b.Caption = yazi
    b.Left = l: b.Top = 17: b.Width = 42: b.Height = 24
    b.Font.Name = FONT_NORMAL
    b.Font.Size = 9
    b.TakeFocusOnClick = False
    b.ControlTipText = "Tüm ölçüler bu birimle gösterilir. Değiştirince değerler otomatik çevrilir."
    Set BirimDugmesi = b
End Function

Private Sub KutuEkle(ByVal i As Long, ByVal baslik As String, ByVal l As Single)
    Dim lb As MSForms.Label
    Set lb = Etiket(Me, "", l, 505, 98, 42)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = RGB(255, 255, 255)
    lb.BorderStyle = fmBorderStyleSingle
    lb.BorderColor = rCizgi
    Set lb = Etiket(Me, "—", l + 8, 507, 86, 22)
    YaziStili lb, FONT_KALIN, 13, rYazi
    Set kutuDeger(i) = lb
    Set lb = Etiket(Me, baslik, l + 8, 530, 86, 13)
    YaziStili lb, FONT_INCE, 7.5, rAciklama
End Sub

Private Sub RenkKutusu(ByVal l As Single, ByVal ic As Long, ByVal kenar As Long)
    Dim lb As MSForms.Label
    Set lb = Etiket(Me, "", l, 475, 10, 10)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = ic
    lb.BorderStyle = fmBorderStyleSingle
    lb.BorderColor = kenar
End Sub

Private Sub BolumBasligi(kap As Object, ByVal metin As String, ByVal l As Single, ByVal t As Single, ByVal w As Single)
    Dim lb As MSForms.Label, x As Single
    Set lb = Etiket(kap, metin, l, t, w, 14)
    YaziStili lb, FONT_KALIN, 8, rAna
    x = l + Len(metin) * 6.2 + 8
    If x < l + w Then
        Set lb = Etiket(kap, "", x, t + 7, l + w - x, 1)
        lb.BackStyle = fmBackStyleOpaque
        lb.BackColor = rCizgi
    End If
End Sub

Private Sub LogoEkle()
    Dim im As MSForms.Image, yol As String
    On Error Resume Next
    yol = modAtolye.LogoYolu()
    If yol = "" Then Exit Sub
    Set im = Me.Controls.Add("Forms.Image.1")
    im.Left = 14: im.Top = 10: im.Width = 39: im.Height = 39
    im.BorderStyle = fmBorderStyleNone
    im.BackStyle = fmBackStyleTransparent
    im.PictureSizeMode = fmPictureSizeModeZoom
    Set im.Picture = LoadPicture(yol)
End Sub

Private Function SayiSatiri(kap As Object, ByVal yazi As String, ByVal aciklama As String, ByVal t As Single, _
                            ByVal uzunluk As Boolean, ByVal tamsayi As Boolean, ByVal minD As Double) As MSForms.TextBox
    Dim l As MSForms.Label, tb As MSForms.TextBox, sp As MSForms.SpinButton, lb As MSForms.Label, o As clsOlay

    Set l = Etiket(kap, yazi, 10, t, 150, 14)
    Set l = Etiket(kap, aciklama, 10, t + 13, 156, 13)
    YaziStili l, FONT_INCE, 7.5, rAciklama

    Set tb = kap.Controls.Add("Forms.TextBox.1")
    tb.Left = 168: tb.Top = t + 2: tb.Width = 72: tb.Height = 20
    tb.TextAlign = fmTextAlignRight
    tb.Font.Name = FONT_NORMAL: tb.Font.Size = 9.5
    tb.SpecialEffect = fmSpecialEffectFlat
    tb.BorderStyle = fmBorderStyleSingle
    tb.BorderColor = RGB(190, 190, 190)
    tb.ControlTipText = aciklama

    Set sp = kap.Controls.Add("Forms.SpinButton.1")
    sp.Left = 241: sp.Top = t + 2: sp.Width = 13: sp.Height = 20
    sp.Min = -100000: sp.Max = 100000: sp.Value = 0

    Set lb = Etiket(kap, "", 258, t + 5, 44, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama
    If uzunluk Then
        birimEtiketleri.Add lb
        lb.Caption = "mm"
    ElseIf tamsayi Then
        lb.Caption = "adet"
    End If

    Set o = New clsOlay
    Set o.Frm = Me
    Set o.tb = tb
    Set o.sp = sp
    o.Tamsayi = tamsayi
    o.MinDeger = minD
    olaylar.Add o

    Set SayiSatiri = tb
End Function

Private Function ListeSatiri(kap As Object, ByVal yazi As String, ByVal aciklama As String, ByVal t As Single, _
                             ByVal liste As String, ByVal olayEkle As Boolean, ByVal ipucu As String) As MSForms.ComboBox
    Dim l As MSForms.Label, cb As MSForms.ComboBox, o As clsOlay, s As Variant

    Set l = Etiket(kap, yazi, 10, t, 150, 14)
    l.ControlTipText = ipucu
    Set l = Etiket(kap, aciklama, 10, t + 13, 156, 13)
    YaziStili l, FONT_INCE, 7.5, rAciklama
    l.ControlTipText = ipucu

    Set cb = kap.Controls.Add("Forms.ComboBox.1")
    cb.Left = 168: cb.Top = t + 2: cb.Width = 136: cb.Height = 20
    cb.Style = fmStyleDropDownList
    cb.SpecialEffect = fmSpecialEffectFlat
    cb.BorderStyle = fmBorderStyleSingle
    cb.BorderColor = RGB(190, 190, 190)
    cb.Font.Name = FONT_NORMAL: cb.Font.Size = 9
    cb.ControlTipText = ipucu
    For Each s In Split(liste, "|")
        cb.AddItem CStr(s)
    Next s
    cb.ListIndex = 0

    If olayEkle Then
        Set o = New clsOlay
        Set o.Frm = Me
        Set o.cb = cb
        olaylar.Add o
    End If
    Set ListeSatiri = cb
End Function

Private Function OnaySatiri(kap As Object, ByVal yazi As String, ByVal aciklama As String, _
                            ByVal t As Single, Optional ByVal ipucu As String = "") As MSForms.CheckBox
    Dim ch As MSForms.CheckBox, o As clsOlay, lb As MSForms.Label
    Set ch = kap.Controls.Add("Forms.CheckBox.1")
    ch.Caption = yazi
    ch.Left = 8: ch.Top = t: ch.Width = 296: ch.Height = 17
    ch.BackStyle = fmBackStyleTransparent
    ch.Font.Name = FONT_NORMAL: ch.Font.Size = 9
    ch.ForeColor = rYazi
    ch.ControlTipText = IIf(ipucu <> "", ipucu, IIf(aciklama = "", yazi, aciklama))
    If aciklama <> "" Then
        Set lb = Etiket(kap, aciklama, 26, t + 15, 276, 13)
        YaziStili lb, FONT_INCE, 7.5, rAciklama
    End If
    Set o = New clsOlay
    Set o.Frm = Me
    Set o.ch = ch
    olaylar.Add o
    Set OnaySatiri = ch
End Function

'=====================================================================
'  SAYI / BİRİM YARDIMCILARI (clsOlay da kullanır)
'=====================================================================
Public Function SayiOku(ByVal s As String) As Double
    s = Replace(Trim$(s), ",", ".")
    SayiOku = Val(s)
End Function

Public Function SayiYaz(ByVal v As Double) As String
    Dim s As String
    s = Format(Round(v, 4), "0.####")
    If VBA.Right$(s, 1) = "," Or VBA.Right$(s, 1) = "." Then s = VBA.Left$(s, Len(s) - 1)
    SayiYaz = s
End Function

Public Function AdimBuyuklugu() As Double
    Select Case birimIdx
        Case 1: AdimBuyuklugu = 0.1
        Case 2: AdimBuyuklugu = 0.01
        Case Else: AdimBuyuklugu = 1
    End Select
End Function

Private Function BirimCarpani(ByVal idx As Long) As Double
    Select Case idx
        Case 1: BirimCarpani = 10
        Case 2: BirimCarpani = 1000
        Case Else: BirimCarpani = 1
    End Select
End Function

Private Function BirimAdi() As String
    Select Case birimIdx
        Case 1: BirimAdi = "cm"
        Case 2: BirimAdi = "m"
        Case Else: BirimAdi = "mm"
    End Select
End Function

Private Function OlcuYazi(ByVal mm As Double) As String
    OlcuYazi = SayiYaz(mm / birimCarpan)
End Function

' Kullanılan boy: mm'ye yukarı yuvarlanır (mm: 0, cm: 1, m: 3 basamak)
Private Function BoyYazi(ByVal mm As Double) As String
    Dim v As Double
    v = -Int(-Round(mm, 3))
    BoyYazi = SayiYaz(v / birimCarpan)
End Function

Private Sub BirimEtiketleriniGuncelle()
    Dim lb As Variant
    For Each lb In birimEtiketleri
        lb.Caption = BirimAdi()
    Next lb
End Sub

Private Sub BirimSec(ByVal idx As Long)
    Dim yeni As Double, eski As Boolean
    If idx < 0 Or idx > 2 Then idx = 1
    yeni = BirimCarpani(idx)
    eski = yukleniyor
    yukleniyor = True
    If Not eski And idx <> birimIdx Then
        BirimCevir txtGen, yeni
        BirimCevir txtYuk, yeni
        BirimCevir txtKenar, yeni
        BirimCevir txtBosluk, yeni
        BirimCevir txtPlakaAra, yeni
    End If
    birimIdx = idx
    birimCarpan = yeni
    BirimDugmeRengi btnMm, (idx = 0)
    BirimDugmeRengi btnCm, (idx = 1)
    BirimDugmeRengi btnM, (idx = 2)
    BirimEtiketleriniGuncelle
    yukleniyor = eski
    AyarDegisti
End Sub

Private Sub BirimDugmeRengi(b As MSForms.CommandButton, ByVal secili As Boolean)
    If secili Then
        b.BackColor = RGB(14, 128, 117)
        b.ForeColor = RGB(255, 255, 255)
        b.Font.Name = FONT_KALIN
    Else
        b.BackColor = RGB(255, 255, 255)
        b.ForeColor = rYazi
        b.Font.Name = FONT_NORMAL
    End If
End Sub

Private Sub BirimCevir(tb As MSForms.TextBox, ByVal yeni As Double)
    tb.Text = SayiYaz(SayiOku(tb.Text) * birimCarpan / yeni)
End Sub

Private Sub btnMm_Click()
    If Not yukleniyor Then BirimSec 0
End Sub

Private Sub btnCm_Click()
    If Not yukleniyor Then BirimSec 1
End Sub

Private Sub btnM_Click()
    If Not yukleniyor Then BirimSec 2
End Sub

'=====================================================================
'  AYAR DEĞİŞİNCE
'=====================================================================
Public Sub AyarDegisti()
    If yukleniyor Then Exit Sub
    AlanDurumlari
    If chkCanli.Value Then
        Hesapla
        gosterPlaka = 1
        Ciz
    Else
        lblBilgi.Caption = "Ayarlar değişti. Önizlemeyi görmek için 'Yenile' düğmesine basın."
    End If
End Sub

Private Sub AlanDurumlari()
    Dim eski As Boolean, w As Double, h As Double
    eski = yukleniyor
    If chkSayfa.Value Then
        If SayfaBoyutu(w, h) Then
            yukleniyor = True
            txtGen.Text = OlcuYazi(w)
            txtYuk.Text = OlcuYazi(h)
            yukleniyor = eski
        End If
        txtGen.Enabled = False: txtYuk.Enabled = False: btnTakas.Enabled = False
    Else
        txtGen.Enabled = True: txtYuk.Enabled = True: btnTakas.Enabled = True
    End If
    txtPlakaAra.Enabled = (cmbPlakaYer.ListIndex <> 2)
End Sub

Private Function SayfaBoyutu(ByRef w As Double, ByRef h As Double) As Boolean
    Dim doc As Object, eskiBirim As Long
    On Error GoTo Yok
    Set doc = AktifBelge()
    If doc Is Nothing Then Exit Function
    eskiBirim = doc.Unit
    doc.Unit = cdrMillimeter
    w = doc.ActivePage.SizeWidth
    h = doc.ActivePage.SizeHeight
    doc.Unit = eskiBirim
    SayfaBoyutu = True
    Exit Function
Yok:
    SayfaBoyutu = False
End Function

'=====================================================================
'  DÜĞMELER
'=====================================================================
Private Sub btnOnizle_Click()
    Hesapla
    gosterPlaka = 1
    Ciz
End Sub

Private Sub btnOnceki_Click()
    gosterPlaka = gosterPlaka - 1
    Ciz
End Sub

Private Sub btnSonraki_Click()
    gosterPlaka = gosterPlaka + 1
    Ciz
End Sub

Private Sub btnTakas_Click()
    Dim s As String, eski As Boolean
    eski = yukleniyor
    yukleniyor = True
    s = txtGen.Text
    txtGen.Text = txtYuk.Text
    txtYuk.Text = s
    yukleniyor = eski
    AyarDegisti
End Sub

Private Sub btnUygula_Click()
    SonAyarlariKaydet
    Uygula
End Sub

Private Sub btnTamam_Click()
    SonAyarlariKaydet
    If Uygula() Then Unload Me
End Sub

Private Sub btnIptal_Click()
    SonAyarlariKaydet
    Unload Me
End Sub

Private Sub UserForm_QueryClose(Cancel As Integer, CloseMode As Integer)
    SonAyarlariKaydet
End Sub

' Pencere en son nerede kapatıldıysa orada açılır
Private Sub UserForm_Activate()
    Dim x As String, y As String
    If konumTamam Then Exit Sub
    konumTamam = True
    On Error Resume Next
    x = GetSetting(UYG, "Genel", "PencereX", "")
    y = GetSetting(UYG, "Genel", "PencereY", "")
    If x <> "" And y <> "" Then
        Me.StartUpPosition = 0
        Me.Left = Val(x)
        Me.Top = Val(y)
    End If
End Sub

'=====================================================================
'  ÖN AYARLAR (kayıt defterinde saklanır)
'=====================================================================
Private Sub OnAyarListesiDoldur()
    Dim v As Variant, i As Long, eski As Boolean
    If GetSetting(UYG, "OnAyar", VARSAYILAN_AD, "") = "" Then
        SaveSetting UYG, "OnAyar", VARSAYILAN_AD, VARSAYILAN_AYAR
    End If
    eski = yukleniyor
    yukleniyor = True
    cmbOnAyar.Clear
    v = GetAllSettings(UYG, "OnAyar")
    If IsArray(v) Then
        For i = LBound(v, 1) To UBound(v, 1)
            cmbOnAyar.AddItem CStr(v(i, 0))
        Next i
    End If
    yukleniyor = eski
End Sub

Private Sub OnAyarSec(ByVal ad As String)
    Dim i As Long, eski As Boolean
    eski = yukleniyor
    yukleniyor = True
    For i = 0 To cmbOnAyar.ListCount - 1
        If cmbOnAyar.List(i) = ad Then cmbOnAyar.ListIndex = i: Exit For
    Next i
    yukleniyor = eski
End Sub

Private Sub cmbOnAyar_Change()
    Dim s As String
    If yukleniyor Then Exit Sub
    If cmbOnAyar.ListIndex < 0 Then Exit Sub
    s = GetSetting(UYG, "OnAyar", cmbOnAyar.Text, "")
    If s = "" Then Exit Sub
    AyarYukle s
    SaveSetting UYG, "Genel", "SonOnAyar", cmbOnAyar.Text
    lblBilgi.Caption = "'" & cmbOnAyar.Text & "' ön ayarı yüklendi."
    AyarDegisti
End Sub

Private Sub btnKaydet_Click()
    Dim ad As String, onerilen As String
    onerilen = cmbOnAyar.Text
    If onerilen = VARSAYILAN_AD Then onerilen = ""
    ad = InputBox("Bu ayarlara bir isim verin:" & vbCrLf & vbCrLf & _
                  "Örnek: Folyo baskı + kesim, Pleksi 3 mm, Branda 5 m" & vbCrLf & vbCrLf & _
                  "Aynı isim varsa üzerine yazılır.", "Ön ayar kaydet", onerilen)
    ad = Trim$(Replace(ad, "\", ""))
    If ad = "" Then Exit Sub
    If GetSetting(UYG, "OnAyar", ad, "") <> "" And ad <> cmbOnAyar.Text Then
        If MsgBox("'" & ad & "' adında bir ön ayar zaten var. Üzerine yazılsın mı?", _
                  vbQuestion + vbYesNo, "Ön ayar") <> vbYes Then Exit Sub
    End If
    SaveSetting UYG, "OnAyar", ad, AyarMetni()
    SaveSetting UYG, "Genel", "SonOnAyar", ad
    OnAyarListesiDoldur
    OnAyarSec ad
    lblBilgi.Caption = "'" & ad & "' ön ayarı kaydedildi. Listeden seçerek tekrar kullanabilirsiniz."
End Sub

Private Sub btnSil_Click()
    Dim ad As String
    ad = cmbOnAyar.Text
    If ad = "" Then Exit Sub
    If ad = VARSAYILAN_AD Then
        MsgBox "Varsayılan ön ayar silinemez.", vbInformation, "Ön ayar"
        Exit Sub
    End If
    If MsgBox("'" & ad & "' ön ayarı silinsin mi?", vbQuestion + vbYesNo, "Ön ayar") <> vbYes Then Exit Sub
    On Error Resume Next
    DeleteSetting UYG, "OnAyar", ad
    On Error GoTo 0
    OnAyarListesiDoldur
    OnAyarSec VARSAYILAN_AD
End Sub

Private Sub SonAyarlariKaydet()
    On Error Resume Next
    SaveSetting UYG, "Genel", "Son", AyarMetni()
    SaveSetting UYG, "Genel", "PencereX", Trim$(Str$(Me.Left))
    SaveSetting UYG, "Genel", "PencereY", Trim$(Str$(Me.Top))
End Sub

' Ayarlar uzunluklar mm olarak, nokta ondalıkla saklanır
Private Function AyarMetni() As String
    Dim s As String
    s = "birim=" & birimIdx
    s = s & ";gen=" & MmMetin(txtGen.Text)
    s = s & ";yuk=" & MmMetin(txtYuk.Text)
    s = s & ";kenar=" & MmMetin(txtKenar.Text)
    s = s & ";bosluk=" & MmMetin(txtBosluk.Text)
    s = s & ";adet=" & CLng(SayiOku(txtAdet.Text))
    s = s & ";dondur=" & cmbDondur.ListIndex
    s = s & ";kalite=" & cmbKalite.ListIndex
    s = s & ";baslangic=" & cmbBasla.ListIndex
    s = s & ";kontur=" & IIf(chkKontur.Value, 1, 0)
    s = s & ";sayfa=" & IIf(chkSayfa.Value, 1, 0)
    s = s & ";cerceve=" & IIf(chkCerceve.Value, 1, 0)
    s = s & ";etiket=" & IIf(chkEtiket.Value, 1, 0)
    s = s & ";grupla=" & IIf(chkGrupla.Value, 1, 0)
    s = s & ";sayfaboyut=" & IIf(chkSayfaBoyut.Value, 1, 0)
    s = s & ";plakayer=" & cmbPlakaYer.ListIndex
    s = s & ";plakaara=" & MmMetin(txtPlakaAra.Text)
    s = s & ";canli=" & IIf(chkCanli.Value, 1, 0)
    s = s & ";rulo=" & IIf(chkRulo.Value, 1, 0)
    s = s & ";kopya=" & IIf(chkKopya.Value, 1, 0)
    AyarMetni = s
End Function

Private Function MmMetin(ByVal ekranDegeri As String) As String
    MmMetin = Trim$(Str$(Round(SayiOku(ekranDegeri) * birimCarpan, 4)))
End Function

Private Function Deger(ByVal s As String, ByVal anahtar As String, ByVal vars As Double) As Double
    Dim p As Variant, kv() As String
    Deger = vars
    For Each p In Split(s, ";")
        kv = Split(CStr(p), "=")
        If UBound(kv) = 1 Then
            If LCase$(Trim$(kv(0))) = anahtar Then Deger = Val(kv(1)): Exit Function
        End If
    Next p
End Function

Private Sub AyarYukle(ByVal s As String)
    Dim eski As Boolean
    eski = yukleniyor
    yukleniyor = True

    BirimSec CLng(Deger(s, "birim", 1))

    txtGen.Text = OlcuYazi(Deger(s, "gen", 1000))
    txtYuk.Text = OlcuYazi(Deger(s, "yuk", 700))
    txtKenar.Text = OlcuYazi(Deger(s, "kenar", 5))
    txtBosluk.Text = OlcuYazi(Deger(s, "bosluk", 3))
    txtAdet.Text = SayiYaz(Deger(s, "adet", 1))
    ListeAyarla cmbDondur, Deger(s, "dondur", 1)
    ListeAyarla cmbKalite, Deger(s, "kalite", 1)
    ListeAyarla cmbBasla, Deger(s, "baslangic", 0)
    chkKontur.Value = (Deger(s, "kontur", 1) = 1)
    chkSayfa.Value = (Deger(s, "sayfa", 0) = 1)
    chkCerceve.Value = (Deger(s, "cerceve", 1) = 1)
    chkEtiket.Value = (Deger(s, "etiket", 1) = 1)
    chkGrupla.Value = (Deger(s, "grupla", 0) = 1)
    chkSayfaBoyut.Value = (Deger(s, "sayfaboyut", 0) = 1)
    ListeAyarla cmbPlakaYer, Deger(s, "plakayer", 0)
    txtPlakaAra.Text = OlcuYazi(Deger(s, "plakaara", 50))
    chkCanli.Value = (Deger(s, "canli", 1) = 1)
    chkRulo.Value = (Deger(s, "rulo", 1) = 1)
    chkKopya.Value = (Deger(s, "kopya", 0) = 1)

    yukleniyor = eski
End Sub

Private Sub ListeAyarla(cb As MSForms.ComboBox, ByVal idx As Double)
    If idx >= 0 And idx < cb.ListCount Then
        cb.ListIndex = CLng(idx)
    Else
        cb.ListIndex = 0
    End If
End Sub

'=====================================================================
'  HESAP (CorelDRAW'daki nesnelere dokunmaz)
'=====================================================================
Private Sub Hesapla()
    Dim doc As Object, sr As Object, eskiBirim As Long
    Dim m As Long, n As Long, i As Long, c As Long, k As Long, adet As Long
    Dim bx As Double, byy As Double, bw As Double, bh As Double, sag As Double
    Dim w0() As Double, h0() As Double, aw() As Double, ah() As Double
    Dim matW As Double, matH As Double, usW As Double, usH As Double
    Dim allowRot As Boolean, kalite As Long
    Dim sh As Shape

    hesapOK = False
    rSheets = 0
    nItem = 0
    On Error GoTo Hata

    adim = "belge"
    Set doc = AktifBelge()
    If doc Is Nothing Then
        hesapMesaj = "Açık bir CorelDRAW belgesi yok."
        Exit Sub
    End If
    adim = "seçim"
    Set sr = SecimAl(doc)
    m = SecimDiziyeAl(sr)
    If m = 0 Then
        hesapMesaj = "Başlamak için dizilecek nesneleri CorelDRAW'da seçin" & vbCrLf & _
                     "ve 'Yenile' düğmesine basın." & vbCrLf & vbCrLf & _
                     "Bu pencere açıkken de seçim yapabilirsiniz."
        Exit Sub
    End If

    ' --- Parametreler (mm)
    adim = "ayarlar"
    If chkSayfa.Value Then
        If Not SayfaBoyutu(matW, matH) Then hesapMesaj = "Sayfa boyutu okunamadı.": Exit Sub
    Else
        matW = SayiOku(txtGen.Text) * birimCarpan
        matH = SayiOku(txtYuk.Text) * birimCarpan
    End If
    pKenar = SayiOku(txtKenar.Text) * birimCarpan
    pGap = SayiOku(txtBosluk.Text) * birimCarpan
    adet = CLng(SayiOku(txtAdet.Text))
    allowRot = (cmbDondur.ListIndex = 1)
    kalite = cmbKalite.ListIndex
    pBasla = cmbBasla.ListIndex
    pKontur = CBool(chkKontur.Value)
    pRulo = CBool(chkRulo.Value)

    If matW <= 0 Or matH <= 0 Then hesapMesaj = "Malzeme genişliği ve yüksekliği 0'dan büyük olmalı.": Exit Sub
    If pKenar < 0 Or pGap < 0 Then hesapMesaj = "Boşluk ve kenar payı negatif olamaz.": Exit Sub
    If adet < 1 Then hesapMesaj = "Adet en az 1 olmalı.": Exit Sub
    usW = matW - 2 * pKenar
    usH = matH - 2 * pKenar
    If usW <= 0 Or usH <= 0 Then hesapMesaj = "Kenar payı malzemeye göre çok büyük.": Exit Sub
    If m * adet > 5000 Then hesapMesaj = "En fazla 5000 nesne dizilebilir (şu an " & m * adet & ").": Exit Sub

    ' --- Nesne ölçüleri
    ReDim w0(1 To m): ReDim h0(1 To m)
    eskiBirim = doc.Unit
    doc.Unit = cdrMillimeter
    For i = 1 To m
        adim = "nesne ölçüleri " & i & "/" & m
        Set sh = secS(i)
        sh.GetBoundingBox bx, byy, bw, bh, pKontur
        w0(i) = bw: h0(i) = bh
    Next i
    doc.Unit = eskiBirim

    adim = "ayarlar"
    For i = 1 To m
        If Not ((w0(i) <= usW + EPS And h0(i) <= usH + EPS) Or _
                (allowRot And h0(i) <= usW + EPS And w0(i) <= usH + EPS)) Then
            hesapMesaj = "Bir nesne malzemeye sığmıyor:" & vbCrLf & _
                         OlcuYazi(w0(i)) & " x " & OlcuYazi(h0(i)) & " " & BirimAdi() & vbCrLf & _
                         "Kullanılabilir alan: " & OlcuYazi(usW) & " x " & OlcuYazi(usH) & " " & BirimAdi() & _
                         IIf(allowRot, "", vbCrLf & "(Döndürmeye izin vermeyi deneyin.)")
            Exit Sub
        End If
    Next i

    ' --- Parça listesi
    n = m * adet
    ReDim iSrc(1 To n): ReDim iKop(1 To n): ReDim iW(1 To n): ReDim iH(1 To n)
    ReDim aw(1 To n): ReDim ah(1 To n)
    k = 0
    For i = 1 To m
        For c = 1 To adet
            k = k + 1
            iSrc(k) = i: iKop(k) = c
            iW(k) = w0(i): iH(k) = h0(i)
            aw(k) = w0(i) + pGap: ah(k) = h0(i) + pGap
        Next c
    Next i
    nItem = n
    pMatW = matW: pMatH = matH
    pSW = usW + pGap: pSH = usH + pGap

    adim = "yerleşim hesabı"
    lblBilgi.Caption = "Hesaplanıyor..."
    DoEvents
    rSheets = EnIyiYerlesim(n, aw, ah, pSW, pSH, allowRot, kalite, ARAMA_SAYISI)
    If rSheets <= 0 Then
        hesapMesaj = "Yerleşim bulunamadı."
        Exit Sub
    End If

    ' Zemin - orta için kaydırma ve her plakanın kullanılan boyu
    ReDim ortaKay(1 To rSheets)
    ReDim ustY(1 To rSheets)
    For k = 1 To n
        If rR(k) Then
            sag = rX(k) + ah(k)
            If rY(k) + aw(k) > ustY(rS(k)) Then ustY(rS(k)) = rY(k) + aw(k)
        Else
            sag = rX(k) + aw(k)
            If rY(k) + ah(k) > ustY(rS(k)) Then ustY(rS(k)) = rY(k) + ah(k)
        End If
        If sag > ortaKay(rS(k)) Then ortaKay(rS(k)) = sag
    Next k
    For c = 1 To rSheets
        ortaKay(c) = (pSW - ortaKay(c)) / 2
        If ortaKay(c) < 0 Then ortaKay(c) = 0
    Next c

    hesapOK = True
    Exit Sub

Hata:
    hesapMesaj = "Hesaplama hatası (" & adim & "): " & Err.Description & " [" & Err.Number & "]"
    hesapOK = False
End Sub

'=====================================================================
'  ÖNİZLEME ÇİZİMİ
'=====================================================================
Private Sub Ciz()
    Dim PW As Double, PH As Double, sc As Double, sx As Double, sy As Double
    Dim k As Long, c As Long, adet As Long
    Dim x As Double, y As Double, w As Double, h As Double, dolu As Double, topDolu As Double
    Dim lb As MSForms.Label, hs As Double

    frOn.Controls.Clear

    If Not hesapOK Then
        Set lb = frOn.Controls.Add("Forms.Label.1")
        With lb
            .Left = 30: .Top = 150: .Width = frOn.InsideWidth - 60: .Height = 110
            .Caption = hesapMesaj
            .TextAlign = fmTextAlignCenter
            .BackStyle = fmBackStyleTransparent
            .Font.Name = FONT_INCE
            .Font.Size = 10.5
            .ForeColor = RGB(110, 110, 110)
        End With
        lblPlaka.Caption = ""
        lblBilgi.Caption = ""
        For k = 1 To 4: kutuDeger(k).Caption = "—": Next k
        btnOnceki.Enabled = False
        btnSonraki.Enabled = False
        Exit Sub
    End If

    If gosterPlaka < 1 Then gosterPlaka = 1
    If gosterPlaka > rSheets Then gosterPlaka = rSheets

    hs = PlakaBoyu(gosterPlaka)
    PW = frOn.InsideWidth
    PH = frOn.InsideHeight
    sc = Min2((PW - 30) / pMatW, (PH - 30) / hs)
    sx = (PW - pMatW * sc) / 2
    sy = (PH - hs * sc) / 2

    ' Gölge
    Set lb = frOn.Controls.Add("Forms.Label.1")
    With lb
        .Left = sx + 3: .Top = sy + 3: .Width = Max2(pMatW * sc, 2): .Height = Max2(hs * sc, 2)
        .BackColor = RGB(212, 215, 219)
    End With
    ' Plaka
    Set lb = frOn.Controls.Add("Forms.Label.1")
    With lb
        .Left = sx: .Top = sy: .Width = Max2(pMatW * sc, 2): .Height = Max2(hs * sc, 2)
        .BackColor = RGB(255, 255, 255)
        .BorderStyle = fmBorderStyleSingle
        .BorderColor = RGB(220, 40, 40)
    End With
    ' Kenar payı
    If pKenar > 0 Then
        Set lb = frOn.Controls.Add("Forms.Label.1")
        With lb
            .Left = sx + pKenar * sc: .Top = sy + pKenar * sc
            .Width = Max2((pMatW - 2 * pKenar) * sc, 1): .Height = Max2((hs - 2 * pKenar) * sc, 1)
            .BackStyle = fmBackStyleTransparent
            .BorderStyle = fmBorderStyleSingle
            .BorderColor = RGB(215, 215, 215)
        End With
    End If

    ' Nesneler
    For k = 1 To nItem
        topDolu = topDolu + iW(k) * iH(k)
        If rS(k) = gosterPlaka Then
            Konum k, x, y, w, h
            adet = adet + 1
            dolu = dolu + iW(k) * iH(k)
            If c < MAKS_ONIZLEME Then
                c = c + 1
                Set lb = frOn.Controls.Add("Forms.Label.1")
                With lb
                    .Left = sx + (pKenar + x) * sc
                    .Top = sy + (hs - pKenar - y - h) * sc
                    .Width = Max2(w * sc, 1)
                    .Height = Max2(h * sc, 1)
                    .BorderStyle = fmBorderStyleSingle
                    If rR(k) Then
                        .BackColor = RGB(214, 232, 160)
                        .BorderColor = RGB(120, 150, 30)
                    Else
                        .BackColor = RGB(178, 226, 220)
                        .BorderColor = RGB(20, 150, 135)
                    End If
                    .ControlTipText = "Nesne " & iSrc(k) & IIf(iKop(k) > 1, " (kopya " & iKop(k) & ")", "") & ": " & _
                                      OlcuYazi(iW(k)) & " x " & OlcuYazi(iH(k)) & " " & BirimAdi() & _
                                      IIf(rR(k), "  - 90° döndürüldü", "")
                End With
            End If
        End If
    Next k

    lblPlaka.Caption = "Plaka " & gosterPlaka & " / " & rSheets
    btnOnceki.Enabled = (gosterPlaka > 1)
    btnSonraki.Enabled = (gosterPlaka < rSheets)

    kutuDeger(1).Caption = BoyYazi(hs) & " " & BirimAdi()
    kutuDeger(2).Caption = "%" & Format(100 * dolu / (pMatW * hs), "0.0")
    kutuDeger(3).Caption = "%" & Format(100 - 100 * dolu / (pMatW * hs), "0.0")
    kutuDeger(4).Caption = nItem & " / " & rSheets

    lblBilgi.Caption = "Bu plakada " & adet & " nesne var.  Malzeme: " & OlcuYazi(pMatW) & " " & BirimAdi() & _
                       IIf(pRulo, " en, boyu en fazla " & OlcuYazi(pMatH) & " " & BirimAdi() & _
                                  " (dizme bittiği yerde kesilir).", _
                                  " x " & OlcuYazi(pMatH) & " " & BirimAdi() & " plaka.")
End Sub

' s. plakanın boyu (mm): rulo modunda kullanılan boy, değilse girilen boy
Private Function PlakaBoyu(ByVal s As Long) As Double
    PlakaBoyu = pMatH
    If pRulo Then
        If s >= 1 And s <= rSheets Then
            PlakaBoyu = Min2(pMatH, ustY(s) - pGap + 2 * pKenar)
        End If
    End If
End Function

' s. plakada başlangıç noktasına göre aynalamada kullanılan yükseklik (mm)
Private Function EtkinSH(ByVal s As Long) As Double
    EtkinSH = pSH
    If pRulo Then EtkinSH = ustY(s)
End Function

' k. parçanın plaka içi konumu (kenar payı hariç, başlangıç noktasına göre) ve gerçek ölçüsü (mm)
Private Sub Konum(ByVal k As Long, ByRef x As Double, ByRef y As Double, ByRef w As Double, ByRef h As Double)
    If rR(k) Then
        w = iH(k): h = iW(k)
    Else
        w = iW(k): h = iH(k)
    End If
    x = rX(k)
    y = rY(k)
    Select Case pBasla
        Case 1  ' Zemin - orta
            x = x + ortaKay(rS(k))
        Case 2  ' Zemin - sağ
            x = pSW - x - (w + pGap)
        Case 3  ' Üst - sol
            y = EtkinSH(rS(k)) - y - (h + pGap)
        Case 4  ' Üst - sağ
            x = pSW - x - (w + pGap)
            y = EtkinSH(rS(k)) - y - (h + pGap)
    End Select
End Sub

'=====================================================================
'  UYGULA (nesneleri CorelDRAW'da yerleştirir)
'=====================================================================
Private Function Uygula() As Boolean
    Dim doc As Object, sr As Object, eskiBirim As Long, grupAcik As Boolean, msg As String
    Dim shp() As Object, sayfalar() As Object, grp() As Object, lyr As Object, frm As Object
    Dim k As Long, s As Long, yer As Long, ara As Double
    Dim ox As Double, oy As Double, bx As Double, byy As Double, bw As Double, bh As Double
    Dim x As Double, y As Double, w As Double, h As Double
    Dim dolu() As Double, adetPl() As Long

    Hesapla
    gosterPlaka = 1
    Ciz
    If Not hesapOK Then
        MsgBox hesapMesaj, vbExclamation, "Otomatik Dizme"
        Exit Function
    End If

    Set doc = AktifBelge()
    If doc Is Nothing Then
        MsgBox "Seçili nesneler okunamadı. Nesneleri tekrar seçip deneyin.", vbExclamation, "Otomatik Dizme"
        Exit Function
    End If
    yer = cmbPlakaYer.ListIndex
    ara = SayiOku(txtPlakaAra.Text) * birimCarpan

    On Error GoTo Hata
    adim = "hazırlık"
    eskiBirim = doc.Unit
    doc.Unit = cdrMillimeter
    doc.BeginCommandGroup "Otomatik Dizme"
    grupAcik = True
    Application.Optimization = True

    ' Sayfalar
    ReDim sayfalar(1 To rSheets)
    Set sayfalar(1) = doc.ActivePage
    If chkSayfaBoyut.Value Then sayfalar(1).SetSize pMatW, PlakaBoyu(1)
    If yer = 2 Then
        For s = 2 To rSheets
            Set sayfalar(s) = doc.AddPages(1)
            sayfalar(s).SetSize sayfalar(1).SizeWidth, sayfalar(1).SizeHeight
        Next s
    End If

    ' Kopyaları oluştur (orijinaller henüz yerindeyken)
    adim = "kopyalar"
    ReDim shp(1 To nItem)
    For k = 1 To nItem
        If iKop(k) = 1 And Not CBool(chkKopya.Value) Then
            Set shp(k) = secS(iSrc(k))
        Else
            Set shp(k) = secS(iSrc(k)).Duplicate
        End If
    Next k

    ' Grup listeleri
    ReDim grp(1 To rSheets)
    For s = 1 To rSheets
        Set grp(s) = YeniShapeRange()
    Next s
    ReDim dolu(1 To rSheets): ReDim adetPl(1 To rSheets)

    ' Yerleştir
    adim = "yerleştirme"
    For k = 1 To nItem
        s = rS(k)
        If yer = 2 And s > 1 Then shp(k).MoveToLayer sayfalar(s).ActiveLayer
        If rR(k) Then shp(k).Rotate 90
        shp(k).GetBoundingBox bx, byy, bw, bh, pKontur
        PlakaOrijin s, yer, ara, sayfalar, ox, oy
        Konum k, x, y, w, h
        shp(k).Move (ox + pKenar + x) - bx, (oy + pKenar + y) - byy
        GrupEkle grp(s), shp(k)
        dolu(s) = dolu(s) + iW(k) * iH(k)
        adetPl(s) = adetPl(s) + 1
    Next k

    ' Çerçeve, etiket, grup
    adim = "çerçeve / etiket"
    For s = 1 To rSheets
        PlakaOrijin s, yer, ara, sayfalar, ox, oy
        If yer = 2 Then
            Set lyr = sayfalar(s).ActiveLayer
        Else
            Set lyr = doc.ActiveLayer
        End If
        If chkCerceve.Value Then
            Set frm = lyr.CreateRectangle2(ox, oy, pMatW, PlakaBoyu(s))
            CerceveBicimle frm, s
            GrupEkle grp(s), frm
        End If
        If chkEtiket.Value Then
            EtiketYaz lyr, ox, oy - 8, "Plaka " & s & "/" & rSheets & "  •  " & OlcuYazi(pMatW) & " x " & _
                      BoyYazi(PlakaBoyu(s)) & " " & BirimAdi() & "  •  " & adetPl(s) & " adet  •  Kullanım %" & _
                      Format(100 * dolu(s) / (pMatW * PlakaBoyu(s)), "0.0"), grp(s)
        End If
        If chkGrupla.Value Then Grupla grp(s), s
    Next s

    Application.Optimization = False
    doc.EndCommandGroup
    grupAcik = False
    doc.Unit = eskiBirim
    Application.ActiveWindow.Refresh

    lblBilgi.Caption = "Tamamlandı: " & nItem & " nesne " & rSheets & " plakaya dizildi. " & _
                       "Beğenmezseniz CorelDRAW'da Ctrl+Z ile tek adımda geri alabilirsiniz."
    Uygula = True
    Exit Function

Hata:
    msg = Err.Description & " [" & Err.Number & "]"
    On Error Resume Next
    Application.Optimization = False
    If grupAcik Then doc.EndCommandGroup
    doc.Unit = eskiBirim
    Application.ActiveWindow.Refresh
    MsgBox "Dizme sırasında hata oluştu (" & adim & "):" & vbCrLf & msg & vbCrLf & vbCrLf & _
           "Yapılan değişiklikleri Ctrl+Z ile geri alabilirsiniz.", vbExclamation, "Otomatik Dizme"
    Uygula = False
End Function

' Etkin belge (yoksa Nothing)
Private Function AktifBelge() As Object
    On Error Resume Next
    If Application.Documents.Count = 0 Then Exit Function
    Set AktifBelge = Application.ActiveDocument
End Function

' Belgedeki seçili nesneler (ShapeRange). Okunamazsa Nothing.
Private Function SecimAl(doc As Object) As Object
    Dim sr As Object
    On Error Resume Next
    If doc Is Nothing Then Exit Function
    Set sr = doc.SelectionRange
    If sr Is Nothing Then Set sr = Application.ActiveSelectionRange
    If sr Is Nothing Then Set sr = doc.Selection.Shapes.All
    Set SecimAl = sr
End Function

' Seçimdeki nesneleri secS dizisine alır, sayısını döndürür
Private Function SecimDiziyeAl(sr As Object) As Long
    Dim o As Object, m As Long
    Erase secS
    If sr Is Nothing Then Exit Function
    For Each o In sr
        m = m + 1
        ReDim Preserve secS(1 To m)
        Set secS(m) = o
    Next o
    SecimDiziyeAl = m
End Function

' Plakanın sol-alt köşesi (mm). Plakalar sayfanın sol üstünden başlar.
Private Sub PlakaOrijin(ByVal s As Long, ByVal yer As Long, ByVal ara As Double, sayfalar() As Object, _
                        ByRef ox As Double, ByRef oy As Double)
    Dim pr As Object
    If yer = 2 Then
        Set pr = sayfalar(s).BoundingBox
    Else
        Set pr = sayfalar(1).BoundingBox
    End If
    Dim j As Long
    ox = pr.x
    oy = pr.y + pr.Height - PlakaBoyu(s)
    Select Case yer
        Case 0: ox = ox + (s - 1) * (pMatW + ara)
        Case 1
            For j = 1 To s - 1
                oy = oy - PlakaBoyu(j) - ara
            Next j
    End Select
End Sub

Private Sub CerceveBicimle(frm As Object, ByVal s As Long)
    On Error Resume Next
    frm.Fill.ApplyNoFill
    frm.Outline.Width = 0.25
    frm.Outline.Color.RGBAssign 255, 0, 0
    frm.Name = "Plaka " & s
    frm.OrderToBack
End Sub

Private Sub EtiketYaz(lyr As Object, ByVal x As Double, ByVal y As Double, ByVal yazi As String, grp As Object)
    Dim t As Object
    On Error Resume Next
    Set t = lyr.CreateArtisticText(x, y, yazi)
    If t Is Nothing Then Exit Sub
    t.Text.Story.Size = 12
    t.Fill.UniformColor.RGBAssign 200, 0, 0
    t.Name = "Plaka bilgisi"
    GrupEkle grp, t
End Sub

Private Function YeniShapeRange() As Object
    On Error Resume Next
    Set YeniShapeRange = Application.CreateShapeRange
End Function

Private Sub GrupEkle(grp As Object, shp As Object)
    On Error Resume Next
    If Not grp Is Nothing Then grp.Add shp
End Sub

Private Sub Grupla(grp As Object, ByVal s As Long)
    Dim g As Object
    On Error Resume Next
    If grp Is Nothing Then Exit Sub
    If grp.Count > 1 Then
        Set g = grp.Group
        g.Name = "Plaka " & s & " grubu"
    End If
End Sub

'=====================================================================
'  DİZME MOTORU (MaxRects, birden çok kural ve sıralama denenir)
'=====================================================================
Private Function EnIyiYerlesim(ByVal n As Long, aw() As Double, ah() As Double, ByVal SW As Double, ByVal SH As Double, _
                               ByVal allowRot As Boolean, ByVal kalite As Long, ByVal arama As Long) As Long
    Dim ord() As Long, key() As Double, i As Long, rule As Long, d As Long, s As Long
    Dim pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, ext As Double
    Dim bestS As Long, bestExt As Double, t0 As Single, rastgele As Single

    ReDim key(1 To n)
    bestS = 0
    t0 = Timer

    ' 1) Genel en iyi seçim (her adımda tüm parçalar arasından en uygunu)
    For i = 1 To n
        key(i) = Max2(aw(i), ah(i)) * 10000000000# + aw(i) * ah(i)
    Next i
    ord = SiraOlustur(key, n)
    For rule = 0 To 4
        s = PackGlobal(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)
        EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt
    Next rule

    ' 2) Farklı sıralamalarla sıralı yerleştirme
    If kalite >= 1 Then
        For d = 1 To 5
            For i = 1 To n
                Select Case d
                    Case 1: key(i) = aw(i) * ah(i)
                    Case 2: key(i) = Max2(aw(i), ah(i))
                    Case 3: key(i) = aw(i)
                    Case 4: key(i) = ah(i)
                    Case Else: key(i) = aw(i) + ah(i)
                End Select
            Next i
            ord = SiraOlustur(key, n)
            For rule = 0 To 4
                s = PackSeq(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)
                EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt
            Next rule
            lblBilgi.Caption = "Hesaplanıyor... " & d & " / 5"
            DoEvents
        Next d
    End If

    ' 3) Karışık sıralamalarla ek arama
    If kalite >= 2 Then
        rastgele = Rnd(-1)
        Randomize 7
        For d = 1 To arama
            For i = 1 To n
                key(i) = aw(i) * ah(i) * (0.6 + 0.8 * Rnd)
            Next i
            ord = SiraOlustur(key, n)
            For rule = 0 To 4
                s = PackSeq(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)
                EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt
            Next rule
            lblBilgi.Caption = "En az fire aranıyor... " & d & " / " & arama & "  (beklemek istemezseniz Arama: Dengeli seçin)"
            DoEvents
            If Abs(Timer - t0) > 30 Then Exit For
        Next d
    End If

    EnIyiYerlesim = bestS
End Function

Private Sub EnIyiyiTut(ByVal s As Long, ByVal ext As Double, pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, _
                       ByRef bestS As Long, ByRef bestExt As Double)
    If s <= 0 Then Exit Sub
    If bestS = 0 Or s < bestS Or (s = bestS And ext < bestExt - EPS) Then
        bestS = s
        bestExt = ext
        rS = pS: rX = pX: rY = pY: rR = pR
    End If
End Sub

' Anahtara göre büyükten küçüğe sıra (kararlı ekleme sıralaması)
Private Function SiraOlustur(key() As Double, ByVal n As Long) As Long()
    Dim o() As Long, i As Long, j As Long, t As Long
    ReDim o(1 To n)
    For i = 1 To n: o(i) = i: Next i
    For i = 2 To n
        t = o(i)
        j = i - 1
        Do While j >= 1
            If key(t) > key(o(j)) + EPS Then
                o(j + 1) = o(j)
                j = j - 1
            Else
                Exit Do
            End If
        Loop
        o(j + 1) = t
    Next i
    SiraOlustur = o
End Function

Private Function PackGlobal(ByVal rule As Long, ByVal n As Long, aw() As Double, ah() As Double, ord() As Long, _
                            ByVal SW As Double, ByVal SH As Double, ByVal allowRot As Boolean, _
                            pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, ByRef ext As Double) As Long
    Dim placed() As Boolean, kalan As Long, plaka As Long, plakadaki As Long
    Dim k As Long, i As Long, bi As Long, lw As Double, lh As Double
    Dim x As Double, y As Double, rt As Boolean, s1 As Double, s2 As Double
    Dim gx As Double, gy As Double, gr As Boolean, g1 As Double, g2 As Double

    ReDim placed(1 To n): ReDim pS(1 To n): ReDim pX(1 To n): ReDim pY(1 To n): ReDim pR(1 To n)
    kalan = n: plaka = 1: plakadaki = 0
    FreeInit SW, SH

    Do While kalan > 0
        bi = 0: g1 = 1E+300: g2 = 1E+300
        lw = -1: lh = -1
        For k = 1 To n
            i = ord(k)
            If Not placed(i) Then
                If Not (Abs(aw(i) - lw) < EPS And Abs(ah(i) - lh) < EPS) Then
                    lw = aw(i): lh = ah(i)
                    If EnIyiYer(rule, aw(i), ah(i), allowRot, x, y, rt, s1, s2) Then
                        If s1 < g1 - EPS Or (Abs(s1 - g1) <= EPS And s2 < g2 - EPS) Then
                            bi = i: g1 = s1: g2 = s2: gx = x: gy = y: gr = rt
                        End If
                    End If
                End If
            End If
        Next k

        If bi = 0 Then
            If plakadaki = 0 Then PackGlobal = -1: Exit Function
            plaka = plaka + 1
            plakadaki = 0
            FreeInit SW, SH
        Else
            Yerlestir bi, plaka, gx, gy, gr, aw, ah, placed, pS, pX, pY, pR
            kalan = kalan - 1
            plakadaki = plakadaki + 1
        End If
    Loop

    ext = SonPlakaAlani(n, plaka, aw, ah, pS, pX, pY, pR)
    PackGlobal = plaka
End Function

Private Function PackSeq(ByVal rule As Long, ByVal n As Long, aw() As Double, ah() As Double, ord() As Long, _
                         ByVal SW As Double, ByVal SH As Double, ByVal allowRot As Boolean, _
                         pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, ByRef ext As Double) As Long
    Dim placed() As Boolean, kalan As Long, plaka As Long, plakadaki As Long
    Dim k As Long, i As Long, x As Double, y As Double, rt As Boolean, s1 As Double, s2 As Double

    ReDim placed(1 To n): ReDim pS(1 To n): ReDim pX(1 To n): ReDim pY(1 To n): ReDim pR(1 To n)
    kalan = n: plaka = 0

    Do While kalan > 0
        plaka = plaka + 1
        plakadaki = 0
        FreeInit SW, SH
        For k = 1 To n
            i = ord(k)
            If Not placed(i) Then
                If EnIyiYer(rule, aw(i), ah(i), allowRot, x, y, rt, s1, s2) Then
                    Yerlestir i, plaka, x, y, rt, aw, ah, placed, pS, pX, pY, pR
                    kalan = kalan - 1
                    plakadaki = plakadaki + 1
                End If
            End If
        Next k
        If plakadaki = 0 Then PackSeq = -1: Exit Function
    Loop

    ext = SonPlakaAlani(n, plaka, aw, ah, pS, pX, pY, pR)
    PackSeq = plaka
End Function

Private Sub Yerlestir(ByVal i As Long, ByVal plaka As Long, ByVal x As Double, ByVal y As Double, ByVal rt As Boolean, _
                      aw() As Double, ah() As Double, placed() As Boolean, _
                      pS() As Long, pX() As Double, pY() As Double, pR() As Boolean)
    placed(i) = True
    pS(i) = plaka: pX(i) = x: pY(i) = y: pR(i) = rt
    If rt Then
        PlaceRect x, y, ah(i), aw(i)
    Else
        PlaceRect x, y, aw(i), ah(i)
    End If
End Sub

' Bir parça için mevcut boş alanlar arasında en iyi yer
Private Function EnIyiYer(ByVal rule As Long, ByVal w0 As Double, ByVal h0 As Double, ByVal allowRot As Boolean, _
                          ByRef bxp As Double, ByRef byp As Double, ByRef bRot As Boolean, _
                          ByRef b1 As Double, ByRef b2 As Double) As Boolean
    Dim o As Long, r As Long, w As Double, h As Double, s1 As Double, s2 As Double
    b1 = 1E+300: b2 = 1E+300
    For o = 0 To 1
        If o = 0 Then
            w = w0: h = h0
        Else
            w = h0: h = w0
        End If
        If o = 0 Or (allowRot And Abs(w - h) > EPS) Then
            For r = 1 To fc
                If w <= fw(r) + EPS And h <= fh(r) + EPS Then
                    Puan rule, r, w, h, s1, s2
                    If s1 < b1 - EPS Or (Abs(s1 - b1) <= EPS And s2 < b2 - EPS) Then
                        b1 = s1: b2 = s2
                        bxp = fx(r): byp = fy(r): bRot = (o = 1)
                        EnIyiYer = True
                    End If
                End If
            Next r
        End If
    Next o
End Function

Private Sub Puan(ByVal rule As Long, ByVal r As Long, ByVal w As Double, ByVal h As Double, _
                 ByRef s1 As Double, ByRef s2 As Double)
    Dim lw As Double, lh As Double
    lw = fw(r) - w
    lh = fh(r) - h
    Select Case rule
        Case 0      ' En iyi kısa kenar uyumu
            s1 = Min2(lw, lh): s2 = Max2(lw, lh)
        Case 1      ' En iyi uzun kenar uyumu
            s1 = Max2(lw, lh): s2 = Min2(lw, lh)
        Case 2      ' En iyi alan uyumu
            s1 = fw(r) * fh(r) - w * h: s2 = Min2(lw, lh)
        Case 3      ' Satır satır (alttan)
            s1 = fy(r) + h: s2 = fx(r)
        Case Else   ' Sütun sütun (soldan)
            s1 = fx(r) + w: s2 = fy(r)
    End Select
End Sub

Private Function SonPlakaAlani(ByVal n As Long, ByVal plaka As Long, aw() As Double, ah() As Double, _
                               pS() As Long, pX() As Double, pY() As Double, pR() As Boolean) As Double
    Dim i As Long, w As Double, h As Double, mx As Double, my As Double
    For i = 1 To n
        If pS(i) = plaka Then
            If pR(i) Then
                w = ah(i): h = aw(i)
            Else
                w = aw(i): h = ah(i)
            End If
            If pX(i) + w > mx Then mx = pX(i) + w
            If pY(i) + h > my Then my = pY(i) + h
        End If
    Next i
    If pRulo Then
        SonPlakaAlani = my
    Else
        SonPlakaAlani = mx * my
    End If
End Function

Private Sub FreeInit(ByVal W As Double, ByVal H As Double)
    ReDim fx(1 To 1): ReDim fy(1 To 1): ReDim fw(1 To 1): ReDim fh(1 To 1)
    fx(1) = 0: fy(1) = 0: fw(1) = W: fh(1) = H
    fc = 1
End Sub

Private Sub TAdd(ByVal x As Double, ByVal y As Double, ByVal w As Double, ByVal h As Double)
    If w <= EPS Or h <= EPS Then Exit Sub
    tc = tc + 1
    tx(tc) = x: ty(tc) = y: tw(tc) = w: th(tc) = h
End Sub

Private Function TIn(ByVal i As Long, ByVal j As Long) As Boolean
    TIn = (tx(i) >= tx(j) - EPS And ty(i) >= ty(j) - EPS And _
           tx(i) + tw(i) <= tx(j) + tw(j) + EPS And ty(i) + th(i) <= ty(j) + th(j) + EPS)
End Function

Private Sub PlaceRect(ByVal x As Double, ByVal y As Double, ByVal w As Double, ByVal h As Double)
    Dim i As Long, j As Long, cnt As Long, keep() As Boolean
    Dim ax As Double, ay As Double, aww As Double, ahh As Double

    tc = 0
    ReDim tx(1 To fc * 4 + 4): ReDim ty(1 To fc * 4 + 4)
    ReDim tw(1 To fc * 4 + 4): ReDim th(1 To fc * 4 + 4)

    For i = 1 To fc
        ax = fx(i): ay = fy(i): aww = fw(i): ahh = fh(i)
        If x >= ax + aww - EPS Or x + w <= ax + EPS Or y >= ay + ahh - EPS Or y + h <= ay + EPS Then
            TAdd ax, ay, aww, ahh
        Else
            If x > ax + EPS Then TAdd ax, ay, x - ax, ahh
            If x + w < ax + aww - EPS Then TAdd x + w, ay, ax + aww - x - w, ahh
            If y > ay + EPS Then TAdd ax, ay, aww, y - ay
            If y + h < ay + ahh - EPS Then TAdd ax, y + h, aww, ay + ahh - y - h
        End If
    Next i

    If tc = 0 Then fc = 0: Exit Sub

    ReDim keep(1 To tc)
    For i = 1 To tc: keep(i) = True: Next i
    For i = 1 To tc
        For j = 1 To tc
            If i <> j And keep(j) Then
                If TIn(i, j) Then
                    If (Not TIn(j, i)) Or j < i Then keep(i) = False: Exit For
                End If
            End If
        Next j
    Next i

    ReDim fx(1 To tc): ReDim fy(1 To tc): ReDim fw(1 To tc): ReDim fh(1 To tc)
    cnt = 0
    For i = 1 To tc
        If keep(i) Then
            cnt = cnt + 1
            fx(cnt) = tx(i): fy(cnt) = ty(i): fw(cnt) = tw(i): fh(cnt) = th(i)
        End If
    Next i
    fc = cnt
End Sub

Private Function Min2(ByVal a As Double, ByVal b As Double) As Double
    If a < b Then Min2 = a Else Min2 = b
End Function

Private Function Max2(ByVal a As Double, ByVal b As Double) As Double
    If a > b Then Max2 = a Else Max2 = b
End Function
