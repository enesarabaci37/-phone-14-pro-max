Attribute VB_Name = "AtolyeKurulum"
Option Explicit

'=====================================================================
'  ATÖLYE ARAÇLARI - KURULUM
'  Bu modülü BOŞ bir belgenin projesine (VBAProject (İsimsiz-1)) ekleyin,
'  imleci "Kur" içine koyup F5'e basın. Araçlar GlobalMacros'a kurulur.
'  Kurulumdan sonra boş belgeyi kaydetmeden kapatabilirsiniz.
'=====================================================================

Private Const PROJE As String = "GlobalMacros"
Private Const AYAR_UYG As String = "AtolyeAraclari"
Private Const GUNLUK_ADI As String = "kurulum_gunlugu.txt"
Private rapor As String
Private hataVar As Boolean
Private sonHata As String
Private gunlukYolu As String
Private basla As Single

Public Sub Kur()
    Dim vbeObj As Object, prj As Object, kaydet As Object, formAdi As String, dugme As String

    rapor = ""
    hataVar = False
    On Error Resume Next
    GunlukBasla
    Gunluk "Kurulum başladı"

    Set vbeObj = Application.VBE
    If vbeObj Is Nothing Then
        MsgBox "VBA düzenleyicisine erişilemedi: " & Err.Description, vbExclamation, "Atölye Araçları - Kurulum"
        Exit Sub
    End If
    Set prj = ProjeBul()
    If prj Is Nothing Then
        MsgBox "'" & PROJE & "' projesi bulunamadı.", vbExclamation, "Atölye Araçları - Kurulum"
        Exit Sub
    End If

    ' Bileşenler. Kurulum sırasında GlobalMacros'taki hiçbir kod çalıştırılmaz.
    If Not BilesenKur(prj, "clsOlay", 2, {{clsOlay}}) Then hataVar = True
    If Not BilesenKur(prj, "modAtolye", 1, {{modAtolye}}) Then hataVar = True
    formAdi = FormKur(prj, {{frmDizme}})
    If formAdi = "" Then hataVar = True
    BaslangicKur prj, {{baslangic}}

    ' Kaydet
    Gunluk "GlobalMacros kaydediliyor"
    Err.Clear
    Set vbeObj.ActiveVBProject = prj
    Set kaydet = vbeObj.CommandBars.FindControl(Id:=3)
    If Not kaydet Is Nothing Then kaydet.Execute
    If Err.Number <> 0 Then
        rapor = rapor & "• GlobalMacros otomatik kaydedilemedi; CorelDRAW kapanırken 'Evet' deyin." & vbCrLf
        Err.Clear
    Else
        rapor = rapor & "• GlobalMacros kaydedildi." & vbCrLf
    End If
    Gunluk "Kaydetme adımı bitti"

    ' Araç düğmesi (kod yazılıp kaydedildikten sonra, en son)
    If Not hataVar Then
        Gunluk "Araç düğmesi kuruluyor"
        SaveSetting AYAR_UYG, "Kurulum", "dugmeDurumu", ""
        Err.Clear
        Application.GMSManager.RunMacro PROJE, "modAtolye.AracCubuguKurulum"
        If Err.Number <> 0 Then
            rapor = rapor & "• Araç düğmesi otomatik eklenemedi (" & Err.Description & ")." & vbCrLf & _
                    "  Araçlar > Betikler > Betikler > GlobalMacros > modAtolye > AracCubuguKur ile ekleyin." & vbCrLf
            Err.Clear
        Else
            dugme = GetSetting(AYAR_UYG, "Kurulum", "dugmeDurumu", "")
            If dugme = "" Then dugme = "durum okunamadı"
            rapor = rapor & "• Araç düğmesi: " & dugme & "." & vbCrLf
        End If
        Gunluk "Araç düğmesi adımı bitti"
    End If

    If hataVar Then
        Gunluk "Kurulum TAMAMLANAMADI"
        MsgBox "Kurulum tamamlanamadı:" & vbCrLf & vbCrLf & rapor & vbCrLf & _
               "ÇÖZÜM: CorelDRAW'u tamamen kapatıp açın ve Otomatik Dizme düğmesine" & vbCrLf & _
               "BASMADAN bu kurulumu yeniden çalıştırın." & vbCrLf & vbCrLf & _
               "Ayrıntı: " & gunlukYolu, _
               vbExclamation, "Atölye Araçları - Kurulum"
    Else
        Gunluk "Kurulum tamamlandı"
        MsgBox "Kurulum tamamlandı (" & Format$(GecenSure(), "0") & " sn)." & vbCrLf & vbCrLf & rapor & vbCrLf & _
               "Bu boş belgeyi KAYDETMEDEN kapatabilirsiniz." & vbCrLf & _
               "Kullanım: nesneleri seçin, Otomatik Dizme düğmesine basın." & vbCrLf & _
               "Düğmeyi taşımak için: Alt tuşunu basılı tutup düğmeyi istediğiniz çubuğa sürükleyin.", _
               vbInformation, "Atölye Araçları - Kurulum"
    End If
End Sub

'---------------- Günlük ----------------
' Her adım, başlamadan önce dosyaya yazılır (dosya her satırda kapatılır). Kurulum bir adımda
' takılırsa günlüğün son satırı takıldığı yeri gösterir.

Private Sub GunlukBasla()
    Dim k As String
    On Error Resume Next
    basla = Timer
    gunlukYolu = ""
    k = "D:\AtolyeAraclari"
    If Not KlasorHazir(k) Then
        k = Environ$("APPDATA") & "\AtolyeAraclari"
        If Not KlasorHazir(k) Then k = ""
    End If
    If k = "" Then Exit Sub
    gunlukYolu = k & "\" & GUNLUK_ADI
    If Dir$(gunlukYolu) <> "" Then Kill gunlukYolu
End Sub

Private Function KlasorHazir(ByVal k As String) As Boolean
    Dim f As Integer, deneme As String
    On Error GoTo Yok
    If Dir$(Left$(k, 3), vbDirectory) = "" Then Exit Function
    If Dir$(k, vbDirectory) = "" Then MkDir k
    deneme = k & "\_yazma_denemesi.tmp"
    f = FreeFile
    Open deneme For Output As #f
    Close #f
    Kill deneme
    KlasorHazir = True
    Exit Function
Yok:
    KlasorHazir = False
End Function

Private Function GecenSure() As Single
    Dim t As Single
    t = Timer - basla
    If t < 0 Then t = t + 86400!            ' gece yarısı geçildiyse
    GecenSure = t
End Function

Private Sub Gunluk(ByVal metin As String)
    Dim f As Integer
    On Error Resume Next
    If gunlukYolu = "" Then Exit Sub
    f = FreeFile
    Open gunlukYolu For Append As #f
    Print #f, Format$(Now, "hh:nn:ss") & "  " & Format$(GecenSure(), "0.0") & " sn  " & metin
    Close #f
End Sub

'---------------- Kurulum adımları ----------------

Private Function ProjeBul() As Object
    Dim p As Object
    On Error Resume Next
    For Each p In Application.VBE.VBProjects
        If LCase$(p.Name) = LCase$(PROJE) Then Set ProjeBul = p
    Next p
    Err.Clear
End Function

' Bileşen yoksa ekler, kodunu yazar. Olanı rapora işler; başarılıysa True döner.
Private Function BilesenKur(prj As Object, ByVal adi As String, ByVal tur As Long, ByVal kod As String) As Boolean
    Dim c As Object
    On Error Resume Next
    Gunluk adi & ": başlıyor"
    Set c = prj.VBComponents.Item(adi)
    Err.Clear
    If c Is Nothing Then
        Gunluk adi & ": bileşen yok, ekleniyor"
        Set c = prj.VBComponents.Add(tur)
        If Err.Number <> 0 Or c Is Nothing Then
            rapor = rapor & "• " & adi & " eklenemedi (" & Err.Description & ")." & vbCrLf
            Err.Clear
            Gunluk adi & ": eklenemedi"
            Exit Function
        End If
        c.Name = adi
        If Err.Number <> 0 Then
            rapor = rapor & "• " & adi & " adı verilemedi (" & Err.Description & ")." & vbCrLf
            Err.Clear
            prj.VBComponents.Remove c
            Err.Clear
            Gunluk adi & ": adı verilemedi"
            Exit Function
        End If
    End If
    If KodYaz(prj, adi, kod) Then
        rapor = rapor & "• " & adi & " kuruldu." & vbCrLf
        BilesenKur = True
        Gunluk adi & ": kuruldu"
    Else
        rapor = rapor & "• " & adi & " kodu yazılamadı (" & sonHata & ")." & vbCrLf
        Gunluk adi & ": YAZILAMADI (" & sonHata & ")"
    End If
End Function

' Pencereyi kurar; kurulan bileşenin adını döndürür (kurulamadıysa "").
' Asıl ad "frmDizme"dir. CorelDRAW o bileşene yazdırmıyorsa kod, yedek adla yeni bir bileşene
' kurulur; başlatıcı (modAtolye.Dizme) hangi adın geçerli olduğunu kayıttan okur.
Private Function FormKur(prj As Object, ByVal kod As String) As String
    Dim k As Long, q As Long, ad As String, secilen As String, cm As Object, say As Long
    On Error Resume Next
    For k = 1 To 3
        ad = "frmDizme"
        If k > 1 Then ad = ad & k
        If BilesenKur(prj, ad, 3, kod) Then
            secilen = ad
            Exit For
        End If
    Next k
    If secilen = "" Then Exit Function
    SaveSetting AYAR_UYG, "Kurulum", "form", secilen
    If k > 1 Then rapor = rapor & "  (pencere '" & secilen & "' yedek adıyla kuruldu; kullanımda fark yoktur)" & vbCrLf

    ' Kullanılmayan yedek bileşenlerin kodu boşaltılır
    For q = 2 To 3
        ad = "frmDizme" & q
        If StrComp(ad, secilen, vbTextCompare) <> 0 Then
            Set cm = Nothing
            Set cm = prj.VBComponents.Item(ad).CodeModule
            If Not cm Is Nothing Then
                say = 0
                say = cm.CountOfLines
                If say > 0 Then cm.DeleteLines 1, say
            End If
            Err.Clear
        End If
    Next q
    FormKur = secilen
End Function

Private Function KodModulu(prj As Object, ByVal adi As String) As Object
    Dim c As Object
    On Error Resume Next
    Set c = prj.VBComponents.Item(adi)
    If c Is Nothing Then
        ' Proje nesnesiyle bağlantı kopmuş olabilir: yeniden bulunur
        Err.Clear
        Set prj = ProjeBul()
        Set c = prj.VBComponents.Item(adi)
    End If
    If Not c Is Nothing Then Set KodModulu = c.CodeModule
    Err.Clear
End Function

' İlk hatayı (aşamasıyla birlikte) saklar; rapora o yazılır
Private Sub HataYaz(ByVal asama As String)
    If sonHata = "" Then sonHata = asama & ": " & Err.Description & " [" & Hex$(Err.Number) & "]"
End Sub

' Modülün satır sayısı. Okunamazsa modül yeniden alınıp bir kez daha denenir; yine olmazsa -1.
Private Function SatirSay(prj As Object, ByVal adi As String, cm As Object) As Long
    Dim v As Long
    On Error Resume Next
    Err.Clear
    v = cm.CountOfLines
    If Err.Number <> 0 Then
        Set cm = KodModulu(prj, adi)
        Err.Clear
        v = cm.CountOfLines
        If Err.Number <> 0 Then v = -1
    End If
    Err.Clear
    SatirSay = v
End Function

' Metnin, sondaki boş satırlar sayılmadan satır sayısı
Private Function DoluSatir(ByVal metin As String) As Long
    Dim satir() As String, n As Long
    On Error Resume Next
    If Len(metin) = 0 Then Exit Function
    satir = Split(metin, vbCrLf)
    n = UBound(satir) + 1
    Do While n > 0
        If Len(Trim$(satir(n - 1))) > 0 Then Exit Do
        n = n - 1
    Loop
    DoluSatir = n
End Function

' Modülü boşaltır; hata olursa modülü yeniden alıp dener. Modül boşsa True.
Private Function Bosalt(prj As Object, ByVal adi As String, cm As Object) As Boolean
    Dim deneme As Long, v As Long
    On Error Resume Next
    For deneme = 1 To 3
        v = SatirSay(prj, adi, cm)
        If v <= 0 Then Exit For
        Err.Clear
        cm.DeleteLines 1, v
        If Err.Number <> 0 Then
            HataYaz "kod silinirken"
            Set cm = KodModulu(prj, adi)
        End If
    Next deneme
    Bosalt = (SatirSay(prj, adi, cm) = 0)
End Function

' Bileşenin kodunu yenisiyle değiştirir: eski kod silinir, yenisi tek parça yazılır.
' (Önceki kurulumlarda sorunsuz çalışan yol budur; kod parça parça yazılmaz.)
' Yazma hata verirse kod modülü yeniden alınıp tekrar denenir; yine olmazsa eski kod geri konur
' ki bileşen boş kalmasın.
Private Function KodYaz(prj As Object, ByVal adi As String, ByVal kod As String) As Boolean
    Dim cm As Object, n As Long, eski As Long, eskiKod As String
    Dim v As Long, deneme As Long, aciklama As String

    On Error Resume Next
    sonHata = ""
    n = DoluSatir(kod)
    If n = 0 Then
        sonHata = "yazılacak kod boş"
        Exit Function
    End If

    Set cm = KodModulu(prj, adi)
    If cm Is Nothing Then
        sonHata = "kod modülüne erişilemedi"
        Exit Function
    End If
    eski = SatirSay(prj, adi, cm)
    If eski < 0 Then
        sonHata = "kod modülü okunamadı"
        Exit Function
    End If

    If eski > 0 Then
        eskiKod = cm.Lines(1, eski)
        Gunluk adi & ": eski kod siliniyor (" & eski & " satır)"
        If Not Bosalt(prj, adi, cm) Then
            If sonHata = "" Then sonHata = "eski kod silinemedi"
            Exit Function                    ' silinemedi: eski kod yerinde
        End If
    End If

    For deneme = 1 To 3
        Gunluk adi & ": yeni kod yazılıyor (" & n & " satır, " & deneme & ". deneme)"
        Err.Clear
        cm.AddFromString kod
        If Err.Number = 0 Then
            KodYaz = True
            Exit Function
        End If
        aciklama = Err.Description & " [" & Hex$(Err.Number) & "]"
        HataYaz "kod yazılırken"
        Gunluk adi & ": yazma hatası: " & aciklama
        ' Kod düzenleyicisiyle bağlantı kopmuş olabilir: modül yeniden alınır
        Set cm = KodModulu(prj, adi)
        v = SatirSay(prj, adi, cm)
        If v >= n Then
            KodYaz = True                    ' hata verdi ama kodu yazmış
            Exit Function
        End If
        If Not Bosalt(prj, adi, cm) Then Exit For        ' yarım yazılan temizlenemedi
    Next deneme

    ' Yazılamadı: eski kod geri konur
    If Len(eskiKod) > 0 Then
        If SatirSay(prj, adi, cm) = 0 Then
            Err.Clear
            cm.AddFromString eskiKod
            If Err.Number = 0 Then
                Gunluk adi & ": yeni kod yazılamadı, eski kod geri kondu"
            Else
                Set cm = KodModulu(prj, adi)
                If SatirSay(prj, adi, cm) < DoluSatir(eskiKod) Then Bosalt prj, adi, cm
                Gunluk adi & ": eski kod da geri konamadı"
            End If
            Err.Clear
        End If
    End If
End Function

Private Sub BaslangicKur(prj As Object, ByVal kod As String)
    Dim c As Object, cm As Object, mevcut As String
    On Error Resume Next
    Set c = prj.VBComponents.Item("ThisMacroStorage")
    If c Is Nothing Then
        rapor = rapor & "• Otomatik başlatma eklenemedi (ThisMacroStorage yok)." & vbCrLf
        Exit Sub
    End If
    Set cm = c.CodeModule
    If cm.CountOfLines > 0 Then mevcut = cm.Lines(1, cm.CountOfLines)
    If InStr(1, mevcut, "AracCubuguOtomatik", vbTextCompare) > 0 Then
        rapor = rapor & "• Otomatik başlatma zaten var." & vbCrLf
        Exit Sub
    End If
    If InStr(1, mevcut, "GlobalMacroStorage_Start", vbTextCompare) > 0 Then
        rapor = rapor & "• ThisMacroStorage'da başka bir başlangıç kodu var; otomatik başlatma eklenmedi." & vbCrLf
        Exit Sub
    End If
    Err.Clear
    cm.AddFromString kod
    If Err.Number <> 0 Then
        rapor = rapor & "• Otomatik başlatma eklenemedi (" & Err.Description & ")." & vbCrLf
        Err.Clear
    Else
        rapor = rapor & "• CorelDRAW açılışında araç düğmesi otomatik gelecek." & vbCrLf
    End If
End Sub

'---------------- Kurulacak kodlar ----------------
