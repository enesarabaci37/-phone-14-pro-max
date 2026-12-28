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
Private Const VARSAYILAN_AYAR As String = "birim=1;gen=1000;yuk=700;kenar=5;bosluk=3;adet=1;dondur=1;kalite=1;baslangic=0;kontur=1;sayfa=0;cerceve=1;etiket=1;grupla=0;sayfaboyut=0;plakayer=0;plakaara=50;canli=1;rulo=1;kopya=0;tur=0"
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

' --- Gerçek şekil dizme
Private Const SEKIL_SEG_SINIR As Long = 4000
Private Const SEKIL_NOKTA_SINIR As Long = 600000
Private pTur As Long                    ' 0: dikdörtgen, 1: gerçek şekil
Private rO() As Long                    ' parçanın dönüşü: 0..3 x 90 derece (saat yönünün tersine)
Private iAlan() As Double               ' parçanın alanı (mm2)
Private sonucSekil As Boolean           ' son sonuç gerçek şekil dizmesinden mi
Private sekilNot As String
Private hesaplaniyor As Boolean, bekleyenDegisiklik As Boolean, durdur As Boolean
Private donusIsaret As Long
Private sekilImza As String, sekilApiYok As Boolean
Private srcTamam() As Boolean, srcIlk() As Long, srcAdet() As Long
Private srcGW() As Double, srcGH() As Double, srcExL() As Double, srcExB() As Double
Private srcOW() As Double, srcOH() As Double, srcAlan() As Double
Private ptX() As Single, ptY() As Single, ptYeni() As Boolean, ptEgri() As Boolean
Private ptN As Long, okX0 As Double, okY0 As Double
Private mCz As Double, mUz As Long
Private mNx() As Long, mNy() As Long, mOff() As Long, mGenis() As Long, mGenisSat() As Long
Private mAtla() As Boolean, mWo() As Double, mHo() As Double
Private mL() As Long, mR() As Long
Private gCols As Long, gRows As Long, gUsW As Double, gUsH As Double
Private gRun() As Long, gKirli() As Boolean, gBosSay() As Long
Private sDevY() As Long, sDevX() As Long
Private eS() As Long, eO() As Long        ' bir ızgara denemesinin en iyi sonucu
' sıkıştırma: yerleşmiş parçaların dış hatları (motor çerçevesi, mm)
Private kX() As Double, kY() As Double, kYeni() As Boolean, kEgri() As Boolean
Private kIlk() As Long, kAdet() As Long, kKont() As Double
Private kx1() As Double, ky1() As Double, kx2() As Double, ky2() As Double
Private bm() As Byte, bmW As Long, bmH As Long, bmSatir As Long, bmSayac As Long
Private onKlasor As String
Private bmBos() As Byte, bmBosW As Long, bmBosH As Long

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
Private cmbPlakaYer As MSForms.ComboBox, cmbTur As MSForms.ComboBox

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
    Me.Height = 630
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
        .Left = 12: .Top = 70: .Width = 400: .Height = 424
        .Caption = ""
        .BackColor = RGB(236, 238, 240)
        .SpecialEffect = fmSpecialEffectFlat
        .BorderStyle = fmBorderStyleSingle
        .BorderColor = rCizgi
    End With

    Set btnOnceki = Dugme(Me, ChrW(&H2039), 12, 500, 26, 22, "Önceki plaka")
    Set lblPlaka = Etiket(Me, "", 42, 503, 100, 16)
    YaziStili lblPlaka, FONT_KALIN, 9, rYazi
    lblPlaka.TextAlign = fmTextAlignCenter
    Set btnSonraki = Dugme(Me, ChrW(&H203A), 146, 500, 26, 22, "Sonraki plaka")
    btnOnceki.Font.Size = 13
    btnSonraki.Font.Size = 13

    RenkKutusu 190, RGB(178, 226, 220), RGB(20, 150, 135)
    Set lb = Etiket(Me, "Normal", 204, 503, 44, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama
    RenkKutusu 252, RGB(214, 232, 160), RGB(120, 150, 30)
    Set lb = Etiket(Me, "Döndürülmüş", 266, 503, 70, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama
    RenkKutusu 340, RGB(255, 255, 255), RGB(220, 40, 40)
    Set lb = Etiket(Me, "Plaka", 354, 503, 50, 14)
    YaziStili lb, FONT_INCE, 8.5, rAciklama

    ' ---------- Alt çubuk ----------
    Set lb = Etiket(Me, "", 0, 530, 780, 1)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = rCizgi
    KutuEkle 1, "Kullanılan boy", 12
    KutuEkle 2, "Kullanım", 114
    KutuEkle 3, "Fire", 216
    KutuEkle 4, "Nesne / Plaka", 318
    Set lblBilgi = Etiket(Me, "", 12, 582, 736, 14)
    YaziStili lblBilgi, FONT_INCE, 8.5, rAciklama

    Set btnOnizle = Dugme(Me, "Yenile", 424, 540, 70, 28, _
        "Seçimi yeniden okur ve önizlemeyi hesaplar (nesnelere dokunmaz)")
    Set btnUygula = Dugme(Me, "Uygula", 498, 540, 70, 28, _
        "Nesneleri önizlemedeki gibi dizer, pencere açık kalır")
    Set btnTamam = Dugme(Me, "Diz ve Kapat", 572, 540, 102, 28, _
        "Nesneleri dizer ve pencereyi kapatır")
    btnTamam.BackColor = rAna
    btnTamam.ForeColor = RGB(255, 255, 255)
    btnTamam.Font.Name = FONT_KALIN
    btnTamam.Default = True
    btnTamam.ControlTipText = "Nesneleri dizer ve pencereyi kapatır (Enter)"
    Set btnIptal = Dugme(Me, "Kapat", 678, 540, 70, 28, "Hiçbir şey yapmadan kapatır (Esc)")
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
        .Left = 424: .Top = 138: .Width = 326: .Height = 386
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
    Set cmbTur = ListeSatiri(pg, "Dizme türü", "Kutu olarak ya da gerçek şekliyle", 182, _
        "Dikdörtgen (hızlı)|Gerçek şekil (iç içe)", True, _
        "Dikdörtgen: her nesne kapladığı kutuya göre dizilir, kartvizit / afiş gibi köşeli işlerde en iyisidir. " & _
        "Gerçek şekil: yuvarlak ve girintili nesneler birbirinin boşluğuna oturtulur; sticker ve kesim işlerinde fireyi düşürür, biraz daha yavaştır.")
    Set txtBosluk = SayiSatiri(pg, "Nesne arası boşluk", "Nesneler arasında kalacak en az mesafe", 212, True, False, 0)
    Set txtAdet = SayiSatiri(pg, "Adet", "Her nesneden kaç tane dizilsin", 242, False, True, 1)
    Set cmbDondur = ListeSatiri(pg, "Döndürme", "Yan çevirip daha az fire verir", 272, _
        "Döndürme yok|90° döndürebilir", True, _
        "Nesneler çevrilebilirse plakaya daha sıkı yerleşir (gerçek şekil dizmede 90, 180 ve 270 derece denenir). Yönü önemli işlerde 'Döndürme yok' seçin.")
    Set cmbKalite = ListeSatiri(pg, "Arama", "Kaç farklı yerleşim denensin", 302, _
        "Hızlı|Dengeli (önerilen)|En az fire", True, _
        "Hızlı: en az denemeyle sonuç.  Dengeli: birkaç farklı yerleşim dener.  En az fire: daha çok deneme yapar ve daha ince hesaplar, birkaç saniye sürebilir.")
    Set cmbBasla = ListeSatiri(pg, "Başlangıç", "Dizme hangi köşeden başlasın", 332, _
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
    Set txtPlakaAra = SayiSatiri(pg, "Plakalar arası", "Yalnızca yeni plaka açılırsa kullanılır", 244, True, False, 0)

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
    Set lb = Etiket(Me, "", l, 535, 98, 42)
    lb.BackStyle = fmBackStyleOpaque
    lb.BackColor = RGB(255, 255, 255)
    lb.BorderStyle = fmBorderStyleSingle
    lb.BorderColor = rCizgi
    Set lb = Etiket(Me, "—", l + 8, 537, 86, 22)
    YaziStili lb, FONT_KALIN, 13, rYazi
    Set kutuDeger(i) = lb
    Set lb = Etiket(Me, baslik, l + 8, 560, 86, 13)
    YaziStili lb, FONT_INCE, 7.5, rAciklama
End Sub

Private Sub RenkKutusu(ByVal l As Single, ByVal ic As Long, ByVal kenar As Long)
    Dim lb As MSForms.Label
    Set lb = Etiket(Me, "", l, 505, 10, 10)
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
    If hesaplaniyor Then
        ' Hesap sürerken ayar değişti: süren hesabı kes, yeni ayarla tekrar hesapla
        bekleyenDegisiklik = True
        durdur = True
        Exit Sub
    End If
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
    If hesaplaniyor Then Exit Sub
    sekilImza = ""
    Hesapla
    gosterPlaka = 1
    Ciz
End Sub

Private Sub btnOnceki_Click()
    If hesaplaniyor Then Exit Sub
    gosterPlaka = gosterPlaka - 1
    Ciz
End Sub

Private Sub btnSonraki_Click()
    If hesaplaniyor Then Exit Sub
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
    If hesaplaniyor Then Exit Sub
    SonAyarlariKaydet
    Uygula
End Sub

Private Sub btnTamam_Click()
    If hesaplaniyor Then Exit Sub
    SonAyarlariKaydet
    If Uygula() Then Unload Me
End Sub

Private Sub btnIptal_Click()
    If hesaplaniyor Then
        ' Hesap sürüyor: önce hesabı durdur (pencere bir sonraki tıklamada kapanır)
        durdur = True
        lblBilgi.Caption = "Hesap durduruluyor..."
        Exit Sub
    End If
    SonAyarlariKaydet
    Unload Me
End Sub

Private Sub UserForm_QueryClose(Cancel As Integer, CloseMode As Integer)
    If hesaplaniyor Then
        Cancel = True
        durdur = True
        lblBilgi.Caption = "Hesap durduruluyor..."
        Exit Sub
    End If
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
    s = s & ";tur=" & cmbTur.ListIndex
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
    ListeAyarla cmbTur, Deger(s, "tur", 0)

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
    ' Hesap sürerken ikinci kez çağrılırsa (DoEvents sırasında tıklama) sıraya alınır
    If hesaplaniyor Then
        bekleyenDegisiklik = True
        Exit Sub
    End If
    On Error Resume Next
    hesaplaniyor = True
    DugmeDurumu False
    Do
        bekleyenDegisiklik = False
        durdur = False
        HesaplaIc
    Loop While bekleyenDegisiklik
    hesaplaniyor = False
    DugmeDurumu True
End Sub

' Hesap sürerken dizme düğmeleri kapatılır, "Kapat" düğmesi "Durdur" olur
Private Sub DugmeDurumu(ByVal acik As Boolean)
    On Error Resume Next
    btnTamam.Enabled = acik
    btnUygula.Enabled = acik
    btnOnizle.Enabled = acik
    If acik Then
        btnIptal.Caption = "Kapat"
    Else
        btnIptal.Caption = "Durdur"
    End If
End Sub

Private Sub HesaplaIc()
    Dim doc As Object, sr As Object, eskiBirim As Long, birimDegisti As Boolean
    Dim m As Long, n As Long, i As Long, c As Long, k As Long, adet As Long
    Dim bx As Double, byy As Double, bw As Double, bh As Double
    Dim w0() As Double, h0() As Double, aw() As Double, ah() As Double
    Dim matW As Double, matH As Double, usW As Double, usH As Double
    Dim allowRot As Boolean, kalite As Long, okundu As Boolean
    Dim sh As Shape

    hesapOK = False
    rSheets = 0
    nItem = 0
    sonucSekil = False
    sekilNot = ""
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
    pTur = cmbTur.ListIndex

    If matW <= 0 Or matH <= 0 Then hesapMesaj = "Malzeme genişliği ve boyu 0'dan büyük olmalı.": Exit Sub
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
    birimDegisti = True
    For i = 1 To m
        adim = "nesne ölçüleri " & i & "/" & m
        Set sh = secS(i)
        sh.GetBoundingBox bx, byy, bw, bh, pKontur
        w0(i) = bw: h0(i) = bh
    Next i
    doc.Unit = eskiBirim
    birimDegisti = False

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
    adim = "parça listesi"
    n = m * adet
    ReDim iSrc(1 To n): ReDim iKop(1 To n): ReDim iW(1 To n): ReDim iH(1 To n)
    ReDim iAlan(1 To n)
    ReDim aw(1 To n): ReDim ah(1 To n)
    k = 0
    For i = 1 To m
        For c = 1 To adet
            k = k + 1
            iSrc(k) = i: iKop(k) = c
            iW(k) = w0(i): iH(k) = h0(i)
            aw(k) = w0(i) + pGap: ah(k) = h0(i) + pGap
            iAlan(k) = w0(i) * h0(i)
        Next c
    Next i
    nItem = n
    pMatW = matW: pMatH = matH
    pSW = usW + pGap: pSH = usH + pGap

    adim = "yerleşim hesabı"
    lblBilgi.Caption = "Hesaplanıyor..."
    DoEvents
    If pTur = 1 And kalite > 1 Then
        ' Gerçek şekil dizmede asıl arama şekil motorunda yapılır; dikdörtgen hesabı kısa tutulur
        rSheets = EnIyiYerlesim(n, aw, ah, pSW, pSH, allowRot, 1, ARAMA_SAYISI)
    Else
        rSheets = EnIyiYerlesim(n, aw, ah, pSW, pSH, allowRot, kalite, ARAMA_SAYISI)
    End If
    If rSheets <= 0 Then
        hesapMesaj = "Yerleşim bulunamadı."
        Exit Sub
    End If
    ReDim rO(1 To n)
    For k = 1 To n
        If rR(k) Then rO(k) = 1
    Next k
    SonucOzetle n

    ' --- Gerçek şekil dizme (dikdörtgen sonucundan iyiyse onun yerine geçer)
    If pTur = 1 And Not durdur Then
        If TekSiraYeterli(n, allowRot) Then
            sekilNot = "Nesneler tek sıraya sığıyor; bundan kısası olamayacağı için düz dizildi."
        Else
            adim = "şekil okuma"
            doc.Unit = cdrMillimeter
            birimDegisti = True
            okundu = SekilleriOkuGuvenli(m)
            doc.Unit = eskiBirim
            birimDegisti = False
            If okundu And Not durdur Then
                For k = 1 To n
                    If srcTamam(iSrc(k)) Then iAlan(k) = srcAlan(iSrc(k))
                Next k
                adim = "şekil dizme"
                If SekilDene(n, m, allowRot, kalite, usW, usH) Then
                    sonucSekil = True
                    SonucOzetle n
                End If
            End If
        End If
    End If

    hesapOK = True
    Exit Sub

Hata:
    hesapMesaj = "Hesaplama hatası (" & adim & "): " & Err.Description & " [" & Err.Number & "]"
    hesapOK = False
    If birimDegisti Then
        On Error Resume Next
        doc.Unit = eskiBirim
    End If
End Sub

' Rulo işinde tüm nesneler tek sıraya sığmışsa ve boy en uzun nesne kadarsa daha iyisi yoktur
Private Function TekSiraYeterli(ByVal n As Long, ByVal allowRot As Boolean) As Boolean
    Dim k As Long, d As Double, enUzun As Double
    If Not pRulo Or rSheets <> 1 Then Exit Function
    For k = 1 To n
        If allowRot Then d = Min2(iW(k), iH(k)) Else d = iH(k)
        If d > enUzun Then enUzun = d
    Next k
    TekSiraYeterli = (ustY(1) - pGap <= enUzun + 0.001)
End Function

' Şekil okuma bir hata verirse hesap dikdörtgen dizmeyle sürer
Private Function SekilleriOkuGuvenli(ByVal m As Long) As Boolean
    On Error GoTo Olmadi
    SekilleriOku m
    SekilleriOkuGuvenli = True
    Exit Function
Olmadi:
    sekilImza = ""
    sekilNot = "Şekiller okunamadı (" & Err.Description & "), dikdörtgen dizme kullanıldı."
    SekilleriOkuGuvenli = False
End Function

' Şekil dizme bir hata verirse dikdörtgen sonucu geçerli kalır
Private Function SekilDene(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal kalite As Long, _
                           ByVal usW As Double, ByVal usH As Double) As Boolean
    On Error GoTo Olmadi
    SekilDene = SekilYerlesimi(n, m, allowRot, kalite, usW, usH)
    Exit Function
Olmadi:
    sekilNot = "Gerçek şekil dizme çalışmadı (" & Err.Description & "), dikdörtgen dizme kullanıldı."
    SekilDene = False
End Function

' Her plaka için ortalama kaydırmasını ve kullanılan boyu hesaplar
Private Sub SonucOzetle(ByVal n As Long)
    Dim k As Long, s As Long, w As Double, h As Double, sag As Double, ust As Double
    ReDim ortaKay(1 To rSheets)
    ReDim ustY(1 To rSheets)
    For k = 1 To n
        If (rO(k) And 1) = 1 Then
            w = iH(k): h = iW(k)
        Else
            w = iW(k): h = iH(k)
        End If
        s = rS(k)
        sag = rX(k) + w + pGap
        ust = rY(k) + h + pGap
        If sag > ortaKay(s) Then ortaKay(s) = sag
        If ust > ustY(s) Then ustY(s) = ust
    Next k
    For s = 1 To rSheets
        ortaKay(s) = (pSW - ortaKay(s)) / 2
        If ortaKay(s) < 0 Then ortaKay(s) = 0
    Next s
End Sub

'=====================================================================
'  ÖNİZLEME ÇİZİMİ
'=====================================================================
Private Sub Ciz()
    Dim k As Long, adet As Long, dolu As Double, hs As Double, cizildi As Boolean
    Dim lb As MSForms.Label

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

    ' Gerçek şekil sonucu resim olarak, dikdörtgen sonucu kutularla çizilir
    If sonucSekil Then cizildi = CizResim(hs)
    If Not cizildi Then CizKutular hs

    For k = 1 To nItem
        If rS(k) = gosterPlaka Then
            adet = adet + 1
            dolu = dolu + iAlan(k)
        End If
    Next k

    lblPlaka.Caption = "Plaka " & gosterPlaka & " / " & rSheets
    btnOnceki.Enabled = (gosterPlaka > 1)
    btnSonraki.Enabled = (gosterPlaka < rSheets)

    kutuDeger(1).Caption = BoyYazi(hs) & " " & BirimAdi()
    kutuDeger(2).Caption = "%" & Format(100 * dolu / (pMatW * hs), "0.0")
    kutuDeger(3).Caption = "%" & Format(100 - 100 * dolu / (pMatW * hs), "0.0")
    kutuDeger(4).Caption = nItem & " / " & rSheets

    If sekilNot <> "" Then
        lblBilgi.Caption = "Bu plakada " & adet & " nesne var.  " & sekilNot
    Else
        lblBilgi.Caption = "Bu plakada " & adet & " nesne var.  Malzeme: " & OlcuYazi(pMatW) & " " & BirimAdi() & _
                           IIf(pRulo, " en, boyu en fazla " & OlcuYazi(pMatH) & " " & BirimAdi() & ".", _
                                      " x " & OlcuYazi(pMatH) & " " & BirimAdi() & " plaka.")
    End If
    lblBilgi.Caption = lblBilgi.Caption & "  Nesne arası boşluk: " & OlcuYazi(pGap) & " " & BirimAdi() & "."
End Sub

' Gösterilen plakayı ve nesnelerin kutularını etiketlerle çizer
Private Sub CizKutular(ByVal hs As Double)
    Dim PW As Double, PH As Double, sc As Double, sx As Double, sy As Double
    Dim k As Long, c As Long
    Dim x As Double, y As Double, w As Double, h As Double
    Dim lb As MSForms.Label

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
        If rS(k) = gosterPlaka And c < MAKS_ONIZLEME Then
            c = c + 1
            Konum k, x, y, w, h
            Set lb = frOn.Controls.Add("Forms.Label.1")
            With lb
                .Left = sx + (pKenar + x) * sc
                .Top = sy + (hs - pKenar - y - h) * sc
                .Width = Max2(w * sc, 1)
                .Height = Max2(h * sc, 1)
                .BorderStyle = fmBorderStyleSingle
                If rO(k) <> 0 Then
                    .BackColor = RGB(214, 232, 160)
                    .BorderColor = RGB(120, 150, 30)
                Else
                    .BackColor = RGB(178, 226, 220)
                    .BorderColor = RGB(20, 150, 135)
                End If
                .ControlTipText = "Nesne " & iSrc(k) & IIf(iKop(k) > 1, " (kopya " & iKop(k) & ")", "") & ": " & _
                                  OlcuYazi(iW(k)) & " x " & OlcuYazi(iH(k)) & " " & BirimAdi() & _
                                  IIf(rO(k) <> 0, "  - " & (90 * rO(k)) & "° döndürüldü", "")
            End With
        End If
    Next k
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

' k. parçanın plaka içi konumu (kenar payı hariç) ve döndürülmüş kutu ölçüsü (mm)
Private Sub Konum(ByVal k As Long, ByRef x As Double, ByRef y As Double, ByRef w As Double, ByRef h As Double)
    If (rO(k) And 1) = 1 Then
        w = iH(k): h = iW(k)
    Else
        w = iW(k): h = iH(k)
    End If
    x = rX(k)
    y = rY(k)
    If sonucSekil Then
        ' Gerçek şekil sonucu zaten gerçek konumdadır; yalnızca ortalama uygulanır
        If pBasla = 1 Then x = x + ortaKay(rS(k))
        Exit Sub
    End If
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

    If hesaplaniyor Then Exit Function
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

    ' Gerçek şekil dizmede döndürme yönü bir nesne üzerinde ölçülür
    donusIsaret = 1
    If sonucSekil Then
        adim = "dönüş yönü"
        donusIsaret = DonusYonuOlc(shp)
    End If

    ' Yerleştir
    adim = "yerleştirme"
    For k = 1 To nItem
        s = rS(k)
        If yer = 2 And s > 1 Then shp(k).MoveToLayer sayfalar(s).ActiveLayer
        If rO(k) <> 0 Then shp(k).Rotate 90 * rO(k) * donusIsaret
        shp(k).GetBoundingBox bx, byy, bw, bh, pKontur
        PlakaOrijin s, yer, ara, sayfalar, ox, oy
        Konum k, x, y, w, h
        shp(k).Move (ox + pKenar + x) - bx, (oy + pKenar + y) - byy
        GrupEkle grp(s), shp(k)
        dolu(s) = dolu(s) + iAlan(k)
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
        If Not KendiCizimimiz(o) Then
            m = m + 1
            ReDim Preserve secS(1 To m)
            Set secS(m) = o
        End If
    Next o
    SecimDiziyeAl = m
End Function

' Programın önceki dizmede çizdiği plaka çerçevesi ve bilgi yazısı mı?
Private Function KendiCizimimiz(ByVal o As Object) As Boolean
    Dim ad As String
    On Error Resume Next
    ad = o.Name
    If ad = "Plaka bilgisi" Then
        KendiCizimimiz = True
    ElseIf VBA.Left$(ad, 6) = "Plaka " Then
        If IsNumeric(VBA.Mid$(ad, 7)) Then KendiCizimimiz = True
    End If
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
    Dim altSinir As Double, oncekiS As Long, oncekiExt As Double, iyilesmeyen As Long

    ReDim key(1 To n)
    bestS = 0
    t0 = Timer

    ' Alt sınır: rulo işinde boy en uzun nesneden kısa olamaz.
    ' Sonuç tek sıraya sığdıysa daha iyisi olmadığı için arama hemen biter.
    For i = 1 To n
        If allowRot Then ext = Min2(aw(i), ah(i)) Else ext = ah(i)
        If ext > altSinir Then altSinir = ext
    Next i

    ' 1) Genel en iyi seçim (her adımda tüm parçalar arasından en uygunu)
    For i = 1 To n
        key(i) = Max2(aw(i), ah(i)) * 10000000000# + aw(i) * ah(i)
    Next i
    ord = SiraOlustur(key, n)
    For rule = 0 To 4
        s = PackGlobal(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)
        EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt
    Next rule
    If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then
        EnIyiYerlesim = bestS
        Exit Function
    End If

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
            If durdur Then Exit For
            If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then Exit For
        Next d
    End If
    If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then
        EnIyiYerlesim = bestS
        Exit Function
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
            oncekiS = bestS: oncekiExt = bestExt
            For rule = 0 To 4
                s = PackSeq(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)
                EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt
            Next rule
            lblBilgi.Caption = "En az fire aranıyor... " & d & " / " & arama
            DoEvents
            ' On denemedir iyileşme yoksa ya da süre dolduysa aramayı bırak
            If bestS = oncekiS And bestExt >= oncekiExt - EPS Then
                iyilesmeyen = iyilesmeyen + 1
            Else
                iyilesmeyen = 0
            End If
            If iyilesmeyen >= 10 Then Exit For
            If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then Exit For
            If durdur Or Abs(Timer - t0) > 12 Then Exit For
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

'=====================================================================
'  GERÇEK ŞEKİL DİZME
'  Nesnelerin dış hatları okunur, ince bir ızgaraya işlenir ve parçalar
'  birbirinin boşluklarına oturtulur (0 / 90 / 180 / 270 derece).
'  Bir nesnenin şekli okunamazsa o nesne kutu (dikdörtgen) sayılır.
'=====================================================================

' ---------- Şekilleri okuma ----------

Private Function Kimlik(ByVal sh As Object) As String
    On Error Resume Next
    Kimlik = "?" & CStr(Timer) & CStr(Rnd)
    Kimlik = CStr(sh.StaticID)
End Function

' Seçimdeki nesnelerin dış hatlarını okur. Seçim değişmediyse eski okuma kullanılır.
' Belge birimi mm iken çağrılmalıdır.
Private Sub SekilleriOku(ByVal m As Long)
    Dim i As Long, imza As String, sh As Shape, t0 As Single
    Dim gx As Double, gy As Double, gw As Double, gh As Double

    imza = CStr(m)
    For i = 1 To m
        Set sh = secS(i)
        sh.GetBoundingBox gx, gy, gw, gh, False
        imza = imza & "|" & Kimlik(sh) & ":" & Format(gw, "0.00") & "x" & Format(gh, "0.00")
    Next i
    If imza = sekilImza Then Exit Sub
    sekilImza = ""

    ReDim srcTamam(1 To m + 1): ReDim srcIlk(1 To m + 1): ReDim srcAdet(1 To m + 1)
    ReDim srcGW(1 To m + 1): ReDim srcGH(1 To m + 1)
    ReDim srcExL(1 To m + 1): ReDim srcExB(1 To m + 1)
    ReDim srcOW(1 To m + 1): ReDim srcOH(1 To m + 1): ReDim srcAlan(1 To m + 1)
    ReDim ptX(1 To 8192): ReDim ptY(1 To 8192): ReDim ptYeni(1 To 8192): ReDim ptEgri(1 To 8192)
    ptN = 0
    sekilApiYok = False
    t0 = Timer
    For i = 1 To m
        Set sh = secS(i)
        KaynakOku i, sh, (durdur Or Abs(Timer - t0) > 30)
        srcAlan(i) = AlanHesapla(i)
        If i Mod 3 = 0 Then
            lblBilgi.Caption = "Şekiller okunuyor...  " & i & " / " & m
            DoEvents
        End If
    Next i
    If Not durdur Then sekilImza = imza
End Sub

' i. kaynağın kutu ölçülerini ve (kutuYeter değilse) dış hattını okur
Private Sub KaynakOku(ByVal i As Long, ByVal sh As Shape, ByVal kutuYeter As Boolean)
    Dim gx As Double, gy As Double, gw As Double, gh As Double
    Dim ox As Double, oy As Double, ow As Double, oh As Double

    sh.GetBoundingBox gx, gy, gw, gh, False
    sh.GetBoundingBox ox, oy, ow, oh, True
    srcGW(i) = gw: srcGH(i) = gh
    srcExL(i) = Max2(gx - ox, 0): srcExB(i) = Max2(gy - oy, 0)
    srcOW(i) = Max2(ow, gw): srcOH(i) = Max2(oh, gh)
    srcIlk(i) = ptN + 1
    srcAdet(i) = 0
    srcTamam(i) = False
    If kutuYeter Or sekilApiYok Then Exit Sub
    If ptN >= SEKIL_NOKTA_SINIR Then Exit Sub
    If SekilOku(sh, gx, gy, gw, gh) Then
        srcTamam(i) = True
        srcAdet(i) = ptN - srcIlk(i) + 1
    Else
        ptN = srcIlk(i) - 1
    End If
End Sub

' Bir nesnenin dış hattını nokta listesine ekler. Olmazsa False döner.
Private Function SekilOku(ByVal sh As Object, ByVal gx As Double, ByVal gy As Double, _
                          ByVal gw As Double, ByVal gh As Double) As Boolean
    Dim ilk As Long, i As Long, tol As Double
    Dim enKucukX As Double, enBuyukX As Double, enKucukY As Double, enBuyukY As Double

    ilk = ptN + 1
    On Error GoTo Olmadi
    If gw <= 0.01 Or gh <= 0.01 Then GoTo Olmadi
    okX0 = gx: okY0 = gy
    YaprakOku sh, 0
    If ptN < ilk + 2 Then GoTo Olmadi

    ' Doğrulama: noktalar kutunun içinde olmalı ve kutuyu doldurmalı
    tol = 0.5 + 0.01 * Max2(gw, gh)
    enKucukX = 1E+30: enKucukY = 1E+30: enBuyukX = -1E+30: enBuyukY = -1E+30
    For i = ilk To ptN
        If ptX(i) < enKucukX Then enKucukX = ptX(i)
        If ptX(i) > enBuyukX Then enBuyukX = ptX(i)
        If ptY(i) < enKucukY Then enKucukY = ptY(i)
        If ptY(i) > enBuyukY Then enBuyukY = ptY(i)
    Next i
    If enKucukX < -tol Or enKucukY < -tol Or enBuyukX > gw + tol Or enBuyukY > gh + tol Then GoTo Olmadi
    If enKucukX > tol Or enKucukY > tol Or enBuyukX < gw - tol Or enBuyukY < gh - tol Then GoTo Olmadi
    SekilOku = True
    Exit Function
Olmadi:
    ptN = ilk - 1
    SekilOku = False
End Function

' Grupların içine girer; her yaprak nesnenin eğrisini (olmazsa kutusunu) ekler
Private Sub YaprakOku(ByVal sh As Object, ByVal derinlik As Long)
    Dim c As Object, cv As Object, alt As Object
    If SekilTuru(sh) = cdrGroupShape And derinlik < 10 Then
        Set alt = AltSekiller(sh)
        If Not alt Is Nothing Then
            For Each c In alt
                YaprakOku c, derinlik + 1
            Next c
            Exit Sub
        End If
    End If
    Set cv = EgriAl(sh)
    If Not cv Is Nothing Then
        If EgriOku(cv) Then Exit Sub
    End If
    KutuNoktalari sh
End Sub

Private Function SekilTuru(ByVal sh As Object) As Long
    On Error Resume Next
    SekilTuru = -1
    SekilTuru = sh.Type
End Function

Private Function AltSekiller(ByVal sh As Object) As Object
    On Error Resume Next
    Set AltSekiller = sh.Shapes
End Function

Private Function EgriAl(ByVal sh As Object) As Object
    On Error Resume Next
    Set EgriAl = sh.DisplayCurve
End Function

' Eğrisi okunamayan nesne (resim vb.) kutusuyla temsil edilir
Private Sub KutuNoktalari(ByVal sh As Object)
    Dim bx As Double, byy As Double, bw As Double, bh As Double
    sh.GetBoundingBox bx, byy, bw, bh, False
    NoktaEkle bx, byy, True, False
    NoktaEkle bx + bw, byy, False, False
    NoktaEkle bx + bw, byy + bh, False, False
    NoktaEkle bx, byy + bh, False, False
    NoktaEkle bx, byy, False, False
End Sub

' Bir eğrinin tüm parçalarını örnekleyerek nokta listesine ekler
Private Function EgriOku(ByVal cv As Object) As Boolean
    Dim segs As Object, sg As Object, ilk As Long, nSeg As Long, nOrn As Long, j As Long
    Dim x0 As Double, y0 As Double, x1 As Double, y1 As Double, x2 As Double, y2 As Double
    Dim x3 As Double, y3 As Double, x4 As Double, y4 As Double, px As Double, py As Double
    Dim uz As Double, sonX As Double, sonY As Double, baslangic As Boolean, yeni As Boolean

    ilk = ptN
    On Error GoTo Olmadi
    Set segs = cv.Segments
    nSeg = segs.Count
    If nSeg < 1 Or nSeg > SEKIL_SEG_SINIR Then GoTo Olmadi
    baslangic = True
    For Each sg In segs
        sg.GetPointPositionAt x0, y0, 0#
        sg.GetPointPositionAt x1, y1, 0.25
        sg.GetPointPositionAt x2, y2, 0.5
        sg.GetPointPositionAt x3, y3, 0.75
        sg.GetPointPositionAt x4, y4, 1#
        If baslangic Then
            yeni = True
        Else
            yeni = (Abs(x0 - sonX) > 0.01 Or Abs(y0 - sonY) > 0.01)
        End If
        If yeni Then NoktaEkle x0, y0, True, False
        If DogruUzak(x1, y1, x0, y0, x4, y4) < 0.02 And DogruUzak(x2, y2, x0, y0, x4, y4) < 0.02 _
           And DogruUzak(x3, y3, x0, y0, x4, y4) < 0.02 Then
            NoktaEkle x4, y4, False, False
        Else
            uz = Uzak(x0, y0, x1, y1) + Uzak(x1, y1, x2, y2) + Uzak(x2, y2, x3, y3) + Uzak(x3, y3, x4, y4)
            ' Eğri, kirişlerin eğriden sapması 0,06 mm'yi geçmeyecek sıklıkta örneklenir
            If uz < 5 Then
                nOrn = 4
            ElseIf uz < 20 Then
                nOrn = 8
            ElseIf uz < 80 Then
                nOrn = 16
            ElseIf uz < 320 Then
                nOrn = 32
            ElseIf uz < 1280 Then
                nOrn = 64
            Else
                nOrn = 128
            End If
            For j = 1 To nOrn - 1
                sg.GetPointPositionAt px, py, j / nOrn
                NoktaEkle px, py, False, True
            Next j
            NoktaEkle x4, y4, False, True
        End If
        sonX = x4: sonY = y4
        baslangic = False
        If ptN > SEKIL_NOKTA_SINIR Then GoTo Olmadi
    Next sg
    EgriOku = True
    Exit Function
Olmadi:
    If Err.Number = 438 Then sekilApiYok = True
    ptN = ilk
    EgriOku = False
End Function

' yeni: yeni bir zincir başlıyor.  egri: bu noktaya gelen kiriş bir eğrinin parçası
Private Sub NoktaEkle(ByVal px As Double, ByVal py As Double, ByVal yeni As Boolean, ByVal egri As Boolean)
    If ptN >= UBound(ptX) Then
        ReDim Preserve ptX(1 To UBound(ptX) * 2)
        ReDim Preserve ptY(1 To UBound(ptY) * 2)
        ReDim Preserve ptYeni(1 To UBound(ptYeni) * 2)
        ReDim Preserve ptEgri(1 To UBound(ptEgri) * 2)
    End If
    ptN = ptN + 1
    ptX(ptN) = px - okX0
    ptY(ptN) = py - okY0
    ptYeni(ptN) = yeni
    ptEgri(ptN) = egri
End Sub

Private Function Uzak(ByVal ax As Double, ByVal ay As Double, ByVal bx As Double, ByVal byy As Double) As Double
    Uzak = Sqr((bx - ax) * (bx - ax) + (byy - ay) * (byy - ay))
End Function

' P noktasının A-B doğrusuna uzaklığı
Private Function DogruUzak(ByVal px As Double, ByVal py As Double, ByVal ax As Double, ByVal ay As Double, _
                           ByVal bx As Double, ByVal byy As Double) As Double
    Dim dx As Double, dy As Double, kare As Double
    dx = bx - ax: dy = byy - ay
    kare = dx * dx + dy * dy
    If kare < 0.000000000001 Then
        DogruUzak = Uzak(px, py, ax, ay)
    Else
        DogruUzak = Abs((px - ax) * dy - (py - ay) * dx) / Sqr(kare)
    End If
End Function

' i. kaynağın o yönündeki kutu ölçüsü (kontur ayarına göre)
Private Sub KaynakBoyut(ByVal i As Long, ByVal o As Long, ByRef Wo As Double, ByRef Ho As Double)
    Dim W As Double, H As Double
    If pKontur Then
        W = srcOW(i): H = srcOH(i)
    Else
        W = srcGW(i): H = srcGH(i)
    End If
    If (o And 1) = 1 Then
        Wo = H: Ho = W
    Else
        Wo = W: Ho = H
    End If
End Sub

' i. kaynağın dış hattını, o yönünde (o x 90 derece, saat yönünün tersine) ve istenirse
' aynalanmış olarak satır aralıklarına (L..R) işler.
'   sütun = Int(cx0 + u * olX),  satır = Int(cy0 + v * olY)
'   e: her yana güvenlik payı, sis: sağa/yukarı şişirme (ikisi de hücre cinsinden)
Private Sub AralikCikar(ByVal i As Long, ByVal o As Long, ByVal aynaX As Boolean, ByVal aynaY As Boolean, _
                        ByVal cx0 As Double, ByVal olX As Double, ByVal cy0 As Double, ByVal olY As Double, _
                        ByVal e As Double, ByVal sis As Double, ByVal adimH As Double, _
                        ByVal nSut As Long, ByVal nSat As Long, L() As Long, R() As Long, ByVal taban As Long)
    Dim j As Long, son As Long, k As Long, n As Long, satir As Long
    Dim W As Double, H As Double, Wo As Double, Ho As Double, ex As Double, ey As Double
    Dim u As Double, v As Double, t As Double, pu As Double, pv As Double
    Dim du As Double, dv As Double, olc As Double, cf As Double, rf As Double
    Dim c1 As Long, c2 As Long, r1 As Long, r2 As Long, ilkNokta As Boolean

    If pKontur Then
        ex = srcExL(i): ey = srcExB(i): W = srcOW(i): H = srcOH(i)
    Else
        ex = 0: ey = 0: W = srcGW(i): H = srcGH(i)
    End If
    If (o And 1) = 1 Then
        Wo = H: Ho = W
    Else
        Wo = W: Ho = H
    End If
    olc = Max2(Abs(olX), Abs(olY))
    son = srcIlk(i) + srcAdet(i) - 1
    ilkNokta = True
    For j = srcIlk(i) To son
        u = ptX(j) + ex: v = ptY(j) + ey
        Select Case o
            Case 1
                t = u: u = H - v: v = t
            Case 2
                u = W - u: v = H - v
            Case 3
                t = u: u = v: v = W - t
        End Select
        If aynaX Then u = Wo - u
        If aynaY Then v = Ho - v

        If ptYeni(j) Or ilkNokta Then
            n = 1
            pu = u: pv = v
        Else
            n = Int(Sqr((u - pu) * (u - pu) + (v - pv) * (v - pv)) * olc / adimH) + 1
        End If
        ilkNokta = False
        du = (u - pu) / n: dv = (v - pv) / n
        For k = 1 To n
            cf = cx0 + (pu + du * k) * olX
            rf = cy0 + (pv + dv * k) * olY
            c1 = Int(cf - e): c2 = Int(cf + sis + e)
            r1 = Int(rf - e): r2 = Int(rf + sis + e)
            If c1 < 0 Then c1 = 0
            If c1 > nSut - 1 Then c1 = nSut - 1
            If c2 < 0 Then c2 = 0
            If c2 > nSut - 1 Then c2 = nSut - 1
            If r1 < 0 Then r1 = 0
            If r1 > nSat - 1 Then r1 = nSat - 1
            If r2 < 0 Then r2 = 0
            If r2 > nSat - 1 Then r2 = nSat - 1
            For satir = r1 To r2
                If c1 < L(taban + satir) Then L(taban + satir) = c1
                If c2 > R(taban + satir) Then R(taban + satir) = c2
            Next satir
        Next k
        pu = u: pv = v
    Next j
End Sub

' Kaynağın gerçek alanı (mm2). Şekil okunamadıysa kutu alanı.
Private Function AlanHesapla(ByVal i As Long) As Double
    Dim L() As Long, R() As Long, nSat As Long, nSut As Long, hucre As Double, r1 As Long
    Dim W As Double, H As Double, alan As Double

    KaynakBoyut i, 0, W, H
    AlanHesapla = srcGW(i) * srcGH(i)
    If Not srcTamam(i) Then Exit Function
    If W <= 0 Or H <= 0 Then Exit Function
    hucre = Max2(H / 240, 0.05)
    nSat = Int(H / hucre) + 1
    nSut = Int(W / hucre) + 1
    ReDim L(0 To nSat - 1): ReDim R(0 To nSat - 1)
    For r1 = 0 To nSat - 1
        L(r1) = nSut: R(r1) = -1
    Next r1
    AralikCikar i, 0, False, False, 0, 1 / hucre, 0, 1 / hucre, 0, 0, 0.5, nSut, nSat, L, R, 0
    For r1 = 0 To nSat - 1
        If R(r1) > L(r1) Then alan = alan + (R(r1) - L(r1))
    Next r1
    alan = alan * hucre * hucre
    If alan > 0 And alan < AlanHesapla Then AlanHesapla = alan
End Function

' ---------- Maskeler ----------

Private Sub MaskeYerAc(ByVal gerek As Long)
    Dim yeni As Long
    If gerek <= UBound(mL) Then Exit Sub
    yeni = UBound(mL) * 2 + 1
    If yeni < gerek Then yeni = gerek + 4096
    ReDim Preserve mL(0 To yeni)
    ReDim Preserve mR(0 To yeni)
End Sub

' Tüm kaynaklar için dört yönde maskeleri kurar (hücre boyu cz mm)
Private Sub MaskeleriKur(ByVal m As Long, ByVal cz As Double, ByVal allowRot As Boolean, _
                         ByVal aynaX As Boolean, ByVal aynaY As Boolean, ByVal usW As Double, ByVal usH As Double)
    Dim i As Long, o As Long, a As Long, nx As Long, ny As Long, off As Long, satir As Long
    Dim Wo As Double, Ho As Double, oMaks As Long, dK As Long, dolu As Long, gen As Long, sis As Double
    Dim pay As Double

    mCz = cz
    sis = pGap / cz
    ' Güvenlik payı: 1/8 hücre, en az 0,25 mm (eğrilerin örnekleme hatasını karşılar)
    pay = 0.125
    If pay * cz < 0.25 Then pay = 0.25 / cz
    ReDim mNx(1 To m, 0 To 3): ReDim mNy(1 To m, 0 To 3): ReDim mOff(1 To m, 0 To 3)
    ReDim mGenis(1 To m, 0 To 3): ReDim mGenisSat(1 To m, 0 To 3): ReDim mAtla(1 To m, 0 To 3)
    ReDim mWo(1 To m, 0 To 3): ReDim mHo(1 To m, 0 To 3)
    ReDim mL(0 To 4095): ReDim mR(0 To 4095)
    mUz = 0

    For i = 1 To m
        If allowRot Then
            If srcTamam(i) Then oMaks = 3 Else oMaks = 1
        Else
            oMaks = 0
        End If
        For o = 0 To 3
            KaynakBoyut i, o, Wo, Ho
            mWo(i, o) = Wo: mHo(i, o) = Ho
            If o > oMaks Or Wo > usW + EPS Or Ho > usH + EPS Then
                mAtla(i, o) = True
            Else
                nx = Int((Wo + pGap - 0.000001) / cz) + 1
                ny = Int((Ho + pGap - 0.000001) / cz) + 1
                If nx < 1 Then nx = 1
                If ny < 1 Then ny = 1
                mNx(i, o) = nx: mNy(i, o) = ny
                off = mUz
                MaskeYerAc off + ny + 1
                mOff(i, o) = off
                For satir = 0 To ny - 1
                    mL(off + satir) = nx: mR(off + satir) = -1
                Next satir
                dolu = 0
                If srcTamam(i) Then
                    AralikCikar i, o, aynaX, aynaY, 0, 1 / cz, 0, 1 / cz, pay, sis, 0.25, nx, ny, mL, mR, off
                    dK = KonturHucre(i, cz)
                    If dK > 0 Then MaskeGenislet off, nx, ny, dK
                    For satir = 0 To ny - 1
                        If mL(off + satir) <= mR(off + satir) Then dolu = dolu + 1
                    Next satir
                End If
                If dolu = 0 Then
                    For satir = 0 To ny - 1
                        mL(off + satir) = 0: mR(off + satir) = nx - 1
                    Next satir
                End If
                mUz = off + ny

                ' En geniş satır (hızlı eleme için)
                gen = 0
                For satir = 0 To ny - 1
                    If mR(off + satir) - mL(off + satir) + 1 > gen Then
                        gen = mR(off + satir) - mL(off + satir) + 1
                        mGenisSat(i, o) = satir
                    End If
                Next satir
                mGenis(i, o) = gen

                ' Aynı maske önceki bir yönde varsa (simetrik şekil) tekrar denenmez
                For a = 0 To o - 1
                    If Not mAtla(i, a) Then
                        If AyniMaske(i, a, o) Then mAtla(i, o) = True
                    End If
                Next a
            End If
        Next o
    Next i
End Sub

Private Function KonturHucre(ByVal i As Long, ByVal cz As Double) As Long
    Dim e As Double
    If Not pKontur Then Exit Function
    e = Max2(Max2(srcExL(i), srcExB(i)), _
             Max2(srcOW(i) - srcGW(i) - srcExL(i), srcOH(i) - srcGH(i) - srcExB(i)))
    If e <= cz / 8 Then Exit Function
    KonturHucre = -Int(-((e - cz / 8) / cz))
End Function

' Maskeyi her yöne d hücre genişletir (maske sınırları içinde)
Private Sub MaskeGenislet(ByVal off As Long, ByVal nx As Long, ByVal ny As Long, ByVal d As Long)
    Dim tl() As Long, tr() As Long, satir As Long, q As Long, a As Long, b As Long
    ReDim tl(0 To ny - 1): ReDim tr(0 To ny - 1)
    For satir = 0 To ny - 1
        a = nx: b = -1
        For q = satir - d To satir + d
            If q >= 0 And q <= ny - 1 Then
                If mL(off + q) <= mR(off + q) Then
                    If mL(off + q) < a Then a = mL(off + q)
                    If mR(off + q) > b Then b = mR(off + q)
                End If
            End If
        Next q
        If a <= b Then
            a = a - d: If a < 0 Then a = 0
            b = b + d: If b > nx - 1 Then b = nx - 1
        End If
        tl(satir) = a: tr(satir) = b
    Next satir
    For satir = 0 To ny - 1
        mL(off + satir) = tl(satir): mR(off + satir) = tr(satir)
    Next satir
End Sub

Private Function AyniMaske(ByVal i As Long, ByVal o1 As Long, ByVal o2 As Long) As Boolean
    Dim satir As Long, f1 As Long, f2 As Long
    If mNx(i, o1) <> mNx(i, o2) Or mNy(i, o1) <> mNy(i, o2) Then Exit Function
    f1 = mOff(i, o1): f2 = mOff(i, o2)
    For satir = 0 To mNy(i, o1) - 1
        If mL(f1 + satir) <> mL(f2 + satir) Or mR(f1 + satir) <> mR(f2 + satir) Then Exit Function
    Next satir
    AyniMaske = True
End Function

' ---------- Izgara ve yerleştirme ----------

Private Sub IzgaraSifirla()
    ReDim gRun(0 To gCols - 1, 0 To gRows - 1)
    ReDim gKirli(0 To gRows - 1)
    ReDim gBosSay(0 To gRows - 1)
End Sub

' Bir satırda [c1..c2] hücrelerini dolu yapar ve koşu uzunluklarını yalnızca değişen yerde günceller.
'   gRun > 0: o hücreden sağa doğru boş hücre sayısı,  gRun < 0: dolu hücre sayısı
Private Sub SatirIsaretle(ByVal yy As Long, ByVal c1 As Long, ByVal c2 As Long)
    Dim c As Long, k As Long, onceki As Long, v As Long, yeniDolu As Long

    If Not gKirli(yy) Then
        ' İlk kez dokunulan satır: tamamı boş
        For c = 0 To gCols - 1
            gRun(c, yy) = gCols - c
        Next c
        gKirli(yy) = True
        gBosSay(yy) = gCols
    End If

    ' Sağ komşunun durumu
    If c2 < gCols - 1 Then
        v = gRun(c2 + 1, yy)
        If v > 0 Then
            onceki = 1: k = v
        Else
            onceki = -1: k = -v
        End If
    End If

    For c = c2 To 0 Step -1
        v = gRun(c, yy)
        If c >= c1 Then
            ' İşaretlenen hücre
            If v > 0 Then yeniDolu = yeniDolu + 1
            If onceki = -1 Then k = k + 1 Else k = 1
            gRun(c, yy) = -k
            onceki = -1
        ElseIf v < 0 Then
            ' Zaten dolu: koşu uzamış olabilir
            If onceki = -1 Then k = k + 1 Else k = 1
            If v = -k Then Exit For         ' değişmedi: soldaki her şey aynı kalır
            gRun(c, yy) = -k
            onceki = -1
        Else
            ' Boş
            If onceki = 1 Then k = k + 1 Else k = 1
            If v = k Then Exit For          ' değişmedi
            gRun(c, yy) = k
            onceki = 1
        End If
    Next c
    gBosSay(yy) = gBosSay(yy) - yeniDolu
End Sub

' Maske (x, y) hücresine sığıyor mu? Sığmıyorsa atla = sağa en az kaç hücre kayılmalı
Private Function Sigar(ByVal off As Long, ByVal ny As Long, ByVal x As Long, ByVal y As Long, _
                       ByRef atla As Long) As Boolean
    Dim satir As Long, a As Long, b As Long, v As Long, yy As Long, c As Long
    For satir = 0 To ny - 1
        yy = y + satir
        If gKirli(yy) Then
            a = mL(off + satir): b = mR(off + satir)
            If a <= b Then
                c = x + a
                v = gRun(c, yy)
                If v < b - a + 1 Then
                    If v < 0 Then
                        atla = -v
                    Else
                        atla = v - gRun(c + v, yy)
                    End If
                    Exit Function
                End If
            End If
        End If
    Next satir
    Sigar = True
End Function

' i. kaynağın o yönü için en alttaki (sonra en soldaki) boş yeri bulur.
' ustSinir: üst kenarı bu satıra ulaşan yerler, ySinir: bu satırdan yukarıdaki yerler aranmaz.
Private Function YerBul(ByVal i As Long, ByVal o As Long, ByVal ustSinir As Long, ByVal ySinir As Long, _
                        ByRef xBulunan As Long, ByRef yBulunan As Long) As Boolean
    Dim nx As Long, ny As Long, off As Long, x As Long, y As Long, xSon As Long, ySon As Long
    Dim atla As Long, gs As Long, gen As Long, yy As Long, v As Long, eleme As Boolean

    nx = mNx(i, o): ny = mNy(i, o): off = mOff(i, o)
    xSon = gCols - nx
    v = Int((gUsW - mWo(i, o)) / mCz + 0.000001)
    If v < xSon Then xSon = v
    ySon = gRows - ny
    v = Int((gUsH - mHo(i, o)) / mCz + 0.000001)
    If v < ySon Then ySon = v
    If xSon < 0 Or ySon < 0 Then Exit Function

    gs = mGenisSat(i, o): gen = mGenis(i, o)
    y = sDevY(i, o): x = sDevX(i, o)
    Do While y <= ySon
        If y + ny >= ustSinir Then Exit Do
        If y > ySinir Then Exit Do
        yy = y + gs
        eleme = False
        If gKirli(yy) Then
            If gBosSay(yy) < gen Then eleme = True
        End If
        If Not eleme Then
            Do While x <= xSon
                If Sigar(off, ny, x, y, atla) Then
                    xBulunan = x: yBulunan = y
                    sDevY(i, o) = y: sDevX(i, o) = x
                    YerBul = True
                    Exit Function
                End If
                x = x + atla
            Loop
        End If
        y = y + 1
        x = 0
    Loop
    sDevY(i, o) = y: sDevX(i, o) = x
End Function

' Maskeyi ızgaraya dolu olarak işler
Private Sub SekilIsaretle(ByVal i As Long, ByVal o As Long, ByVal x As Long, ByVal y As Long)
    Dim ny As Long, off As Long, satir As Long, a As Long, b As Long
    ny = mNy(i, o): off = mOff(i, o)
    For satir = 0 To ny - 1
        a = mL(off + satir): b = mR(off + satir)
        If a <= b Then SatirIsaretle y + satir, x + a, x + b
    Next satir
End Sub

' Verilen sırayla tüm parçaları dizer. Plaka sayısını döndürür (-1: olmadı).
' yonKurali 0: üst kenarı en alçakta kalan yön seçilir.  1: en alttan (sonra en soldan) başlayan yön seçilir.
'           2: önce döndürmeden denenir.  3: önce yan çevrilerek denenir.
Private Function SekilDiz(ByVal n As Long, ord() As Long, ByVal yonKurali As Long, _
                          pS() As Long, pCX() As Long, pCY() As Long, pO() As Long, ByRef toplamUst As Double) As Long
    Dim placed() As Boolean, kalan As Long, plaka As Long, konan As Long, m As Long
    Dim k As Long, it As Long, i As Long, o As Long, x As Long, y As Long
    Dim eniyiUst As Long, bo As Long, xYer As Long, yYer As Long, ust As Double, plakaUst As Double
    Dim eniyiY As Long, eniyiX As Long, ust2 As Long, tur As Long, izinli As Boolean

    m = UBound(mNx, 1)
    ReDim placed(1 To n): ReDim pS(1 To n): ReDim pCX(1 To n): ReDim pCY(1 To n): ReDim pO(1 To n)
    kalan = n: plaka = 0: toplamUst = 0
    Do While kalan > 0
        plaka = plaka + 1
        IzgaraSifirla
        ReDim sDevY(1 To m, 0 To 3): ReDim sDevX(1 To m, 0 To 3)
        konan = 0: plakaUst = 0
        For k = 1 To n
            it = ord(k)
            If Not placed(it) Then
                i = iSrc(it)
                bo = -1
                For tur = 1 To 2
                    eniyiUst = 2147483647: eniyiY = 2147483647: eniyiX = 2147483647
                    For o = 0 To 3
                        izinli = Not mAtla(i, o)
                        If izinli And tur = 1 Then
                            ' Kural 2: yalnızca döndürmeden (0/180), kural 3: yalnızca yan çevirerek (90/270)
                            If yonKurali = 2 And (o And 1) = 1 Then izinli = False
                            If yonKurali = 3 And (o And 1) = 0 Then izinli = False
                        End If
                        If izinli Then
                            If yonKurali = 1 Then
                                If YerBul(i, o, 2147483647, eniyiY, x, y) Then
                                    ust2 = y + mNy(i, o)
                                    If y < eniyiY Or (y = eniyiY And x < eniyiX) Or _
                                       (y = eniyiY And x = eniyiX And ust2 < eniyiUst) Then
                                        eniyiY = y: eniyiX = x: eniyiUst = ust2
                                        bo = o: xYer = x: yYer = y
                                    End If
                                End If
                            Else
                                If YerBul(i, o, eniyiUst, 2147483647, x, y) Then
                                    eniyiUst = y + mNy(i, o)
                                    bo = o: xYer = x: yYer = y
                                End If
                            End If
                        End If
                    Next o
                    ' Kısıtlı yönlerle yer bulunamadıysa tüm yönler denenir
                    If bo >= 0 Or yonKurali < 2 Then Exit For
                Next tur
                If bo >= 0 Then
                    SekilIsaretle i, bo, xYer, yYer
                    placed(it) = True
                    pS(it) = plaka: pCX(it) = xYer: pCY(it) = yYer: pO(it) = bo
                    kalan = kalan - 1
                    konan = konan + 1
                    ust = yYer * mCz + mHo(i, bo)
                    If ust > plakaUst Then plakaUst = ust
                End If
            End If
            If k Mod 25 = 0 Then
                DoEvents
                If durdur Then SekilDiz = -1: Exit Function
            End If
        Next k
        If konan = 0 Then SekilDiz = -1: Exit Function
        toplamUst = toplamUst + plakaUst
    Loop
    SekilDiz = plaka
End Function

' Bir ızgara inceliğiyle (hedef: plaka enine düşen hücre sayısı) dizer ve en iyi sonucu
' tam boşluğa yaslar. Plaka sayısını döndürür (0: olmadı).
' Sonuç: eS() plakalar, eO() yönler, kx1()/ky1() konumlar (motor çerçevesi), toplamUst toplam boy.
Private Function IzgaraDene(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal hedef As Long, _
                            ByVal maksGecis As Long, ByVal usW As Double, ByVal usH As Double, _
                            ByVal aynaX As Boolean, ByVal aynaY As Boolean, ByVal t0 As Single, _
                            ByVal sureSinir As Single, ByRef toplamUst As Double) As Long
    Dim cz As Double, minBoyut As Double, W As Double, H As Double, altSinir As Double, d As Double
    Dim i As Long, k As Long, gecis As Long, sira As Long, kuralSay As Long, iyilesmeyen As Long
    Dim key() As Double, ord() As Long, rast As Single
    Dim pS() As Long, pCX() As Long, pCY() As Long, pO() As Long
    Dim bCX() As Long, bCY() As Long, topE() As Double
    Dim s As Long, ust As Double, bestS As Long, bestUst As Double

    ' Hücre boyu ve alt sınır (tek sıraya sığan işte boy en uzun nesneden kısa olamaz)
    minBoyut = 1E+30
    For i = 1 To m
        KaynakBoyut i, 0, W, H
        If W < minBoyut Then minBoyut = W
        If H < minBoyut Then minBoyut = H
        If allowRot Then d = Min2(W, H) Else d = H
        If d > altSinir Then altSinir = d
    Next i
    cz = usW / hedef
    If minBoyut / 4 < cz Then cz = minBoyut / 4
    If cz < usW / (hedef * 2) Then cz = usW / (hedef * 2)
    If cz < 0.5 Then cz = 0.5
    If ((usW + pGap) / cz) * ((usH + pGap) / cz) > 3000000# Then cz = Sqr((usW + pGap) * (usH + pGap) / 3000000#)
    cz = HucreUydur(m, cz)

    gUsW = usW: gUsH = usH
    gCols = -Int(-((usW + pGap) / cz)) + 1
    gRows = -Int(-((usH + pGap) / cz)) + 1
    MaskeleriKur m, cz, allowRot, aynaX, aynaY, usW, usH

    ' Her sıralama, yön seçme kurallarının hepsiyle denenir
    If allowRot Then kuralSay = 4 Else kuralSay = 2
    ReDim key(1 To n)
    rast = Rnd(-1)
    Randomize 11
    For gecis = 1 To maksGecis
        sira = (gecis - 1) \ kuralSay + 1
        For k = 1 To n
            i = iSrc(k)
            KaynakBoyut i, 0, W, H
            Select Case sira
                Case 1: key(k) = srcAlan(i)
                Case 2: key(k) = Max2(W, H) * 10000000000# + srcAlan(i)
                Case 3: key(k) = H * 10000000000# + srcAlan(i)
                Case 4: key(k) = W * 10000000000# + srcAlan(i)
                Case Else: key(k) = srcAlan(i) * (0.55 + 0.9 * Rnd)
            End Select
        Next k
        ord = SiraOlustur(key, n)
        s = SekilDiz(n, ord, (gecis - 1) Mod kuralSay, pS, pCX, pCY, pO, ust)
        iyilesmeyen = iyilesmeyen + 1
        If s > 0 Then
            If bestS = 0 Or s < bestS Or (s = bestS And ust < bestUst - 0.01) Then
                bestS = s: bestUst = ust
                eS = pS: eO = pO: bCX = pCX: bCY = pCY
                iyilesmeyen = 0
            End If
        End If
        DoEvents
        If durdur Then Exit For
        If bestS > 0 Then
            ' Tek sıraya sığdıysa daha iyisi olamaz; bir süredir iyileşme yoksa da aramayı bırak
            If bestS = 1 And bestUst <= altSinir + cz Then Exit For
            If gecis >= kuralSay * 2 And iyilesmeyen >= kuralSay * 3 Then Exit For
        End If
        If Abs(Timer - t0) > sureSinir Then Exit For
    Next gecis
    If bestS = 0 Then Exit Function

    ' Parçaları komşularına tam boşluk kalana dek aşağı ve sola yasla
    ParcalariHazirla n, bCX, bCY, eO, aynaX, aynaY
    If n <= 2500 And Not durdur Then Sikistir n, eS
    ReDim topE(1 To bestS)
    For k = 1 To n
        If ky2(k) > topE(eS(k)) Then topE(eS(k)) = ky2(k)
    Next k
    toplamUst = 0
    For s = 1 To bestS
        toplamUst = toplamUst + topE(s)
    Next s
    IzgaraDene = bestS
End Function

' Gerçek şekil dizmesini dener. Dikdörtgen sonucundan iyiyse rS/rX/rY/rO'yu
' doldurur ve True döner.
Private Function SekilYerlesimi(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal kalite As Long, _
                                ByVal usW As Double, ByVal usH As Double) As Boolean
    Dim i As Long, k As Long, s As Long, deneme As Long, denemeSay As Long, kuralSay As Long, siraSay As Long
    Dim aynaX As Boolean, aynaY As Boolean, hedefler(1 To 3) As Long
    Dim sureSinir As Single, t0 As Single
    Dim zS() As Long, zO() As Long, zX() As Double, zY() As Double
    Dim bestS As Long, bestUst As Double, ust As Double, cz As Double
    Dim rectUst As Double, topE() As Double, xe As Double, ye As Double, Wo As Double, Ho As Double
    Dim kutuSay As Long, sekilSay As Long

    ' Dikdörtgen sonucunun toplam boyu
    For s = 1 To rSheets
        rectUst = rectUst + ustY(s) - pGap
    Next s

    For i = 1 To m
        If srcTamam(i) Then sekilSay = sekilSay + 1 Else kutuSay = kutuSay + 1
    Next i
    If sekilSay = 0 Then
        If sekilApiYok Then
            sekilNot = "Bu CorelDRAW sürümünde şekiller okunamadı, dikdörtgen dizme kullanıldı."
        Else
            sekilNot = "Nesnelerin şekli okunamadı, dikdörtgen dizme kullanıldı."
        End If
        Exit Function
    End If

    aynaX = (pBasla = 2 Or pBasla = 4)
    aynaY = (pBasla = 3 Or pBasla = 4)
    If allowRot Then kuralSay = 4 Else kuralSay = 2

    ' Arama düzeyi: kaç farklı ızgara inceliği ve kaç sıralama denenecek
    Select Case kalite
        Case 0
            denemeSay = 1: hedefler(1) = 100
            siraSay = 1: sureSinir = 3
        Case 1
            denemeSay = 2: hedefler(1) = 130: hedefler(2) = 190
            siraSay = 4: sureSinir = 6
        Case Else
            denemeSay = 3: hedefler(1) = 120: hedefler(2) = 170: hedefler(3) = 240
            siraSay = 6: sureSinir = 20
    End Select

    t0 = Timer
    For deneme = 1 To denemeSay
        lblBilgi.Caption = "Gerçek şekil dizme...  " & deneme & " / " & denemeSay
        DoEvents
        s = IzgaraDene(n, m, allowRot, hedefler(deneme), kuralSay * siraSay, usW, usH, aynaX, aynaY, t0, sureSinir, ust)
        If s > 0 Then
            If bestS = 0 Or s < bestS Or (s = bestS And ust < bestUst - 0.01) Then
                bestS = s: bestUst = ust: cz = mCz
                zS = eS: zO = eO: zX = kx1: zY = ky1
            End If
        End If
        If durdur Then Exit For
        If Abs(Timer - t0) > sureSinir Then Exit For
    Next deneme

    If bestS = 0 Then
        sekilNot = "Gerçek şekil dizme sonuç vermedi, dikdörtgen dizme kullanıldı."
        Exit Function
    End If
    If Not (bestS < rSheets Or (bestS = rSheets And bestUst < rectUst - 0.5)) Then
        sekilNot = "Bu iş için dikdörtgen dizme daha kısa sonuç verdi, o kullanıldı."
        Exit Function
    End If

    ' Sonucu gerçek konumlara çevir (başlangıç köşesine göre aynala)
    ReDim topE(1 To bestS)
    For k = 1 To n
        KaynakBoyut iSrc(k), zO(k), Wo, Ho
        If zY(k) + Ho > topE(zS(k)) Then topE(zS(k)) = zY(k) + Ho
    Next k
    For k = 1 To n
        KaynakBoyut iSrc(k), zO(k), Wo, Ho
        xe = zX(k)
        ye = zY(k)
        If aynaX Then xe = usW - xe - Wo
        If aynaY Then
            If pRulo Then
                ye = topE(zS(k)) - ye - Ho
            Else
                ye = usH - ye - Ho
            End If
        End If
        rS(k) = zS(k): rX(k) = xe: rY(k) = ye: rO(k) = zO(k)
    Next k
    rSheets = bestS

    sekilNot = "Gerçek şekil dizme kullanıldı."
    If kutuSay > 0 Then sekilNot = sekilNot & " " & kutuSay & " nesnenin şekli okunamadı, kutu sayıldı."
    SekilYerlesimi = True
End Function

' Hücre boyunu en sık görülen nesne ölçüsüne tam bölünecek şekilde ayarlar
' (aynı ölçüdeki nesneler aralarında boşluk kalmadan yan yana gelebilsin)
Private Function HucreUydur(ByVal m As Long, ByVal cz As Double) As Double
    Dim i As Long, j As Long, d As Double, W As Double, H As Double
    Dim enIyi As Double, enCok As Long, say As Long, W2 As Double, H2 As Double, kat As Long, yeni As Double

    HucreUydur = cz
    For i = 1 To m
        KaynakBoyut i, 0, W, H
        For j = 0 To 1
            If j = 0 Then d = W Else d = H
            say = 0
            For kat = 1 To m
                KaynakBoyut kat, 0, W2, H2
                If Abs(W2 - d) < 0.05 Then say = say + 1
                If Abs(H2 - d) < 0.05 Then say = say + 1
            Next kat
            If say > enCok Then enCok = say: enIyi = d
        Next j
        If i > 60 Then Exit For
    Next i
    If enIyi <= 0 Then Exit Function
    kat = Int((enIyi + pGap) / cz + 0.5)
    If kat < 1 Then kat = 1
    yeni = (enIyi + pGap) / kat
    If yeni >= cz * 0.7 And yeni <= cz * 1.35 Then HucreUydur = yeni
End Function

' ---------- Sıkıştırma: parçaları komşularına tam boşluk kalana dek aşağı ve sola yaslar ----------
' Izgara yerleşimi boşluğu "en az" olarak korur ama bir ızgara gözü kadar fazlalık bırakabilir.
' Burada nesnelerin gerçek dış hatlarıyla ölçülerek o fazlalık alınır.

' Yerleşimdeki parçaların dış hatlarını motor çerçevesinde (mm) hazırlar
Private Sub ParcalariHazirla(ByVal n As Long, pCX() As Long, pCY() As Long, pO() As Long, _
                             ByVal aynaX As Boolean, ByVal aynaY As Boolean)
    Dim k As Long, i As Long, j As Long, son As Long, toplam As Long, o As Long, p As Long
    Dim W As Double, H As Double, Wo As Double, Ho As Double, ex As Double, ey As Double
    Dim u As Double, v As Double, t As Double, x0 As Double, y0 As Double

    For k = 1 To n
        i = iSrc(k)
        If srcTamam(i) Then toplam = toplam + srcAdet(i) Else toplam = toplam + 5
    Next k
    ReDim kX(1 To toplam): ReDim kY(1 To toplam): ReDim kYeni(1 To toplam): ReDim kEgri(1 To toplam)
    ReDim kIlk(1 To n): ReDim kAdet(1 To n): ReDim kKont(1 To n)
    ReDim kx1(1 To n): ReDim ky1(1 To n): ReDim kx2(1 To n): ReDim ky2(1 To n)

    For k = 1 To n
        i = iSrc(k): o = pO(k)
        KaynakBoyut i, o, Wo, Ho
        x0 = pCX(k) * mCz: y0 = pCY(k) * mCz
        kx1(k) = x0: ky1(k) = y0: kx2(k) = x0 + Wo: ky2(k) = y0 + Ho
        kIlk(k) = p + 1
        If srcTamam(i) Then
            If pKontur Then
                ex = srcExL(i): ey = srcExB(i): W = srcOW(i): H = srcOH(i)
                kKont(k) = Max2(Max2(ex, ey), Max2(W - srcGW(i) - ex, H - srcGH(i) - ey))
            Else
                ex = 0: ey = 0: W = srcGW(i): H = srcGH(i)
            End If
            son = srcIlk(i) + srcAdet(i) - 1
            For j = srcIlk(i) To son
                u = ptX(j) + ex: v = ptY(j) + ey
                Select Case o
                    Case 1
                        t = u: u = H - v: v = t
                    Case 2
                        u = W - u: v = H - v
                    Case 3
                        t = u: u = v: v = W - t
                End Select
                If aynaX Then u = Wo - u
                If aynaY Then v = Ho - v
                p = p + 1
                kX(p) = x0 + u: kY(p) = y0 + v
                kYeni(p) = (ptYeni(j) Or j = srcIlk(i))
                kEgri(p) = ptEgri(j)
            Next j
        Else
            ' Şekli okunamayan nesne: kutusu
            p = p + 1: kX(p) = x0: kY(p) = y0: kYeni(p) = True
            p = p + 1: kX(p) = x0 + Wo: kY(p) = y0
            p = p + 1: kX(p) = x0 + Wo: kY(p) = y0 + Ho
            p = p + 1: kX(p) = x0: kY(p) = y0 + Ho
            p = p + 1: kX(p) = x0: kY(p) = y0
        End If
        kAdet(k) = p - kIlk(k) + 1
    Next k
End Sub

' Tüm parçaları önce aşağı, sonra sola yaslar (iki tur)
Private Sub Sikistir(ByVal n As Long, pS() As Long)
    Dim tur As Long, yon As Long, k As Long, a As Long, b As Long, q As Long
    Dim sira() As Long, key() As Double, d As Double, c As Double, sinir As Double

    sinir = 2.5 * mCz + 1
    ReDim key(1 To n)
    For tur = 1 To 2
        For yon = 0 To 1                ' 0: aşağı, 1: sola
            For k = 1 To n
                If yon = 0 Then
                    key(k) = -(pS(k) * 10000000# + ky1(k))
                Else
                    key(k) = -(pS(k) * 10000000# + kx1(k))
                End If
            Next k
            sira = SiraOlustur(key, n)  ' plaka plaka, kenara en yakın olan önce
            For q = 1 To n
                a = sira(q)
                If yon = 0 Then d = ky1(a) Else d = kx1(a)
                If d > sinir Then d = sinir
                If d > 0.000001 Then
                    For b = 1 To n
                        If b <> a Then
                            If pS(b) = pS(a) Then
                                c = KaymaPayi(a, b, pGap + kKont(a) + kKont(b), d, (yon = 1))
                                If c < d Then d = c
                                If d <= 0.000001 Then Exit For
                            End If
                        End If
                    Next b
                    If d > 0.000001 Then ParcaKaydir a, d, (yon = 1)
                End If
                If q Mod 20 = 0 Then
                    DoEvents
                    If durdur Then Exit Sub
                End If
            Next q
        Next yon
    Next tur
End Sub

Private Sub ParcaKaydir(ByVal a As Long, ByVal d As Double, ByVal yatay As Boolean)
    Dim j As Long
    If yatay Then
        For j = kIlk(a) To kIlk(a) + kAdet(a) - 1
            kX(j) = kX(j) - d
        Next j
        kx1(a) = kx1(a) - d: kx2(a) = kx2(a) - d
    Else
        For j = kIlk(a) To kIlk(a) + kAdet(a) - 1
            kY(j) = kY(j) - d
        Next j
        ky1(a) = ky1(a) - d: ky2(a) = ky2(a) - d
    End If
End Sub

' j. noktanın koordinatı (yatay kaymada x ile y yer değiştirir, böylece kayma hep "aşağı" olur)
Private Sub NoktaAl(ByVal j As Long, ByVal yatay As Boolean, ByRef x As Double, ByRef y As Double)
    If yatay Then
        x = kY(j): y = kX(j)
    Else
        x = kX(j): y = kY(j)
    End If
End Sub

' Bir doğru parçasının g kadar şişirilmiş hâlinin (stadyum) x = px düşeyindeki üst ve alt sınırı
Private Function Stadyum(ByVal px As Double, ByVal q1x As Double, ByVal q1y As Double, ByVal q2x As Double, _
                         ByVal q2y As Double, ByVal g As Double, ByRef ust As Double, ByRef alt As Double) As Boolean
    Const TOL As Double = 0.000001
    Dim dx As Double, dy As Double, uz As Double, t As Double, h As Double, y As Double
    Dim nx As Double, ny As Double, xmin As Double, xmax As Double, var As Boolean

    If q1x < q2x Then
        xmin = q1x: xmax = q2x
    Else
        xmin = q2x: xmax = q1x
    End If
    If px <= xmin - g + TOL Or px >= xmax + g - TOL Then Exit Function
    ust = -1E+30: alt = 1E+30

    ' Uç daireleri
    If g > 0 Then
        dx = px - q1x
        If Abs(dx) < g - TOL Then
            h = Sqr(g * g - dx * dx)
            If q1y + h > ust Then ust = q1y + h
            If q1y - h < alt Then alt = q1y - h
            var = True
        End If
        dx = px - q2x
        If Abs(dx) < g - TOL Then
            h = Sqr(g * g - dx * dx)
            If q2y + h > ust Then ust = q2y + h
            If q2y - h < alt Then alt = q2y - h
            var = True
        End If
    End If

    ' g kadar ötelenmiş iki kenar doğrusu
    dx = q2x - q1x: dy = q2y - q1y
    If Abs(dx) > 0.000000001 Then
        uz = Sqr(dx * dx + dy * dy)
        nx = -dy / uz: ny = dx / uz
        t = (px - q1x - g * nx) / dx
        If t >= 0 And t <= 1 Then
            y = q1y + t * dy + g * ny
            If y > ust Then ust = y
            If y < alt Then alt = y
            var = True
        End If
        If g > 0 Then
            t = (px - q1x + g * nx) / dx
            If t >= 0 And t <= 1 Then
                y = q1y + t * dy - g * ny
                If y > ust Then ust = y
                If y < alt Then alt = y
                var = True
            End If
        End If
    End If
    Stadyum = var
End Function

' a parçası, b parçasına g mesafe kalana dek en çok ne kadar kayabilir? (en fazla dMaks)
'   yatay = False: aşağı,  True: sola
Private Function KaymaPayi(ByVal a As Long, ByVal b As Long, ByVal g As Double, ByVal dMaks As Double, _
                           ByVal yatay As Boolean) As Double
    Const TOL As Double = 0.000001
    Const UC As Double = 0.0002         ' sınama noktaları kenar uçlarının bu kadar içinden alınır
    Const EGRI_PAYI As Double = 0.06    ' eğriler doğru parçalarıyla temsil edildiği için ek pay
    Dim d As Double, j As Long, m As Long, sonA As Long, sonB As Long, tp As Long, c As Double
    Dim ax1 As Double, ay1 As Double, ax2 As Double, ay2 As Double
    Dim bx1 As Double, by1 As Double, bx2 As Double, by2 As Double
    Dim p1x As Double, p1y As Double, p2x As Double, p2y As Double, px As Double, py As Double
    Dim q1x As Double, q1y As Double, q2x As Double, q2y As Double
    Dim uz As Double, f As Double, ust As Double, alt As Double, ek As Double

    d = dMaks
    KaymaPayi = d
    If yatay Then
        ax1 = ky1(a): ax2 = ky2(a): ay1 = kx1(a): ay2 = kx2(a)
        bx1 = ky1(b): bx2 = ky2(b): by1 = kx1(b): by2 = kx2(b)
    Else
        ax1 = kx1(a): ax2 = kx2(a): ay1 = ky1(a): ay2 = ky2(a)
        bx1 = kx1(b): bx2 = kx2(b): by1 = ky1(b): by2 = ky2(b)
    End If
    ' Kutulara göre hızlı eleme
    If bx2 + g <= ax1 Or bx1 - g >= ax2 Then Exit Function    ' yan yana: etkilemez
    If by1 >= ay2 Then Exit Function                            ' b tümüyle yukarıda
    If ay1 - by2 - g >= d Then Exit Function                    ' yeterince uzakta

    sonA = kIlk(a) + kAdet(a) - 1
    sonB = kIlk(b) + kAdet(b) - 1

    ' 1) a'nın noktaları b'nin kenarlarına yukarıdan yaklaşıyor
    For j = kIlk(a) + 1 To sonA
        If Not kYeni(j) Then
            NoktaAl j - 1, yatay, p1x, p1y
            NoktaAl j, yatay, p2x, p2y
            If Min2(p1y, p2y) - by2 - g < d Then
                If Max2(p1x, p2x) > bx1 - g And Min2(p1x, p2x) < bx2 + g Then
                    uz = Sqr((p2x - p1x) * (p2x - p1x) + (p2y - p1y) * (p2y - p1y))
                    For tp = 1 To 2
                        If uz > 3 * UC Then
                            f = UC / uz
                            If tp = 2 Then f = 1 - f
                        Else
                            f = 0.5
                        End If
                        px = p1x + (p2x - p1x) * f: py = p1y + (p2y - p1y) * f
                        If py - by2 - g < d And px > bx1 - g And px < bx2 + g Then
                            For m = kIlk(b) + 1 To sonB
                                If Not kYeni(m) Then
                                    NoktaAl m - 1, yatay, q1x, q1y
                                    NoktaAl m, yatay, q2x, q2y
                                    If Max2(q1y, q2y) + g > py - d Then
                                        If Stadyum(px, q1x, q1y, q2x, q2y, g, ust, alt) Then
                                            If kEgri(m) Then ek = EGRI_PAYI Else ek = 0
                                            If py >= ust - TOL Then
                                                c = py - ust - ek
                                                If c < 0 Then c = 0
                                                If c < d Then d = c
                                            ElseIf py > alt + TOL Then
                                                ' zaten g'den yakın: yaklaşan yöndeyse hiç kayma
                                                If py >= (ust + alt) / 2 Then d = 0
                                            End If
                                        End If
                                    End If
                                End If
                            Next m
                        End If
                        If uz <= 3 * UC Then Exit For
                    Next tp
                End If
            End If
        End If
        If d <= 0 Then Exit For
    Next j

    ' 2) b'nin noktalarına a'nın kenarları yukarıdan yaklaşıyor
    If d > 0 Then
        For j = kIlk(b) + 1 To sonB
            If Not kYeni(j) Then
                NoktaAl j - 1, yatay, p1x, p1y
                NoktaAl j, yatay, p2x, p2y
                If ay1 - Max2(p1y, p2y) - g < d And Min2(p1y, p2y) < ay2 Then
                    If Max2(p1x, p2x) > ax1 - g And Min2(p1x, p2x) < ax2 + g Then
                        uz = Sqr((p2x - p1x) * (p2x - p1x) + (p2y - p1y) * (p2y - p1y))
                        For tp = 1 To 2
                            If uz > 3 * UC Then
                                f = UC / uz
                                If tp = 2 Then f = 1 - f
                            Else
                                f = 0.5
                            End If
                            px = p1x + (p2x - p1x) * f: py = p1y + (p2y - p1y) * f
                            If ay1 - py - g < d And py < ay2 And px > ax1 - g And px < ax2 + g Then
                                For m = kIlk(a) + 1 To sonA
                                    If Not kYeni(m) Then
                                        NoktaAl m - 1, yatay, q1x, q1y
                                        NoktaAl m, yatay, q2x, q2y
                                        If Min2(q1y, q2y) - g < py + d Then
                                            If Stadyum(px, q1x, q1y, q2x, q2y, g, ust, alt) Then
                                                If kEgri(m) Then ek = EGRI_PAYI Else ek = 0
                                                If py <= alt + TOL Then
                                                    c = alt - py - ek
                                                    If c < 0 Then c = 0
                                                    If c < d Then d = c
                                                ElseIf py < ust - TOL Then
                                                    If py <= (ust + alt) / 2 Then d = 0
                                                End If
                                            End If
                                        End If
                                    End If
                                Next m
                            End If
                            If uz <= 3 * UC Then Exit For
                        Next tp
                    End If
                End If
            End If
            If d <= 0 Then Exit For
        Next j
    End If
    KaymaPayi = d
End Function

' ---------- Dönüş yönü ölçümü ----------

' İki kaynağın (yönleriyle) 24 satırlık kaba maskeleri arasındaki fark
Private Function MaskeFarki(ByVal i1 As Long, ByVal o1 As Long, ByVal i2 As Long, ByVal o2 As Long) As Long
    Dim L1(0 To 23) As Long, R1(0 To 23) As Long, L2(0 To 23) As Long, R2(0 To 23) As Long
    Dim W1 As Double, H1 As Double, W2 As Double, H2 As Double, satir As Long, f As Long

    KaynakBoyut i1, o1, W1, H1
    KaynakBoyut i2, o2, W2, H2
    If W1 <= 0 Or H1 <= 0 Or W2 <= 0 Or H2 <= 0 Then Exit Function
    For satir = 0 To 23
        L1(satir) = 24: R1(satir) = -1: L2(satir) = 24: R2(satir) = -1
    Next satir
    AralikCikar i1, o1, False, False, 0, 24 / W1, 0, 24 / H1, 0, 0, 0.5, 24, 24, L1, R1, 0
    AralikCikar i2, o2, False, False, 0, 24 / W2, 0, 24 / H2, 0, 0, 0.5, 24, 24, L2, R2, 0
    For satir = 0 To 23
        f = f + Abs(L1(satir) - L2(satir)) + Abs(R1(satir) - R2(satir))
    Next satir
    MaskeFarki = f
End Function

' CorelDRAW'un döndürme yönünü bir nesne üzerinde ölçer:
'   +1: saat yönünün tersine (beklenen),  -1: saat yönünde
Private Function DonusYonuOlc(shp() As Object) As Long
    Dim k As Long, i As Long, gecici As Long, f1 As Long, f2 As Long, deneme As Long
    Dim sh As Shape, donuk As Boolean

    DonusYonuOlc = 1
    On Error GoTo Bitti
    gecici = UBound(srcTamam)
    For k = 1 To nItem
        i = iSrc(k)
        If (rO(k) And 1) = 1 And srcTamam(i) Then
            deneme = deneme + 1
            If deneme > 4 Then Exit For
            Set sh = shp(k)
            sh.Rotate 90
            donuk = True
            KaynakOku gecici, sh, False
            sh.Rotate -90
            donuk = False
            If srcTamam(gecici) Then
                f1 = MaskeFarki(gecici, 0, i, 1)
                f2 = MaskeFarki(gecici, 0, i, 3)
                ptN = srcIlk(gecici) - 1
                srcTamam(gecici) = False
                srcAdet(gecici) = 0
                If f2 + 6 < f1 Then
                    DonusYonuOlc = -1
                    Exit Function
                End If
                If f1 + 6 < f2 Then Exit Function
            End If
        End If
    Next k
    Exit Function
Bitti:
    If donuk Then
        On Error Resume Next
        sh.Rotate -90
    End If
End Function

' ---------- Gerçek şekilli önizleme resmi ----------

Private Sub BmpLong(ByVal konum As Long, ByVal v As Long)
    bm(konum) = v And 255
    bm(konum + 1) = (v \ 256) And 255
    bm(konum + 2) = (v \ 65536) And 255
    bm(konum + 3) = (v \ 16777216) And 255
End Sub

' Boş (yalnızca zemin rengiyle dolu) resmi hazırlar. Zemin bir kez boyanır, sonraki
' çizimlerde hazır kopyası kullanılır (her seferinde yeniden boyamak yavaştır).
Private Sub BmpHazirla(ByVal renk As Long)
    Dim boyut As Long, x As Long, y As Long, p As Long, kr As Byte, kg As Byte, kb As Byte
    bmSatir = ((bmW * 3 + 3) \ 4) * 4
    If bmBosW <> bmW Or bmBosH <> bmH Then
        boyut = 54 + bmSatir * bmH
        ReDim bm(0 To boyut - 1)
        bm(0) = 66: bm(1) = 77
        BmpLong 2, boyut
        BmpLong 10, 54
        BmpLong 14, 40
        BmpLong 18, bmW
        BmpLong 22, bmH
        bm(26) = 1
        bm(28) = 24
        BmpLong 34, bmSatir * bmH
        BmpLong 38, 2835
        BmpLong 42, 2835
        kr = renk And 255: kg = (renk \ 256) And 255: kb = (renk \ 65536) And 255
        For y = 0 To bmH - 1
            p = 54 + y * bmSatir
            For x = 0 To bmW - 1
                bm(p) = kb: bm(p + 1) = kg: bm(p + 2) = kr
                p = p + 3
            Next x
        Next y
        bmBos = bm
        bmBosW = bmW: bmBosH = bmH
    Else
        bm = bmBos
    End If
End Sub

Private Sub BmpYatay(ByVal satir As Long, ByVal c1 As Long, ByVal c2 As Long, ByVal renk As Long)
    Dim p As Long, x As Long, kr As Byte, kg As Byte, kb As Byte
    If satir < 0 Or satir > bmH - 1 Then Exit Sub
    If c1 < 0 Then c1 = 0
    If c2 > bmW - 1 Then c2 = bmW - 1
    If c1 > c2 Then Exit Sub
    kr = renk And 255: kg = (renk \ 256) And 255: kb = (renk \ 65536) And 255
    p = 54 + (bmH - 1 - satir) * bmSatir + c1 * 3
    For x = c1 To c2
        bm(p) = kb: bm(p + 1) = kg: bm(p + 2) = kr
        p = p + 3
    Next x
End Sub

Private Sub BmpKutu(ByVal x1 As Long, ByVal y1 As Long, ByVal x2 As Long, ByVal y2 As Long, ByVal renk As Long)
    Dim y As Long
    For y = y1 To y2
        BmpYatay y, x1, x2, renk
    Next y
End Sub

Private Sub BmpCerceve(ByVal x1 As Long, ByVal y1 As Long, ByVal x2 As Long, ByVal y2 As Long, ByVal renk As Long)
    Dim y As Long
    BmpYatay y1, x1, x2, renk
    BmpYatay y2, x1, x2, renk
    For y = y1 To y2
        BmpYatay y, x1, x1, renk
        BmpYatay y, x2, x2, renk
    Next y
End Sub

' Satır aralıklarıyla verilen şekli içi dolu ve kenar çizgili olarak boyar
Private Sub BmpSekil(ByVal r1 As Long, ByVal r2 As Long, L() As Long, R() As Long, ByVal ic As Long, ByVal kenar As Long)
    Dim satir As Long, a As Long, b As Long, pa As Long, pb As Long, q As Long
    For satir = r1 To r2
        a = L(satir): b = R(satir)
        If a <= b Then
            BmpYatay satir, a, b, ic
            BmpYatay satir, a, a, kenar
            BmpYatay satir, b, b, kenar
            For q = -1 To 1 Step 2
                If satir + q < r1 Or satir + q > r2 Then
                    BmpYatay satir, a, b, kenar
                Else
                    pa = L(satir + q): pb = R(satir + q)
                    If pa > pb Then
                        BmpYatay satir, a, b, kenar
                    Else
                        If pa > a Then BmpYatay satir, a, Min2(b, pa), kenar
                        If pb < b Then BmpYatay satir, Max2(a, pb), b, kenar
                    End If
                End If
            Next q
        End If
    Next satir
End Sub

' Gösterilen plakayı nesnelerin gerçek şekilleriyle bir resme çizer ve önizlemeye koyar
Private Function CizResim(ByVal hs As Double) As Boolean
    Dim sc As Double, sx As Double, sy As Double, k As Long, c As Long, i As Long
    Dim x As Double, y As Double, w As Double, h As Double
    Dim x1 As Long, y1 As Long, x2 As Long, y2 As Long, r1 As Long, r2 As Long, satir As Long
    Dim satL() As Long, satR() As Long, cL As Long, cR As Long
    Dim yol As String, f As Integer, im As MSForms.Image, acik As Boolean

    On Error GoTo Olmadi
    bmW = CLng(frOn.InsideWidth * 1.5)
    bmH = CLng(frOn.InsideHeight * 1.5)
    If bmW < 60 Or bmH < 60 Then Exit Function
    BmpHazirla RGB(236, 238, 240)

    sc = Min2((bmW - 46) / pMatW, (bmH - 46) / hs)
    sx = (bmW - pMatW * sc) / 2
    sy = (bmH - hs * sc) / 2
    x1 = Int(sx): y1 = Int(sy): x2 = Int(sx + pMatW * sc): y2 = Int(sy + hs * sc)
    BmpKutu x1 + 4, y1 + 4, x2 + 4, y2 + 4, RGB(212, 215, 219)
    BmpKutu x1, y1, x2, y2, RGB(255, 255, 255)
    If pKenar > 0 Then
        BmpCerceve Int(sx + pKenar * sc), Int(sy + pKenar * sc), _
                   Int(sx + (pMatW - pKenar) * sc), Int(sy + (hs - pKenar) * sc), RGB(215, 215, 215)
    End If

    ReDim satL(0 To bmH - 1): ReDim satR(0 To bmH - 1)
    For k = 1 To nItem
        If rS(k) = gosterPlaka And c < MAKS_ONIZLEME Then
            c = c + 1
            Konum k, x, y, w, h
            i = iSrc(k)
            r1 = Int(sy + (hs - pKenar - y - h) * sc) - 2
            r2 = Int(sy + (hs - pKenar - y) * sc) + 2
            If r1 < 0 Then r1 = 0
            If r2 > bmH - 1 Then r2 = bmH - 1
            If r1 <= r2 Then
                For satir = r1 To r2
                    satL(satir) = bmW: satR(satir) = -1
                Next satir
                If srcTamam(i) Then
                    AralikCikar i, rO(k), False, False, sx + (pKenar + x) * sc, sc, _
                                sy + (hs - pKenar - y) * sc, -sc, 0, 0, 0.5, bmW, bmH, satL, satR, 0
                Else
                    cL = Int(sx + (pKenar + x) * sc)
                    cR = Int(sx + (pKenar + x + w) * sc)
                    For satir = r1 To r2
                        satL(satir) = cL: satR(satir) = cR
                    Next satir
                End If
                If rO(k) <> 0 Then
                    BmpSekil r1, r2, satL, satR, RGB(214, 232, 160), RGB(120, 150, 30)
                Else
                    BmpSekil r1, r2, satL, satR, RGB(178, 226, 220), RGB(20, 150, 135)
                End If
            End If
        End If
    Next k
    BmpCerceve x1, y1, x2, y2, RGB(220, 40, 40)
    BmpCerceve x1 + 1, y1 + 1, x2 - 1, y2 - 1, RGB(220, 40, 40)

    ' Dosyaya yaz ve önizlemeye yükle
    If onKlasor = "" Then onKlasor = modAtolye.DosyaKlasoru()
    If onKlasor = "" Then GoTo Olmadi
    bmSayac = bmSayac + 1
    yol = onKlasor & "\onizleme" & (bmSayac Mod 2) & ".bmp"
    If Dir$(yol) <> "" Then Kill yol
    f = FreeFile
    Open yol For Binary Access Write As #f
    acik = True
    Put #f, , bm
    Close #f
    acik = False

    Set im = frOn.Controls.Add("Forms.Image.1")
    im.Left = 0: im.Top = 0
    im.Width = frOn.InsideWidth: im.Height = frOn.InsideHeight
    im.BorderStyle = fmBorderStyleNone
    im.PictureSizeMode = fmPictureSizeModeStretch
    Set im.Picture = LoadPicture(yol)
    CizResim = True
    Exit Function
Olmadi:
    On Error Resume Next
    If acik Then Close #f
    frOn.Controls.Clear
    CizResim = False
End Function
