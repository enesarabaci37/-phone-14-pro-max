Attribute VB_Name = "AtolyeKurulum"
Option Explicit

'=====================================================================
'  ATÖLYE ARAÇLARI - KURULUM
'  Bu modülü BOÞ bir belgenin projesine (VBAProject (Ýsimsiz-1)) ekleyin,
'  imleci "Kur" içine koyup F5'e basýn. Araçlar GlobalMacros'a kurulur.
'  Kurulumdan sonra boþ belgeyi kaydetmeden kapatabilirsiniz.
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
    Dim vbeObj As Object, prj As Object, kaydet As Object, formAdi As String

    rapor = ""
    hataVar = False
    On Error Resume Next
    GunlukBasla
    Gunluk "Kurulum baþladý"

    Set vbeObj = Application.VBE
    If vbeObj Is Nothing Then
        MsgBox "VBA düzenleyicisine eriþilemedi: " & Err.Description, vbExclamation, "Atölye Araçlarý - Kurulum"
        Exit Sub
    End If
    Set prj = ProjeBul()
    If prj Is Nothing Then
        MsgBox "'" & PROJE & "' projesi bulunamadý.", vbExclamation, "Atölye Araçlarý - Kurulum"
        Exit Sub
    End If

    ' Bileþenler. Kurulum sýrasýnda GlobalMacros'taki hiçbir kod çalýþtýrýlmaz.
    If Not BilesenKur(prj, "clsOlay", 2, K_clsOlay_1()) Then hataVar = True
    If Not BilesenKur(prj, "modAtolye", 1, K_modAtolye_1() & K_modAtolye_2()) Then hataVar = True
    formAdi = FormKur(prj, K_frmDizme_1() & K_frmDizme_2() & K_frmDizme_3() & K_frmDizme_4() & K_frmDizme_5() & K_frmDizme_6() & K_frmDizme_7())
    If formAdi = "" Then hataVar = True
    BaslangicKur prj, K_baslangic_1()

    ' Kaydet
    Gunluk "GlobalMacros kaydediliyor"
    Err.Clear
    Set vbeObj.ActiveVBProject = prj
    Set kaydet = vbeObj.CommandBars.FindControl(Id:=3)
    If Not kaydet Is Nothing Then kaydet.Execute
    If Err.Number <> 0 Then
        rapor = rapor & "• GlobalMacros otomatik kaydedilemedi; CorelDRAW kapanýrken 'Evet' deyin." & vbCrLf
        Err.Clear
    Else
        rapor = rapor & "• GlobalMacros kaydedildi." & vbCrLf
    End If
    Gunluk "Kaydetme adýmý bitti"

    ' Araç düðmesi (kod yazýlýp kaydedildikten sonra, en son)
    If Not hataVar Then
        Gunluk "Araç düðmesi kuruluyor"
        Err.Clear
        Application.GMSManager.RunMacro PROJE, "modAtolye.AracCubuguOtomatik"
        If Err.Number <> 0 Then
            rapor = rapor & "• Araç düðmesi otomatik eklenemedi (" & Err.Description & ")." & vbCrLf & _
                    "  Araçlar > Betikler > Betikler > GlobalMacros > modAtolye > AracCubuguKur ile ekleyin." & vbCrLf
            Err.Clear
        Else
            rapor = rapor & "• Araç düðmesi hazýr." & vbCrLf
        End If
        Gunluk "Araç düðmesi adýmý bitti"
    End If

    If hataVar Then
        Gunluk "Kurulum TAMAMLANAMADI"
        MsgBox "Kurulum tamamlanamadý:" & vbCrLf & vbCrLf & rapor & vbCrLf & _
               "ÇÖZÜM: CorelDRAW'u tamamen kapatýp açýn ve Otomatik Dizme düðmesine" & vbCrLf & _
               "BASMADAN bu kurulumu yeniden çalýþtýrýn." & vbCrLf & vbCrLf & _
               "Ayrýntý: " & gunlukYolu, _
               vbExclamation, "Atölye Araçlarý - Kurulum"
    Else
        Gunluk "Kurulum tamamlandý"
        MsgBox "Kurulum tamamlandý (" & Format$(GecenSure(), "0") & " sn)." & vbCrLf & vbCrLf & rapor & vbCrLf & _
               "Bu boþ belgeyi KAYDETMEDEN kapatabilirsiniz." & vbCrLf & _
               "Kullaným: nesneleri seçin, üst bardaki Otomatik Dizme düðmesine basýn.", _
               vbInformation, "Atölye Araçlarý - Kurulum"
    End If
End Sub

'---------------- Günlük ----------------
' Her adým, baþlamadan önce dosyaya yazýlýr (dosya her satýrda kapatýlýr). Kurulum bir adýmda
' takýlýrsa günlüðün son satýrý takýldýðý yeri gösterir.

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
    If t < 0 Then t = t + 86400!            ' gece yarýsý geçildiyse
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

'---------------- Kurulum adýmlarý ----------------

Private Function ProjeBul() As Object
    Dim p As Object
    On Error Resume Next
    For Each p In Application.VBE.VBProjects
        If LCase$(p.Name) = LCase$(PROJE) Then Set ProjeBul = p
    Next p
    Err.Clear
End Function

' Bileþen yoksa ekler, kodunu yazar. Olaný rapora iþler; baþarýlýysa True döner.
Private Function BilesenKur(prj As Object, ByVal adi As String, ByVal tur As Long, ByVal kod As String) As Boolean
    Dim c As Object
    On Error Resume Next
    Gunluk adi & ": baþlýyor"
    Set c = prj.VBComponents.Item(adi)
    Err.Clear
    If c Is Nothing Then
        Gunluk adi & ": bileþen yok, ekleniyor"
        Set c = prj.VBComponents.Add(tur)
        If Err.Number <> 0 Or c Is Nothing Then
            rapor = rapor & "• " & adi & " eklenemedi (" & Err.Description & ")." & vbCrLf
            Err.Clear
            Gunluk adi & ": eklenemedi"
            Exit Function
        End If
        c.Name = adi
        If Err.Number <> 0 Then
            rapor = rapor & "• " & adi & " adý verilemedi (" & Err.Description & ")." & vbCrLf
            Err.Clear
            prj.VBComponents.Remove c
            Err.Clear
            Gunluk adi & ": adý verilemedi"
            Exit Function
        End If
    End If
    If KodYaz(prj, adi, kod) Then
        rapor = rapor & "• " & adi & " kuruldu." & vbCrLf
        BilesenKur = True
        Gunluk adi & ": kuruldu"
    Else
        rapor = rapor & "• " & adi & " kodu yazýlamadý (" & sonHata & ")." & vbCrLf
        Gunluk adi & ": YAZILAMADI (" & sonHata & ")"
    End If
End Function

' Pencereyi kurar; kurulan bileþenin adýný döndürür (kurulamadýysa "").
' Asýl ad "frmDizme"dir. CorelDRAW o bileþene yazdýrmýyorsa kod, yedek adla yeni bir bileþene
' kurulur; baþlatýcý (modAtolye.Dizme) hangi adýn geçerli olduðunu kayýttan okur.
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
    If k > 1 Then rapor = rapor & "  (pencere '" & secilen & "' yedek adýyla kuruldu; kullanýmda fark yoktur)" & vbCrLf

    ' Kullanýlmayan yedek bileþenlerin kodu boþaltýlýr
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
        ' Proje nesnesiyle baðlantý kopmuþ olabilir: yeniden bulunur
        Err.Clear
        Set prj = ProjeBul()
        Set c = prj.VBComponents.Item(adi)
    End If
    If Not c Is Nothing Then Set KodModulu = c.CodeModule
    Err.Clear
End Function

' Ýlk hatayý (aþamasýyla birlikte) saklar; rapora o yazýlýr
Private Sub HataYaz(ByVal asama As String)
    If sonHata = "" Then sonHata = asama & ": " & Err.Description & " [" & Hex$(Err.Number) & "]"
End Sub

' Modülün satýr sayýsý. Okunamazsa modül yeniden alýnýp bir kez daha denenir; yine olmazsa -1.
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

' Metnin, sondaki boþ satýrlar sayýlmadan satýr sayýsý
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

' Modülü boþaltýr; hata olursa modülü yeniden alýp dener. Modül boþsa True.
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

' Bileþenin kodunu yenisiyle deðiþtirir: eski kod silinir, yenisi tek parça yazýlýr.
' (Önceki kurulumlarda sorunsuz çalýþan yol budur; kod parça parça yazýlmaz.)
' Yazma hata verirse kod modülü yeniden alýnýp tekrar denenir; yine olmazsa eski kod geri konur
' ki bileþen boþ kalmasýn.
Private Function KodYaz(prj As Object, ByVal adi As String, ByVal kod As String) As Boolean
    Dim cm As Object, n As Long, eski As Long, eskiKod As String
    Dim v As Long, deneme As Long, aciklama As String

    On Error Resume Next
    sonHata = ""
    n = DoluSatir(kod)
    If n = 0 Then
        sonHata = "yazýlacak kod boþ"
        Exit Function
    End If

    Set cm = KodModulu(prj, adi)
    If cm Is Nothing Then
        sonHata = "kod modülüne eriþilemedi"
        Exit Function
    End If
    eski = SatirSay(prj, adi, cm)
    If eski < 0 Then
        sonHata = "kod modülü okunamadý"
        Exit Function
    End If

    If eski > 0 Then
        eskiKod = cm.Lines(1, eski)
        Gunluk adi & ": eski kod siliniyor (" & eski & " satýr)"
        If Not Bosalt(prj, adi, cm) Then
            If sonHata = "" Then sonHata = "eski kod silinemedi"
            Exit Function                    ' silinemedi: eski kod yerinde
        End If
    End If

    For deneme = 1 To 3
        Gunluk adi & ": yeni kod yazýlýyor (" & n & " satýr, " & deneme & ". deneme)"
        Err.Clear
        cm.AddFromString kod
        If Err.Number = 0 Then
            KodYaz = True
            Exit Function
        End If
        aciklama = Err.Description & " [" & Hex$(Err.Number) & "]"
        HataYaz "kod yazýlýrken"
        Gunluk adi & ": yazma hatasý: " & aciklama
        ' Kod düzenleyicisiyle baðlantý kopmuþ olabilir: modül yeniden alýnýr
        Set cm = KodModulu(prj, adi)
        v = SatirSay(prj, adi, cm)
        If v >= n Then
            KodYaz = True                    ' hata verdi ama kodu yazmýþ
            Exit Function
        End If
        If Not Bosalt(prj, adi, cm) Then Exit For        ' yarým yazýlan temizlenemedi
    Next deneme

    ' Yazýlamadý: eski kod geri konur
    If Len(eskiKod) > 0 Then
        If SatirSay(prj, adi, cm) = 0 Then
            Err.Clear
            cm.AddFromString eskiKod
            If Err.Number = 0 Then
                Gunluk adi & ": yeni kod yazýlamadý, eski kod geri kondu"
            Else
                Set cm = KodModulu(prj, adi)
                If SatirSay(prj, adi, cm) < DoluSatir(eskiKod) Then Bosalt prj, adi, cm
                Gunluk adi & ": eski kod da geri konamadý"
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
        rapor = rapor & "• Otomatik baþlatma eklenemedi (ThisMacroStorage yok)." & vbCrLf
        Exit Sub
    End If
    Set cm = c.CodeModule
    If cm.CountOfLines > 0 Then mevcut = cm.Lines(1, cm.CountOfLines)
    If InStr(1, mevcut, "AracCubuguOtomatik", vbTextCompare) > 0 Then
        rapor = rapor & "• Otomatik baþlatma zaten var." & vbCrLf
        Exit Sub
    End If
    If InStr(1, mevcut, "GlobalMacroStorage_Start", vbTextCompare) > 0 Then
        rapor = rapor & "• ThisMacroStorage'da baþka bir baþlangýç kodu var; otomatik baþlatma eklenmedi." & vbCrLf
        Exit Sub
    End If
    Err.Clear
    cm.AddFromString kod
    If Err.Number <> 0 Then
        rapor = rapor & "• Otomatik baþlatma eklenemedi (" & Err.Description & ")." & vbCrLf
        Err.Clear
    Else
        rapor = rapor & "• CorelDRAW açýlýþýnda araç düðmesi otomatik gelecek." & vbCrLf
    End If
End Sub

'---------------- Kurulacak kodlar ----------------
Private Function K_clsOlay_1() As String
    Dim s As String
    s = s & "Option Explicit" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Atölye Araçlarý - pencere kontrollerinin olaylarýný yakalar" & vbCrLf
    s = s & "' (sayý kutusu + yukarý/aþaðý oklarý, açýlýr liste, onay kutusu)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Public WithEvents tb As MSForms.TextBox" & vbCrLf
    s = s & "Public WithEvents sp As MSForms.SpinButton" & vbCrLf
    s = s & "Public WithEvents cb As MSForms.ComboBox" & vbCrLf
    s = s & "Public WithEvents ch As MSForms.CheckBox" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Public Frm As Object" & vbCrLf
    s = s & "Public Tamsayi As Boolean" & vbCrLf
    s = s & "Public MinDeger As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub sp_SpinUp()" & vbCrLf
    s = s & "    Adim 1" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub sp_SpinDown()" & vbCrLf
    s = s & "    Adim -1" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub Adim(ByVal yon As Long)" & vbCrLf
    s = s & "    Dim v As Double, st As Double" & vbCrLf
    s = s & "    If Frm Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    v = Frm.SayiOku(tb.Text)" & vbCrLf
    s = s & "    If Tamsayi Then" & vbCrLf
    s = s & "        st = 1" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        st = Frm.AdimBuyuklugu()" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    v = Round(v + yon * st, 4)" & vbCrLf
    s = s & "    If v < MinDeger Then v = MinDeger" & vbCrLf
    s = s & "    tb.Text = Frm.SayiYaz(v)" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub tb_Change()" & vbCrLf
    s = s & "    If Frm Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    Frm.AyarDegisti" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub cb_Change()" & vbCrLf
    s = s & "    If Frm Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    Frm.AyarDegisti" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub ch_Click()" & vbCrLf
    s = s & "    If Frm Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    Frm.AyarDegisti" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    K_clsOlay_1 = s
End Function

Private Function K_modAtolye_1() As String
    Dim s As String
    s = s & "Option Explicit" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  ATÖLYE ARAÇLARI - Baþlatýcý ve araç düðmelerinin kurulumu" & vbCrLf
    s = s & "'  - Dizme          : Otomatik Dizme penceresini açar" & vbCrLf
    s = s & "'  - AracCubuguKur  : araç düðmelerini CorelDRAW'un standart çubuðunun sonuna ekler" & vbCrLf
    s = s & "'  Her aracýn kendi düðmesi ve kendi simgesi vardýr (bkz. AracBilgi)." & vbCrLf
    s = s & "'" & vbCrLf
    s = s & "'  Düðmeler ayrý bir çubuða deðil standart çubuða eklenir: betikle kurulan ayrý çubuk, baþka bir" & vbCrLf
    s = s & "'  çubukla ayný satýrý paylaþýnca yer olsa bile yalnýzca » iþareti olarak görünüyor." & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Const CUBUK_ADI As String = ""Atölye Araçlarý""" & vbCrLf
    s = s & "Private Const MAKRO_KATEGORI As String = ""2cc24a3e-fe24-4708-9a74-9c75406eebcd""" & vbCrLf
    s = s & "Private Const PROJE As String = ""GlobalMacros""" & vbCrLf
    s = s & "Private Const ARAC_SAYISI As Long = 1      ' çubuktaki araç (düðme) sayýsý: bkz. AracBilgi" & vbCrLf
    s = s & "Private Const AYAR_UYG As String = ""AtolyeAraclari""" & vbCrLf
    s = s & "' Düðmelerin kuruluþ sürümü. Deðeri deðiþince düðmeler bir kez baþtan kurulur;" & vbCrLf
    s = s & "' ayný kaldýkça hiçbir þey silinip eklenmez, yalnýzca düðmelerin adý ve simgesi yenilenir." & vbCrLf
    s = s & "Private Const CUBUK_SURUM As String = ""4""" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---- Araçlar ----" & vbCrLf
    s = s & "Public Sub Dizme()" & vbCrLf
    s = s & "    Dim ad As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    ad = GetSetting(AYAR_UYG, ""Kurulum"", ""form"", """")" & vbCrLf
    s = s & "    On Error GoTo 0" & vbCrLf
    s = s & "    If ad = """" Or StrComp(ad, ""frmDizme"", vbTextCompare) = 0 Then" & vbCrLf
    s = s & "        frmDizme.Show vbModeless" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        ' Kurulum pencereyi yedek adla kurmuþ (bkz. Kurulum: FormKur)" & vbCrLf
    s = s & "        PencereAc ad" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Adý verilen pencereyi açar; zaten açýksa onu öne getirir. Açýlamazsa asýl pencereye döner." & vbCrLf
    s = s & "Private Sub PencereAc(ByVal ad As String)" & vbCrLf
    s = s & "    Dim f As Object, i As Long, nm As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    For i = 0 To UserForms.Count - 1" & vbCrLf
    s = s & "        nm = """"" & vbCrLf
    s = s & "        nm = UserForms(i).Name" & vbCrLf
    s = s & "        If nm <> """" Then" & vbCrLf
    s = s & "            If StrComp(nm, ad, vbTextCompare) = 0 Then Set f = UserForms(i)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    If f Is Nothing Then Set f = UserForms.Add(ad)" & vbCrLf
    s = s & "    On Error GoTo 0" & vbCrLf
    s = s & "    If f Is Nothing Then" & vbCrLf
    s = s & "        frmDizme.Show vbModeless" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        f.Show vbModeless" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---- Araç düðmelerini baþtan kur (elle çalýþtýrmak için) ----" & vbCrLf
    s = s & "Public Sub AracCubuguKur()" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    SaveSetting AYAR_UYG, ""Kurulum"", ""cubuk"", """"" & vbCrLf
    s = s & "    SaveSetting AYAR_UYG, ""Kurulum"", ""deneniyor"", """"" & vbCrLf
    s = s & "    On Error GoTo 0" & vbCrLf
    s = s & "    DugmeleriKur False" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---- Düðmeleri standart çubuk yerine ayrý bir ""Atölye Araçlarý"" çubuðuna kur ----" & vbCrLf
    s = s & "' (Standart çubukta düðme görünmüyorsa elle çalýþtýrýlýr.)" & vbCrLf
    s = s & "Public Sub AracCubuguAyriKur()" & vbCrLf
    s = s & "    CubukKur False" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    SaveSetting AYAR_UYG, ""Kurulum"", ""yer"", ""ayri""" & vbCrLf
    s = s & "    SaveSetting AYAR_UYG, ""Kurulum"", ""cubuk"", CUBUK_SURUM" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---- CorelDRAW açýlýrken otomatik çaðrýlýr (ThisMacroStorage) ----" & vbCrLf
    s = s & "Public Sub AracCubuguOtomatik()" & vbCrLf
    s = s & "    DugmeleriKur True" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub DugmeleriKur(ByVal sessiz As Boolean)" & vbCrLf
    s = s & "    Dim cbs As Object, cb As Object, n As Long, standartta As Boolean" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set cbs = CubukListesi()" & vbCrLf
    s = s & "    If cbs Is Nothing Then" & vbCrLf
    s = s & "        If Not sessiz Then ElleKurulumMesaji ""Araç çubuklarý listesine eriþilemedi.""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If GetSetting(AYAR_UYG, ""Kurulum"", ""cubuk"", """") <> CUBUK_SURUM Then" & vbCrLf
    s = s & "        ' Bu sürümün ilk çalýþmasý: önceki sürümlerin ayrý çubuðu kaldýrýlýr," & vbCrLf
    s = s & "        ' düðmeler standart çubuðun sonuna eklenir" & vbCrLf
    s = s & "        cbs.Item(CUBUK_ADI).Delete" & vbCrLf
    s = s & "        Err.Clear" & vbCrLf
    s = s & "        ' Standart çubuða ekleme denemesi yarýda kalýrsa (CorelDRAW takýlýr ya da kapanýrsa) sonraki" & vbCrLf
    s = s & "        ' açýlýþta yeniden denenmez, ayrý çubuða dönülür: açýlýþta takýlýp kalma olmaz." & vbCrLf
    s = s & "        If GetSetting(AYAR_UYG, ""Kurulum"", ""deneniyor"", """") = """" Then" & vbCrLf
    s = s & "            SaveSetting AYAR_UYG, ""Kurulum"", ""deneniyor"", ""1""" & vbCrLf
    s = s & "            Gunluk ""standart çubuða ekleniyor""" & vbCrLf
    s = s & "            standartta = StandartaEkle(cbs)" & vbCrLf
    s = s & "            Gunluk ""standart çubuk: "" & IIf(standartta, ""eklendi"", ""eklenemedi"")" & vbCrLf
    s = s & "            SaveSetting AYAR_UYG, ""Kurulum"", ""deneniyor"", """"" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            Gunluk ""standart çubuk denemesi daha önce yarýda kalmýþ; yeniden denenmiyor""" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If standartta Then" & vbCrLf
    s = s & "            SaveSetting AYAR_UYG, ""Kurulum"", ""yer"", ""standart""" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            ' Standart çubuða eklenemedi: eskisi gibi ayrý çubuk kurulur" & vbCrLf
    s = s & "            Gunluk ""ayrý çubuk kuruluyor""" & vbCrLf
    s = s & "            CubukKur True" & vbCrLf
    s = s & "            SaveSetting AYAR_UYG, ""Kurulum"", ""yer"", ""ayri""" & vbCrLf
    s = s & "            Gunluk ""ayrý çubuk adýmý bitti""" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        SaveSetting AYAR_UYG, ""Kurulum"", ""cubuk"", CUBUK_SURUM" & vbCrLf
    s = s & "        If Not sessiz Then" & vbCrLf
    s = s & "            If standartta Then" & vbCrLf
    s = s & "                MsgBox ""Araç düðmeleri standart çubuðun sonuna eklendi."", vbInformation, ""Atölye Araçlarý""" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                MsgBox ""Düðmeler standart çubuða eklenemedi; '"" & CUBUK_ADI & ""' adlý ayrý çubuk kuruldu."", _" & vbCrLf
    s = s & "                       vbExclamation, ""Atölye Araçlarý""" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' CorelDRAW yeniden açýldýðýnda makro düðmelerinin simgesi ve adý varsayýlana döner." & vbCrLf
    s = s & "    ' Hiçbir þey silinip eklenmez; yalnýzca ad ve simge yeniden uygulanýr." & vbCrLf
    s = s & "    If GetSetting(AYAR_UYG, ""Kurulum"", ""yer"", """") = ""standart"" Then" & vbCrLf
    s = s & "        StandartYenile cbs" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        Set cb = cbs.Item(CUBUK_ADI)" & vbCrLf
    s = s & "        If cb Is Nothing Then" & vbCrLf
    s = s & "            CubukKur True" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            n = 0" & vbCrLf
    s = s & "            n = cb.Controls.Count" & vbCrLf
    s = s & "            If n = 0 Then" & vbCrLf
    s = s & "                CubukKur True" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                DugmeleriYenile cb" & vbCrLf
    s = s & "                cb.Visible = True" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' CorelDRAW'un standart çubuðu (dile göre adý deðiþebildiði için iki yolla aranýr)" & vbCrLf
    s = s & "Private Function HedefCubuk(cbs As Object) As Object" & vbCrLf
    s = s & "    Dim cb As Object, ad As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set cb = cbs.Item(""Standard"")" & vbCrLf
    s = s & "    If cb Is Nothing Then" & vbCrLf
    s = s & "        For Each cb In cbs" & vbCrLf
    s = s & "            ad = """"" & vbCrLf
    s = s & "            ad = cb.Name" & vbCrLf
    s = s & "            If LCase$(Left$(ad, 7)) = ""standar"" Then Exit For" & vbCrLf
    s = s & "        Next cb" & vbCrLf
    s = s & "        If LCase$(Left$(ad, 7)) <> ""standar"" Then Set cb = Nothing" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Set HedefCubuk = cb" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' i. aracýn standart çubuktaki düðmesini bulur (yoksa Nothing)." & vbCrLf
    s = s & "' Düðme, eklenirken saklanan kimliðiyle aranýr. Kimlik okunamadýysa: düðmeler çubuðun sonuna" & vbCrLf
    s = s & "' eklenmiþti; çubuktaki düðme sayýsý o günden beri deðiþmediyse yerleri bellidir." & vbCrLf
    s = s & "Private Function DugmeBul(cb As Object, ByVal i As Long) As Object" & vbCrLf
    s = s & "    Dim kimlik As String, n As Long, q As Long, c As Object, k As String, sayi As Long" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    kimlik = GetSetting(AYAR_UYG, ""Kurulum"", ""dugme"" & i, """")" & vbCrLf
    s = s & "    n = cb.Controls.Count" & vbCrLf
    s = s & "    If kimlik <> """" Then" & vbCrLf
    s = s & "        For q = n To 1 Step -1" & vbCrLf
    s = s & "            Set c = Nothing" & vbCrLf
    s = s & "            Set c = cb.Controls.Item(q)" & vbCrLf
    s = s & "            k = """"" & vbCrLf
    s = s & "            k = c.ID" & vbCrLf
    s = s & "            If k <> """" Then" & vbCrLf
    s = s & "                If StrComp(k, kimlik, vbTextCompare) = 0 Then" & vbCrLf
    s = s & "                    Set DugmeBul = c" & vbCrLf
    s = s & "                    Exit Function" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        sayi = Val(GetSetting(AYAR_UYG, ""Kurulum"", ""sayi"", ""0""))" & vbCrLf
    s = s & "        If sayi > 0 And n = sayi And n - ARAC_SAYISI + i >= 1 Then" & vbCrLf
    s = s & "            Set DugmeBul = cb.Controls.Item(n - ARAC_SAYISI + i)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Araç düðmelerini standart çubuðun sonuna ekler (zaten varsa eklemez, yalnýzca yeniler)." & vbCrLf
    s = s & "Private Function StandartaEkle(cbs As Object) As Boolean" & vbCrLf
    s = s & "    Dim cb As Object, i As Long, ctl As Object, kimlik As String, once As Long, sonra As Long" & vbCrLf
    s = s & "    Dim makro As String, baslik As String, ipucu As String, ikonYolu As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set cb = HedefCubuk(cbs)" & vbCrLf
    s = s & "    If cb Is Nothing Then Exit Function" & vbCrLf
    s = s & "    For i = 1 To ARAC_SAYISI" & vbCrLf
    s = s & "        AracBilgi i, makro, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "        Set ctl = Nothing" & vbCrLf
    s = s & "        If GetSetting(AYAR_UYG, ""Kurulum"", ""yer"", """") = ""standart"" Then Set ctl = DugmeBul(cb, i)" & vbCrLf
    s = s & "        If ctl Is Nothing Then" & vbCrLf
    s = s & "            once = 0" & vbCrLf
    s = s & "            once = cb.Controls.Count" & vbCrLf
    s = s & "            Gunluk ""standart çubukta "" & once & "" düðme var; '"" & makro & ""' ekleniyor""" & vbCrLf
    s = s & "            Set ctl = cb.Controls.AddCustomButton(MAKRO_KATEGORI, PROJE & "".modAtolye."" & makro)" & vbCrLf
    s = s & "            Gunluk ""ekleme çaðrýsý döndü""" & vbCrLf
    s = s & "            If ctl Is Nothing Then Exit Function" & vbCrLf
    s = s & "            ' Düðme gerçekten çubuða girdi mi?" & vbCrLf
    s = s & "            sonra = 0" & vbCrLf
    s = s & "            sonra = cb.Controls.Count" & vbCrLf
    s = s & "            If sonra <= once Then Exit Function" & vbCrLf
    s = s & "            kimlik = """"" & vbCrLf
    s = s & "            kimlik = ctl.ID" & vbCrLf
    s = s & "            SaveSetting AYAR_UYG, ""Kurulum"", ""dugme"" & i, kimlik" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        DugmeSusle ctl, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    SaveSetting AYAR_UYG, ""Kurulum"", ""sayi"", CStr(cb.Controls.Count)" & vbCrLf
    s = s & "    StandartaEkle = True" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Standart çubuktaki düðmelerimizin adýný ve simgesini yerinde yeniden uygular" & vbCrLf
    s = s & "Private Sub StandartYenile(cbs As Object)" & vbCrLf
    s = s & "    Dim cb As Object, i As Long, ctl As Object" & vbCrLf
    s = s & "    Dim makro As String, baslik As String, ipucu As String, ikonYolu As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set cb = HedefCubuk(cbs)" & vbCrLf
    s = s & "    If cb Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    For i = 1 To ARAC_SAYISI" & vbCrLf
    s = s & "        Set ctl = Nothing" & vbCrLf
    s = s & "        Set ctl = DugmeBul(cb, i)" & vbCrLf
    s = s & "        If Not ctl Is Nothing Then" & vbCrLf
    s = s & "            AracBilgi i, makro, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "            DugmeSusle ctl, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Çubuktaki araçlar. Yeni bir araç eklemek için ARAC_SAYISI artýrýlýr ve buraya bir ""Case"" yazýlýr." & vbCrLf
    s = s & "Private Sub AracBilgi(ByVal i As Long, ByRef makro As String, ByRef baslik As String, _" & vbCrLf
    s = s & "                      ByRef ipucu As String, ByRef ikonYolu As String)" & vbCrLf
    s = s & "    Select Case i" & vbCrLf
    s = s & "        Case 1" & vbCrLf
    s = s & "            makro = ""Dizme""" & vbCrLf
    s = s & "            baslik = ""Otomatik Dizme""" & vbCrLf
    s = s & "            ipucu = ""Otomatik Dizme (Nesting): seçili nesneleri malzemeye en az fire ile dizer""" & vbCrLf
    s = s & "            ikonYolu = IkonYaz(""simge_dizme.ico"", IkonDizme())" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Var olan çubuðun düðmelerinin adýný ve simgesini yerinde yeniden uygular. Düðmeler silinmez." & vbCrLf
    s = s & "' Yeni sürümde eklenmiþ bir araç çubukta yoksa sona eklenir." & vbCrLf
    s = s & "Private Sub DugmeleriYenile(cb As Object)" & vbCrLf
    s = s & "    Dim i As Long, n As Long, ctl As Object, uyari As String" & vbCrLf
    s = s & "    Dim makro As String, baslik As String, ipucu As String, ikonYolu As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    n = cb.Controls.Count" & vbCrLf
    s = s & "    For i = 1 To ARAC_SAYISI" & vbCrLf
    s = s & "        AracBilgi i, makro, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "        If i <= n Then" & vbCrLf
    s = s & "            Set ctl = Nothing" & vbCrLf
    s = s & "            Set ctl = cb.Controls.Item(i)" & vbCrLf
    s = s & "            If Not ctl Is Nothing Then DugmeSusle ctl, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            uyari = DugmeEkle(cb, makro, baslik, ipucu, ikonYolu)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Çubuða bütün araçlarýn düðmelerini ekler. Uyarý varsa metnini döndürür." & vbCrLf
    s = s & "Private Function DugmeleriEkle(cb As Object) As String" & vbCrLf
    s = s & "    Dim i As Long, uyari As String, sonuc As String" & vbCrLf
    s = s & "    Dim makro As String, baslik As String, ipucu As String, ikonYolu As String" & vbCrLf
    s = s & "    For i = 1 To ARAC_SAYISI" & vbCrLf
    s = s & "        AracBilgi i, makro, baslik, ipucu, ikonYolu" & vbCrLf
    s = s & "        uyari = DugmeEkle(cb, makro, baslik, ipucu, ikonYolu)" & vbCrLf
    s = s & "        If uyari <> """" And sonuc = """" Then sonuc = uyari" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    DugmeleriEkle = sonuc" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub CubukKur(ByVal sessiz As Boolean)" & vbCrLf
    s = s & "    Dim cbs As Object, cb As Object, sonuc As String" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set cbs = CubukListesi()" & vbCrLf
    s = s & "    If cbs Is Nothing Then" & vbCrLf
    s = s & "        If Not sessiz Then ElleKurulumMesaji ""Araç çubuklarý listesine eriþilemedi.""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Eskisi varsa kaldýr" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    cbs.Item(CUBUK_ADI).Delete" & vbCrLf
    s = s & "    Err.Clear" & vbCrLf
    s = s & "    Set cb = cbs.Add(CUBUK_ADI, 1, False)   ' 1 = üst bara yerleþ" & vbCrLf
    s = s & "    On Error GoTo 0" & vbCrLf
    s = s & "    If cb Is Nothing Then" & vbCrLf
    s = s & "        If Not sessiz Then ElleKurulumMesaji ""Yeni araç çubuðu oluþturulamadý.""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    sonuc = DugmeleriEkle(cb)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    cb.Visible = True" & vbCrLf
    s = s & "    On Error GoTo 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If sessiz Then Exit Sub" & vbCrLf
    s = s & "    If sonuc = """" Then" & vbCrLf
    s = s & "        MsgBox ""'"" & CUBUK_ADI & ""' araç çubuðu eklendi."" & vbCrLf & vbCrLf & _" & vbCrLf
    s = s & "               ""Görmüyorsanýz: Pencere > Araç Çubuklarý > "" & CUBUK_ADI & vbCrLf & _" & vbCrLf
    s = s & "               ""Çubuk sýkýþýp yalnýzca » iþareti görünüyorsa: Pencere > Araç Çubuklarý >"" & vbCrLf & _" & vbCrLf
    s = s & "               ""'Araç Çubuklarýný Kilitle' iþaretini kaldýrýn, çubuðu solundaki noktalý tutamaktan"" & vbCrLf & _" & vbCrLf
    s = s & "               ""tutup boþ bir yere (ya da alt satýra) sürükleyin."", _" & vbCrLf
    s = s & "               vbInformation, ""Atölye Araçlarý""" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        MsgBox ""Araç çubuðu eklendi fakat bir uyarý var:"" & vbCrLf & sonuc, vbExclamation, ""Atölye Araçlarý""" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function CubukListesi() As Object" & vbCrLf
    s = s & "    Dim app As Object" & vbCrLf
    s = s & "    Set app = Application" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set CubukListesi = app.CommandBars" & vbCrLf
    s = s & "    If CubukListesi Is Nothing Then Set CubukListesi = app.FrameWork.CommandBars" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function DugmeEkle(cb As Object, ByVal makro As String, ByVal baslik As String, _" & vbCrLf
    s = s & "                           ByVal ipucu As String, ByVal ikonYolu As String) As String" & vbCrLf
    s = s & "    Dim ctl As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set ctl = cb.Controls.AddCustomButton(MAKRO_KATEGORI, PROJE & "".modAtolye."" & makro)" & vbCrLf
    s = s & "    If ctl Is Nothing Then" & vbCrLf
    s = s & "        DugmeEkle = ""Düðme eklenemedi. Düðmeyi elle ekleyin (KURULUM.txt, Adým 4).""" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If Not DugmeSusle(ctl, baslik, ipucu, ikonYolu) Then DugmeEkle = ""Simge yüklenemedi; düðme yazý ile görünecek.""" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Düðmenin adýný, ipucunu ve simgesini uygular. Simge uygulanabildiyse True döner." & vbCrLf
    s = s & "Private Function DugmeSusle(ctl As Object, ByVal baslik As String, ByVal ipucu As String, _" & vbCrLf
    s = s & "                            ByVal ikonYolu As String) As Boolean" & vbCrLf
    s = s & "    Dim simgeTamam As Boolean" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    ctl.Caption = baslik" & vbCrLf
    s = s & "    ctl.ToolTipText = ipucu" & vbCrLf
    s = s & "    ctl.Description = ipucu" & vbCrLf
    s = s & "    If ikonYolu <> """" Then" & vbCrLf
    s = s & "        Err.Clear" & vbCrLf
    s = s & "        ctl.SetCustomIcon ikonYolu" & vbCrLf
    s = s & "        simgeTamam = (Err.Number = 0)" & vbCrLf
    s = s & "        If Not simgeTamam Then" & vbCrLf
    s = s & "            Err.Clear" & vbCrLf
    s = s & "            ctl.SetIcon2 ikonYolu" & vbCrLf
    s = s & "            simgeTamam = (Err.Number = 0)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    DugmeSusle = simgeTamam" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub ElleKurulumMesaji(ByVal neden As String)" & vbCrLf
    s = s & "    MsgBox neden & vbCrLf & vbCrLf & _" & vbCrLf
    s = s & "           ""Düðmeyi elle ekleyebilirsiniz:"" & vbCrLf & _" & vbCrLf
    s = s & "           ""Araçlar > Seçenekler > Özelleþtirme > Komutlar"" & vbCrLf & _" & vbCrLf
    s = s & "           ""Açýlýr listeden 'Makrolar' seçin, 'modAtolye.Dizme' öðesini"" & vbCrLf & _" & vbCrLf
    s = s & "           ""üst bardaki bir araç çubuðuna sürükleyip býrakýn."", vbExclamation, ""Atölye Araçlarý""" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Kurulum günlüðüne satýr ekler. Yalnýzca düðmelerin ilk kuruluþunda kullanýlýr; her adým" & vbCrLf
    s = s & "' baþlamadan önce yazýlýr ki CorelDRAW bir adýmda takýlýrsa günlüðün son satýrý yerini göstersin." & vbCrLf
    s = s & "Private Sub Gunluk(ByVal metin As String)" & vbCrLf
    s = s & "    Dim f As Integer, k As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    k = DosyaKlasoru()" & vbCrLf
    s = s & "    If k = """" Then Exit Sub" & vbCrLf
    s = s & "    f = FreeFile" & vbCrLf
    s = s & "    Open k & ""\kurulum_gunlugu.txt"" For Append As #f" & vbCrLf
    s = s & "    Print #f, Format$(Now, ""hh:nn:ss"") & ""  düðme: "" & metin" & vbCrLf
    s = s & "    Close #f" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Programýn dosyalarý (simge, logo) için klasör:" & vbCrLf
    s = s & "' D:\AtolyeAraclari, D: yoksa veya yazýlamazsa %APPDATA%\AtolyeAraclari" & vbCrLf
    s = s & "Public Function DosyaKlasoru() As String" & vbCrLf
    s = s & "    Dim adaylar As Variant, i As Long, k As String" & vbCrLf
    s = s & "    adaylar = Array(""D:\AtolyeAraclari"", Environ$(""APPDATA"") & ""\AtolyeAraclari"")" & vbCrLf
    s = s & "    For i = 0 To UBound(adaylar)" & vbCrLf
    s = s & "        k = adaylar(i)" & vbCrLf
    s = s & "        If KlasorHazir(k) Then" & vbCrLf
    s = s & "            DosyaKlasoru = k" & vbCrLf
    s = s & "            Exit Function" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function KlasorHazir(ByVal k As String) As Boolean" & vbCrLf
    s = s & "    Dim f As Integer, deneme As String" & vbCrLf
    s = s & "    On Error GoTo Yok" & vbCrLf
    s = s & "    If Dir$(VBA.Left$(k, 3), vbDirectory) = """" Then Exit Function" & vbCrLf
    s = s & "    If Dir$(k, vbDirectory) = """" Then MkDir k" & vbCrLf
    s = s & "    deneme = k & ""\_yazma_denemesi.tmp""" & vbCrLf
    s = s & "    f = FreeFile" & vbCrLf
    s = s & "    Open deneme For Output As #f" & vbCrLf
    s = s & "    Close #f" & vbCrLf
    s = s & "    Kill deneme" & vbCrLf
    s = s & "    KlasorHazir = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Yok:" & vbCrLf
    s = s & "    KlasorHazir = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Simge / logo dosyasýný DosyaKlasoru() içine yazar" & vbCrLf
    s = s & "Private Function IkonYaz(ByVal dosyaAdi As String, ByVal hx As String) As String" & vbCrLf
    s = s & "    Dim klasor As String, yol As String, b() As Byte, i As Long, f As Integer" & vbCrLf
    s = s & "    On Error GoTo Hata" & vbCrLf
    s = s & "    klasor = DosyaKlasoru()" & vbCrLf
    s = s & "    If klasor = """" Then GoTo Hata" & vbCrLf
    s = s & "    yol = klasor & ""\"" & dosyaAdi" & vbCrLf
    s = s & "    If Dir$(yol) <> """" Then" & vbCrLf
    s = s & "        ' Dosya zaten yerindeyse yeniden yazýlmaz (CorelDRAW simgeyi kullanýyor olabilir)" & vbCrLf
    s = s & "        If FileLen(yol) = Len(hx) \ 2 Then" & vbCrLf
    s = s & "            IkonYaz = yol" & vbCrLf
    s = s & "            Exit Function" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        Kill yol" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    ReDim b(0 To Len(hx) \ 2 - 1)" & vbCrLf
    s = s & "    For i = 0 To UBound(b)" & vbCrLf
    s = s & "        b(i) = CByte(""&H"" & Mid$(hx, i * 2 + 1, 2))" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    f = FreeFile" & vbCrLf
    s = s & "    Open yol For Binary Access Write As #f" & vbCrLf
    s = s & "    Put #f, , b" & vbCrLf
    s = s & "    Close #f" & vbCrLf
    s = s & "    IkonYaz = yol" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Hata:" & vbCrLf
    s = s & "    IkonYaz = """"" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function IkonDizme() As String" & vbCrLf
    s = s & "    Dim s As String" & vbCrLf
    s = s & "    s = s & ""000001000400101000000000200028040000460000001414000000002000680600006E040000181800000000200028090000D60A0000202000000000200028100000FE130000280000001000000020000000010020000000000000040000C40E0000C40E00000000000000000000605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54""" & vbCrLf
    s = s & "    s = s & ""F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF280000001400000028000000010020000000000040060000C40E0000C40E00000000000000000000605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54""" & vbCrLf
    s = s & "    s = s & ""F0FF5C54F0FFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF280000001800000030000000010020000000000000090000C40E0000C40E00000000000000000000605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54""" & vbCrLf
    s = s & "    s = s & ""F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF280000002000000040000000010020000000000000100000C40E0000C40E000000000000000000006052""" & vbCrLf
    K_modAtolye_1 = s
End Function

Private Function K_modAtolye_2() As String
    Dim s As String
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54""" & vbCrLf
    s = s & "    s = s & ""F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FF5C54F0FFFFFFFFFFFFFFFFFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4""" & vbCrLf
    s = s & "    s = s & ""AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFA6B214FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFA6B214FFA6B214FFA6B2""" & vbCrLf
    s = s & "    s = s & ""14FFA6B214FFA6B214FFA6B214FFFFFFFFFFFFFFFFFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFF1EC4AAFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF605246FF605246FFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF605246FF6052""" & vbCrLf
    s = s & "    s = s & ""46FF605246FF605246FF605246FF""" & vbCrLf
    s = s & "    IkonDizme = s" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---- Araç çubuðunu kaldýr (Kaldýr betiði çaðýrýr) ----" & vbCrLf
    s = s & "Public Sub AracCubuguKaldir()" & vbCrLf
    s = s & "    Dim cbs As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set cbs = CubukListesi()" & vbCrLf
    s = s & "    If cbs Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    cbs.Item(CUBUK_ADI).Delete" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---- Pencere baþlýðýndaki logo (bmp) dosyasýnýn yolu ----" & vbCrLf
    s = s & "Public Function LogoYolu() As String" & vbCrLf
    s = s & "    LogoYolu = IkonYaz(""logo.bmp"", IkonLogo())" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function IkonLogo() As String" & vbCrLf
    s = s & "    Dim s As String" & vbCrLf
    s = s & "    s = s & ""424DE61F000000000000360000002800000034000000340000000100180000000000B01F0000C40E0000C40E00000000000000000000FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFEFEFEFDFEFEFCFEFEFBFEFEFBFEFEFB""" & vbCrLf
    s = s & "    s = s & ""FDFDFBFEFEFCFEFEFDFFFFFEFFFFFEFEFEFDFEFEFCFEFEFCFEFEFBFEFEFBFEFEFBFEFEFCFEFEFDFEFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFEFEFEFCFEFEFBFEFEFCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFCFEFEFBFEFEFCFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFDFDFEFBFEFEFCFFFFFFFFFFFFFFFFFFFFFFFFFEFEFCF5F6E3E9ECC5DDE1A5D3D788CACF70C3C95DBDC44FB8C045B8BF40B8BF40B8BE43BCC24CC1C759C8CE6DD2D685DCE0A1E8EAC1F3F4DFFCFDF9FFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFDFDFEFBFEFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFEFFFDFFFFFFFFFFFFFFFFFFFAFAF1E9ECC4D5DA8DC2C959B2B92FA7B114AAB30BAEB80CB0BA0CB0B90CAEB80CADB70CACB60CACB50C""" & vbCrLf
    s = s & "    s = s & ""ACB50CACB60CADB70CAEB80CAFB90CB0BA0CAFB80CAAB40BA6AF11B1B92CC0C554D3D787E7EABFF9FAEFFFFFFFFFFFFFFFFFFFFEFFFDFEFEFCFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFF4F5E0DCDF9EC2C859ADB622AAB30B""" & vbCrLf
    s = s & "    s = s & ""B0B90CAEB70CA9B30BA5AF0BA5AE0DA5AE0FA4AD0FA4AD0FA5AE0FA4AE0EA4AE0EA4AE0EA4AE0EA4AE0EA4AE0EA5AE0FA4AD0FA4AD0FA5AD0FA5AE0DA5AE0BA9B20BADB70CB0B90CABB40BAEB61FC1C756DBDF9EF3F4E0FFFFFFFFFFFFFFFFFFFDFEFBFEFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FDFDFFFDFDFFFFFFFFFFFFFEFFFFFEE4E7B8C2C74FAAB116AFB90CAEB70CA7B10BA3AC0CA4AD0FA4AE0EA5AE0DA3AC0CA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA3AC0CA5AE0DA4AE0EA4AD0FA4AD0FA5AD0FA4AE0EA4AE0EA4AE0EA4AE0EA5AE0FA6AF10A5AF11A6AE12A6AE12A4AD0FA7B00BADB70CAFB90C""" & vbCrLf
    s = s & "    s = s & ""AAB216C1C753E0E3A9FAFAF2FFFFFFFFFFFFFEFEFCFEFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF0F0FCFBFBFAFFFFFFC4CA64B9C30DA4AD0DA4AD0EA4AE0EA3AC0CA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA4AC0CA4AE0EA4AD0FA4AD0DA5AF0BAAB30BADB70CAFB90CB0BA0CAFB90CAEB70C""" & vbCrLf
    s = s & "    s = s & ""ADB60CACB60CADB60CAEB70CAFB90CB0BA0CAFB90CADB70CAAB30BA5AE0BA6AE10A6AE12A3AC0CACB60CAEB70CB0B927D0D57EF1F2DBFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFEFEFFE5E5FB9294F66060EBF6F6F9FFFFFFD2D68CB1BB0FA5AE10A4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA4AD0CA4AE0E""" & vbCrLf
    s = s & "    s = s & ""A4AD0EA5AE0BACB50CB0B90CACB50CA7B114B2BA2FBEC350C9CE6ED2D688DADE9EDFE2ABE2E5B5E3E6B7E2E5B5DFE2ABDADE9ED3D789C9CE6FBEC552B3B931A8B116AAB40BB0B90CADB60CA5AE0BA5AE10A5AF0BAFB90CAAB215C9CF6AEEEFD4FEFEFDFFFFFEFEFEFFEFEFFC4F50E94A4BFF494AE9EDEDF9""" & vbCrLf
    s = s & "    s = s & ""FFFFFFDDE0A9AEB80CA5AE0FA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA3AC0CA4AD0BADB60CAFB80CA7B114B9C044D0D581E5E8B9F2F5E2FBFDFBFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFBFDFCF3F5E5E7EAC0D5D98CBEC652ABB41DACB60CAEB70C""" & vbCrLf
    s = s & "    s = s & ""A4AD0BA4AD0DB0B90CA6B016F6F7EAFEFEFEFFFFFFF2F2FD4D4FE94748EC4445EADCDCF8FFFFFFE9EBCBA8B10BA3AC0CA4AD0BA4AD0BA4AD0BA4AD0BA3AC0CA9B30BA6AF0FBDC54CDBDF9EF1F4DFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFDF9FCF9F5FBF8F4FAF7F4FAF7F8FCF9""" & vbCrLf
    s = s & "    s = s & ""FEFEFBFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF6F8ECE3E6B3C7CD66AEB61FADB70CACB50BA9B21BF9FAF0FFFFFFFFFFFFFAFAFD5A5BEB4445ED4648F4C2C2F5FFFFFFF5F6EDA7B118A7B00BA3AC0CA4AD0BA4AD0BA4AE0EABB40DBCC247EFF1D6FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""F1FAF6D3F0EAB0E4DB8FD9CC72CFBF5CC7B44CC2AC44BFA93CBCA63ABCA33BBDA440BEA74BC2AC59C7B36CCDBC88D7C9A9E2D7CCEEE7ECF8F4FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF6F8EBDCE0A1BBC23DABB21FFDFDF9FFFFFFFEFEFFFFFFFF6666EC4546EF4748F8A1A2F3FFFFFFFEFEFFB6BE3FACB50C""" & vbCrLf
    s = s & "    s = s & ""A4AE0EA4AD0BA4AD0BA4AE0EADB70CBAC24CFFFFFFFEFEFBF6FBF8D0EEE897DCCF63CAB83BBDA629BA9F2BC2A62BC3A72BC2A62ABFA42ABDA229BCA129BAA029BAA029BAA029BBA029BDA22ABFA32AC1A62BC3A72BC2A629BCA136BCA45BC8B38FDACCC9EDE6F6FBF8FFFFFFFFFFFFFFFFFFFCFDFEEAECCB""" & vbCrLf
    s = s & "    s = s & ""FDFEFBFFFFFFFDFDFFFFFFFF797AEE4647F44647F47A7AEDFFFFFFFFFFFFCACF73B0B90CA4AD0FA4AD0BA4AD0BA4AD0CA6AF0BA6AE12F1F5E3FFFFFF9ADBCE2BC5A92AC1A52AC0A429BA9F29B59B2AB69C2AB69D2AB69E2BB79C2AB69D2AB79D29B59B29B59B29B59B2AB79D2AB69D2BB79C2AB69C2AB69D""" & vbCrLf
    s = s & "    s = s & ""2AB69E29B59B29B99E2ABFA42BC3A729BDA245C1AB82D5C7CDEEE7FFFEFEFFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFF9292F04748F84445EC5556E9F7F7FBFFFFFFE1E4B2ADB60CA4AE0EA4AD0BA4AD0BA4AD0BA4AD0FAFB90CD9DEA0FFFFFFCFEDE52ABA9F2BB69E2BB79C29B59B28B69C28B69C28B69C""" & vbCrLf
    s = s & "    s = s & ""28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C29B59B2BB79C2AB69D29B59B29BBA02BC3A729BBA059C9B4ADE3D8F1F9F6FEFFFFFEFEFEFCFCFFFFFFFFAEAFF44849F94748E84546EFD6D6F8FFFFFFF5F6EBA9B117A6B00BA3AC0CA4AD0BA4AD0B""" & vbCrLf
    s = s & "    s = s & ""A4AE0EADB60CB7BE45FFFFFFFFFEFE57C4B12BBFA42BB79C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C2AB79D2AB69E29B59B29BCA12DCCAF9BDCD0FFFFFFFCFEFEFDFDFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""CDCEF84647F34748EA4849FAA3A4F3FFFFFFFFFFFFBDC453AEB70DA5AE0FA4AD0BA4AD0BA4AD0BA5AE0DA9B30DE9EDCDFFFFFEB9E6DC2AC1A52AB69C28B69C28B69C28B69C28B69C28B69C28B69C28B69C29B59B2AB69C2AB79C2AB69E2AB69E2AB69E2AB69E2BB79C2AB79D29B69C28B69C28B69C28B69C""" & vbCrLf
    s = s & "    s = s & ""28B69C28B69C28B69C28B69C28B69C2BB69D2CC0A5BAE7DFFFFFFFFCFEFDFDFDFFFFFFFFEBEBFC494AE94445E94647F36B6CEBFFFFFEFFFFFFDDE0A6AFB80CA4AD0EA4AD0BA4AD0BA4AD0BA4AD0FAFB80CC0C65BFFFFFFFCFDFB52C3AF2ABFA32BB79C28B69C28B69C29B59B2AB69C2AB69E28B69C29BA9F""" & vbCrLf
    s = s & "    s = s & ""2ABEA32AC1A52BC2A62BC3A72BC2A72AC1A62ABFA429BCA128B79D2BB79C2AB69E29B59C28B69C28B69C28B69C28B69C29B69C28B79D2BB79EE2F5F1FFFFFFFDFEFEFFFFFFFEFEFFFEFEFF6363EA4647F24344E84546EBE0E0F9FEFEFEF7F8F0AAB21CA7B00BA3AC0CA4AD0BA4AD0BA4AD0BA5AE0DAAB30D""" & vbCrLf
    s = s & "    s = s & ""E8ECCAFFFFFFC9ECE42ABEA32AB79E2BB79C2AB79C29BA9F2AC1A62BC2A729B99E3ABBA350C3AF65C8B872CEBF7ACFC076CDBF6CCDBC5BC6B344BFA92CB89E2AC0A42BC3A729B99E28B59B28B69C28B69C28B69C2AB79D29BCA247BFAAFCFEFEFFFFFFFEFEFEFFFFFFFCFCFFFFFFFF8B8CF04849F9494AEA""" & vbCrLf
    s = s & "    s = s & ""4849FAA0A1F3FFFFFFFFFFFFC8CE6FB0B90CA4AD0FA4AD0BA4AD0BA4AD0BA4AE0EACB50CB6BD3FFDFEFEFFFFFF7CD0C12CC6AA2ABDA22AC0A53BBDA56FCFBEA8E2D7D4F0EBF3FCF9FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF8FCFCE2F4F2BCE9E086D7C837BCA329B89E29B59B28B69C28B69C""" & vbCrLf
    s = s & "    s = s & ""2AB69E2BC2A673CFBDFFFFFFFDFFFEFFFFFFFFFFFFFCFCFFFFFFFFBABBF64748F84748E84546F15A5BE9FAFAFDFEFEFFEEF0D5A7B20EA6AF0DA4AD0BA4AD0BA4AD0BA4AD0BA3AD0EB0B90CD1D68BFFFFFFF4FAF754C6B163CCB9B7E7DEEFF9F7FFFFFFFFFFFFFFFFFFFFFFFFEDEDFDDFE1FBD9DBF9D8DAF8""" & vbCrLf
    s = s & "    s = s & ""DDE0FAE9EBFCF7F8FEFFFFFFFFFFFFFFFFFFFFFFFF55C4B02ABEA32BB79C28B69C28B69C2AB69E2BC2A6ACE2D8FFFFFFFCFEFDFFFFFFFFFFFFFDFDFFFFFFFFE8E8FC4647EA4344EA4445E74748F6C2C3F6FFFFFFFFFFFFBEC557AEB80CA5AD0FA4AD0BA4AD0BA4AD0BA4AD0CA6B00EABB40EE7E9C3FFFFFF""" & vbCrLf
    s = s & "    s = s & ""F8FBF8FFFFFFFFFFFFFFFFFFFCFEFEFAFCFEFCFEFE9A9BF24F50F74647E94445EC4445EC4344E94A4BEA585AEC7272F6CFD1F7FDFEFEEEF8F737BAA229BA9F29B59B28B69C28B69C28B79D2BB79FE2F5F1FFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFDFDFFFFFFFF6C6CEB4647F44747EA4647F56E6EECFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFECEECEA8B10CA5AE0DA4AD0BA4AD0BA4AD0BA4AD0BA4AD0DA8B10CAFB81FF1F3DEFFFFFFFDFEFBFCFEFEFEFFFFFFFFFFFEFEFFFFFFFF7373EE4849F94445E84344E94344E94344E94445EB4445EE4849FBCFD1F8FFFFFFD6EFEC29B89D29B69C28B69C28B69C2BB79C2ABEA355C4B0FFFFFFFEFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFFA5A6F34849FA4647E84344E84647F3CDCEF8FFFFFFFFFFFFC1C85FAFB90CA3AD0EA4AD0BA4AD0BA4AD0BA4AD0BA3AC0DABB50CB3BC2FF4F5E6FFFFFFFDFEFBFFFFFFFEFEFFFFFFFFFBFBFE5A5BE94647EF4344E84344E94344E94344E94445E84546ED5557E9""" & vbCrLf
    s = s & "    s = s & ""F6F8FDFFFFFFB0E3DA2BC1A62AB69E28B69C28B69C2AB69D2BC3A796DACEFFFFFFFCFEFEFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFFFFFFE2E2FB4748EC4445E94445E84648F56D6EEBFFFFFFFEFEFFF3F4E0A9B215A7B00DA3AC0CA4AD0BA4AD0BA4AD0BA4AD0BA3AD0EACB60CB4BD31F3F4E1FFFFFFFEFEFB""" & vbCrLf
    s = s & "    s = s & ""FDFDFFFFFFFFE4E4FB4647EA4344EA4445E84344E94344E94344E94647E94849F88181F0FFFFFFFFFFFF80D3C42BC3A72AB69D28B69C28B69C29B69C2BBA9FDCF3EFFFFFFFFDFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFF6E70EC4849F54445E84445E84748F7C1C2F6FFFFFFFFFFFFD1D68A""" & vbCrLf
    s = s & "    s = s & ""B1BB0CA4AC0FA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA3AD0EACB50CB1B928ECEECEFFFFFFFCFCFEFEFEFEBCBDF64748F74445E84344E94344E94344E94344E94445E74748F8B8B8F5FFFFFFFCFDFD4CC1AB2ABDA22AB69D28B69C2BB79C2BBFA45AC5B1FFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFCFCFFFFFFFFB8B8F54849F84445E74445E84647F05A5BECF8F8FEFDFDFEFDFDFBB5BC3AACB50CA4AE0EA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA3AD0EAAB30BACB416DDE0A6FEFEFFFFFFFF8A8AEF4849F94647E84344E94344E94344E94445E84445EC4C4DEBEBEDFBFFFFFFDCF2EF2BB99E29B69C""" & vbCrLf
    s = s & "    s = s & ""28B69C28B69C2AB69C2BC2A7ABE1D8FFFFFFFCFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFFFFFFF5F5FE5455E94547EE4445E84445E74849FA9898F0FFFFFFFFFFFFEDEFD2AAB411A7B10EA3AC0CA4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA6AE10ADB70CAEB72DFEFEFCF7F7FC5556E94546EF""" & vbCrLf
    s = s & "    s = s & ""4445E94344E94344E94344E94647E94849F77E7EEEFFFFFFFFFFFF9FDED22BC3A72AB69D28B69C29B59B2ABA9F3ABBA3F2FAF9FFFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFF9C9CF24849FA4647E84344E94546EA4647F0D4D4F8FFFFFFFFFFFFD6DA97B1BA0CA6AF10""" & vbCrLf
    s = s & "    s = s & ""A4AD0BA4AD0BA4AD0BA4AD0BA4AD0BA3AD0EAFB80CD8DB9FFFFFFFC5C5F34748F64445E84344E94344E94344E94344E94445E84748F6C6C6F7FFFFFFFEFEFF56C3B02ABFA42BB79C28B69C2AB69D2BC3A78AD6C8FFFFFFFCFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFEFEFF""" & vbCrLf
    s = s & "    s = s & ""EBEBFC4B4CEC4546EB4445E84344E74546F15E5EEEF5F5FDFEFEFEFFFFFFC4CA64B1BB0CA3AC0FA4AD0BA4AD0BA4AD0BA5AE0DA9B30CAFB72AFAFAF7FFFFFF7779EC4748F74445E84344E94344E94344E94344E84647F15D5EEAFAFAFEFEFFFED7F0EC2BBAA029B69C28B69C29B59C29B79D30BAA0E6F6F3""" & vbCrLf
    s = s & "    s = s & ""FEFEFEFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFF9393F04849FA4647E84344EA4445E74849F98282EEFFFFFFFCFCFEFCFCF8B8BE41AEB80CA4AC0FA4AD0BA4AD0BA4AD0FAFB80CDDE0ACFFFFFFDBDBF74647EE4445EA4344E94344E94344E94344E94647E8""" & vbCrLf
    s = s & "    s = s & ""4849FAACADF4FFFFFFFFFFFF84D3C52BC3A72AB69D28B69C2AB69D2BC3A780D3C4FFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFEFEFFECECFC4D4EED4546ED4445E84344E94647E84849FAA4A5F2FFFFFFFDFDFFF7F7EAB4BB2EACB60CA3AD0EA3AD0E""" & vbCrLf
    s = s & "    s = s & ""AFB80CBDC251FEFEFFFFFFFF7D7DEC4748F84445E84344E94344E94344E94445E94647EE5455EBF4F4FDFEFFFFEFF9F836BBA42AB99F29B59B29B59B2ABA9F31BBA2E6F6F3FEFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFFA0A0F14849FB""" & vbCrLf
    s = s & "    s = s & ""4647E84344E94445E84748EB4647F5BCBCF5FFFFFFFEFEFFF2F3DEB1B928AAB40BA8B20EACB61BF3F4E5FFFFFFCBCBF54647F34445E94344E94344E94344E94344E94647E84849FAA9A9F3FFFFFFFFFFFF9ADCCF2BC3A72AB69D28B69C2AB69D2BC4A88DD7CAFFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFEFEFFF7F7FE5A5BEB4647F04344E84344E94445E84546EC4647F0C7C7F7FFFFFFFFFFFFF1F2DBB0B828B0BA0CE3E6BAFFFFFFF7F7FC5E5EEE4647F14344E84344E94344E94344E94344E84647F05B5BEBF8F8FEFDFEFEF2FAF93ABDA5""" & vbCrLf
    s = s & "    s = s & ""2ABA9F2AB79D2AB79D2ABBA03EBDA5F3FBFAFDFEFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFFC4C4F64748F74647E94344E94344E94344E74546EC4849F0C8C8F7FFFFFFFFFFFFF0F1DADDE0A9FFFFFFFFFFFF8888EF4849F9""" & vbCrLf
    s = s & "    s = s & ""4445E74344E94344E94344E94344E94647E84748F8C0C0F6FFFFFFFFFFFF92D8CC2BC3A82AB69D28B69C2AB69E2BC2A6B4E4DBFFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFF8182EE4849F94445E74344E9""" & vbCrLf
    s = s & "    s = s & ""4344E94344E84546EC4849EFBEBFF6FFFFFFFFFFFFFFFFFFFFFFFFACADF34748F84647E94344E94344E94344E94344E94445E74748F87779ECFFFFFFFDFEFEE5F5F232BCA32ABAA029B69C2AB69B2BC2A667CAB7FFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFEFDFDFFEFEFFD5556EE4647EF4344E84344E94344E94344E74546EB4647F3AAABF5FFFFFFFFFFFFBEBEF64647F24546EA4445E84344E94344E94344E94445E84546ED4E4FEFE8E8FCFDFEFEFFFFFF6CCAB92BC2A62AB69C29B59B2BBBA136BEA4E8F7F4""" & vbCrLf
    s = s & "    s = s & ""FEFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFFC7C7F74748F54647EA4445E94344E94344E94445E74445E94849FB9292F0BBBCF64546EF4546EB4445E74344E94344E94344E94344E94647E9""" & vbCrLf
    s = s & "    s = s & ""4849F9B9B9F4FFFFFFFFFFFFB8E5DD2AC0A52AB79C28B69C2AB79E2BC1A5B7E5DCFFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFF9A9BF1484AFC4748E84344E94344E94344E9""" & vbCrLf
    s = s & "    s = s & ""4344E84445E84647F34647F24344EA4445E84344E94344E94344E94344E94647E74849FB898BEFFFFFFFFDFEFFEBF7F53ABEA62BBCA12AB79D2AB59D2BC5A882D3C4FFFFFFFCFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFCFCFEFEFEFE7677EE4849F94647E74344E94344E94344E94344E94445E94344E84445E84344E94344E94344E94344E94647E74748F76C6CEEFBFBFFFCFEFEFFFFFF64C9B72AC1A62AB69C2AB69B2AC1A65BC6B3FCFDFDFDFEFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFEFEFEFFF2F2FD6161EF4647F44445E74344E94344E94344E94344E94344E94344E94344E94344E94344E94445E74647F35A5BEEECECFCFDFFFEFFFFFF91D8CB2BC3A8""" & vbCrLf
    s = s & "    s = s & ""2AB69E2AB69C2ABDA242C1AAEBF8F5FEFEFEFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFFFFFFE3E3FA5456EF4546F14445E84344E94344E94344E94344E9""" & vbCrLf
    s = s & "    s = s & ""4344E94344E94344E94445E74546F15354EFDFDFF9FFFFFFFFFFFFB4E4DB2ABFA42BB89F2AB69C29BBA036BEA6D9F0ECFFFFFFFCFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFDFDFFFFFFFFD7D7F84E4EF04546EF4344E74344E94344E94344E94344E94344E94445E74547F15152F0D8D8F8FFFFFFFFFFFFC9EBE52DBDA22ABAA02AB59B29BA9F31BDA3CBECE6FFFFFFFCFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFFD0D1F74C4EF14546EF4445E84344E94344E94344E94647E74647F55657F0DADAF8FFFFFFFFFFFFD3EEE936BFA629BAA02AB49C29BAA030BDA4C3E8E2FFFFFFFCFEFD""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFFD0D1F74E4FF04546F14445E74344E94647E74849F96466F1E4E4FA""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFD2EEE939BFA629BCA12BB49C29BCA132BEA4C5E9E3FFFFFFFCFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFCFCFFFFFFFFD7D7F85657F14647F44445E84849FB7D7EF2F2F2FCFFFFFFFFFFFFC8EBE536BFA629BCA12EB69D2ABFA43CC0A9CFEDE8FFFFFFFCFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCFCFFFFFFFFE3E3FA6163F04647F4A4A4F5FFFFFFFFFFFFFFFFFFB1E4DB2DBDA229B99F2EB69E2BC3A74FC5B0DFF3EFFFFFFFFCFEFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFDFFFFFFFFEDEDFBD4D4FAFFFFFFFFFFFFFFFFFF8DD9CB2AC0A42BB89D2BB79C2BC4A8""" & vbCrLf
    s = s & "    s = s & ""6DCFBDF2FAF8FFFFFFFCFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFDFDFFFFFFFFFFFFFFFCFDFFD8F1ED58C8B32AC0A52EB79F29BCA12ABBA097DCCFFFFFFFFFFFFFFDFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEFFFBFCFEFEFFFFD0EEE84AC5AF2AC0A52BC3A74AC5AEC9ECE5FFFFFFFDFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFFFFFFFBFCFC88D7C97ED4C4F4FAF9FFFFFFFCFEFDFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFDFEFEFFFFFFFFFFFFFFFFFFFFFFFFFCFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFCFEFEFDFEFEFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF""" & vbCrLf
    s = s & "    s = s & ""FFFFFFFFFFFF""" & vbCrLf
    s = s & "    IkonLogo = s" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    K_modAtolye_2 = s
End Function

Private Function K_frmDizme_1() As String
    Dim s As String
    s = s & "Option Explicit" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  ATÖLYE ARAÇLARI - OTOMATÝK DÝZME (NESTING)" & vbCrLf
    s = s & "'  Seçili nesneleri malzeme (plaka) ölçüsüne en az fire ile dizer." & vbCrLf
    s = s & "'  Tüm hesaplar milimetre ile yapýlýr, ekranda seçilen birim gösterilir." & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Const EPS As Double = 0.0001" & vbCrLf
    s = s & "Private Const UYG As String = ""AtolyeAraclari""" & vbCrLf
    s = s & "Private Const MAKS_ONIZLEME As Long = 1500" & vbCrLf
    s = s & "Private Const ARAMA_SAYISI As Long = 40" & vbCrLf
    s = s & "Private Const VARSAYILAN_AD As String = ""Varsayýlan""" & vbCrLf
    s = s & "Private Const VARSAYILAN_AYAR As String = ""birim=1;gen=1000;yuk=700;kenar=5;bosluk=3;adet=1;dondur=1;kalite=1;baslangic=0;kontur=1;sayfa=0;cerceve=1;etiket=1;grupla=0;sayfaboyut=0;plakayer=0;plakaara=50;canli=1;rulo=1;kopya=0;tur=0""" & vbCrLf
    s = s & "Private Const FONT_NORMAL As String = ""Segoe UI""" & vbCrLf
    s = s & "Private Const FONT_INCE As String = ""Segoe UI Semilight""" & vbCrLf
    s = s & "Private Const FONT_KALIN As String = ""Segoe UI Semibold""" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' --- MaxRects boþ alan listeleri" & vbCrLf
    s = s & "Private fx() As Double, fy() As Double, fw() As Double, fh() As Double" & vbCrLf
    s = s & "Private fc As Long" & vbCrLf
    s = s & "Private tx() As Double, ty() As Double, tw() As Double, th() As Double" & vbCrLf
    s = s & "Private tc As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' --- Son hesap sonucu" & vbCrLf
    s = s & "Private hesapOK As Boolean" & vbCrLf
    s = s & "Private hesapMesaj As String" & vbCrLf
    s = s & "Private adim As String" & vbCrLf
    s = s & "Private secS() As Object" & vbCrLf
    s = s & "Private nItem As Long" & vbCrLf
    s = s & "Private iSrc() As Long, iKop() As Long" & vbCrLf
    s = s & "Private iW() As Double, iH() As Double" & vbCrLf
    s = s & "Private rS() As Long, rX() As Double, rY() As Double, rR() As Boolean" & vbCrLf
    s = s & "Private rSheets As Long" & vbCrLf
    s = s & "Private ortaKay() As Double" & vbCrLf
    s = s & "Private ustY() As Double" & vbCrLf
    s = s & "Private pRulo As Boolean" & vbCrLf
    s = s & "Private pMatW As Double, pMatH As Double, pKenar As Double, pGap As Double" & vbCrLf
    s = s & "Private pSW As Double, pSH As Double, pBasla As Long, pKontur As Boolean" & vbCrLf
    s = s & "Private gosterPlaka As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' --- Gerçek þekil dizme" & vbCrLf
    s = s & "Private Const SEKIL_SEG_SINIR As Long = 4000" & vbCrLf
    s = s & "Private Const SEKIL_NOKTA_SINIR As Long = 600000" & vbCrLf
    s = s & "Private pTur As Long                    ' 0: dikdörtgen, 1: gerçek þekil" & vbCrLf
    s = s & "Private rO() As Long                    ' parçanýn dönüþü: 0..3 x 90 derece (saat yönünün tersine)" & vbCrLf
    s = s & "Private iAlan() As Double               ' parçanýn alaný (mm2)" & vbCrLf
    s = s & "Private sonucSekil As Boolean           ' son sonuç gerçek þekil dizmesinden mi" & vbCrLf
    s = s & "Private sekilNot As String" & vbCrLf
    s = s & "Private hesaplaniyor As Boolean, bekleyenDegisiklik As Boolean, durdur As Boolean" & vbCrLf
    s = s & "Private donusIsaret As Long" & vbCrLf
    s = s & "Private sekilImza As String, sekilApiYok As Boolean" & vbCrLf
    s = s & "Private srcTamam() As Boolean, srcIlk() As Long, srcAdet() As Long" & vbCrLf
    s = s & "Private srcGW() As Double, srcGH() As Double, srcExL() As Double, srcExB() As Double" & vbCrLf
    s = s & "Private srcOW() As Double, srcOH() As Double, srcAlan() As Double" & vbCrLf
    s = s & "Private ptX() As Double, ptY() As Double, ptYeni() As Boolean, ptEgri() As Boolean" & vbCrLf
    s = s & "Private ptSol() As Integer              ' zincirin dolu yaný: +1 solda, -1 saðda, 0 bilinmiyor" & vbCrLf
    s = s & "Private Const PROFIL_N As Long = 32" & vbCrLf
    s = s & "Private srcSinif() As Long              ' silüeti ayný olan kaynaklarýn ilki (sýnýf)" & vbCrLf
    s = s & "Private srcProf() As Single             ' kaynaðýn silüeti (kaynak, 0 .. 4 * PROFIL_N - 1)" & vbCrLf
    s = s & "Private sekilVar As Boolean             ' bu hesapta þekiller okundu: önizleme gerçek þekilleri çizer" & vbCrLf
    s = s & "Private ptN As Long, okX0 As Double, okY0 As Double" & vbCrLf
    s = s & "Private mCz As Double, mUz As Long" & vbCrLf
    s = s & "Private mNx() As Long, mNy() As Long, mOff() As Long, mGenis() As Long, mGenisSat() As Long" & vbCrLf
    s = s & "Private mAtla() As Boolean, mWo() As Double, mHo() As Double" & vbCrLf
    s = s & "Private mL() As Long, mR() As Long" & vbCrLf
    s = s & "Private gCols As Long, gRows As Long, gUsW As Double, gUsH As Double" & vbCrLf
    s = s & "Private gRun() As Long, gKirli() As Boolean, gBosSay() As Long" & vbCrLf
    s = s & "Private sDevY() As Long, sDevX() As Long" & vbCrLf
    s = s & "Private eS() As Long, eO() As Long        ' bir ýzgara denemesinin en iyi sonucu" & vbCrLf
    s = s & "' sýkýþtýrma: yerleþmiþ parçalarýn dýþ hatlarý (motor çerçevesi, mm)" & vbCrLf
    s = s & "Private kX() As Double, kY() As Double, kYeni() As Boolean, kEgri() As Boolean, kSol() As Integer" & vbCrLf
    s = s & "Private kSiraX() As Long, kSiraY() As Long, kAnlikX() As Double, kAnlikY() As Double" & vbCrLf
    s = s & "Private kKayX() As Double, kKayY() As Double, kSapX As Double, kSapY As Double" & vbCrLf
    s = s & "Private kEnGenisX As Double, kEnGenisY As Double, kEnKont As Double" & vbCrLf
    s = s & "Private kEngel() As Long, kEngJA() As Long, kEngJB() As Long    ' (yön, parça): son engel ve deðme yeri" & vbCrLf
    s = s & "Private kSonJA As Long, kSonJB As Long" & vbCrLf
    s = s & "Private kBaslangic As Single, kSure As Single" & vbCrLf
    s = s & "Private kPl() As Long                   ' sýra dizmede parçanýn plakasý (0: henüz konmadý)" & vbCrLf
    s = s & "Private kIlk() As Long, kAdet() As Long, kKont() As Double" & vbCrLf
    s = s & "Private kx1() As Double, ky1() As Double, kx2() As Double, ky2() As Double" & vbCrLf
    s = s & "Private bm() As Byte, bmW As Long, bmH As Long, bmSatir As Long, bmSayac As Long" & vbCrLf
    s = s & "Private onKlasor As String" & vbCrLf
    s = s & "Private bmBos() As Byte, bmBosW As Long, bmBosH As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' --- Durum" & vbCrLf
    s = s & "Private olaylar As Collection" & vbCrLf
    s = s & "Private birimEtiketleri As Collection" & vbCrLf
    s = s & "Private yukleniyor As Boolean" & vbCrLf
    s = s & "Private birimCarpan As Double" & vbCrLf
    s = s & "Private birimIdx As Long" & vbCrLf
    s = s & "Private konumTamam As Boolean" & vbCrLf
    s = s & "Private kutuDeger(1 To 4) As MSForms.Label" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' --- Renkler" & vbCrLf
    s = s & "Private rAna As Long, rYazi As Long, rAciklama As Long, rCizgi As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' --- Kontroller" & vbCrLf
    s = s & "Private mp As MSForms.MultiPage" & vbCrLf
    s = s & "Private frOn As MSForms.Frame" & vbCrLf
    s = s & "Private lblPlaka As MSForms.Label" & vbCrLf
    s = s & "Private lblBilgi As MSForms.Label" & vbCrLf
    s = s & "Private WithEvents btnOnceki As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnSonraki As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnOnizle As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnUygula As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnTamam As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnIptal As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnTakas As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents cmbOnAyar As MSForms.ComboBox" & vbCrLf
    s = s & "Private WithEvents btnKaydet As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnSil As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnMm As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnCm As MSForms.CommandButton" & vbCrLf
    s = s & "Private WithEvents btnM As MSForms.CommandButton" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private txtGen As MSForms.TextBox, txtYuk As MSForms.TextBox, txtKenar As MSForms.TextBox" & vbCrLf
    s = s & "Private txtBosluk As MSForms.TextBox, txtAdet As MSForms.TextBox, txtPlakaAra As MSForms.TextBox" & vbCrLf
    s = s & "Private chkSayfa As MSForms.CheckBox, chkKontur As MSForms.CheckBox" & vbCrLf
    s = s & "Private chkCerceve As MSForms.CheckBox, chkEtiket As MSForms.CheckBox, chkGrupla As MSForms.CheckBox" & vbCrLf
    s = s & "Private chkSayfaBoyut As MSForms.CheckBox, chkCanli As MSForms.CheckBox" & vbCrLf
    s = s & "Private chkRulo As MSForms.CheckBox, chkKopya As MSForms.CheckBox" & vbCrLf
    s = s & "Private cmbDondur As MSForms.ComboBox, cmbKalite As MSForms.ComboBox, cmbBasla As MSForms.ComboBox" & vbCrLf
    s = s & "Private cmbPlakaYer As MSForms.ComboBox, cmbTur As MSForms.ComboBox" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  PENCERE OLUÞTURMA" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Sub UserForm_Initialize()" & vbCrLf
    s = s & "    Dim pg As Object, lb As MSForms.Label" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    yukleniyor = True" & vbCrLf
    s = s & "    Set olaylar = New Collection" & vbCrLf
    s = s & "    Set birimEtiketleri = New Collection" & vbCrLf
    s = s & "    birimCarpan = 1" & vbCrLf
    s = s & "    birimIdx = 0" & vbCrLf
    s = s & "    rAna = RGB(20, 169, 154)" & vbCrLf
    s = s & "    rYazi = RGB(45, 45, 48)" & vbCrLf
    s = s & "    rAciklama = RGB(130, 130, 130)" & vbCrLf
    s = s & "    rCizgi = RGB(222, 222, 222)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Me.Caption = ""Atölye Araçlarý""" & vbCrLf
    s = s & "    Me.Width = 768" & vbCrLf
    s = s & "    Me.Height = 630" & vbCrLf
    s = s & "    Me.BackColor = RGB(247, 247, 247)" & vbCrLf
    s = s & "    Me.Font.Name = FONT_NORMAL" & vbCrLf
    s = s & "    Me.Font.Size = 9" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ---------- Baþlýk bandý ----------" & vbCrLf
    s = s & "    Set lb = Etiket(Me, """", 0, 0, 780, 58)" & vbCrLf
    s = s & "    lb.BackStyle = fmBackStyleOpaque" & vbCrLf
    s = s & "    lb.BackColor = RGB(255, 255, 255)" & vbCrLf
    s = s & "    LogoEkle" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Otomatik Dizme"", 60, 6, 320, 28)" & vbCrLf
    s = s & "    YaziStili lb, FONT_KALIN, 16, rYazi" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Seçili nesneleri malzemeye en az fire ile yerleþtirir"", 61, 33, 380, 16)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 9, rAciklama" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Ölçü birimi"", 548, 22, 62, 14)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 9, rAciklama" & vbCrLf
    s = s & "    lb.TextAlign = fmTextAlignRight" & vbCrLf
    s = s & "    Set btnMm = BirimDugmesi(""mm"", 616)" & vbCrLf
    s = s & "    Set btnCm = BirimDugmesi(""cm"", 660)" & vbCrLf
    s = s & "    Set btnM = BirimDugmesi(""m"", 704)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set lb = Etiket(Me, """", 0, 58, 780, 2)" & vbCrLf
    s = s & "    lb.BackStyle = fmBackStyleOpaque" & vbCrLf
    s = s & "    lb.BackColor = rAna" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ---------- Önizleme ----------" & vbCrLf
    s = s & "    Set frOn = Me.Controls.Add(""Forms.Frame.1"")" & vbCrLf
    s = s & "    With frOn" & vbCrLf
    s = s & "        .Left = 12: .Top = 70: .Width = 400: .Height = 424" & vbCrLf
    s = s & "        .Caption = """"" & vbCrLf
    s = s & "        .BackColor = RGB(236, 238, 240)" & vbCrLf
    s = s & "        .SpecialEffect = fmSpecialEffectFlat" & vbCrLf
    s = s & "        .BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "        .BorderColor = rCizgi" & vbCrLf
    s = s & "    End With" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set btnOnceki = Dugme(Me, ChrW(&H2039), 12, 500, 26, 22, ""Önceki plaka"")" & vbCrLf
    s = s & "    Set lblPlaka = Etiket(Me, """", 42, 503, 100, 16)" & vbCrLf
    s = s & "    YaziStili lblPlaka, FONT_KALIN, 9, rYazi" & vbCrLf
    s = s & "    lblPlaka.TextAlign = fmTextAlignCenter" & vbCrLf
    s = s & "    Set btnSonraki = Dugme(Me, ChrW(&H203A), 146, 500, 26, 22, ""Sonraki plaka"")" & vbCrLf
    s = s & "    btnOnceki.Font.Size = 13" & vbCrLf
    s = s & "    btnSonraki.Font.Size = 13" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    RenkKutusu 190, RGB(178, 226, 220), RGB(20, 150, 135)" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Normal"", 204, 503, 44, 14)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 8.5, rAciklama" & vbCrLf
    s = s & "    RenkKutusu 252, RGB(214, 232, 160), RGB(120, 150, 30)" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Döndürülmüþ"", 266, 503, 70, 14)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 8.5, rAciklama" & vbCrLf
    s = s & "    RenkKutusu 340, RGB(255, 255, 255), RGB(220, 40, 40)" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Plaka"", 354, 503, 50, 14)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 8.5, rAciklama" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ---------- Alt çubuk ----------" & vbCrLf
    s = s & "    Set lb = Etiket(Me, """", 0, 530, 780, 1)" & vbCrLf
    s = s & "    lb.BackStyle = fmBackStyleOpaque" & vbCrLf
    s = s & "    lb.BackColor = rCizgi" & vbCrLf
    s = s & "    KutuEkle 1, ""Kullanýlan boy"", 12" & vbCrLf
    s = s & "    KutuEkle 2, ""Kullaným"", 114" & vbCrLf
    s = s & "    KutuEkle 3, ""Fire"", 216" & vbCrLf
    s = s & "    KutuEkle 4, ""Nesne / Plaka"", 318" & vbCrLf
    s = s & "    Set lblBilgi = Etiket(Me, """", 12, 582, 736, 14)" & vbCrLf
    s = s & "    YaziStili lblBilgi, FONT_INCE, 8.5, rAciklama" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set btnOnizle = Dugme(Me, ""Yenile"", 424, 540, 70, 28, _" & vbCrLf
    s = s & "        ""Seçimi yeniden okur ve önizlemeyi hesaplar (nesnelere dokunmaz)"")" & vbCrLf
    s = s & "    Set btnUygula = Dugme(Me, ""Uygula"", 498, 540, 70, 28, _" & vbCrLf
    s = s & "        ""Nesneleri önizlemedeki gibi dizer, pencere açýk kalýr"")" & vbCrLf
    s = s & "    Set btnTamam = Dugme(Me, ""Diz ve Kapat"", 572, 540, 102, 28, _" & vbCrLf
    s = s & "        ""Nesneleri dizer ve pencereyi kapatýr"")" & vbCrLf
    s = s & "    btnTamam.BackColor = rAna" & vbCrLf
    s = s & "    btnTamam.ForeColor = RGB(255, 255, 255)" & vbCrLf
    s = s & "    btnTamam.Font.Name = FONT_KALIN" & vbCrLf
    s = s & "    btnTamam.Default = True" & vbCrLf
    s = s & "    btnTamam.ControlTipText = ""Nesneleri dizer ve pencereyi kapatýr (Enter)""" & vbCrLf
    s = s & "    Set btnIptal = Dugme(Me, ""Kapat"", 678, 540, 70, 28, ""Hiçbir þey yapmadan kapatýr (Esc)"")" & vbCrLf
    s = s & "    btnIptal.Cancel = True" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ---------- Ön ayar ----------" & vbCrLf
    s = s & "    BolumBasligi Me, ""ÖN AYAR"", 424, 68, 324" & vbCrLf
    s = s & "    Set cmbOnAyar = Me.Controls.Add(""Forms.ComboBox.1"")" & vbCrLf
    s = s & "    With cmbOnAyar" & vbCrLf
    s = s & "        .Left = 424: .Top = 84: .Width = 170: .Height = 22" & vbCrLf
    s = s & "        .Style = fmStyleDropDownList" & vbCrLf
    s = s & "        .SpecialEffect = fmSpecialEffectFlat" & vbCrLf
    s = s & "        .BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "        .BorderColor = RGB(190, 190, 190)" & vbCrLf
    s = s & "        .Font.Name = FONT_NORMAL: .Font.Size = 9" & vbCrLf
    s = s & "        .ControlTipText = ""Kayýtlý ayarlarýnýz. Seçince tüm ayarlar tek seferde yüklenir.""" & vbCrLf
    s = s & "    End With" & vbCrLf
    s = s & "    Set btnKaydet = Dugme(Me, ""Kaydet"", 598, 83, 74, 24, _" & vbCrLf
    s = s & "        ""Þu anki ayarlarý bir isimle kaydeder (örn. Folyo baský + kesim)"")" & vbCrLf
    s = s & "    Set btnSil = Dugme(Me, ""Sil"", 676, 83, 72, 24, ""Seçili ön ayarý siler"")" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""Ayarlarýnýzý isim vererek kaydedin, sonra listeden tek týkla seçin."" & vbCrLf & _" & vbCrLf
    s = s & "                        ""Örnek: Folyo baský + kesim, Pleksi 3 mm, Branda"", 424, 110, 326, 26)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 8, rAciklama" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ---------- Sekmeler ----------" & vbCrLf
    s = s & "    Set mp = Me.Controls.Add(""Forms.MultiPage.1"")" & vbCrLf
    s = s & "    With mp" & vbCrLf
    s = s & "        .Left = 424: .Top = 138: .Width = 326: .Height = 386" & vbCrLf
    s = s & "        .Font.Name = FONT_NORMAL: .Font.Size = 9" & vbCrLf
    s = s & "    End With" & vbCrLf
    s = s & "    mp.Pages(0).Caption = ""Ayarlar""" & vbCrLf
    s = s & "    mp.Pages(1).Caption = ""Çýktý ve plaka""" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ===== SEKME 1: AYARLAR =====" & vbCrLf
    s = s & "    Set pg = mp.Pages(0)" & vbCrLf
    s = s & "    BolumBasligi pg, ""MALZEME"", 10, 6, 296" & vbCrLf
    s = s & "    Set txtGen = SayiSatiri(pg, ""Geniþlik"", ""Plaka / rulo eni"", 22, True, False, 0)" & vbCrLf
    s = s & "    Set txtYuk = SayiSatiri(pg, ""Boy (en fazla)"", ""Rulo / plaka boyu sýnýrý"", 52, True, False, 0)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set lb = Etiket(pg, ""Yön"", 10, 82, 150, 14)" & vbCrLf
    s = s & "    Set lb = Etiket(pg, ""En ile boyu yer deðiþtirir"", 10, 95, 156, 13)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 7.5, rAciklama" & vbCrLf
    s = s & "    Set btnTakas = Dugme(pg, ChrW(&H21C4) & ""  Çevir"", 168, 83, 86, 22, _" & vbCrLf
    s = s & "        ""Geniþlik ile yüksekliði yer deðiþtirir (plakayý yatay / dikey yapar)"")" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set txtKenar = SayiSatiri(pg, ""Kenar payý"", ""Kenarda boþ kalacak pay"", 112, True, False, 0)" & vbCrLf
    s = s & "    Set chkRulo = OnaySatiri(pg, ""Boyu iþe göre kýsalt (rulo)"", """", 142, _" & vbCrLf
    s = s & "        ""Açýksa boy sadece üst sýnýrdýr: dizme nerede biterse plaka orada kesilir. Fire, kullanýlan boya göre hesaplanýr."")" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    BolumBasligi pg, ""DÝZME"", 10, 166, 296" & vbCrLf
    s = s & "    Set cmbTur = ListeSatiri(pg, ""Dizme türü"", ""Kutu olarak ya da gerçek þekliyle"", 182, _" & vbCrLf
    s = s & "        ""Dikdörtgen (hýzlý)|Gerçek þekil (iç içe)"", True, _" & vbCrLf
    s = s & "        ""Dikdörtgen: her nesne kapladýðý kutuya göre dizilir, kartvizit / afiþ gibi köþeli iþlerde en iyisidir. "" & _" & vbCrLf
    s = s & "        ""Gerçek þekil: yuvarlak ve girintili nesneler birbirinin boþluðuna oturtulur; sticker ve kesim iþlerinde fireyi düþürür, biraz daha yavaþtýr."")" & vbCrLf
    s = s & "    Set txtBosluk = SayiSatiri(pg, ""Nesne arasý boþluk"", ""Nesneler arasýnda kalacak en az mesafe"", 212, True, False, 0)" & vbCrLf
    s = s & "    Set txtAdet = SayiSatiri(pg, ""Adet"", ""Her nesneden kaç tane dizilsin"", 242, False, True, 1)" & vbCrLf
    s = s & "    Set cmbDondur = ListeSatiri(pg, ""Döndürme"", ""Yan çevirip daha az fire verir"", 272, _" & vbCrLf
    s = s & "        ""Döndürme yok|90° döndürebilir"", True, _" & vbCrLf
    s = s & "        ""Nesneler çevrilebilirse plakaya daha sýký yerleþir (gerçek þekil dizmede 90, 180 ve 270 derece denenir). Yönü önemli iþlerde 'Döndürme yok' seçin."")" & vbCrLf
    s = s & "    Set cmbKalite = ListeSatiri(pg, ""Arama"", ""Kaç farklý yerleþim denensin"", 302, _" & vbCrLf
    s = s & "        ""Hýzlý|Dengeli (önerilen)|En az fire"", True, _" & vbCrLf
    s = s & "        ""Hýzlý: en az denemeyle sonuç.  Dengeli: birkaç farklý yerleþim dener.  En az fire: daha çok deneme yapar ve daha ince hesaplar, birkaç saniye sürebilir."")" & vbCrLf
    s = s & "    Set cmbBasla = ListeSatiri(pg, ""Baþlangýç"", ""Dizme hangi köþeden baþlasýn"", 332, _" & vbCrLf
    s = s & "        ""Zemin - sol|Zemin - orta|Zemin - sað|Üst - sol|Üst - sað"", True, _" & vbCrLf
    s = s & "        ""Zemin: alttan baþlar, yukarý doðru dolar. Orta: zemine ortalanýr, saða sola yayýlýr. Artan malzeme karþý tarafta toplu kalýr."")" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ===== SEKME 2: ÇIKTI VE PLAKA =====" & vbCrLf
    s = s & "    Set pg = mp.Pages(1)" & vbCrLf
    s = s & "    BolumBasligi pg, ""PLAKA ÇIKTISI"", 10, 6, 296" & vbCrLf
    s = s & "    Set chkCerceve = OnaySatiri(pg, ""Plaka çerçevesi çiz (ince kýrmýzý)"", """", 22, ""Plaka sýnýrý ince kýrmýzý çizgiyle çizilir"")" & vbCrLf
    s = s & "    Set chkEtiket = OnaySatiri(pg, ""Plaka bilgisini altýna yaz"", """", 42, ""Plaka no, ölçü, adet ve kullaným oraný plakanýn altýna yazýlýr"")" & vbCrLf
    s = s & "    Set chkGrupla = OnaySatiri(pg, ""Her plakayý grupla"", """", 62, ""Her plakanýn nesneleri, çerçeve ve yazýyla birlikte tek grup olur"")" & vbCrLf
    s = s & "    Set chkKopya = OnaySatiri(pg, ""Orijinalleri yerinde býrak (kopyasýný diz)"", """", 82, _" & vbCrLf
    s = s & "        ""Seçtiðiniz nesneler yerinde kalýr, dizilen kopyalarý olur"")" & vbCrLf
    s = s & "    Set chkKontur = OnaySatiri(pg, ""Konturu ölçüye kat"", """", 102, ""Kalýn dýþ çizgiler de ölçüye dahil edilir"")" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    BolumBasligi pg, ""SAYFA"", 10, 132, 296" & vbCrLf
    s = s & "    Set chkSayfa = OnaySatiri(pg, ""Sayfa boyutunu malzeme olarak kullan"", """", 148, _" & vbCrLf
    s = s & "        ""Malzeme ölçüsü olarak CorelDRAW sayfa boyutu kullanýlýr"")" & vbCrLf
    s = s & "    Set chkSayfaBoyut = OnaySatiri(pg, ""Sayfayý plakaya eþitle"", """", 168, ""Dizmeden sonra CorelDRAW sayfa ölçüsü plaka ölçüsü olur"")" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    BolumBasligi pg, ""BÝRDEN FAZLA PLAKA"", 10, 198, 296" & vbCrLf
    s = s & "    Set cmbPlakaYer = ListeSatiri(pg, ""Yerleþim"", ""Plakalar nereye konsun"", 214, _" & vbCrLf
    s = s & "        ""Yan yana (saða)|Alt alta (aþaðý)|Ayrý sayfalara"", True, _" & vbCrLf
    s = s & "        ""Tek plakaya sýðmazsa yeni plakalar nereye açýlsýn?"")" & vbCrLf
    s = s & "    Set txtPlakaAra = SayiSatiri(pg, ""Plakalar arasý"", ""Yalnýzca yeni plaka açýlýrsa kullanýlýr"", 244, True, False, 0)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    BolumBasligi pg, ""GÖRÜNÜM"", 10, 280, 296" & vbCrLf
    s = s & "    Set chkCanli = OnaySatiri(pg, ""Canlý önizleme"", """", 296, ""Ayar deðiþince önizleme hemen yenilenir. Çok nesnede kapatabilirsiniz."")" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    mp.Value = 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' ---------- Ayarlarý yükle ----------" & vbCrLf
    s = s & "    OnAyarListesiDoldur" & vbCrLf
    s = s & "    AyarYukle GetSetting(UYG, ""Genel"", ""Son"", VARSAYILAN_AYAR)" & vbCrLf
    s = s & "    OnAyarSec GetSetting(UYG, ""Genel"", ""SonOnAyar"", VARSAYILAN_AD)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    yukleniyor = False" & vbCrLf
    s = s & "    AlanDurumlari" & vbCrLf
    s = s & "    Hesapla" & vbCrLf
    s = s & "    gosterPlaka = 1" & vbCrLf
    s = s & "    Ciz" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'---------------- Kontrol yardýmcýlarý ----------------" & vbCrLf
    s = s & "Private Function Etiket(kap As Object, ByVal yazi As String, ByVal l As Single, ByVal t As Single, _" & vbCrLf
    s = s & "                        ByVal w As Single, ByVal h As Single) As MSForms.Label" & vbCrLf
    s = s & "    Dim lb As MSForms.Label" & vbCrLf
    s = s & "    Set lb = kap.Controls.Add(""Forms.Label.1"")" & vbCrLf
    s = s & "    lb.Caption = yazi" & vbCrLf
    s = s & "    lb.Left = l: lb.Top = t: lb.Width = w: lb.Height = h" & vbCrLf
    s = s & "    lb.BackStyle = fmBackStyleTransparent" & vbCrLf
    s = s & "    lb.Font.Name = FONT_NORMAL" & vbCrLf
    s = s & "    lb.Font.Size = 9" & vbCrLf
    s = s & "    lb.ForeColor = rYazi" & vbCrLf
    s = s & "    Set Etiket = lb" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub YaziStili(ctl As Object, ByVal fontAdi As String, ByVal boyut As Single, ByVal renk As Long)" & vbCrLf
    s = s & "    ctl.Font.Name = fontAdi" & vbCrLf
    s = s & "    ctl.Font.Size = boyut" & vbCrLf
    s = s & "    ctl.ForeColor = renk" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function Dugme(kap As Object, ByVal yazi As String, ByVal l As Single, ByVal t As Single, _" & vbCrLf
    s = s & "                       ByVal w As Single, ByVal h As Single, ByVal ipucu As String) As MSForms.CommandButton" & vbCrLf
    s = s & "    Dim b As MSForms.CommandButton" & vbCrLf
    s = s & "    Set b = kap.Controls.Add(""Forms.CommandButton.1"")" & vbCrLf
    s = s & "    b.Caption = yazi" & vbCrLf
    s = s & "    b.Left = l: b.Top = t: b.Width = w: b.Height = h" & vbCrLf
    s = s & "    b.Font.Name = FONT_NORMAL" & vbCrLf
    s = s & "    b.Font.Size = 9" & vbCrLf
    s = s & "    b.ControlTipText = ipucu" & vbCrLf
    s = s & "    b.TakeFocusOnClick = False" & vbCrLf
    s = s & "    Set Dugme = b" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function BirimDugmesi(ByVal yazi As String, ByVal l As Single) As MSForms.CommandButton" & vbCrLf
    s = s & "    Dim b As MSForms.CommandButton" & vbCrLf
    s = s & "    Set b = Me.Controls.Add(""Forms.CommandButton.1"")" & vbCrLf
    s = s & "    b.Caption = yazi" & vbCrLf
    s = s & "    b.Left = l: b.Top = 17: b.Width = 42: b.Height = 24" & vbCrLf
    s = s & "    b.Font.Name = FONT_NORMAL" & vbCrLf
    s = s & "    b.Font.Size = 9" & vbCrLf
    s = s & "    b.TakeFocusOnClick = False" & vbCrLf
    s = s & "    b.ControlTipText = ""Tüm ölçüler bu birimle gösterilir. Deðiþtirince deðerler otomatik çevrilir.""" & vbCrLf
    s = s & "    Set BirimDugmesi = b" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub KutuEkle(ByVal i As Long, ByVal baslik As String, ByVal l As Single)" & vbCrLf
    s = s & "    Dim lb As MSForms.Label" & vbCrLf
    s = s & "    Set lb = Etiket(Me, """", l, 535, 98, 42)" & vbCrLf
    s = s & "    lb.BackStyle = fmBackStyleOpaque" & vbCrLf
    s = s & "    lb.BackColor = RGB(255, 255, 255)" & vbCrLf
    s = s & "    lb.BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "    lb.BorderColor = rCizgi" & vbCrLf
    s = s & "    Set lb = Etiket(Me, ""—"", l + 8, 537, 86, 22)" & vbCrLf
    s = s & "    YaziStili lb, FONT_KALIN, 13, rYazi" & vbCrLf
    s = s & "    Set kutuDeger(i) = lb" & vbCrLf
    s = s & "    Set lb = Etiket(Me, baslik, l + 8, 560, 86, 13)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 7.5, rAciklama" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub RenkKutusu(ByVal l As Single, ByVal ic As Long, ByVal kenar As Long)" & vbCrLf
    s = s & "    Dim lb As MSForms.Label" & vbCrLf
    s = s & "    Set lb = Etiket(Me, """", l, 505, 10, 10)" & vbCrLf
    s = s & "    lb.BackStyle = fmBackStyleOpaque" & vbCrLf
    s = s & "    lb.BackColor = ic" & vbCrLf
    s = s & "    lb.BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "    lb.BorderColor = kenar" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BolumBasligi(kap As Object, ByVal metin As String, ByVal l As Single, ByVal t As Single, ByVal w As Single)" & vbCrLf
    s = s & "    Dim lb As MSForms.Label, x As Single" & vbCrLf
    s = s & "    Set lb = Etiket(kap, metin, l, t, w, 14)" & vbCrLf
    s = s & "    YaziStili lb, FONT_KALIN, 8, rAna" & vbCrLf
    s = s & "    x = l + Len(metin) * 6.2 + 8" & vbCrLf
    s = s & "    If x < l + w Then" & vbCrLf
    s = s & "        Set lb = Etiket(kap, """", x, t + 7, l + w - x, 1)" & vbCrLf
    s = s & "        lb.BackStyle = fmBackStyleOpaque" & vbCrLf
    s = s & "        lb.BackColor = rCizgi" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub LogoEkle()" & vbCrLf
    s = s & "    Dim im As MSForms.Image, yol As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    yol = modAtolye.LogoYolu()" & vbCrLf
    s = s & "    If yol = """" Then Exit Sub" & vbCrLf
    s = s & "    Set im = Me.Controls.Add(""Forms.Image.1"")" & vbCrLf
    s = s & "    im.Left = 14: im.Top = 10: im.Width = 39: im.Height = 39" & vbCrLf
    s = s & "    im.BorderStyle = fmBorderStyleNone" & vbCrLf
    s = s & "    im.BackStyle = fmBackStyleTransparent" & vbCrLf
    s = s & "    im.PictureSizeMode = fmPictureSizeModeZoom" & vbCrLf
    s = s & "    Set im.Picture = LoadPicture(yol)" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function SayiSatiri(kap As Object, ByVal yazi As String, ByVal aciklama As String, ByVal t As Single, _" & vbCrLf
    s = s & "                            ByVal uzunluk As Boolean, ByVal tamsayi As Boolean, ByVal minD As Double) As MSForms.TextBox" & vbCrLf
    s = s & "    Dim l As MSForms.Label, tb As MSForms.TextBox, sp As MSForms.SpinButton, lb As MSForms.Label, o As clsOlay" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set l = Etiket(kap, yazi, 10, t, 150, 14)" & vbCrLf
    s = s & "    Set l = Etiket(kap, aciklama, 10, t + 13, 156, 13)" & vbCrLf
    s = s & "    YaziStili l, FONT_INCE, 7.5, rAciklama" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set tb = kap.Controls.Add(""Forms.TextBox.1"")" & vbCrLf
    s = s & "    tb.Left = 168: tb.Top = t + 2: tb.Width = 72: tb.Height = 20" & vbCrLf
    s = s & "    tb.TextAlign = fmTextAlignRight" & vbCrLf
    s = s & "    tb.Font.Name = FONT_NORMAL: tb.Font.Size = 9.5" & vbCrLf
    s = s & "    tb.SpecialEffect = fmSpecialEffectFlat" & vbCrLf
    s = s & "    tb.BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "    tb.BorderColor = RGB(190, 190, 190)" & vbCrLf
    s = s & "    tb.ControlTipText = aciklama" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set sp = kap.Controls.Add(""Forms.SpinButton.1"")" & vbCrLf
    s = s & "    sp.Left = 241: sp.Top = t + 2: sp.Width = 13: sp.Height = 20" & vbCrLf
    s = s & "    sp.Min = -100000: sp.Max = 100000: sp.Value = 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set lb = Etiket(kap, """", 258, t + 5, 44, 14)" & vbCrLf
    s = s & "    YaziStili lb, FONT_INCE, 8.5, rAciklama" & vbCrLf
    s = s & "    If uzunluk Then" & vbCrLf
    s = s & "        birimEtiketleri.Add lb" & vbCrLf
    s = s & "        lb.Caption = ""mm""" & vbCrLf
    s = s & "    ElseIf tamsayi Then" & vbCrLf
    s = s & "        lb.Caption = ""adet""" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set o = New clsOlay" & vbCrLf
    s = s & "    Set o.Frm = Me" & vbCrLf
    s = s & "    Set o.tb = tb" & vbCrLf
    s = s & "    Set o.sp = sp" & vbCrLf
    s = s & "    o.Tamsayi = tamsayi" & vbCrLf
    s = s & "    o.MinDeger = minD" & vbCrLf
    s = s & "    olaylar.Add o" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set SayiSatiri = tb" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function ListeSatiri(kap As Object, ByVal yazi As String, ByVal aciklama As String, ByVal t As Single, _" & vbCrLf
    s = s & "                             ByVal liste As String, ByVal olayEkle As Boolean, ByVal ipucu As String) As MSForms.ComboBox" & vbCrLf
    s = s & "    Dim l As MSForms.Label, cb As MSForms.ComboBox, o As clsOlay, s As Variant" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set l = Etiket(kap, yazi, 10, t, 150, 14)" & vbCrLf
    s = s & "    l.ControlTipText = ipucu" & vbCrLf
    s = s & "    Set l = Etiket(kap, aciklama, 10, t + 13, 156, 13)" & vbCrLf
    s = s & "    YaziStili l, FONT_INCE, 7.5, rAciklama" & vbCrLf
    s = s & "    l.ControlTipText = ipucu" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set cb = kap.Controls.Add(""Forms.ComboBox.1"")" & vbCrLf
    s = s & "    cb.Left = 168: cb.Top = t + 2: cb.Width = 136: cb.Height = 20" & vbCrLf
    s = s & "    cb.Style = fmStyleDropDownList" & vbCrLf
    s = s & "    cb.SpecialEffect = fmSpecialEffectFlat" & vbCrLf
    s = s & "    cb.BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "    cb.BorderColor = RGB(190, 190, 190)" & vbCrLf
    s = s & "    cb.Font.Name = FONT_NORMAL: cb.Font.Size = 9" & vbCrLf
    s = s & "    cb.ControlTipText = ipucu" & vbCrLf
    s = s & "    For Each s In Split(liste, ""|"")" & vbCrLf
    s = s & "        cb.AddItem CStr(s)" & vbCrLf
    s = s & "    Next s" & vbCrLf
    s = s & "    cb.ListIndex = 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If olayEkle Then" & vbCrLf
    s = s & "        Set o = New clsOlay" & vbCrLf
    s = s & "        Set o.Frm = Me" & vbCrLf
    s = s & "        Set o.cb = cb" & vbCrLf
    s = s & "        olaylar.Add o" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Set ListeSatiri = cb" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function OnaySatiri(kap As Object, ByVal yazi As String, ByVal aciklama As String, _" & vbCrLf
    s = s & "                            ByVal t As Single, Optional ByVal ipucu As String = """") As MSForms.CheckBox" & vbCrLf
    s = s & "    Dim ch As MSForms.CheckBox, o As clsOlay, lb As MSForms.Label" & vbCrLf
    s = s & "    Set ch = kap.Controls.Add(""Forms.CheckBox.1"")" & vbCrLf
    s = s & "    ch.Caption = yazi" & vbCrLf
    s = s & "    ch.Left = 8: ch.Top = t: ch.Width = 296: ch.Height = 17" & vbCrLf
    s = s & "    ch.BackStyle = fmBackStyleTransparent" & vbCrLf
    s = s & "    ch.Font.Name = FONT_NORMAL: ch.Font.Size = 9" & vbCrLf
    s = s & "    ch.ForeColor = rYazi" & vbCrLf
    s = s & "    ch.ControlTipText = IIf(ipucu <> """", ipucu, IIf(aciklama = """", yazi, aciklama))" & vbCrLf
    s = s & "    If aciklama <> """" Then" & vbCrLf
    s = s & "        Set lb = Etiket(kap, aciklama, 26, t + 15, 276, 13)" & vbCrLf
    s = s & "        YaziStili lb, FONT_INCE, 7.5, rAciklama" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Set o = New clsOlay" & vbCrLf
    s = s & "    Set o.Frm = Me" & vbCrLf
    s = s & "    Set o.ch = ch" & vbCrLf
    s = s & "    olaylar.Add o" & vbCrLf
    s = s & "    Set OnaySatiri = ch" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  SAYI / BÝRÝM YARDIMCILARI (clsOlay da kullanýr)" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Public Function SayiOku(ByVal s As String) As Double" & vbCrLf
    s = s & "    s = Replace(Trim$(s), "","", ""."")" & vbCrLf
    s = s & "    SayiOku = Val(s)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Public Function SayiYaz(ByVal v As Double) As String" & vbCrLf
    s = s & "    Dim s As String" & vbCrLf
    s = s & "    s = Format(Round(v, 4), ""0.####"")" & vbCrLf
    s = s & "    If VBA.Right$(s, 1) = "","" Or VBA.Right$(s, 1) = ""."" Then s = VBA.Left$(s, Len(s) - 1)" & vbCrLf
    s = s & "    SayiYaz = s" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Public Function AdimBuyuklugu() As Double" & vbCrLf
    s = s & "    Select Case birimIdx" & vbCrLf
    s = s & "        Case 1: AdimBuyuklugu = 0.1" & vbCrLf
    s = s & "        Case 2: AdimBuyuklugu = 0.01" & vbCrLf
    s = s & "        Case Else: AdimBuyuklugu = 1" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function BirimCarpani(ByVal idx As Long) As Double" & vbCrLf
    s = s & "    Select Case idx" & vbCrLf
    s = s & "        Case 1: BirimCarpani = 10" & vbCrLf
    s = s & "        Case 2: BirimCarpani = 1000" & vbCrLf
    s = s & "        Case Else: BirimCarpani = 1" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function BirimAdi() As String" & vbCrLf
    s = s & "    Select Case birimIdx" & vbCrLf
    s = s & "        Case 1: BirimAdi = ""cm""" & vbCrLf
    s = s & "        Case 2: BirimAdi = ""m""" & vbCrLf
    s = s & "        Case Else: BirimAdi = ""mm""" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function OlcuYazi(ByVal mm As Double) As String" & vbCrLf
    s = s & "    OlcuYazi = SayiYaz(mm / birimCarpan)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Kullanýlan boy: mm'ye yukarý yuvarlanýr (mm: 0, cm: 1, m: 3 basamak)" & vbCrLf
    s = s & "Private Function BoyYazi(ByVal mm As Double) As String" & vbCrLf
    s = s & "    Dim v As Double" & vbCrLf
    s = s & "    v = -Int(-Round(mm, 3))" & vbCrLf
    s = s & "    BoyYazi = SayiYaz(v / birimCarpan)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BirimEtiketleriniGuncelle()" & vbCrLf
    s = s & "    Dim lb As Variant" & vbCrLf
    s = s & "    For Each lb In birimEtiketleri" & vbCrLf
    s = s & "        lb.Caption = BirimAdi()" & vbCrLf
    s = s & "    Next lb" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BirimSec(ByVal idx As Long)" & vbCrLf
    s = s & "    Dim yeni As Double, eski As Boolean" & vbCrLf
    s = s & "    If idx < 0 Or idx > 2 Then idx = 1" & vbCrLf
    s = s & "    yeni = BirimCarpani(idx)" & vbCrLf
    s = s & "    eski = yukleniyor" & vbCrLf
    s = s & "    yukleniyor = True" & vbCrLf
    s = s & "    If Not eski And idx <> birimIdx Then" & vbCrLf
    s = s & "        BirimCevir txtGen, yeni" & vbCrLf
    s = s & "        BirimCevir txtYuk, yeni" & vbCrLf
    s = s & "        BirimCevir txtKenar, yeni" & vbCrLf
    s = s & "        BirimCevir txtBosluk, yeni" & vbCrLf
    s = s & "        BirimCevir txtPlakaAra, yeni" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    birimIdx = idx" & vbCrLf
    s = s & "    birimCarpan = yeni" & vbCrLf
    s = s & "    BirimDugmeRengi btnMm, (idx = 0)" & vbCrLf
    s = s & "    BirimDugmeRengi btnCm, (idx = 1)" & vbCrLf
    s = s & "    BirimDugmeRengi btnM, (idx = 2)" & vbCrLf
    s = s & "    BirimEtiketleriniGuncelle" & vbCrLf
    s = s & "    yukleniyor = eski" & vbCrLf
    s = s & "    AyarDegisti" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BirimDugmeRengi(b As MSForms.CommandButton, ByVal secili As Boolean)" & vbCrLf
    s = s & "    If secili Then" & vbCrLf
    s = s & "        b.BackColor = RGB(14, 128, 117)" & vbCrLf
    s = s & "        b.ForeColor = RGB(255, 255, 255)" & vbCrLf
    s = s & "        b.Font.Name = FONT_KALIN" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        b.BackColor = RGB(255, 255, 255)" & vbCrLf
    s = s & "        b.ForeColor = rYazi" & vbCrLf
    s = s & "        b.Font.Name = FONT_NORMAL" & vbCrLf
    K_frmDizme_1 = s
End Function

Private Function K_frmDizme_2() As String
    Dim s As String
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BirimCevir(tb As MSForms.TextBox, ByVal yeni As Double)" & vbCrLf
    s = s & "    tb.Text = SayiYaz(SayiOku(tb.Text) * birimCarpan / yeni)" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnMm_Click()" & vbCrLf
    s = s & "    If Not yukleniyor Then BirimSec 0" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnCm_Click()" & vbCrLf
    s = s & "    If Not yukleniyor Then BirimSec 1" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnM_Click()" & vbCrLf
    s = s & "    If Not yukleniyor Then BirimSec 2" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  AYAR DEÐÝÞÝNCE" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Public Sub AyarDegisti()" & vbCrLf
    s = s & "    If yukleniyor Then Exit Sub" & vbCrLf
    s = s & "    If hesaplaniyor Then" & vbCrLf
    s = s & "        ' Hesap sürerken ayar deðiþti: süren hesabý kes, yeni ayarla tekrar hesapla" & vbCrLf
    s = s & "        bekleyenDegisiklik = True" & vbCrLf
    s = s & "        durdur = True" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    AlanDurumlari" & vbCrLf
    s = s & "    If chkCanli.Value Then" & vbCrLf
    s = s & "        Hesapla" & vbCrLf
    s = s & "        gosterPlaka = 1" & vbCrLf
    s = s & "        Ciz" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        lblBilgi.Caption = ""Ayarlar deðiþti. Önizlemeyi görmek için 'Yenile' düðmesine basýn.""" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub AlanDurumlari()" & vbCrLf
    s = s & "    Dim eski As Boolean, w As Double, h As Double" & vbCrLf
    s = s & "    eski = yukleniyor" & vbCrLf
    s = s & "    If chkSayfa.Value Then" & vbCrLf
    s = s & "        If SayfaBoyutu(w, h) Then" & vbCrLf
    s = s & "            yukleniyor = True" & vbCrLf
    s = s & "            txtGen.Text = OlcuYazi(w)" & vbCrLf
    s = s & "            txtYuk.Text = OlcuYazi(h)" & vbCrLf
    s = s & "            yukleniyor = eski" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        txtGen.Enabled = False: txtYuk.Enabled = False: btnTakas.Enabled = False" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        txtGen.Enabled = True: txtYuk.Enabled = True: btnTakas.Enabled = True" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    txtPlakaAra.Enabled = (cmbPlakaYer.ListIndex <> 2)" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function SayfaBoyutu(ByRef w As Double, ByRef h As Double) As Boolean" & vbCrLf
    s = s & "    Dim doc As Object, eskiBirim As Long" & vbCrLf
    s = s & "    On Error GoTo Yok" & vbCrLf
    s = s & "    Set doc = AktifBelge()" & vbCrLf
    s = s & "    If doc Is Nothing Then Exit Function" & vbCrLf
    s = s & "    eskiBirim = doc.Unit" & vbCrLf
    s = s & "    doc.Unit = cdrMillimeter" & vbCrLf
    s = s & "    w = doc.ActivePage.SizeWidth" & vbCrLf
    s = s & "    h = doc.ActivePage.SizeHeight" & vbCrLf
    s = s & "    doc.Unit = eskiBirim" & vbCrLf
    s = s & "    SayfaBoyutu = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Yok:" & vbCrLf
    s = s & "    SayfaBoyutu = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  DÜÐMELER" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Sub btnOnizle_Click()" & vbCrLf
    s = s & "    If hesaplaniyor Then Exit Sub" & vbCrLf
    s = s & "    sekilImza = """"" & vbCrLf
    s = s & "    Hesapla" & vbCrLf
    s = s & "    gosterPlaka = 1" & vbCrLf
    s = s & "    Ciz" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnOnceki_Click()" & vbCrLf
    s = s & "    If hesaplaniyor Then Exit Sub" & vbCrLf
    s = s & "    gosterPlaka = gosterPlaka - 1" & vbCrLf
    s = s & "    Ciz" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnSonraki_Click()" & vbCrLf
    s = s & "    If hesaplaniyor Then Exit Sub" & vbCrLf
    s = s & "    gosterPlaka = gosterPlaka + 1" & vbCrLf
    s = s & "    Ciz" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnTakas_Click()" & vbCrLf
    s = s & "    Dim s As String, eski As Boolean" & vbCrLf
    s = s & "    eski = yukleniyor" & vbCrLf
    s = s & "    yukleniyor = True" & vbCrLf
    s = s & "    s = txtGen.Text" & vbCrLf
    s = s & "    txtGen.Text = txtYuk.Text" & vbCrLf
    s = s & "    txtYuk.Text = s" & vbCrLf
    s = s & "    yukleniyor = eski" & vbCrLf
    s = s & "    AyarDegisti" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnUygula_Click()" & vbCrLf
    s = s & "    If hesaplaniyor Then Exit Sub" & vbCrLf
    s = s & "    SonAyarlariKaydet" & vbCrLf
    s = s & "    Uygula" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnTamam_Click()" & vbCrLf
    s = s & "    If hesaplaniyor Then Exit Sub" & vbCrLf
    s = s & "    SonAyarlariKaydet" & vbCrLf
    s = s & "    If Uygula() Then Unload Me" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnIptal_Click()" & vbCrLf
    s = s & "    If hesaplaniyor Then" & vbCrLf
    s = s & "        ' Hesap sürüyor: önce hesabý durdur (pencere bir sonraki týklamada kapanýr)" & vbCrLf
    s = s & "        durdur = True" & vbCrLf
    s = s & "        lblBilgi.Caption = ""Hesap durduruluyor...""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    SonAyarlariKaydet" & vbCrLf
    s = s & "    Unload Me" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub UserForm_QueryClose(Cancel As Integer, CloseMode As Integer)" & vbCrLf
    s = s & "    If hesaplaniyor Then" & vbCrLf
    s = s & "        Cancel = True" & vbCrLf
    s = s & "        durdur = True" & vbCrLf
    s = s & "        lblBilgi.Caption = ""Hesap durduruluyor...""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    SonAyarlariKaydet" & vbCrLf
    s = s & "    OlaylariBirak" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Olay nesneleri pencereyi, pencere de onlarý tutar. Bu bað koparýlmazsa pencere kapatýlsa bile" & vbCrLf
    s = s & "' bellekte asýlý kalýr (dizme tablolarý boþalmaz, kurulum da pencerenin kodunu deðiþtiremeyebilir)." & vbCrLf
    s = s & "Private Sub OlaylariBirak()" & vbCrLf
    s = s & "    Dim o As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    If olaylar Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    For Each o In olaylar" & vbCrLf
    s = s & "        Set o.tb = Nothing" & vbCrLf
    s = s & "        Set o.sp = Nothing" & vbCrLf
    s = s & "        Set o.cb = Nothing" & vbCrLf
    s = s & "        Set o.ch = Nothing" & vbCrLf
    s = s & "        Set o.Frm = Nothing" & vbCrLf
    s = s & "    Next o" & vbCrLf
    s = s & "    Set olaylar = Nothing" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Pencere en son nerede kapatýldýysa orada açýlýr" & vbCrLf
    s = s & "Private Sub UserForm_Activate()" & vbCrLf
    s = s & "    Dim x As String, y As String" & vbCrLf
    s = s & "    If konumTamam Then Exit Sub" & vbCrLf
    s = s & "    konumTamam = True" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    x = GetSetting(UYG, ""Genel"", ""PencereX"", """")" & vbCrLf
    s = s & "    y = GetSetting(UYG, ""Genel"", ""PencereY"", """")" & vbCrLf
    s = s & "    If x <> """" And y <> """" Then" & vbCrLf
    s = s & "        Me.StartUpPosition = 0" & vbCrLf
    s = s & "        Me.Left = Val(x)" & vbCrLf
    s = s & "        Me.Top = Val(y)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  ÖN AYARLAR (kayýt defterinde saklanýr)" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Sub OnAyarListesiDoldur()" & vbCrLf
    s = s & "    Dim v As Variant, i As Long, eski As Boolean" & vbCrLf
    s = s & "    If GetSetting(UYG, ""OnAyar"", VARSAYILAN_AD, """") = """" Then" & vbCrLf
    s = s & "        SaveSetting UYG, ""OnAyar"", VARSAYILAN_AD, VARSAYILAN_AYAR" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    eski = yukleniyor" & vbCrLf
    s = s & "    yukleniyor = True" & vbCrLf
    s = s & "    cmbOnAyar.Clear" & vbCrLf
    s = s & "    v = GetAllSettings(UYG, ""OnAyar"")" & vbCrLf
    s = s & "    If IsArray(v) Then" & vbCrLf
    s = s & "        For i = LBound(v, 1) To UBound(v, 1)" & vbCrLf
    s = s & "            cmbOnAyar.AddItem CStr(v(i, 0))" & vbCrLf
    s = s & "        Next i" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    yukleniyor = eski" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub OnAyarSec(ByVal ad As String)" & vbCrLf
    s = s & "    Dim i As Long, eski As Boolean" & vbCrLf
    s = s & "    eski = yukleniyor" & vbCrLf
    s = s & "    yukleniyor = True" & vbCrLf
    s = s & "    For i = 0 To cmbOnAyar.ListCount - 1" & vbCrLf
    s = s & "        If cmbOnAyar.List(i) = ad Then cmbOnAyar.ListIndex = i: Exit For" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    yukleniyor = eski" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub cmbOnAyar_Change()" & vbCrLf
    s = s & "    Dim s As String" & vbCrLf
    s = s & "    If yukleniyor Then Exit Sub" & vbCrLf
    s = s & "    If cmbOnAyar.ListIndex < 0 Then Exit Sub" & vbCrLf
    s = s & "    s = GetSetting(UYG, ""OnAyar"", cmbOnAyar.Text, """")" & vbCrLf
    s = s & "    If s = """" Then Exit Sub" & vbCrLf
    s = s & "    AyarYukle s" & vbCrLf
    s = s & "    SaveSetting UYG, ""Genel"", ""SonOnAyar"", cmbOnAyar.Text" & vbCrLf
    s = s & "    lblBilgi.Caption = ""'"" & cmbOnAyar.Text & ""' ön ayarý yüklendi.""" & vbCrLf
    s = s & "    AyarDegisti" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnKaydet_Click()" & vbCrLf
    s = s & "    Dim ad As String, onerilen As String" & vbCrLf
    s = s & "    onerilen = cmbOnAyar.Text" & vbCrLf
    s = s & "    If onerilen = VARSAYILAN_AD Then onerilen = """"" & vbCrLf
    s = s & "    ad = InputBox(""Bu ayarlara bir isim verin:"" & vbCrLf & vbCrLf & _" & vbCrLf
    s = s & "                  ""Örnek: Folyo baský + kesim, Pleksi 3 mm, Branda 5 m"" & vbCrLf & vbCrLf & _" & vbCrLf
    s = s & "                  ""Ayný isim varsa üzerine yazýlýr."", ""Ön ayar kaydet"", onerilen)" & vbCrLf
    s = s & "    ad = Trim$(Replace(ad, ""\"", """"))" & vbCrLf
    s = s & "    If ad = """" Then Exit Sub" & vbCrLf
    s = s & "    If GetSetting(UYG, ""OnAyar"", ad, """") <> """" And ad <> cmbOnAyar.Text Then" & vbCrLf
    s = s & "        If MsgBox(""'"" & ad & ""' adýnda bir ön ayar zaten var. Üzerine yazýlsýn mý?"", _" & vbCrLf
    s = s & "                  vbQuestion + vbYesNo, ""Ön ayar"") <> vbYes Then Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    SaveSetting UYG, ""OnAyar"", ad, AyarMetni()" & vbCrLf
    s = s & "    SaveSetting UYG, ""Genel"", ""SonOnAyar"", ad" & vbCrLf
    s = s & "    OnAyarListesiDoldur" & vbCrLf
    s = s & "    OnAyarSec ad" & vbCrLf
    s = s & "    lblBilgi.Caption = ""'"" & ad & ""' ön ayarý kaydedildi. Listeden seçerek tekrar kullanabilirsiniz.""" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub btnSil_Click()" & vbCrLf
    s = s & "    Dim ad As String" & vbCrLf
    s = s & "    ad = cmbOnAyar.Text" & vbCrLf
    s = s & "    If ad = """" Then Exit Sub" & vbCrLf
    s = s & "    If ad = VARSAYILAN_AD Then" & vbCrLf
    s = s & "        MsgBox ""Varsayýlan ön ayar silinemez."", vbInformation, ""Ön ayar""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If MsgBox(""'"" & ad & ""' ön ayarý silinsin mi?"", vbQuestion + vbYesNo, ""Ön ayar"") <> vbYes Then Exit Sub" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    DeleteSetting UYG, ""OnAyar"", ad" & vbCrLf
    s = s & "    On Error GoTo 0" & vbCrLf
    s = s & "    OnAyarListesiDoldur" & vbCrLf
    s = s & "    OnAyarSec VARSAYILAN_AD" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub SonAyarlariKaydet()" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    SaveSetting UYG, ""Genel"", ""Son"", AyarMetni()" & vbCrLf
    s = s & "    SaveSetting UYG, ""Genel"", ""PencereX"", Trim$(Str$(Me.Left))" & vbCrLf
    s = s & "    SaveSetting UYG, ""Genel"", ""PencereY"", Trim$(Str$(Me.Top))" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Ayarlar uzunluklar mm olarak, nokta ondalýkla saklanýr" & vbCrLf
    s = s & "Private Function AyarMetni() As String" & vbCrLf
    s = s & "    Dim s As String" & vbCrLf
    s = s & "    s = ""birim="" & birimIdx" & vbCrLf
    s = s & "    s = s & "";gen="" & MmMetin(txtGen.Text)" & vbCrLf
    s = s & "    s = s & "";yuk="" & MmMetin(txtYuk.Text)" & vbCrLf
    s = s & "    s = s & "";kenar="" & MmMetin(txtKenar.Text)" & vbCrLf
    s = s & "    s = s & "";bosluk="" & MmMetin(txtBosluk.Text)" & vbCrLf
    s = s & "    s = s & "";adet="" & CLng(SayiOku(txtAdet.Text))" & vbCrLf
    s = s & "    s = s & "";dondur="" & cmbDondur.ListIndex" & vbCrLf
    s = s & "    s = s & "";kalite="" & cmbKalite.ListIndex" & vbCrLf
    s = s & "    s = s & "";baslangic="" & cmbBasla.ListIndex" & vbCrLf
    s = s & "    s = s & "";kontur="" & IIf(chkKontur.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";sayfa="" & IIf(chkSayfa.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";cerceve="" & IIf(chkCerceve.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";etiket="" & IIf(chkEtiket.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";grupla="" & IIf(chkGrupla.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";sayfaboyut="" & IIf(chkSayfaBoyut.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";plakayer="" & cmbPlakaYer.ListIndex" & vbCrLf
    s = s & "    s = s & "";plakaara="" & MmMetin(txtPlakaAra.Text)" & vbCrLf
    s = s & "    s = s & "";canli="" & IIf(chkCanli.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";rulo="" & IIf(chkRulo.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";kopya="" & IIf(chkKopya.Value, 1, 0)" & vbCrLf
    s = s & "    s = s & "";tur="" & cmbTur.ListIndex" & vbCrLf
    s = s & "    AyarMetni = s" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function MmMetin(ByVal ekranDegeri As String) As String" & vbCrLf
    s = s & "    MmMetin = Trim$(Str$(Round(SayiOku(ekranDegeri) * birimCarpan, 4)))" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function Deger(ByVal s As String, ByVal anahtar As String, ByVal vars As Double) As Double" & vbCrLf
    s = s & "    Dim p As Variant, kv() As String" & vbCrLf
    s = s & "    Deger = vars" & vbCrLf
    s = s & "    For Each p In Split(s, "";"")" & vbCrLf
    s = s & "        kv = Split(CStr(p), ""="")" & vbCrLf
    s = s & "        If UBound(kv) = 1 Then" & vbCrLf
    s = s & "            If LCase$(Trim$(kv(0))) = anahtar Then Deger = Val(kv(1)): Exit Function" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next p" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub AyarYukle(ByVal s As String)" & vbCrLf
    s = s & "    Dim eski As Boolean" & vbCrLf
    s = s & "    eski = yukleniyor" & vbCrLf
    s = s & "    yukleniyor = True" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    BirimSec CLng(Deger(s, ""birim"", 1))" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    txtGen.Text = OlcuYazi(Deger(s, ""gen"", 1000))" & vbCrLf
    s = s & "    txtYuk.Text = OlcuYazi(Deger(s, ""yuk"", 700))" & vbCrLf
    s = s & "    txtKenar.Text = OlcuYazi(Deger(s, ""kenar"", 5))" & vbCrLf
    s = s & "    txtBosluk.Text = OlcuYazi(Deger(s, ""bosluk"", 3))" & vbCrLf
    s = s & "    txtAdet.Text = SayiYaz(Deger(s, ""adet"", 1))" & vbCrLf
    s = s & "    ListeAyarla cmbDondur, Deger(s, ""dondur"", 1)" & vbCrLf
    s = s & "    ListeAyarla cmbKalite, Deger(s, ""kalite"", 1)" & vbCrLf
    s = s & "    ListeAyarla cmbBasla, Deger(s, ""baslangic"", 0)" & vbCrLf
    s = s & "    chkKontur.Value = (Deger(s, ""kontur"", 1) = 1)" & vbCrLf
    s = s & "    chkSayfa.Value = (Deger(s, ""sayfa"", 0) = 1)" & vbCrLf
    s = s & "    chkCerceve.Value = (Deger(s, ""cerceve"", 1) = 1)" & vbCrLf
    s = s & "    chkEtiket.Value = (Deger(s, ""etiket"", 1) = 1)" & vbCrLf
    s = s & "    chkGrupla.Value = (Deger(s, ""grupla"", 0) = 1)" & vbCrLf
    s = s & "    chkSayfaBoyut.Value = (Deger(s, ""sayfaboyut"", 0) = 1)" & vbCrLf
    s = s & "    ListeAyarla cmbPlakaYer, Deger(s, ""plakayer"", 0)" & vbCrLf
    s = s & "    txtPlakaAra.Text = OlcuYazi(Deger(s, ""plakaara"", 50))" & vbCrLf
    s = s & "    chkCanli.Value = (Deger(s, ""canli"", 1) = 1)" & vbCrLf
    s = s & "    chkRulo.Value = (Deger(s, ""rulo"", 1) = 1)" & vbCrLf
    s = s & "    chkKopya.Value = (Deger(s, ""kopya"", 0) = 1)" & vbCrLf
    s = s & "    ListeAyarla cmbTur, Deger(s, ""tur"", 0)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    yukleniyor = eski" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub ListeAyarla(cb As MSForms.ComboBox, ByVal idx As Double)" & vbCrLf
    s = s & "    If idx >= 0 And idx < cb.ListCount Then" & vbCrLf
    s = s & "        cb.ListIndex = CLng(idx)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        cb.ListIndex = 0" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  HESAP (CorelDRAW'daki nesnelere dokunmaz)" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Sub Hesapla()" & vbCrLf
    s = s & "    ' Hesap sürerken ikinci kez çaðrýlýrsa (DoEvents sýrasýnda týklama) sýraya alýnýr" & vbCrLf
    s = s & "    If hesaplaniyor Then" & vbCrLf
    s = s & "        bekleyenDegisiklik = True" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    hesaplaniyor = True" & vbCrLf
    s = s & "    DugmeDurumu False" & vbCrLf
    s = s & "    Do" & vbCrLf
    s = s & "        bekleyenDegisiklik = False" & vbCrLf
    s = s & "        durdur = False" & vbCrLf
    s = s & "        HesaplaIc" & vbCrLf
    s = s & "    Loop While bekleyenDegisiklik" & vbCrLf
    s = s & "    hesaplaniyor = False" & vbCrLf
    s = s & "    DugmeDurumu True" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Hesap sürerken dizme düðmeleri kapatýlýr, ""Kapat"" düðmesi ""Durdur"" olur" & vbCrLf
    s = s & "Private Sub DugmeDurumu(ByVal acik As Boolean)" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    btnTamam.Enabled = acik" & vbCrLf
    s = s & "    btnUygula.Enabled = acik" & vbCrLf
    s = s & "    btnOnizle.Enabled = acik" & vbCrLf
    s = s & "    If acik Then" & vbCrLf
    s = s & "        btnIptal.Caption = ""Kapat""" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        btnIptal.Caption = ""Durdur""" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub HesaplaIc()" & vbCrLf
    s = s & "    Dim doc As Object, sr As Object, eskiBirim As Long, birimDegisti As Boolean" & vbCrLf
    s = s & "    Dim m As Long, n As Long, i As Long, c As Long, k As Long, adet As Long" & vbCrLf
    s = s & "    Dim bx As Double, byy As Double, bw As Double, bh As Double" & vbCrLf
    s = s & "    Dim w0() As Double, h0() As Double, aw() As Double, ah() As Double" & vbCrLf
    s = s & "    Dim matW As Double, matH As Double, usW As Double, usH As Double" & vbCrLf
    s = s & "    Dim allowRot As Boolean, kalite As Long, okundu As Boolean" & vbCrLf
    s = s & "    Dim sh As Shape" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    hesapOK = False" & vbCrLf
    s = s & "    rSheets = 0" & vbCrLf
    s = s & "    nItem = 0" & vbCrLf
    s = s & "    sonucSekil = False" & vbCrLf
    s = s & "    sekilVar = False" & vbCrLf
    s = s & "    sekilNot = """"" & vbCrLf
    s = s & "    On Error GoTo Hata" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    adim = ""belge""" & vbCrLf
    s = s & "    Set doc = AktifBelge()" & vbCrLf
    s = s & "    If doc Is Nothing Then" & vbCrLf
    s = s & "        hesapMesaj = ""Açýk bir CorelDRAW belgesi yok.""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    adim = ""seçim""" & vbCrLf
    s = s & "    Set sr = SecimAl(doc)" & vbCrLf
    s = s & "    m = SecimDiziyeAl(sr)" & vbCrLf
    s = s & "    If m = 0 Then" & vbCrLf
    s = s & "        hesapMesaj = ""Baþlamak için dizilecek nesneleri CorelDRAW'da seçin"" & vbCrLf & _" & vbCrLf
    s = s & "                     ""ve 'Yenile' düðmesine basýn."" & vbCrLf & vbCrLf & _" & vbCrLf
    s = s & "                     ""Bu pencere açýkken de seçim yapabilirsiniz.""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' --- Parametreler (mm)" & vbCrLf
    s = s & "    adim = ""ayarlar""" & vbCrLf
    s = s & "    If chkSayfa.Value Then" & vbCrLf
    s = s & "        If Not SayfaBoyutu(matW, matH) Then hesapMesaj = ""Sayfa boyutu okunamadý."": Exit Sub" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        matW = SayiOku(txtGen.Text) * birimCarpan" & vbCrLf
    s = s & "        matH = SayiOku(txtYuk.Text) * birimCarpan" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    pKenar = SayiOku(txtKenar.Text) * birimCarpan" & vbCrLf
    s = s & "    pGap = SayiOku(txtBosluk.Text) * birimCarpan" & vbCrLf
    s = s & "    adet = CLng(SayiOku(txtAdet.Text))" & vbCrLf
    s = s & "    allowRot = (cmbDondur.ListIndex = 1)" & vbCrLf
    s = s & "    kalite = cmbKalite.ListIndex" & vbCrLf
    s = s & "    pBasla = cmbBasla.ListIndex" & vbCrLf
    s = s & "    pKontur = CBool(chkKontur.Value)" & vbCrLf
    s = s & "    pRulo = CBool(chkRulo.Value)" & vbCrLf
    s = s & "    pTur = cmbTur.ListIndex" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If matW <= 0 Or matH <= 0 Then hesapMesaj = ""Malzeme geniþliði ve boyu 0'dan büyük olmalý."": Exit Sub" & vbCrLf
    s = s & "    If pKenar < 0 Or pGap < 0 Then hesapMesaj = ""Boþluk ve kenar payý negatif olamaz."": Exit Sub" & vbCrLf
    s = s & "    If adet < 1 Then hesapMesaj = ""Adet en az 1 olmalý."": Exit Sub" & vbCrLf
    s = s & "    usW = matW - 2 * pKenar" & vbCrLf
    s = s & "    usH = matH - 2 * pKenar" & vbCrLf
    s = s & "    If usW <= 0 Or usH <= 0 Then hesapMesaj = ""Kenar payý malzemeye göre çok büyük."": Exit Sub" & vbCrLf
    s = s & "    If m * adet > 5000 Then hesapMesaj = ""En fazla 5000 nesne dizilebilir (þu an "" & m * adet & "")."": Exit Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' --- Nesne ölçüleri" & vbCrLf
    s = s & "    ReDim w0(1 To m): ReDim h0(1 To m)" & vbCrLf
    s = s & "    eskiBirim = doc.Unit" & vbCrLf
    s = s & "    doc.Unit = cdrMillimeter" & vbCrLf
    s = s & "    birimDegisti = True" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        adim = ""nesne ölçüleri "" & i & ""/"" & m" & vbCrLf
    s = s & "        Set sh = secS(i)" & vbCrLf
    s = s & "        sh.GetBoundingBox bx, byy, bw, bh, pKontur" & vbCrLf
    s = s & "        w0(i) = bw: h0(i) = bh" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    doc.Unit = eskiBirim" & vbCrLf
    s = s & "    birimDegisti = False" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    adim = ""ayarlar""" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        If Not ((w0(i) <= usW + EPS And h0(i) <= usH + EPS) Or _" & vbCrLf
    s = s & "                (allowRot And h0(i) <= usW + EPS And w0(i) <= usH + EPS)) Then" & vbCrLf
    s = s & "            hesapMesaj = ""Bir nesne malzemeye sýðmýyor:"" & vbCrLf & _" & vbCrLf
    s = s & "                         OlcuYazi(w0(i)) & "" x "" & OlcuYazi(h0(i)) & "" "" & BirimAdi() & vbCrLf & _" & vbCrLf
    s = s & "                         ""Kullanýlabilir alan: "" & OlcuYazi(usW) & "" x "" & OlcuYazi(usH) & "" "" & BirimAdi() & _" & vbCrLf
    s = s & "                         IIf(allowRot, """", vbCrLf & ""(Döndürmeye izin vermeyi deneyin.)"")" & vbCrLf
    s = s & "            Exit Sub" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' --- Parça listesi" & vbCrLf
    s = s & "    adim = ""parça listesi""" & vbCrLf
    s = s & "    n = m * adet" & vbCrLf
    s = s & "    ReDim iSrc(1 To n): ReDim iKop(1 To n): ReDim iW(1 To n): ReDim iH(1 To n)" & vbCrLf
    s = s & "    ReDim iAlan(1 To n)" & vbCrLf
    s = s & "    ReDim aw(1 To n): ReDim ah(1 To n)" & vbCrLf
    s = s & "    k = 0" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        For c = 1 To adet" & vbCrLf
    s = s & "            k = k + 1" & vbCrLf
    s = s & "            iSrc(k) = i: iKop(k) = c" & vbCrLf
    s = s & "            iW(k) = w0(i): iH(k) = h0(i)" & vbCrLf
    s = s & "            aw(k) = w0(i) + pGap: ah(k) = h0(i) + pGap" & vbCrLf
    s = s & "            iAlan(k) = w0(i) * h0(i)" & vbCrLf
    s = s & "        Next c" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    nItem = n" & vbCrLf
    s = s & "    pMatW = matW: pMatH = matH" & vbCrLf
    s = s & "    pSW = usW + pGap: pSH = usH + pGap" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    adim = ""yerleþim hesabý""" & vbCrLf
    s = s & "    lblBilgi.Caption = ""Hesaplanýyor...""" & vbCrLf
    s = s & "    DoEvents" & vbCrLf
    s = s & "    If pTur = 1 And kalite > 1 Then" & vbCrLf
    s = s & "        ' Gerçek þekil dizmede asýl arama þekil motorunda yapýlýr; dikdörtgen hesabý kýsa tutulur" & vbCrLf
    s = s & "        rSheets = EnIyiYerlesim(n, aw, ah, pSW, pSH, allowRot, 1, ARAMA_SAYISI)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        rSheets = EnIyiYerlesim(n, aw, ah, pSW, pSH, allowRot, kalite, ARAMA_SAYISI)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If rSheets <= 0 Then" & vbCrLf
    s = s & "        hesapMesaj = ""Yerleþim bulunamadý.""" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    ReDim rO(1 To n)" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        If rR(k) Then rO(k) = 1" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    SonucOzetle n" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' --- Gerçek þekil dizme (dikdörtgen sonucundan iyiyse onun yerine geçer)" & vbCrLf
    s = s & "    ' Þekiller her durumda okunur: sonuç dikdörtgen dizmeden gelse bile önizleme nesneleri" & vbCrLf
    s = s & "    ' gerçek þekilleriyle gösterir." & vbCrLf
    s = s & "    If pTur = 1 And Not durdur Then" & vbCrLf
    s = s & "        adim = ""þekil okuma""" & vbCrLf
    s = s & "        doc.Unit = cdrMillimeter" & vbCrLf
    s = s & "        birimDegisti = True" & vbCrLf
    s = s & "        okundu = SekilleriOkuGuvenli(m)" & vbCrLf
    s = s & "        doc.Unit = eskiBirim" & vbCrLf
    s = s & "        birimDegisti = False" & vbCrLf
    s = s & "        If okundu And Not durdur Then" & vbCrLf
    s = s & "            sekilVar = True" & vbCrLf
    s = s & "            For k = 1 To n" & vbCrLf
    s = s & "                If srcTamam(iSrc(k)) Then iAlan(k) = srcAlan(iSrc(k))" & vbCrLf
    s = s & "            Next k" & vbCrLf
    s = s & "            If TekSiraYeterli(n, allowRot) Then" & vbCrLf
    s = s & "                sekilNot = ""Nesneler tek sýraya sýðýyor; bundan kýsasý olamayacaðý için düz dizildi.""" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                adim = ""þekil dizme""" & vbCrLf
    s = s & "                If SekilDene(n, m, allowRot, kalite, usW, usH) Then" & vbCrLf
    s = s & "                    sonucSekil = True" & vbCrLf
    s = s & "                    SonucOzetle n" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    hesapOK = True" & vbCrLf
    s = s & "    Exit Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Hata:" & vbCrLf
    s = s & "    hesapMesaj = ""Hesaplama hatasý ("" & adim & ""): "" & Err.Description & "" ["" & Err.Number & ""]""" & vbCrLf
    s = s & "    hesapOK = False" & vbCrLf
    s = s & "    If birimDegisti Then" & vbCrLf
    s = s & "        On Error Resume Next" & vbCrLf
    s = s & "        doc.Unit = eskiBirim" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Rulo iþinde tüm nesneler tek sýraya sýðmýþsa ve boy en uzun nesne kadarsa daha iyisi yoktur" & vbCrLf
    s = s & "Private Function TekSiraYeterli(ByVal n As Long, ByVal allowRot As Boolean) As Boolean" & vbCrLf
    s = s & "    Dim k As Long, d As Double, enUzun As Double" & vbCrLf
    s = s & "    If Not pRulo Or rSheets <> 1 Then Exit Function" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        If allowRot Then d = Min2(iW(k), iH(k)) Else d = iH(k)" & vbCrLf
    s = s & "        If d > enUzun Then enUzun = d" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    TekSiraYeterli = (ustY(1) - pGap <= enUzun + 0.001)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Þekil okuma bir hata verirse hesap dikdörtgen dizmeyle sürer" & vbCrLf
    s = s & "Private Function SekilleriOkuGuvenli(ByVal m As Long) As Boolean" & vbCrLf
    s = s & "    On Error GoTo Olmadi" & vbCrLf
    s = s & "    SekilleriOku m" & vbCrLf
    s = s & "    SekilleriOkuGuvenli = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Olmadi:" & vbCrLf
    s = s & "    sekilImza = """"" & vbCrLf
    s = s & "    sekilNot = ""Þekiller okunamadý ("" & Err.Description & ""), dikdörtgen dizme kullanýldý.""" & vbCrLf
    s = s & "    SekilleriOkuGuvenli = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Þekil dizme bir hata verirse dikdörtgen sonucu geçerli kalýr" & vbCrLf
    s = s & "Private Function SekilDene(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal kalite As Long, _" & vbCrLf
    s = s & "                           ByVal usW As Double, ByVal usH As Double) As Boolean" & vbCrLf
    s = s & "    On Error GoTo Olmadi" & vbCrLf
    s = s & "    SekilDene = SekilYerlesimi(n, m, allowRot, kalite, usW, usH)" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Olmadi:" & vbCrLf
    s = s & "    sekilNot = ""Gerçek þekil dizme çalýþmadý ("" & Err.Description & ""), dikdörtgen dizme kullanýldý.""" & vbCrLf
    s = s & "    SekilDene = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Her plaka için ortalama kaydýrmasýný ve kullanýlan boyu hesaplar" & vbCrLf
    s = s & "Private Sub SonucOzetle(ByVal n As Long)" & vbCrLf
    s = s & "    Dim k As Long, s As Long, w As Double, h As Double, sag As Double, ust As Double" & vbCrLf
    s = s & "    ReDim ortaKay(1 To rSheets)" & vbCrLf
    s = s & "    ReDim ustY(1 To rSheets)" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        If (rO(k) And 1) = 1 Then" & vbCrLf
    s = s & "            w = iH(k): h = iW(k)" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            w = iW(k): h = iH(k)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        s = rS(k)" & vbCrLf
    s = s & "        sag = rX(k) + w + pGap" & vbCrLf
    s = s & "        ust = rY(k) + h + pGap" & vbCrLf
    s = s & "        If sag > ortaKay(s) Then ortaKay(s) = sag" & vbCrLf
    s = s & "        If ust > ustY(s) Then ustY(s) = ust" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    For s = 1 To rSheets" & vbCrLf
    s = s & "        ortaKay(s) = (pSW - ortaKay(s)) / 2" & vbCrLf
    s = s & "        If ortaKay(s) < 0 Then ortaKay(s) = 0" & vbCrLf
    s = s & "    Next s" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  ÖNÝZLEME ÇÝZÝMÝ" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Sub Ciz()" & vbCrLf
    s = s & "    Dim k As Long, adet As Long, dolu As Double, hs As Double, cizildi As Boolean" & vbCrLf
    s = s & "    Dim lb As MSForms.Label" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    frOn.Controls.Clear" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If Not hesapOK Then" & vbCrLf
    s = s & "        Set lb = frOn.Controls.Add(""Forms.Label.1"")" & vbCrLf
    s = s & "        With lb" & vbCrLf
    s = s & "            .Left = 30: .Top = 150: .Width = frOn.InsideWidth - 60: .Height = 110" & vbCrLf
    s = s & "            .Caption = hesapMesaj" & vbCrLf
    s = s & "            .TextAlign = fmTextAlignCenter" & vbCrLf
    s = s & "            .BackStyle = fmBackStyleTransparent" & vbCrLf
    s = s & "            .Font.Name = FONT_INCE" & vbCrLf
    s = s & "            .Font.Size = 10.5" & vbCrLf
    s = s & "            .ForeColor = RGB(110, 110, 110)" & vbCrLf
    s = s & "        End With" & vbCrLf
    s = s & "        lblPlaka.Caption = """"" & vbCrLf
    s = s & "        lblBilgi.Caption = """"" & vbCrLf
    s = s & "        For k = 1 To 4: kutuDeger(k).Caption = ""—"": Next k" & vbCrLf
    s = s & "        btnOnceki.Enabled = False" & vbCrLf
    s = s & "        btnSonraki.Enabled = False" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If gosterPlaka < 1 Then gosterPlaka = 1" & vbCrLf
    s = s & "    If gosterPlaka > rSheets Then gosterPlaka = rSheets" & vbCrLf
    s = s & "    hs = PlakaBoyu(gosterPlaka)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Þekiller okunduysa nesneler gerçek þekilleriyle (resim olarak), okunmadýysa kutularla çizilir" & vbCrLf
    s = s & "    If sekilVar Then cizildi = CizResim(hs)" & vbCrLf
    s = s & "    If Not cizildi Then CizKutular hs" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For k = 1 To nItem" & vbCrLf
    s = s & "        If rS(k) = gosterPlaka Then" & vbCrLf
    s = s & "            adet = adet + 1" & vbCrLf
    s = s & "            dolu = dolu + iAlan(k)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    lblPlaka.Caption = ""Plaka "" & gosterPlaka & "" / "" & rSheets" & vbCrLf
    s = s & "    btnOnceki.Enabled = (gosterPlaka > 1)" & vbCrLf
    s = s & "    btnSonraki.Enabled = (gosterPlaka < rSheets)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    kutuDeger(1).Caption = BoyYazi(hs) & "" "" & BirimAdi()" & vbCrLf
    s = s & "    kutuDeger(2).Caption = ""%"" & Format(100 * dolu / (pMatW * hs), ""0.0"")" & vbCrLf
    s = s & "    kutuDeger(3).Caption = ""%"" & Format(100 - 100 * dolu / (pMatW * hs), ""0.0"")" & vbCrLf
    s = s & "    kutuDeger(4).Caption = nItem & "" / "" & rSheets" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If sekilNot <> """" Then" & vbCrLf
    s = s & "        lblBilgi.Caption = ""Bu plakada "" & adet & "" nesne var.  "" & sekilNot" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        lblBilgi.Caption = ""Bu plakada "" & adet & "" nesne var.  Malzeme: "" & OlcuYazi(pMatW) & "" "" & BirimAdi() & _" & vbCrLf
    s = s & "                           IIf(pRulo, "" en, boyu en fazla "" & OlcuYazi(pMatH) & "" "" & BirimAdi() & ""."", _" & vbCrLf
    s = s & "                                      "" x "" & OlcuYazi(pMatH) & "" "" & BirimAdi() & "" plaka."")" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    lblBilgi.Caption = lblBilgi.Caption & ""  Nesne arasý boþluk: "" & OlcuYazi(pGap) & "" "" & BirimAdi() & "".""" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Gösterilen plakayý ve nesnelerin kutularýný etiketlerle çizer" & vbCrLf
    s = s & "Private Sub CizKutular(ByVal hs As Double)" & vbCrLf
    s = s & "    Dim PW As Double, PH As Double, sc As Double, sx As Double, sy As Double" & vbCrLf
    s = s & "    Dim k As Long, c As Long" & vbCrLf
    s = s & "    Dim x As Double, y As Double, w As Double, h As Double" & vbCrLf
    s = s & "    Dim lb As MSForms.Label" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    PW = frOn.InsideWidth" & vbCrLf
    s = s & "    PH = frOn.InsideHeight" & vbCrLf
    s = s & "    sc = Min2((PW - 30) / pMatW, (PH - 30) / hs)" & vbCrLf
    s = s & "    sx = (PW - pMatW * sc) / 2" & vbCrLf
    s = s & "    sy = (PH - hs * sc) / 2" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Gölge" & vbCrLf
    s = s & "    Set lb = frOn.Controls.Add(""Forms.Label.1"")" & vbCrLf
    s = s & "    With lb" & vbCrLf
    s = s & "        .Left = sx + 3: .Top = sy + 3: .Width = Max2(pMatW * sc, 2): .Height = Max2(hs * sc, 2)" & vbCrLf
    s = s & "        .BackColor = RGB(212, 215, 219)" & vbCrLf
    s = s & "    End With" & vbCrLf
    s = s & "    ' Plaka" & vbCrLf
    s = s & "    Set lb = frOn.Controls.Add(""Forms.Label.1"")" & vbCrLf
    s = s & "    With lb" & vbCrLf
    s = s & "        .Left = sx: .Top = sy: .Width = Max2(pMatW * sc, 2): .Height = Max2(hs * sc, 2)" & vbCrLf
    s = s & "        .BackColor = RGB(255, 255, 255)" & vbCrLf
    s = s & "        .BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "        .BorderColor = RGB(220, 40, 40)" & vbCrLf
    s = s & "    End With" & vbCrLf
    s = s & "    ' Kenar payý" & vbCrLf
    s = s & "    If pKenar > 0 Then" & vbCrLf
    s = s & "        Set lb = frOn.Controls.Add(""Forms.Label.1"")" & vbCrLf
    s = s & "        With lb" & vbCrLf
    s = s & "            .Left = sx + pKenar * sc: .Top = sy + pKenar * sc" & vbCrLf
    s = s & "            .Width = Max2((pMatW - 2 * pKenar) * sc, 1): .Height = Max2((hs - 2 * pKenar) * sc, 1)" & vbCrLf
    s = s & "            .BackStyle = fmBackStyleTransparent" & vbCrLf
    s = s & "            .BorderStyle = fmBorderStyleSingle" & vbCrLf
    K_frmDizme_2 = s
End Function

Private Function K_frmDizme_3() As String
    Dim s As String
    s = s & "            .BorderColor = RGB(215, 215, 215)" & vbCrLf
    s = s & "        End With" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Nesneler" & vbCrLf
    s = s & "    For k = 1 To nItem" & vbCrLf
    s = s & "        If rS(k) = gosterPlaka And c < MAKS_ONIZLEME Then" & vbCrLf
    s = s & "            c = c + 1" & vbCrLf
    s = s & "            Konum k, x, y, w, h" & vbCrLf
    s = s & "            Set lb = frOn.Controls.Add(""Forms.Label.1"")" & vbCrLf
    s = s & "            With lb" & vbCrLf
    s = s & "                .Left = sx + (pKenar + x) * sc" & vbCrLf
    s = s & "                .Top = sy + (hs - pKenar - y - h) * sc" & vbCrLf
    s = s & "                .Width = Max2(w * sc, 1)" & vbCrLf
    s = s & "                .Height = Max2(h * sc, 1)" & vbCrLf
    s = s & "                .BorderStyle = fmBorderStyleSingle" & vbCrLf
    s = s & "                If rO(k) <> 0 Then" & vbCrLf
    s = s & "                    .BackColor = RGB(214, 232, 160)" & vbCrLf
    s = s & "                    .BorderColor = RGB(120, 150, 30)" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    .BackColor = RGB(178, 226, 220)" & vbCrLf
    s = s & "                    .BorderColor = RGB(20, 150, 135)" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                .ControlTipText = ""Nesne "" & iSrc(k) & IIf(iKop(k) > 1, "" (kopya "" & iKop(k) & "")"", """") & "": "" & _" & vbCrLf
    s = s & "                                  OlcuYazi(iW(k)) & "" x "" & OlcuYazi(iH(k)) & "" "" & BirimAdi() & _" & vbCrLf
    s = s & "                                  IIf(rO(k) <> 0, ""  - "" & (90 * rO(k)) & ""° döndürüldü"", """")" & vbCrLf
    s = s & "            End With" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' s. plakanýn boyu (mm): rulo modunda kullanýlan boy, deðilse girilen boy" & vbCrLf
    s = s & "Private Function PlakaBoyu(ByVal s As Long) As Double" & vbCrLf
    s = s & "    PlakaBoyu = pMatH" & vbCrLf
    s = s & "    If pRulo Then" & vbCrLf
    s = s & "        If s >= 1 And s <= rSheets Then" & vbCrLf
    s = s & "            PlakaBoyu = Min2(pMatH, ustY(s) - pGap + 2 * pKenar)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' s. plakada baþlangýç noktasýna göre aynalamada kullanýlan yükseklik (mm)" & vbCrLf
    s = s & "Private Function EtkinSH(ByVal s As Long) As Double" & vbCrLf
    s = s & "    EtkinSH = pSH" & vbCrLf
    s = s & "    If pRulo Then EtkinSH = ustY(s)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' k. parçanýn plaka içi konumu (kenar payý hariç) ve döndürülmüþ kutu ölçüsü (mm)" & vbCrLf
    s = s & "Private Sub Konum(ByVal k As Long, ByRef x As Double, ByRef y As Double, ByRef w As Double, ByRef h As Double)" & vbCrLf
    s = s & "    If (rO(k) And 1) = 1 Then" & vbCrLf
    s = s & "        w = iH(k): h = iW(k)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        w = iW(k): h = iH(k)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    x = rX(k)" & vbCrLf
    s = s & "    y = rY(k)" & vbCrLf
    s = s & "    If sonucSekil Then" & vbCrLf
    s = s & "        ' Gerçek þekil sonucu zaten gerçek konumdadýr; yalnýzca ortalama uygulanýr" & vbCrLf
    s = s & "        If pBasla = 1 Then x = x + ortaKay(rS(k))" & vbCrLf
    s = s & "        Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Select Case pBasla" & vbCrLf
    s = s & "        Case 1  ' Zemin - orta" & vbCrLf
    s = s & "            x = x + ortaKay(rS(k))" & vbCrLf
    s = s & "        Case 2  ' Zemin - sað" & vbCrLf
    s = s & "            x = pSW - x - (w + pGap)" & vbCrLf
    s = s & "        Case 3  ' Üst - sol" & vbCrLf
    s = s & "            y = EtkinSH(rS(k)) - y - (h + pGap)" & vbCrLf
    s = s & "        Case 4  ' Üst - sað" & vbCrLf
    s = s & "            x = pSW - x - (w + pGap)" & vbCrLf
    s = s & "            y = EtkinSH(rS(k)) - y - (h + pGap)" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  UYGULA (nesneleri CorelDRAW'da yerleþtirir)" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Function Uygula() As Boolean" & vbCrLf
    s = s & "    Dim doc As Object, sr As Object, eskiBirim As Long, grupAcik As Boolean, msg As String" & vbCrLf
    s = s & "    Dim shp() As Object, sayfalar() As Object, grp() As Object, lyr As Object, frm As Object" & vbCrLf
    s = s & "    Dim k As Long, s As Long, yer As Long, ara As Double" & vbCrLf
    s = s & "    Dim ox As Double, oy As Double, bx As Double, byy As Double, bw As Double, bh As Double" & vbCrLf
    s = s & "    Dim x As Double, y As Double, w As Double, h As Double" & vbCrLf
    s = s & "    Dim dolu() As Double, adetPl() As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If hesaplaniyor Then Exit Function" & vbCrLf
    s = s & "    Hesapla" & vbCrLf
    s = s & "    gosterPlaka = 1" & vbCrLf
    s = s & "    Ciz" & vbCrLf
    s = s & "    If Not hesapOK Then" & vbCrLf
    s = s & "        MsgBox hesapMesaj, vbExclamation, ""Otomatik Dizme""" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set doc = AktifBelge()" & vbCrLf
    s = s & "    If doc Is Nothing Then" & vbCrLf
    s = s & "        MsgBox ""Seçili nesneler okunamadý. Nesneleri tekrar seçip deneyin."", vbExclamation, ""Otomatik Dizme""" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    yer = cmbPlakaYer.ListIndex" & vbCrLf
    s = s & "    ara = SayiOku(txtPlakaAra.Text) * birimCarpan" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    On Error GoTo Hata" & vbCrLf
    s = s & "    adim = ""hazýrlýk""" & vbCrLf
    s = s & "    eskiBirim = doc.Unit" & vbCrLf
    s = s & "    doc.Unit = cdrMillimeter" & vbCrLf
    s = s & "    doc.BeginCommandGroup ""Otomatik Dizme""" & vbCrLf
    s = s & "    grupAcik = True" & vbCrLf
    s = s & "    Application.Optimization = True" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Sayfalar" & vbCrLf
    s = s & "    ReDim sayfalar(1 To rSheets)" & vbCrLf
    s = s & "    Set sayfalar(1) = doc.ActivePage" & vbCrLf
    s = s & "    If chkSayfaBoyut.Value Then sayfalar(1).SetSize pMatW, PlakaBoyu(1)" & vbCrLf
    s = s & "    If yer = 2 Then" & vbCrLf
    s = s & "        For s = 2 To rSheets" & vbCrLf
    s = s & "            Set sayfalar(s) = doc.AddPages(1)" & vbCrLf
    s = s & "            sayfalar(s).SetSize sayfalar(1).SizeWidth, sayfalar(1).SizeHeight" & vbCrLf
    s = s & "        Next s" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Kopyalarý oluþtur (orijinaller henüz yerindeyken)" & vbCrLf
    s = s & "    adim = ""kopyalar""" & vbCrLf
    s = s & "    ReDim shp(1 To nItem)" & vbCrLf
    s = s & "    For k = 1 To nItem" & vbCrLf
    s = s & "        If iKop(k) = 1 And Not CBool(chkKopya.Value) Then" & vbCrLf
    s = s & "            Set shp(k) = secS(iSrc(k))" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            Set shp(k) = secS(iSrc(k)).Duplicate" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Grup listeleri" & vbCrLf
    s = s & "    ReDim grp(1 To rSheets)" & vbCrLf
    s = s & "    For s = 1 To rSheets" & vbCrLf
    s = s & "        Set grp(s) = YeniShapeRange()" & vbCrLf
    s = s & "    Next s" & vbCrLf
    s = s & "    ReDim dolu(1 To rSheets): ReDim adetPl(1 To rSheets)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Þekiller okunduysa döndürme yönü bir nesne üzerinde ölçülür (önizleme ile sonuç ayný olsun)" & vbCrLf
    s = s & "    donusIsaret = 1" & vbCrLf
    s = s & "    If sekilVar Then" & vbCrLf
    s = s & "        adim = ""dönüþ yönü""" & vbCrLf
    s = s & "        donusIsaret = DonusYonuOlc(shp)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Yerleþtir" & vbCrLf
    s = s & "    adim = ""yerleþtirme""" & vbCrLf
    s = s & "    For k = 1 To nItem" & vbCrLf
    s = s & "        s = rS(k)" & vbCrLf
    s = s & "        If yer = 2 And s > 1 Then shp(k).MoveToLayer sayfalar(s).ActiveLayer" & vbCrLf
    s = s & "        If rO(k) <> 0 Then shp(k).Rotate 90 * rO(k) * donusIsaret" & vbCrLf
    s = s & "        shp(k).GetBoundingBox bx, byy, bw, bh, pKontur" & vbCrLf
    s = s & "        PlakaOrijin s, yer, ara, sayfalar, ox, oy" & vbCrLf
    s = s & "        Konum k, x, y, w, h" & vbCrLf
    s = s & "        shp(k).Move (ox + pKenar + x) - bx, (oy + pKenar + y) - byy" & vbCrLf
    s = s & "        GrupEkle grp(s), shp(k)" & vbCrLf
    s = s & "        dolu(s) = dolu(s) + iAlan(k)" & vbCrLf
    s = s & "        adetPl(s) = adetPl(s) + 1" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Çerçeve, etiket, grup" & vbCrLf
    s = s & "    adim = ""çerçeve / etiket""" & vbCrLf
    s = s & "    For s = 1 To rSheets" & vbCrLf
    s = s & "        PlakaOrijin s, yer, ara, sayfalar, ox, oy" & vbCrLf
    s = s & "        If yer = 2 Then" & vbCrLf
    s = s & "            Set lyr = sayfalar(s).ActiveLayer" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            Set lyr = doc.ActiveLayer" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If chkCerceve.Value Then" & vbCrLf
    s = s & "            Set frm = lyr.CreateRectangle2(ox, oy, pMatW, PlakaBoyu(s))" & vbCrLf
    s = s & "            CerceveBicimle frm, s" & vbCrLf
    s = s & "            GrupEkle grp(s), frm" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If chkEtiket.Value Then" & vbCrLf
    s = s & "            EtiketYaz lyr, ox, oy - 8, ""Plaka "" & s & ""/"" & rSheets & ""  •  "" & OlcuYazi(pMatW) & "" x "" & _" & vbCrLf
    s = s & "                      BoyYazi(PlakaBoyu(s)) & "" "" & BirimAdi() & ""  •  "" & adetPl(s) & "" adet  •  Kullaným %"" & _" & vbCrLf
    s = s & "                      Format(100 * dolu(s) / (pMatW * PlakaBoyu(s)), ""0.0""), grp(s)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If chkGrupla.Value Then Grupla grp(s), s" & vbCrLf
    s = s & "    Next s" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Application.Optimization = False" & vbCrLf
    s = s & "    doc.EndCommandGroup" & vbCrLf
    s = s & "    grupAcik = False" & vbCrLf
    s = s & "    doc.Unit = eskiBirim" & vbCrLf
    s = s & "    Application.ActiveWindow.Refresh" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    lblBilgi.Caption = ""Tamamlandý: "" & nItem & "" nesne "" & rSheets & "" plakaya dizildi. "" & _" & vbCrLf
    s = s & "                       ""Beðenmezseniz CorelDRAW'da Ctrl+Z ile tek adýmda geri alabilirsiniz.""" & vbCrLf
    s = s & "    Uygula = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Hata:" & vbCrLf
    s = s & "    msg = Err.Description & "" ["" & Err.Number & ""]""" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Application.Optimization = False" & vbCrLf
    s = s & "    If grupAcik Then doc.EndCommandGroup" & vbCrLf
    s = s & "    doc.Unit = eskiBirim" & vbCrLf
    s = s & "    Application.ActiveWindow.Refresh" & vbCrLf
    s = s & "    MsgBox ""Dizme sýrasýnda hata oluþtu ("" & adim & ""):"" & vbCrLf & msg & vbCrLf & vbCrLf & _" & vbCrLf
    s = s & "           ""Yapýlan deðiþiklikleri Ctrl+Z ile geri alabilirsiniz."", vbExclamation, ""Otomatik Dizme""" & vbCrLf
    s = s & "    Uygula = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Etkin belge (yoksa Nothing)" & vbCrLf
    s = s & "Private Function AktifBelge() As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    If Application.Documents.Count = 0 Then Exit Function" & vbCrLf
    s = s & "    Set AktifBelge = Application.ActiveDocument" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Belgedeki seçili nesneler (ShapeRange). Okunamazsa Nothing." & vbCrLf
    s = s & "Private Function SecimAl(doc As Object) As Object" & vbCrLf
    s = s & "    Dim sr As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    If doc Is Nothing Then Exit Function" & vbCrLf
    s = s & "    Set sr = doc.SelectionRange" & vbCrLf
    s = s & "    If sr Is Nothing Then Set sr = Application.ActiveSelectionRange" & vbCrLf
    s = s & "    If sr Is Nothing Then Set sr = doc.Selection.Shapes.All" & vbCrLf
    s = s & "    Set SecimAl = sr" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Seçimdeki nesneleri secS dizisine alýr, sayýsýný döndürür" & vbCrLf
    s = s & "Private Function SecimDiziyeAl(sr As Object) As Long" & vbCrLf
    s = s & "    Dim o As Object, m As Long" & vbCrLf
    s = s & "    Erase secS" & vbCrLf
    s = s & "    If sr Is Nothing Then Exit Function" & vbCrLf
    s = s & "    For Each o In sr" & vbCrLf
    s = s & "        If Not KendiCizimimiz(o) Then" & vbCrLf
    s = s & "            m = m + 1" & vbCrLf
    s = s & "            ReDim Preserve secS(1 To m)" & vbCrLf
    s = s & "            Set secS(m) = o" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next o" & vbCrLf
    s = s & "    SecimDiziyeAl = m" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Programýn önceki dizmede çizdiði plaka çerçevesi ve bilgi yazýsý mý?" & vbCrLf
    s = s & "Private Function KendiCizimimiz(ByVal o As Object) As Boolean" & vbCrLf
    s = s & "    Dim ad As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    ad = o.Name" & vbCrLf
    s = s & "    If ad = ""Plaka bilgisi"" Then" & vbCrLf
    s = s & "        KendiCizimimiz = True" & vbCrLf
    s = s & "    ElseIf VBA.Left$(ad, 6) = ""Plaka "" Then" & vbCrLf
    s = s & "        If IsNumeric(VBA.Mid$(ad, 7)) Then KendiCizimimiz = True" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Plakanýn sol-alt köþesi (mm). Plakalar sayfanýn sol üstünden baþlar." & vbCrLf
    s = s & "Private Sub PlakaOrijin(ByVal s As Long, ByVal yer As Long, ByVal ara As Double, sayfalar() As Object, _" & vbCrLf
    s = s & "                        ByRef ox As Double, ByRef oy As Double)" & vbCrLf
    s = s & "    Dim pr As Object" & vbCrLf
    s = s & "    If yer = 2 Then" & vbCrLf
    s = s & "        Set pr = sayfalar(s).BoundingBox" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        Set pr = sayfalar(1).BoundingBox" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Dim j As Long" & vbCrLf
    s = s & "    ox = pr.x" & vbCrLf
    s = s & "    oy = pr.y + pr.Height - PlakaBoyu(s)" & vbCrLf
    s = s & "    Select Case yer" & vbCrLf
    s = s & "        Case 0: ox = ox + (s - 1) * (pMatW + ara)" & vbCrLf
    s = s & "        Case 1" & vbCrLf
    s = s & "            For j = 1 To s - 1" & vbCrLf
    s = s & "                oy = oy - PlakaBoyu(j) - ara" & vbCrLf
    s = s & "            Next j" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub CerceveBicimle(frm As Object, ByVal s As Long)" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    frm.Fill.ApplyNoFill" & vbCrLf
    s = s & "    frm.Outline.Width = 0.25" & vbCrLf
    s = s & "    frm.Outline.Color.RGBAssign 255, 0, 0" & vbCrLf
    s = s & "    frm.Name = ""Plaka "" & s" & vbCrLf
    s = s & "    frm.OrderToBack" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub EtiketYaz(lyr As Object, ByVal x As Double, ByVal y As Double, ByVal yazi As String, grp As Object)" & vbCrLf
    s = s & "    Dim t As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set t = lyr.CreateArtisticText(x, y, yazi)" & vbCrLf
    s = s & "    If t Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    t.Text.Story.Size = 12" & vbCrLf
    s = s & "    t.Fill.UniformColor.RGBAssign 200, 0, 0" & vbCrLf
    s = s & "    t.Name = ""Plaka bilgisi""" & vbCrLf
    s = s & "    GrupEkle grp, t" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function YeniShapeRange() As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set YeniShapeRange = Application.CreateShapeRange" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub GrupEkle(grp As Object, shp As Object)" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    If Not grp Is Nothing Then grp.Add shp" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub Grupla(grp As Object, ByVal s As Long)" & vbCrLf
    s = s & "    Dim g As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    If grp Is Nothing Then Exit Sub" & vbCrLf
    s = s & "    If grp.Count > 1 Then" & vbCrLf
    s = s & "        Set g = grp.Group" & vbCrLf
    s = s & "        g.Name = ""Plaka "" & s & "" grubu""" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  DÝZME MOTORU (MaxRects, birden çok kural ve sýralama denenir)" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "Private Function EnIyiYerlesim(ByVal n As Long, aw() As Double, ah() As Double, ByVal SW As Double, ByVal SH As Double, _" & vbCrLf
    s = s & "                               ByVal allowRot As Boolean, ByVal kalite As Long, ByVal arama As Long) As Long" & vbCrLf
    s = s & "    Dim ord() As Long, key() As Double, i As Long, rule As Long, d As Long, s As Long" & vbCrLf
    s = s & "    Dim pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, ext As Double" & vbCrLf
    s = s & "    Dim bestS As Long, bestExt As Double, t0 As Single, rastgele As Single" & vbCrLf
    s = s & "    Dim altSinir As Double, oncekiS As Long, oncekiExt As Double, iyilesmeyen As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim key(1 To n)" & vbCrLf
    s = s & "    bestS = 0" & vbCrLf
    s = s & "    t0 = Timer" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Alt sýnýr: rulo iþinde boy en uzun nesneden kýsa olamaz." & vbCrLf
    s = s & "    ' Sonuç tek sýraya sýðdýysa daha iyisi olmadýðý için arama hemen biter." & vbCrLf
    s = s & "    For i = 1 To n" & vbCrLf
    s = s & "        If allowRot Then ext = Min2(aw(i), ah(i)) Else ext = ah(i)" & vbCrLf
    s = s & "        If ext > altSinir Then altSinir = ext" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 1) Genel en iyi seçim (her adýmda tüm parçalar arasýndan en uygunu)" & vbCrLf
    s = s & "    For i = 1 To n" & vbCrLf
    s = s & "        key(i) = Max2(aw(i), ah(i)) * 10000000000# + aw(i) * ah(i)" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    ord = SiraOlustur(key, n)" & vbCrLf
    s = s & "    For rule = 0 To 4" & vbCrLf
    s = s & "        s = PackGlobal(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)" & vbCrLf
    s = s & "        EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt" & vbCrLf
    s = s & "    Next rule" & vbCrLf
    s = s & "    If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then" & vbCrLf
    s = s & "        EnIyiYerlesim = bestS" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 2) Farklý sýralamalarla sýralý yerleþtirme" & vbCrLf
    s = s & "    If kalite >= 1 Then" & vbCrLf
    s = s & "        For d = 1 To 5" & vbCrLf
    s = s & "            For i = 1 To n" & vbCrLf
    s = s & "                Select Case d" & vbCrLf
    s = s & "                    Case 1: key(i) = aw(i) * ah(i)" & vbCrLf
    s = s & "                    Case 2: key(i) = Max2(aw(i), ah(i))" & vbCrLf
    s = s & "                    Case 3: key(i) = aw(i)" & vbCrLf
    s = s & "                    Case 4: key(i) = ah(i)" & vbCrLf
    s = s & "                    Case Else: key(i) = aw(i) + ah(i)" & vbCrLf
    s = s & "                End Select" & vbCrLf
    s = s & "            Next i" & vbCrLf
    s = s & "            ord = SiraOlustur(key, n)" & vbCrLf
    s = s & "            For rule = 0 To 4" & vbCrLf
    s = s & "                s = PackSeq(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)" & vbCrLf
    s = s & "                EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt" & vbCrLf
    s = s & "            Next rule" & vbCrLf
    s = s & "            lblBilgi.Caption = ""Hesaplanýyor... "" & d & "" / 5""" & vbCrLf
    s = s & "            DoEvents" & vbCrLf
    s = s & "            If durdur Then Exit For" & vbCrLf
    s = s & "            If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then Exit For" & vbCrLf
    s = s & "        Next d" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then" & vbCrLf
    s = s & "        EnIyiYerlesim = bestS" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 3) Karýþýk sýralamalarla ek arama" & vbCrLf
    s = s & "    If kalite >= 2 Then" & vbCrLf
    s = s & "        rastgele = Rnd(-1)" & vbCrLf
    s = s & "        Randomize 7" & vbCrLf
    s = s & "        For d = 1 To arama" & vbCrLf
    s = s & "            For i = 1 To n" & vbCrLf
    s = s & "                key(i) = aw(i) * ah(i) * (0.6 + 0.8 * Rnd)" & vbCrLf
    s = s & "            Next i" & vbCrLf
    s = s & "            ord = SiraOlustur(key, n)" & vbCrLf
    s = s & "            oncekiS = bestS: oncekiExt = bestExt" & vbCrLf
    s = s & "            For rule = 0 To 4" & vbCrLf
    s = s & "                s = PackSeq(rule, n, aw, ah, ord, SW, SH, allowRot, pS, pX, pY, pR, ext)" & vbCrLf
    s = s & "                EnIyiyiTut s, ext, pS, pX, pY, pR, bestS, bestExt" & vbCrLf
    s = s & "            Next rule" & vbCrLf
    s = s & "            lblBilgi.Caption = ""En az fire aranýyor... "" & d & "" / "" & arama" & vbCrLf
    s = s & "            DoEvents" & vbCrLf
    s = s & "            ' On denemedir iyileþme yoksa ya da süre dolduysa aramayý býrak" & vbCrLf
    s = s & "            If bestS = oncekiS And bestExt >= oncekiExt - EPS Then" & vbCrLf
    s = s & "                iyilesmeyen = iyilesmeyen + 1" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                iyilesmeyen = 0" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            If iyilesmeyen >= 10 Then Exit For" & vbCrLf
    s = s & "            If pRulo And bestS = 1 And bestExt <= altSinir + EPS Then Exit For" & vbCrLf
    s = s & "            If durdur Or Abs(Timer - t0) > 12 Then Exit For" & vbCrLf
    s = s & "        Next d" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    EnIyiYerlesim = bestS" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub EnIyiyiTut(ByVal s As Long, ByVal ext As Double, pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, _" & vbCrLf
    s = s & "                       ByRef bestS As Long, ByRef bestExt As Double)" & vbCrLf
    s = s & "    If s <= 0 Then Exit Sub" & vbCrLf
    s = s & "    If bestS = 0 Or s < bestS Or (s = bestS And ext < bestExt - EPS) Then" & vbCrLf
    s = s & "        bestS = s" & vbCrLf
    s = s & "        bestExt = ext" & vbCrLf
    s = s & "        rS = pS: rX = pX: rY = pY: rR = pR" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Anahtara göre büyükten küçüðe sýra (kararlý ekleme sýralamasý)" & vbCrLf
    s = s & "Private Function SiraOlustur(key() As Double, ByVal n As Long) As Long()" & vbCrLf
    s = s & "    Dim o() As Long, i As Long, j As Long, t As Long" & vbCrLf
    s = s & "    ReDim o(1 To n)" & vbCrLf
    s = s & "    For i = 1 To n: o(i) = i: Next i" & vbCrLf
    s = s & "    For i = 2 To n" & vbCrLf
    s = s & "        t = o(i)" & vbCrLf
    s = s & "        j = i - 1" & vbCrLf
    s = s & "        Do While j >= 1" & vbCrLf
    s = s & "            If key(t) > key(o(j)) + EPS Then" & vbCrLf
    s = s & "                o(j + 1) = o(j)" & vbCrLf
    s = s & "                j = j - 1" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                Exit Do" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        o(j + 1) = t" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    SiraOlustur = o" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function PackGlobal(ByVal rule As Long, ByVal n As Long, aw() As Double, ah() As Double, ord() As Long, _" & vbCrLf
    s = s & "                            ByVal SW As Double, ByVal SH As Double, ByVal allowRot As Boolean, _" & vbCrLf
    s = s & "                            pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, ByRef ext As Double) As Long" & vbCrLf
    s = s & "    Dim placed() As Boolean, kalan As Long, plaka As Long, plakadaki As Long" & vbCrLf
    s = s & "    Dim k As Long, i As Long, bi As Long, lw As Double, lh As Double" & vbCrLf
    s = s & "    Dim x As Double, y As Double, rt As Boolean, s1 As Double, s2 As Double" & vbCrLf
    s = s & "    Dim gx As Double, gy As Double, gr As Boolean, g1 As Double, g2 As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim placed(1 To n): ReDim pS(1 To n): ReDim pX(1 To n): ReDim pY(1 To n): ReDim pR(1 To n)" & vbCrLf
    s = s & "    kalan = n: plaka = 1: plakadaki = 0" & vbCrLf
    s = s & "    FreeInit SW, SH" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Do While kalan > 0" & vbCrLf
    s = s & "        bi = 0: g1 = 1E+300: g2 = 1E+300" & vbCrLf
    s = s & "        lw = -1: lh = -1" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            i = ord(k)" & vbCrLf
    s = s & "            If Not placed(i) Then" & vbCrLf
    s = s & "                If Not (Abs(aw(i) - lw) < EPS And Abs(ah(i) - lh) < EPS) Then" & vbCrLf
    s = s & "                    lw = aw(i): lh = ah(i)" & vbCrLf
    s = s & "                    If EnIyiYer(rule, aw(i), ah(i), allowRot, x, y, rt, s1, s2) Then" & vbCrLf
    s = s & "                        If s1 < g1 - EPS Or (Abs(s1 - g1) <= EPS And s2 < g2 - EPS) Then" & vbCrLf
    s = s & "                            bi = i: g1 = s1: g2 = s2: gx = x: gy = y: gr = rt" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "        If bi = 0 Then" & vbCrLf
    s = s & "            If plakadaki = 0 Then PackGlobal = -1: Exit Function" & vbCrLf
    s = s & "            plaka = plaka + 1" & vbCrLf
    s = s & "            plakadaki = 0" & vbCrLf
    s = s & "            FreeInit SW, SH" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            Yerlestir bi, plaka, gx, gy, gr, aw, ah, placed, pS, pX, pY, pR" & vbCrLf
    s = s & "            kalan = kalan - 1" & vbCrLf
    s = s & "            plakadaki = plakadaki + 1" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ext = SonPlakaAlani(n, plaka, aw, ah, pS, pX, pY, pR)" & vbCrLf
    s = s & "    PackGlobal = plaka" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function PackSeq(ByVal rule As Long, ByVal n As Long, aw() As Double, ah() As Double, ord() As Long, _" & vbCrLf
    s = s & "                         ByVal SW As Double, ByVal SH As Double, ByVal allowRot As Boolean, _" & vbCrLf
    s = s & "                         pS() As Long, pX() As Double, pY() As Double, pR() As Boolean, ByRef ext As Double) As Long" & vbCrLf
    s = s & "    Dim placed() As Boolean, kalan As Long, plaka As Long, plakadaki As Long" & vbCrLf
    s = s & "    Dim k As Long, i As Long, x As Double, y As Double, rt As Boolean, s1 As Double, s2 As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim placed(1 To n): ReDim pS(1 To n): ReDim pX(1 To n): ReDim pY(1 To n): ReDim pR(1 To n)" & vbCrLf
    s = s & "    kalan = n: plaka = 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Do While kalan > 0" & vbCrLf
    s = s & "        plaka = plaka + 1" & vbCrLf
    s = s & "        plakadaki = 0" & vbCrLf
    s = s & "        FreeInit SW, SH" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            i = ord(k)" & vbCrLf
    s = s & "            If Not placed(i) Then" & vbCrLf
    s = s & "                If EnIyiYer(rule, aw(i), ah(i), allowRot, x, y, rt, s1, s2) Then" & vbCrLf
    s = s & "                    Yerlestir i, plaka, x, y, rt, aw, ah, placed, pS, pX, pY, pR" & vbCrLf
    s = s & "                    kalan = kalan - 1" & vbCrLf
    s = s & "                    plakadaki = plakadaki + 1" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "        If plakadaki = 0 Then PackSeq = -1: Exit Function" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ext = SonPlakaAlani(n, plaka, aw, ah, pS, pX, pY, pR)" & vbCrLf
    s = s & "    PackSeq = plaka" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub Yerlestir(ByVal i As Long, ByVal plaka As Long, ByVal x As Double, ByVal y As Double, ByVal rt As Boolean, _" & vbCrLf
    s = s & "                      aw() As Double, ah() As Double, placed() As Boolean, _" & vbCrLf
    s = s & "                      pS() As Long, pX() As Double, pY() As Double, pR() As Boolean)" & vbCrLf
    s = s & "    placed(i) = True" & vbCrLf
    s = s & "    pS(i) = plaka: pX(i) = x: pY(i) = y: pR(i) = rt" & vbCrLf
    s = s & "    If rt Then" & vbCrLf
    s = s & "        PlaceRect x, y, ah(i), aw(i)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        PlaceRect x, y, aw(i), ah(i)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bir parça için mevcut boþ alanlar arasýnda en iyi yer" & vbCrLf
    s = s & "Private Function EnIyiYer(ByVal rule As Long, ByVal w0 As Double, ByVal h0 As Double, ByVal allowRot As Boolean, _" & vbCrLf
    s = s & "                          ByRef bxp As Double, ByRef byp As Double, ByRef bRot As Boolean, _" & vbCrLf
    s = s & "                          ByRef b1 As Double, ByRef b2 As Double) As Boolean" & vbCrLf
    s = s & "    Dim o As Long, r As Long, w As Double, h As Double, s1 As Double, s2 As Double" & vbCrLf
    s = s & "    b1 = 1E+300: b2 = 1E+300" & vbCrLf
    s = s & "    For o = 0 To 1" & vbCrLf
    s = s & "        If o = 0 Then" & vbCrLf
    s = s & "            w = w0: h = h0" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            w = h0: h = w0" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If o = 0 Or (allowRot And Abs(w - h) > EPS) Then" & vbCrLf
    s = s & "            For r = 1 To fc" & vbCrLf
    s = s & "                If w <= fw(r) + EPS And h <= fh(r) + EPS Then" & vbCrLf
    s = s & "                    Puan rule, r, w, h, s1, s2" & vbCrLf
    s = s & "                    If s1 < b1 - EPS Or (Abs(s1 - b1) <= EPS And s2 < b2 - EPS) Then" & vbCrLf
    s = s & "                        b1 = s1: b2 = s2" & vbCrLf
    s = s & "                        bxp = fx(r): byp = fy(r): bRot = (o = 1)" & vbCrLf
    s = s & "                        EnIyiYer = True" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next r" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next o" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub Puan(ByVal rule As Long, ByVal r As Long, ByVal w As Double, ByVal h As Double, _" & vbCrLf
    s = s & "                 ByRef s1 As Double, ByRef s2 As Double)" & vbCrLf
    s = s & "    Dim lw As Double, lh As Double" & vbCrLf
    s = s & "    lw = fw(r) - w" & vbCrLf
    s = s & "    lh = fh(r) - h" & vbCrLf
    s = s & "    Select Case rule" & vbCrLf
    s = s & "        Case 0      ' En iyi kýsa kenar uyumu" & vbCrLf
    s = s & "            s1 = Min2(lw, lh): s2 = Max2(lw, lh)" & vbCrLf
    s = s & "        Case 1      ' En iyi uzun kenar uyumu" & vbCrLf
    s = s & "            s1 = Max2(lw, lh): s2 = Min2(lw, lh)" & vbCrLf
    s = s & "        Case 2      ' En iyi alan uyumu" & vbCrLf
    s = s & "            s1 = fw(r) * fh(r) - w * h: s2 = Min2(lw, lh)" & vbCrLf
    s = s & "        Case 3      ' Satýr satýr (alttan)" & vbCrLf
    s = s & "            s1 = fy(r) + h: s2 = fx(r)" & vbCrLf
    s = s & "        Case Else   ' Sütun sütun (soldan)" & vbCrLf
    s = s & "            s1 = fx(r) + w: s2 = fy(r)" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function SonPlakaAlani(ByVal n As Long, ByVal plaka As Long, aw() As Double, ah() As Double, _" & vbCrLf
    s = s & "                               pS() As Long, pX() As Double, pY() As Double, pR() As Boolean) As Double" & vbCrLf
    s = s & "    Dim i As Long, w As Double, h As Double, mx As Double, my As Double" & vbCrLf
    s = s & "    For i = 1 To n" & vbCrLf
    s = s & "        If pS(i) = plaka Then" & vbCrLf
    s = s & "            If pR(i) Then" & vbCrLf
    s = s & "                w = ah(i): h = aw(i)" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                w = aw(i): h = ah(i)" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            If pX(i) + w > mx Then mx = pX(i) + w" & vbCrLf
    s = s & "            If pY(i) + h > my Then my = pY(i) + h" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    If pRulo Then" & vbCrLf
    s = s & "        SonPlakaAlani = my" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        SonPlakaAlani = mx * my" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub FreeInit(ByVal W As Double, ByVal H As Double)" & vbCrLf
    s = s & "    ReDim fx(1 To 1): ReDim fy(1 To 1): ReDim fw(1 To 1): ReDim fh(1 To 1)" & vbCrLf
    s = s & "    fx(1) = 0: fy(1) = 0: fw(1) = W: fh(1) = H" & vbCrLf
    s = s & "    fc = 1" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub TAdd(ByVal x As Double, ByVal y As Double, ByVal w As Double, ByVal h As Double)" & vbCrLf
    s = s & "    If w <= EPS Or h <= EPS Then Exit Sub" & vbCrLf
    s = s & "    tc = tc + 1" & vbCrLf
    s = s & "    tx(tc) = x: ty(tc) = y: tw(tc) = w: th(tc) = h" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function TIn(ByVal i As Long, ByVal j As Long) As Boolean" & vbCrLf
    s = s & "    TIn = (tx(i) >= tx(j) - EPS And ty(i) >= ty(j) - EPS And _" & vbCrLf
    s = s & "           tx(i) + tw(i) <= tx(j) + tw(j) + EPS And ty(i) + th(i) <= ty(j) + th(j) + EPS)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub PlaceRect(ByVal x As Double, ByVal y As Double, ByVal w As Double, ByVal h As Double)" & vbCrLf
    s = s & "    Dim i As Long, j As Long, cnt As Long, keep() As Boolean" & vbCrLf
    s = s & "    Dim ax As Double, ay As Double, aww As Double, ahh As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    tc = 0" & vbCrLf
    s = s & "    ReDim tx(1 To fc * 4 + 4): ReDim ty(1 To fc * 4 + 4)" & vbCrLf
    s = s & "    ReDim tw(1 To fc * 4 + 4): ReDim th(1 To fc * 4 + 4)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For i = 1 To fc" & vbCrLf
    s = s & "        ax = fx(i): ay = fy(i): aww = fw(i): ahh = fh(i)" & vbCrLf
    s = s & "        If x >= ax + aww - EPS Or x + w <= ax + EPS Or y >= ay + ahh - EPS Or y + h <= ay + EPS Then" & vbCrLf
    s = s & "            TAdd ax, ay, aww, ahh" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            If x > ax + EPS Then TAdd ax, ay, x - ax, ahh" & vbCrLf
    s = s & "            If x + w < ax + aww - EPS Then TAdd x + w, ay, ax + aww - x - w, ahh" & vbCrLf
    s = s & "            If y > ay + EPS Then TAdd ax, ay, aww, y - ay" & vbCrLf
    s = s & "            If y + h < ay + ahh - EPS Then TAdd ax, y + h, aww, ay + ahh - y - h" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If tc = 0 Then fc = 0: Exit Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim keep(1 To tc)" & vbCrLf
    s = s & "    For i = 1 To tc: keep(i) = True: Next i" & vbCrLf
    s = s & "    For i = 1 To tc" & vbCrLf
    s = s & "        For j = 1 To tc" & vbCrLf
    s = s & "            If i <> j And keep(j) Then" & vbCrLf
    s = s & "                If TIn(i, j) Then" & vbCrLf
    s = s & "                    If (Not TIn(j, i)) Or j < i Then keep(i) = False: Exit For" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next j" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim fx(1 To tc): ReDim fy(1 To tc): ReDim fw(1 To tc): ReDim fh(1 To tc)" & vbCrLf
    s = s & "    cnt = 0" & vbCrLf
    s = s & "    For i = 1 To tc" & vbCrLf
    s = s & "        If keep(i) Then" & vbCrLf
    s = s & "            cnt = cnt + 1" & vbCrLf
    s = s & "            fx(cnt) = tx(i): fy(cnt) = ty(i): fw(cnt) = tw(i): fh(cnt) = th(i)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    fc = cnt" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function Min2(ByVal a As Double, ByVal b As Double) As Double" & vbCrLf
    s = s & "    If a < b Then Min2 = a Else Min2 = b" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function Max2(ByVal a As Double, ByVal b As Double) As Double" & vbCrLf
    s = s & "    If a > b Then Max2 = a Else Max2 = b" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "'  GERÇEK ÞEKÝL DÝZME" & vbCrLf
    s = s & "'  Nesnelerin dýþ hatlarý okunur, ince bir ýzgaraya iþlenir ve parçalar" & vbCrLf
    K_frmDizme_3 = s
End Function

Private Function K_frmDizme_4() As String
    Dim s As String
    s = s & "'  birbirinin boþluklarýna oturtulur (0 / 90 / 180 / 270 derece)." & vbCrLf
    s = s & "'  Bir nesnenin þekli okunamazsa o nesne kutu (dikdörtgen) sayýlýr." & vbCrLf
    s = s & "'=====================================================================" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Þekilleri okuma ----------" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function Kimlik(ByVal sh As Object) As String" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Kimlik = ""?"" & CStr(Timer) & CStr(Rnd)" & vbCrLf
    s = s & "    Kimlik = CStr(sh.StaticID)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Seçimdeki nesnelerin dýþ hatlarýný okur. Seçim deðiþmediyse eski okuma kullanýlýr." & vbCrLf
    s = s & "' Belge birimi mm iken çaðrýlmalýdýr." & vbCrLf
    s = s & "Private Sub SekilleriOku(ByVal m As Long)" & vbCrLf
    s = s & "    Dim i As Long, imza As String, sh As Shape, t0 As Single" & vbCrLf
    s = s & "    Dim gx As Double, gy As Double, gw As Double, gh As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    imza = CStr(m)" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        Set sh = secS(i)" & vbCrLf
    s = s & "        sh.GetBoundingBox gx, gy, gw, gh, False" & vbCrLf
    s = s & "        imza = imza & ""|"" & Kimlik(sh) & "":"" & Format(gw, ""0.00"") & ""x"" & Format(gh, ""0.00"")" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    If imza = sekilImza Then Exit Sub" & vbCrLf
    s = s & "    sekilImza = """"" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim srcTamam(1 To m + 1): ReDim srcIlk(1 To m + 1): ReDim srcAdet(1 To m + 1)" & vbCrLf
    s = s & "    ReDim srcGW(1 To m + 1): ReDim srcGH(1 To m + 1)" & vbCrLf
    s = s & "    ReDim srcExL(1 To m + 1): ReDim srcExB(1 To m + 1)" & vbCrLf
    s = s & "    ReDim srcOW(1 To m + 1): ReDim srcOH(1 To m + 1): ReDim srcAlan(1 To m + 1)" & vbCrLf
    s = s & "    ReDim ptX(1 To 8192): ReDim ptY(1 To 8192): ReDim ptYeni(1 To 8192): ReDim ptEgri(1 To 8192)" & vbCrLf
    s = s & "    ReDim ptSol(1 To 8192)" & vbCrLf
    s = s & "    ptN = 0" & vbCrLf
    s = s & "    sekilApiYok = False" & vbCrLf
    s = s & "    t0 = Timer" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        Set sh = secS(i)" & vbCrLf
    s = s & "        KaynakOku i, sh, (durdur Or Abs(Timer - t0) > 30)" & vbCrLf
    s = s & "        srcAlan(i) = AlanHesapla(i)" & vbCrLf
    s = s & "        If i Mod 3 = 0 Then" & vbCrLf
    s = s & "            lblBilgi.Caption = ""Þekiller okunuyor...  "" & i & "" / "" & m" & vbCrLf
    s = s & "            DoEvents" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    SiniflariKur m" & vbCrLf
    s = s & "    If Not durdur Then sekilImza = imza" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' i. kaynaðýn kutu ölçülerini ve (kutuYeter deðilse) dýþ hattýný okur" & vbCrLf
    s = s & "Private Sub KaynakOku(ByVal i As Long, ByVal sh As Shape, ByVal kutuYeter As Boolean)" & vbCrLf
    s = s & "    Dim gx As Double, gy As Double, gw As Double, gh As Double" & vbCrLf
    s = s & "    Dim ox As Double, oy As Double, ow As Double, oh As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    sh.GetBoundingBox gx, gy, gw, gh, False" & vbCrLf
    s = s & "    sh.GetBoundingBox ox, oy, ow, oh, True" & vbCrLf
    s = s & "    srcGW(i) = gw: srcGH(i) = gh" & vbCrLf
    s = s & "    srcExL(i) = Max2(gx - ox, 0): srcExB(i) = Max2(gy - oy, 0)" & vbCrLf
    s = s & "    srcOW(i) = Max2(ow, gw): srcOH(i) = Max2(oh, gh)" & vbCrLf
    s = s & "    srcIlk(i) = ptN + 1" & vbCrLf
    s = s & "    srcAdet(i) = 0" & vbCrLf
    s = s & "    srcTamam(i) = False" & vbCrLf
    s = s & "    If kutuYeter Or sekilApiYok Then Exit Sub" & vbCrLf
    s = s & "    If ptN >= SEKIL_NOKTA_SINIR Then Exit Sub" & vbCrLf
    s = s & "    If SekilOku(sh, gx, gy, gw, gh) Then" & vbCrLf
    s = s & "        srcTamam(i) = True" & vbCrLf
    s = s & "        srcAdet(i) = ptN - srcIlk(i) + 1" & vbCrLf
    s = s & "        ZincirYuzleri i" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        ptN = srcIlk(i) - 1" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bir nesnenin dýþ hattýný nokta listesine ekler. Olmazsa False döner." & vbCrLf
    s = s & "Private Function SekilOku(ByVal sh As Object, ByVal gx As Double, ByVal gy As Double, _" & vbCrLf
    s = s & "                          ByVal gw As Double, ByVal gh As Double) As Boolean" & vbCrLf
    s = s & "    Dim ilk As Long, i As Long, tol As Double" & vbCrLf
    s = s & "    Dim enKucukX As Double, enBuyukX As Double, enKucukY As Double, enBuyukY As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ilk = ptN + 1" & vbCrLf
    s = s & "    On Error GoTo Olmadi" & vbCrLf
    s = s & "    If gw <= 0.01 Or gh <= 0.01 Then GoTo Olmadi" & vbCrLf
    s = s & "    okX0 = gx: okY0 = gy" & vbCrLf
    s = s & "    YaprakOku sh, 0" & vbCrLf
    s = s & "    If ptN < ilk + 2 Then GoTo Olmadi" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Doðrulama: noktalar kutunun içinde olmalý ve kutuyu doldurmalý" & vbCrLf
    s = s & "    tol = 0.5 + 0.01 * Max2(gw, gh)" & vbCrLf
    s = s & "    enKucukX = 1E+30: enKucukY = 1E+30: enBuyukX = -1E+30: enBuyukY = -1E+30" & vbCrLf
    s = s & "    For i = ilk To ptN" & vbCrLf
    s = s & "        If ptX(i) < enKucukX Then enKucukX = ptX(i)" & vbCrLf
    s = s & "        If ptX(i) > enBuyukX Then enBuyukX = ptX(i)" & vbCrLf
    s = s & "        If ptY(i) < enKucukY Then enKucukY = ptY(i)" & vbCrLf
    s = s & "        If ptY(i) > enBuyukY Then enBuyukY = ptY(i)" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    If enKucukX < -tol Or enKucukY < -tol Or enBuyukX > gw + tol Or enBuyukY > gh + tol Then GoTo Olmadi" & vbCrLf
    s = s & "    If enKucukX > tol Or enKucukY > tol Or enBuyukX < gw - tol Or enBuyukY < gh - tol Then GoTo Olmadi" & vbCrLf
    s = s & "    SekilOku = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Olmadi:" & vbCrLf
    s = s & "    ptN = ilk - 1" & vbCrLf
    s = s & "    SekilOku = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Gruplarýn içine girer; her yaprak nesnenin eðrisini (olmazsa kutusunu) ekler" & vbCrLf
    s = s & "Private Sub YaprakOku(ByVal sh As Object, ByVal derinlik As Long)" & vbCrLf
    s = s & "    Dim c As Object, cv As Object, alt As Object" & vbCrLf
    s = s & "    If SekilTuru(sh) = cdrGroupShape And derinlik < 10 Then" & vbCrLf
    s = s & "        Set alt = AltSekiller(sh)" & vbCrLf
    s = s & "        If Not alt Is Nothing Then" & vbCrLf
    s = s & "            For Each c In alt" & vbCrLf
    s = s & "                YaprakOku c, derinlik + 1" & vbCrLf
    s = s & "            Next c" & vbCrLf
    s = s & "            Exit Sub" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Set cv = EgriAl(sh)" & vbCrLf
    s = s & "    If Not cv Is Nothing Then" & vbCrLf
    s = s & "        If EgriOku(cv) Then Exit Sub" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    KutuNoktalari sh" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function SekilTuru(ByVal sh As Object) As Long" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    SekilTuru = -1" & vbCrLf
    s = s & "    SekilTuru = sh.Type" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function AltSekiller(ByVal sh As Object) As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set AltSekiller = sh.Shapes" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function EgriAl(ByVal sh As Object) As Object" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    Set EgriAl = sh.DisplayCurve" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Eðrisi okunamayan nesne (resim vb.) kutusuyla temsil edilir" & vbCrLf
    s = s & "Private Sub KutuNoktalari(ByVal sh As Object)" & vbCrLf
    s = s & "    Dim bx As Double, byy As Double, bw As Double, bh As Double" & vbCrLf
    s = s & "    sh.GetBoundingBox bx, byy, bw, bh, False" & vbCrLf
    s = s & "    NoktaEkle bx, byy, True, False" & vbCrLf
    s = s & "    NoktaEkle bx + bw, byy, False, False" & vbCrLf
    s = s & "    NoktaEkle bx + bw, byy + bh, False, False" & vbCrLf
    s = s & "    NoktaEkle bx, byy + bh, False, False" & vbCrLf
    s = s & "    NoktaEkle bx, byy, False, False" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bir eðrinin tüm parçalarýný örnekleyerek nokta listesine ekler" & vbCrLf
    s = s & "Private Function EgriOku(ByVal cv As Object) As Boolean" & vbCrLf
    s = s & "    Dim segs As Object, sg As Object, ilk As Long, nSeg As Long, nOrn As Long, j As Long" & vbCrLf
    s = s & "    Dim x0 As Double, y0 As Double, x1 As Double, y1 As Double, x2 As Double, y2 As Double" & vbCrLf
    s = s & "    Dim x3 As Double, y3 As Double, x4 As Double, y4 As Double, px As Double, py As Double" & vbCrLf
    s = s & "    Dim uz As Double, sonX As Double, sonY As Double, baslangic As Boolean, yeni As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ilk = ptN" & vbCrLf
    s = s & "    On Error GoTo Olmadi" & vbCrLf
    s = s & "    Set segs = cv.Segments" & vbCrLf
    s = s & "    nSeg = segs.Count" & vbCrLf
    s = s & "    If nSeg < 1 Or nSeg > SEKIL_SEG_SINIR Then GoTo Olmadi" & vbCrLf
    s = s & "    baslangic = True" & vbCrLf
    s = s & "    For Each sg In segs" & vbCrLf
    s = s & "        sg.GetPointPositionAt x0, y0, 0#" & vbCrLf
    s = s & "        sg.GetPointPositionAt x1, y1, 0.25" & vbCrLf
    s = s & "        sg.GetPointPositionAt x2, y2, 0.5" & vbCrLf
    s = s & "        sg.GetPointPositionAt x3, y3, 0.75" & vbCrLf
    s = s & "        sg.GetPointPositionAt x4, y4, 1#" & vbCrLf
    s = s & "        If baslangic Then" & vbCrLf
    s = s & "            yeni = True" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            yeni = (Abs(x0 - sonX) > 0.01 Or Abs(y0 - sonY) > 0.01)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If yeni Then NoktaEkle x0, y0, True, False" & vbCrLf
    s = s & "        If DogruUzak(x1, y1, x0, y0, x4, y4) < 0.02 And DogruUzak(x2, y2, x0, y0, x4, y4) < 0.02 _" & vbCrLf
    s = s & "           And DogruUzak(x3, y3, x0, y0, x4, y4) < 0.02 Then" & vbCrLf
    s = s & "            NoktaEkle x4, y4, False, False" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            uz = Uzak(x0, y0, x1, y1) + Uzak(x1, y1, x2, y2) + Uzak(x2, y2, x3, y3) + Uzak(x3, y3, x4, y4)" & vbCrLf
    s = s & "            ' Eðri, kiriþlerin eðriden sapmasý 0,06 mm'yi geçmeyecek sýklýkta örneklenir" & vbCrLf
    s = s & "            If uz < 5 Then" & vbCrLf
    s = s & "                nOrn = 4" & vbCrLf
    s = s & "            ElseIf uz < 20 Then" & vbCrLf
    s = s & "                nOrn = 8" & vbCrLf
    s = s & "            ElseIf uz < 80 Then" & vbCrLf
    s = s & "                nOrn = 16" & vbCrLf
    s = s & "            ElseIf uz < 320 Then" & vbCrLf
    s = s & "                nOrn = 32" & vbCrLf
    s = s & "            ElseIf uz < 1280 Then" & vbCrLf
    s = s & "                nOrn = 64" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                nOrn = 128" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            For j = 1 To nOrn - 1" & vbCrLf
    s = s & "                sg.GetPointPositionAt px, py, j / nOrn" & vbCrLf
    s = s & "                NoktaEkle px, py, False, True" & vbCrLf
    s = s & "            Next j" & vbCrLf
    s = s & "            NoktaEkle x4, y4, False, True" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        sonX = x4: sonY = y4" & vbCrLf
    s = s & "        baslangic = False" & vbCrLf
    s = s & "        If ptN > SEKIL_NOKTA_SINIR Then GoTo Olmadi" & vbCrLf
    s = s & "    Next sg" & vbCrLf
    s = s & "    EgriOku = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Olmadi:" & vbCrLf
    s = s & "    If Err.Number = 438 Then sekilApiYok = True" & vbCrLf
    s = s & "    ptN = ilk" & vbCrLf
    s = s & "    EgriOku = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' yeni: yeni bir zincir baþlýyor.  egri: bu noktaya gelen kiriþ bir eðrinin parçasý" & vbCrLf
    s = s & "Private Sub NoktaEkle(ByVal px As Double, ByVal py As Double, ByVal yeni As Boolean, ByVal egri As Boolean)" & vbCrLf
    s = s & "    If ptN >= UBound(ptX) Then" & vbCrLf
    s = s & "        ReDim Preserve ptX(1 To UBound(ptX) * 2)" & vbCrLf
    s = s & "        ReDim Preserve ptY(1 To UBound(ptY) * 2)" & vbCrLf
    s = s & "        ReDim Preserve ptYeni(1 To UBound(ptYeni) * 2)" & vbCrLf
    s = s & "        ReDim Preserve ptEgri(1 To UBound(ptEgri) * 2)" & vbCrLf
    s = s & "        ReDim Preserve ptSol(1 To UBound(ptSol) * 2)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    ptN = ptN + 1" & vbCrLf
    s = s & "    ptX(ptN) = px - okX0" & vbCrLf
    s = s & "    ptY(ptN) = py - okY0" & vbCrLf
    s = s & "    ptYeni(ptN) = yeni" & vbCrLf
    s = s & "    ptEgri(ptN) = egri" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function Uzak(ByVal ax As Double, ByVal ay As Double, ByVal bx As Double, ByVal byy As Double) As Double" & vbCrLf
    s = s & "    Uzak = Sqr((bx - ax) * (bx - ax) + (byy - ay) * (byy - ay))" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' P noktasýnýn A-B doðrusuna uzaklýðý" & vbCrLf
    s = s & "Private Function DogruUzak(ByVal px As Double, ByVal py As Double, ByVal ax As Double, ByVal ay As Double, _" & vbCrLf
    s = s & "                           ByVal bx As Double, ByVal byy As Double) As Double" & vbCrLf
    s = s & "    Dim dx As Double, dy As Double, kare As Double" & vbCrLf
    s = s & "    dx = bx - ax: dy = byy - ay" & vbCrLf
    s = s & "    kare = dx * dx + dy * dy" & vbCrLf
    s = s & "    If kare < 0.000000000001 Then" & vbCrLf
    s = s & "        DogruUzak = Uzak(px, py, ax, ay)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        DogruUzak = Abs((px - ax) * dy - (py - ay) * dx) / Sqr(kare)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Kaynaðýn her zinciri için dolu tarafýn hangi yanda kaldýðýný bulur (ptSol):" & vbCrLf
    s = s & "'   +1: zincir yönünde ilerlerken dolu taraf solda, -1: saðda, 0: bilinmiyor (açýk ya da alansýz zincir)," & vbCrLf
    s = s & "'    2: iç zincir (en büyük zincirin tümüyle içinde kalýyor: delik ya da kesim hattýnýn içindeki çizim)." & vbCrLf
    s = s & "' Yön, boþluk 0 iken bir kenara hangi yandan deðmenin ""içine girmek"" olduðunu anlamak için kullanýlýr." & vbCrLf
    s = s & "' Ýç zincirlere dýþarýdan hiçbir nesne deðemez; yaslamada kullanýlmazlar (hesap hýzlanýr)." & vbCrLf
    s = s & "Private Sub ZincirYuzleri(ByVal i As Long)" & vbCrLf
    s = s & "    Dim ilk As Long, son As Long, a As Long, b As Long, j As Long, q As Long" & vbCrLf
    s = s & "    Dim isaret As Integer, alan As Double, enAlan As Double, enA As Long, enB As Long" & vbCrLf
    s = s & "    Dim x As Double, y As Double, ya As Double, yb As Double" & vbCrLf
    s = s & "    Dim x1 As Double, y1 As Double, x2 As Double, y2 As Double, ic As Boolean, icte As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ilk = srcIlk(i): son = ilk + srcAdet(i) - 1" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 1) zincirleri gez: yön ve en büyük zincir" & vbCrLf
    s = s & "    enB = -1" & vbCrLf
    s = s & "    a = ilk" & vbCrLf
    s = s & "    Do While a <= son" & vbCrLf
    s = s & "        b = a" & vbCrLf
    s = s & "        Do While b < son" & vbCrLf
    s = s & "            If ptYeni(b + 1) Then Exit Do" & vbCrLf
    s = s & "            b = b + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        isaret = 0" & vbCrLf
    s = s & "        If b - a >= 3 Then" & vbCrLf
    s = s & "            If Abs(ptX(a) - ptX(b)) < 0.001 And Abs(ptY(a) - ptY(b)) < 0.001 Then" & vbCrLf
    s = s & "                alan = 0" & vbCrLf
    s = s & "                For j = a + 1 To b" & vbCrLf
    s = s & "                    alan = alan + CDbl(ptX(j - 1)) * ptY(j) - CDbl(ptX(j)) * ptY(j - 1)" & vbCrLf
    s = s & "                Next j" & vbCrLf
    s = s & "                If Abs(alan) > 0.000001 Then" & vbCrLf
    s = s & "                    If alan > 0 Then isaret = 1 Else isaret = -1" & vbCrLf
    s = s & "                    If Abs(alan) > enAlan Then" & vbCrLf
    s = s & "                        enAlan = Abs(alan): enA = a: enB = b" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        For j = a To b" & vbCrLf
    s = s & "            ptSol(j) = isaret" & vbCrLf
    s = s & "        Next j" & vbCrLf
    s = s & "        a = b + 1" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "    If enB < 0 Then Exit Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 2) en büyük zincirin kutusu" & vbCrLf
    s = s & "    x1 = 1E+30: y1 = 1E+30: x2 = -1E+30: y2 = -1E+30" & vbCrLf
    s = s & "    For j = enA To enB" & vbCrLf
    s = s & "        If ptX(j) < x1 Then x1 = ptX(j)" & vbCrLf
    s = s & "        If ptX(j) > x2 Then x2 = ptX(j)" & vbCrLf
    s = s & "        If ptY(j) < y1 Then y1 = ptY(j)" & vbCrLf
    s = s & "        If ptY(j) > y2 Then y2 = ptY(j)" & vbCrLf
    s = s & "    Next j" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 3) tüm noktalarý en büyük zincirin içinde kalan zincirler iç zincirdir" & vbCrLf
    s = s & "    a = ilk" & vbCrLf
    s = s & "    Do While a <= son" & vbCrLf
    s = s & "        b = a" & vbCrLf
    s = s & "        Do While b < son" & vbCrLf
    s = s & "            If ptYeni(b + 1) Then Exit Do" & vbCrLf
    s = s & "            b = b + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        If a <> enA Then" & vbCrLf
    s = s & "            icte = True" & vbCrLf
    s = s & "            For j = a To b" & vbCrLf
    s = s & "                x = ptX(j): y = ptY(j)" & vbCrLf
    s = s & "                If x < x1 Or x > x2 Or y < y1 Or y > y2 Then" & vbCrLf
    s = s & "                    icte = False" & vbCrLf
    s = s & "                    Exit For" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                ic = False" & vbCrLf
    s = s & "                For q = enA + 1 To enB" & vbCrLf
    s = s & "                    ya = ptY(q - 1): yb = ptY(q)" & vbCrLf
    s = s & "                    If (ya > y) <> (yb > y) Then" & vbCrLf
    s = s & "                        If x < ptX(q - 1) + (y - ya) * (ptX(q) - ptX(q - 1)) / (yb - ya) Then ic = Not ic" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                Next q" & vbCrLf
    s = s & "                If Not ic Then" & vbCrLf
    s = s & "                    icte = False" & vbCrLf
    s = s & "                    Exit For" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next j" & vbCrLf
    s = s & "            If icte Then" & vbCrLf
    s = s & "                For j = a To b" & vbCrLf
    s = s & "                    ptSol(j) = 2" & vbCrLf
    s = s & "                Next j" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        a = b + 1" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Kaynaðýn silüeti: PROFIL_N yatay kesitte en sol / en sað, PROFIL_N dikey kesitte en alt / en üst nokta." & vbCrLf
    s = s & "'   srcProf(i, 0..N-1): sol, (N..2N-1): sað, (2N..3N-1): alt, (3N..4N-1): üst.  Düðüm sýrasýna baðlý deðildir." & vbCrLf
    s = s & "Private Sub ProfilCikar(ByVal i As Long)" & vbCrLf
    s = s & "    Dim q As Long, j As Long, q1 As Long, q2 As Long" & vbCrLf
    s = s & "    Dim W As Double, H As Double, x1 As Double, y1 As Double, x2 As Double, y2 As Double" & vbCrLf
    s = s & "    Dim a As Double, b As Double, x As Double, y As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For q = 0 To PROFIL_N - 1" & vbCrLf
    s = s & "        srcProf(i, q) = 1E+30: srcProf(i, PROFIL_N + q) = -1E+30" & vbCrLf
    s = s & "        srcProf(i, 2 * PROFIL_N + q) = 1E+30: srcProf(i, 3 * PROFIL_N + q) = -1E+30" & vbCrLf
    s = s & "    Next q" & vbCrLf
    s = s & "    W = srcGW(i): H = srcGH(i)" & vbCrLf
    s = s & "    If Not srcTamam(i) Or W <= 0 Or H <= 0 Then Exit Sub" & vbCrLf
    s = s & "    For j = srcIlk(i) + 1 To srcIlk(i) + srcAdet(i) - 1" & vbCrLf
    s = s & "        If Not ptYeni(j) Then" & vbCrLf
    s = s & "            x1 = ptX(j - 1): y1 = ptY(j - 1): x2 = ptX(j): y2 = ptY(j)" & vbCrLf
    s = s & "            ' yatay kesitler: y = (q + 0,5) * H / N" & vbCrLf
    s = s & "            If y1 <> y2 Then" & vbCrLf
    s = s & "                If y1 < y2 Then" & vbCrLf
    s = s & "                    a = y1: b = y2" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    a = y2: b = y1" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                q1 = -Int(-(a * PROFIL_N / H - 0.5)): q2 = Int(b * PROFIL_N / H - 0.5)" & vbCrLf
    s = s & "                If q1 < 0 Then q1 = 0" & vbCrLf
    s = s & "                If q2 > PROFIL_N - 1 Then q2 = PROFIL_N - 1" & vbCrLf
    s = s & "                For q = q1 To q2" & vbCrLf
    s = s & "                    x = x1 + ((q + 0.5) * H / PROFIL_N - y1) * (x2 - x1) / (y2 - y1)" & vbCrLf
    s = s & "                    If x < srcProf(i, q) Then srcProf(i, q) = x" & vbCrLf
    s = s & "                    If x > srcProf(i, PROFIL_N + q) Then srcProf(i, PROFIL_N + q) = x" & vbCrLf
    s = s & "                Next q" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            ' dikey kesitler: x = (q + 0,5) * W / N" & vbCrLf
    s = s & "            If x1 <> x2 Then" & vbCrLf
    s = s & "                If x1 < x2 Then" & vbCrLf
    s = s & "                    a = x1: b = x2" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    a = x2: b = x1" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                q1 = -Int(-(a * PROFIL_N / W - 0.5)): q2 = Int(b * PROFIL_N / W - 0.5)" & vbCrLf
    s = s & "                If q1 < 0 Then q1 = 0" & vbCrLf
    s = s & "                If q2 > PROFIL_N - 1 Then q2 = PROFIL_N - 1" & vbCrLf
    s = s & "                For q = q1 To q2" & vbCrLf
    s = s & "                    y = y1 + ((q + 0.5) * W / PROFIL_N - x1) * (y2 - y1) / (x2 - x1)" & vbCrLf
    s = s & "                    If y < srcProf(i, 2 * PROFIL_N + q) Then srcProf(i, 2 * PROFIL_N + q) = y" & vbCrLf
    s = s & "                    If y > srcProf(i, 3 * PROFIL_N + q) Then srcProf(i, 3 * PROFIL_N + q) = y" & vbCrLf
    s = s & "                Next q" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next j" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Ýki kaynaðýn ölçüleri ve silüeti ayný mý (0,1 mm içinde)? Ayný olanlar maskeyi paylaþýr." & vbCrLf
    s = s & "Private Function AyniKaynak(ByVal i As Long, ByVal t As Long) As Boolean" & vbCrLf
    s = s & "    Const TOL As Double = 0.02" & vbCrLf
    s = s & "    Dim q As Long" & vbCrLf
    s = s & "    If srcTamam(i) <> srcTamam(t) Then Exit Function" & vbCrLf
    s = s & "    If Abs(srcGW(i) - srcGW(t)) > TOL Or Abs(srcGH(i) - srcGH(t)) > TOL Then Exit Function" & vbCrLf
    s = s & "    If Abs(srcOW(i) - srcOW(t)) > TOL Or Abs(srcOH(i) - srcOH(t)) > TOL Then Exit Function" & vbCrLf
    s = s & "    If Abs(srcExL(i) - srcExL(t)) > TOL Or Abs(srcExB(i) - srcExB(t)) > TOL Then Exit Function" & vbCrLf
    s = s & "    If srcTamam(i) Then" & vbCrLf
    s = s & "        For q = 0 To 4 * PROFIL_N - 1" & vbCrLf
    s = s & "            If Abs(srcProf(i, q) - srcProf(t, q)) > 0.1 Then Exit Function" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    AyniKaynak = True" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Silüeti ayný olan kaynaklar ayný sýnýftýr: maskeleri ve arama belleðini paylaþýrlar." & vbCrLf
    s = s & "' srcSinif(i) sýnýfýn ilk üyesidir (kendisi ise i)." & vbCrLf
    s = s & "Private Sub SiniflariKur(ByVal m As Long)" & vbCrLf
    s = s & "    Dim i As Long, q As Long, temsil(1 To 400) As Long, tSay As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim srcSinif(1 To m)" & vbCrLf
    s = s & "    ReDim srcProf(1 To m, 0 To 4 * PROFIL_N - 1)" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        ProfilCikar i" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        srcSinif(i) = i" & vbCrLf
    s = s & "        For q = 1 To tSay" & vbCrLf
    s = s & "            If AyniKaynak(i, temsil(q)) Then" & vbCrLf
    s = s & "                srcSinif(i) = temsil(q)" & vbCrLf
    s = s & "                Exit For" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        If srcSinif(i) = i And tSay < 400 Then" & vbCrLf
    s = s & "            tSay = tSay + 1" & vbCrLf
    s = s & "            temsil(tSay) = i" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' i. kaynaðýn o yönündeki kutu ölçüsü (kontur ayarýna göre)" & vbCrLf
    s = s & "Private Sub KaynakBoyut(ByVal i As Long, ByVal o As Long, ByRef Wo As Double, ByRef Ho As Double)" & vbCrLf
    s = s & "    Dim W As Double, H As Double" & vbCrLf
    s = s & "    If pKontur Then" & vbCrLf
    s = s & "        W = srcOW(i): H = srcOH(i)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        W = srcGW(i): H = srcGH(i)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If (o And 1) = 1 Then" & vbCrLf
    s = s & "        Wo = H: Ho = W" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        Wo = W: Ho = H" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' i. kaynaðýn dýþ hattýný, o yönünde (o x 90 derece, saat yönünün tersine) ve istenirse" & vbCrLf
    s = s & "' aynalanmýþ olarak satýr aralýklarýna (L..R) iþler." & vbCrLf
    s = s & "'   sütun = Int(cx0 + u * olX),  satýr = Int(cy0 + v * olY)" & vbCrLf
    s = s & "'   e: her yana güvenlik payý, sis: boþluk payý (ikisi de hücre cinsinden). Þekil maskenin içinde" & vbCrLf
    s = s & "'   boþluðun yarýsý kadar içeride durur ve her yana boþluðun yarýsý kadar (yuvarlak) kalýnlaþtýrýlýr." & vbCrLf
    s = s & "Private Sub AralikCikar(ByVal i As Long, ByVal o As Long, ByVal aynaX As Boolean, ByVal aynaY As Boolean, _" & vbCrLf
    s = s & "                        ByVal cx0 As Double, ByVal olX As Double, ByVal cy0 As Double, ByVal olY As Double, _" & vbCrLf
    s = s & "                        ByVal e As Double, ByVal sis As Double, ByVal adimH As Double, _" & vbCrLf
    s = s & "                        ByVal nSut As Long, ByVal nSat As Long, L() As Long, R() As Long, ByVal taban As Long)" & vbCrLf
    s = s & "    Dim j As Long, son As Long, k As Long, n As Long, satir As Long" & vbCrLf
    s = s & "    Dim W As Double, H As Double, Wo As Double, Ho As Double, ex As Double, ey As Double" & vbCrLf
    s = s & "    Dim u As Double, v As Double, t As Double, pu As Double, pv As Double" & vbCrLf
    s = s & "    Dim du As Double, dv As Double, olc As Double, cf As Double, rf As Double" & vbCrLf
    s = s & "    Dim c1 As Long, c2 As Long, r1 As Long, r2 As Long, ilkNokta As Boolean" & vbCrLf
    s = s & "    Dim yari As Double, yariE As Double, xm As Double, ym As Double, dy As Double, hh As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If pKontur Then" & vbCrLf
    s = s & "        ex = srcExL(i): ey = srcExB(i): W = srcOW(i): H = srcOH(i)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        ex = 0: ey = 0: W = srcGW(i): H = srcGH(i)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If (o And 1) = 1 Then" & vbCrLf
    s = s & "        Wo = H: Ho = W" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        Wo = W: Ho = H" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    olc = Max2(Abs(olX), Abs(olY))" & vbCrLf
    s = s & "    yari = sis / 2: yariE = yari + e" & vbCrLf
    s = s & "    son = srcIlk(i) + srcAdet(i) - 1" & vbCrLf
    s = s & "    ilkNokta = True" & vbCrLf
    s = s & "    For j = srcIlk(i) To son" & vbCrLf
    s = s & "        u = ptX(j) + ex: v = ptY(j) + ey" & vbCrLf
    s = s & "        Select Case o" & vbCrLf
    s = s & "            Case 1" & vbCrLf
    s = s & "                t = u: u = H - v: v = t" & vbCrLf
    s = s & "            Case 2" & vbCrLf
    s = s & "                u = W - u: v = H - v" & vbCrLf
    s = s & "            Case 3" & vbCrLf
    s = s & "                t = u: u = v: v = W - t" & vbCrLf
    s = s & "        End Select" & vbCrLf
    s = s & "        If aynaX Then u = Wo - u" & vbCrLf
    s = s & "        If aynaY Then v = Ho - v" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "        If ptYeni(j) Or ilkNokta Then" & vbCrLf
    s = s & "            n = 1" & vbCrLf
    s = s & "            pu = u: pv = v" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            n = Int(Sqr((u - pu) * (u - pu) + (v - pv) * (v - pv)) * olc / adimH) + 1" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        ilkNokta = False" & vbCrLf
    s = s & "        du = (u - pu) / n: dv = (v - pv) / n" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            cf = cx0 + (pu + du * k) * olX" & vbCrLf
    s = s & "            rf = cy0 + (pv + dv * k) * olY" & vbCrLf
    s = s & "            r1 = Int(rf - e): r2 = Int(rf + sis + e)" & vbCrLf
    s = s & "            If r1 < 0 Then r1 = 0" & vbCrLf
    s = s & "            If r1 > nSat - 1 Then r1 = nSat - 1" & vbCrLf
    s = s & "            If r2 < 0 Then r2 = 0" & vbCrLf
    s = s & "            If r2 > nSat - 1 Then r2 = nSat - 1" & vbCrLf
    s = s & "            If sis > 0 Then" & vbCrLf
    s = s & "                ' Boþluk payý: nokta, yarýçapý boþluðun yarýsý olan bir daireyle kalýnlaþtýrýlýr." & vbCrLf
    s = s & "                ' Böylece iki maske deðmiyorsa nesneler arasý gerçek (kuþ uçuþu) mesafe boþluktan az olamaz." & vbCrLf
    s = s & "                ym = rf + yari: xm = cf + yari" & vbCrLf
    s = s & "                For satir = r1 To r2" & vbCrLf
    s = s & "                    If ym < satir Then" & vbCrLf
    s = s & "                        dy = satir - ym" & vbCrLf
    s = s & "                    ElseIf ym >= satir + 1 Then" & vbCrLf
    s = s & "                        dy = ym - (satir + 1)" & vbCrLf
    s = s & "                    Else" & vbCrLf
    s = s & "                        dy = 0" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                    If dy < yariE Then" & vbCrLf
    s = s & "                        hh = Sqr(yariE * yariE - dy * dy)" & vbCrLf
    s = s & "                        c1 = Int(xm - hh): c2 = Int(xm + hh)" & vbCrLf
    s = s & "                        If c1 < 0 Then c1 = 0" & vbCrLf
    s = s & "                        If c1 > nSut - 1 Then c1 = nSut - 1" & vbCrLf
    s = s & "                        If c2 < 0 Then c2 = 0" & vbCrLf
    s = s & "                        If c2 > nSut - 1 Then c2 = nSut - 1" & vbCrLf
    s = s & "                        If c1 < L(taban + satir) Then L(taban + satir) = c1" & vbCrLf
    s = s & "                        If c2 > R(taban + satir) Then R(taban + satir) = c2" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                Next satir" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                c1 = Int(cf - e): c2 = Int(cf + e)" & vbCrLf
    s = s & "                If c1 < 0 Then c1 = 0" & vbCrLf
    s = s & "                If c1 > nSut - 1 Then c1 = nSut - 1" & vbCrLf
    s = s & "                If c2 < 0 Then c2 = 0" & vbCrLf
    s = s & "                If c2 > nSut - 1 Then c2 = nSut - 1" & vbCrLf
    s = s & "                For satir = r1 To r2" & vbCrLf
    s = s & "                    If c1 < L(taban + satir) Then L(taban + satir) = c1" & vbCrLf
    s = s & "                    If c2 > R(taban + satir) Then R(taban + satir) = c2" & vbCrLf
    s = s & "                Next satir" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "        pu = u: pv = v" & vbCrLf
    s = s & "    Next j" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Kaynaðýn gerçek alaný (mm2). Þekil okunamadýysa kutu alaný." & vbCrLf
    s = s & "Private Function AlanHesapla(ByVal i As Long) As Double" & vbCrLf
    s = s & "    Dim L() As Long, R() As Long, nSat As Long, nSut As Long, hucre As Double, r1 As Long" & vbCrLf
    s = s & "    Dim W As Double, H As Double, alan As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    KaynakBoyut i, 0, W, H" & vbCrLf
    s = s & "    AlanHesapla = srcGW(i) * srcGH(i)" & vbCrLf
    s = s & "    If Not srcTamam(i) Then Exit Function" & vbCrLf
    s = s & "    If W <= 0 Or H <= 0 Then Exit Function" & vbCrLf
    s = s & "    hucre = Max2(H / 240, 0.05)" & vbCrLf
    s = s & "    nSat = Int(H / hucre) + 1" & vbCrLf
    s = s & "    nSut = Int(W / hucre) + 1" & vbCrLf
    s = s & "    ReDim L(0 To nSat - 1): ReDim R(0 To nSat - 1)" & vbCrLf
    s = s & "    For r1 = 0 To nSat - 1" & vbCrLf
    s = s & "        L(r1) = nSut: R(r1) = -1" & vbCrLf
    s = s & "    Next r1" & vbCrLf
    s = s & "    AralikCikar i, 0, False, False, 0, 1 / hucre, 0, 1 / hucre, 0, 0, 0.5, nSut, nSat, L, R, 0" & vbCrLf
    s = s & "    For r1 = 0 To nSat - 1" & vbCrLf
    s = s & "        If R(r1) > L(r1) Then alan = alan + (R(r1) - L(r1))" & vbCrLf
    s = s & "    Next r1" & vbCrLf
    s = s & "    alan = alan * hucre * hucre" & vbCrLf
    s = s & "    If alan > 0 And alan < AlanHesapla Then AlanHesapla = alan" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Maskeler ----------" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub MaskeYerAc(ByVal gerek As Long)" & vbCrLf
    s = s & "    Dim yeni As Long" & vbCrLf
    s = s & "    If gerek <= UBound(mL) Then Exit Sub" & vbCrLf
    s = s & "    yeni = UBound(mL) * 2 + 1" & vbCrLf
    s = s & "    If yeni < gerek Then yeni = gerek + 4096" & vbCrLf
    s = s & "    ReDim Preserve mL(0 To yeni)" & vbCrLf
    s = s & "    ReDim Preserve mR(0 To yeni)" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Tüm kaynaklar için dört yönde maskeleri kurar (hücre boyu cz mm)" & vbCrLf
    s = s & "Private Sub MaskeleriKur(ByVal m As Long, ByVal cz As Double, ByVal allowRot As Boolean, _" & vbCrLf
    s = s & "                         ByVal aynaX As Boolean, ByVal aynaY As Boolean, ByVal usW As Double, ByVal usH As Double)" & vbCrLf
    s = s & "    Dim i As Long, o As Long, a As Long, nx As Long, ny As Long, off As Long, satir As Long" & vbCrLf
    s = s & "    Dim Wo As Double, Ho As Double, oMaks As Long, dK As Long, dolu As Long, gen As Long, sis As Double" & vbCrLf
    s = s & "    Dim pay As Double, t As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    mCz = cz" & vbCrLf
    s = s & "    sis = pGap / cz" & vbCrLf
    s = s & "    ' Güvenlik payý: 1/8 hücre, en az 0,25 mm (eðrilerin örnekleme hatasýný karþýlar)" & vbCrLf
    s = s & "    pay = 0.125" & vbCrLf
    s = s & "    If pay * cz < 0.25 Then pay = 0.25 / cz" & vbCrLf
    s = s & "    ReDim mNx(1 To m, 0 To 3): ReDim mNy(1 To m, 0 To 3): ReDim mOff(1 To m, 0 To 3)" & vbCrLf
    s = s & "    ReDim mGenis(1 To m, 0 To 3): ReDim mGenisSat(1 To m, 0 To 3): ReDim mAtla(1 To m, 0 To 3)" & vbCrLf
    s = s & "    ReDim mWo(1 To m, 0 To 3): ReDim mHo(1 To m, 0 To 3)" & vbCrLf
    s = s & "    ReDim mL(0 To 4095): ReDim mR(0 To 4095)" & vbCrLf
    s = s & "    mUz = 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        t = srcSinif(i)" & vbCrLf
    s = s & "        If t <> i Then" & vbCrLf
    s = s & "            ' Sýnýfýn ilk üyesinin maskeleri kullanýlýr" & vbCrLf
    s = s & "            For o = 0 To 3" & vbCrLf
    s = s & "                mNx(i, o) = mNx(t, o): mNy(i, o) = mNy(t, o): mOff(i, o) = mOff(t, o)" & vbCrLf
    s = s & "                mGenis(i, o) = mGenis(t, o): mGenisSat(i, o) = mGenisSat(t, o)" & vbCrLf
    s = s & "                mAtla(i, o) = mAtla(t, o): mWo(i, o) = mWo(t, o): mHo(i, o) = mHo(t, o)" & vbCrLf
    s = s & "            Next o" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            If allowRot Then" & vbCrLf
    s = s & "                If srcTamam(i) Then oMaks = 3 Else oMaks = 1" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                oMaks = 0" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            For o = 0 To 3" & vbCrLf
    s = s & "                KaynakBoyut i, o, Wo, Ho" & vbCrLf
    s = s & "                mWo(i, o) = Wo: mHo(i, o) = Ho" & vbCrLf
    s = s & "                If o > oMaks Or Wo > usW + EPS Or Ho > usH + EPS Then" & vbCrLf
    s = s & "                    mAtla(i, o) = True" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    nx = Int((Wo + pGap - 0.000001) / cz) + 1" & vbCrLf
    s = s & "                    ny = Int((Ho + pGap - 0.000001) / cz) + 1" & vbCrLf
    s = s & "                    If nx < 1 Then nx = 1" & vbCrLf
    s = s & "                    If ny < 1 Then ny = 1" & vbCrLf
    s = s & "                    mNx(i, o) = nx: mNy(i, o) = ny" & vbCrLf
    s = s & "                    off = mUz" & vbCrLf
    s = s & "                    MaskeYerAc off + ny + 1" & vbCrLf
    s = s & "                    mOff(i, o) = off" & vbCrLf
    s = s & "                    For satir = 0 To ny - 1" & vbCrLf
    s = s & "                        mL(off + satir) = nx: mR(off + satir) = -1" & vbCrLf
    s = s & "                    Next satir" & vbCrLf
    s = s & "                    dolu = 0" & vbCrLf
    s = s & "                    If srcTamam(i) Then" & vbCrLf
    s = s & "                        AralikCikar i, o, aynaX, aynaY, 0, 1 / cz, 0, 1 / cz, pay, sis, 0.25, nx, ny, mL, mR, off" & vbCrLf
    s = s & "                        dK = KonturHucre(i, cz)" & vbCrLf
    s = s & "                        If dK > 0 Then MaskeGenislet off, nx, ny, dK" & vbCrLf
    s = s & "                        For satir = 0 To ny - 1" & vbCrLf
    K_frmDizme_4 = s
End Function

Private Function K_frmDizme_5() As String
    Dim s As String
    s = s & "                            If mL(off + satir) <= mR(off + satir) Then dolu = dolu + 1" & vbCrLf
    s = s & "                        Next satir" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                    If dolu = 0 Then" & vbCrLf
    s = s & "                        For satir = 0 To ny - 1" & vbCrLf
    s = s & "                            mL(off + satir) = 0: mR(off + satir) = nx - 1" & vbCrLf
    s = s & "                        Next satir" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                    mUz = off + ny" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "                    ' En geniþ satýr (hýzlý eleme için)" & vbCrLf
    s = s & "                    gen = 0" & vbCrLf
    s = s & "                    For satir = 0 To ny - 1" & vbCrLf
    s = s & "                        If mR(off + satir) - mL(off + satir) + 1 > gen Then" & vbCrLf
    s = s & "                            gen = mR(off + satir) - mL(off + satir) + 1" & vbCrLf
    s = s & "                            mGenisSat(i, o) = satir" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                    Next satir" & vbCrLf
    s = s & "                    mGenis(i, o) = gen" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "                    ' Ayný maske önceki bir yönde varsa (simetrik þekil) tekrar denenmez" & vbCrLf
    s = s & "                    For a = 0 To o - 1" & vbCrLf
    s = s & "                        If Not mAtla(i, a) Then" & vbCrLf
    s = s & "                            If AyniMaske(i, a, o) Then mAtla(i, o) = True" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                    Next a" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next o" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function KonturHucre(ByVal i As Long, ByVal cz As Double) As Long" & vbCrLf
    s = s & "    Dim e As Double" & vbCrLf
    s = s & "    If Not pKontur Then Exit Function" & vbCrLf
    s = s & "    e = Max2(Max2(srcExL(i), srcExB(i)), _" & vbCrLf
    s = s & "             Max2(srcOW(i) - srcGW(i) - srcExL(i), srcOH(i) - srcGH(i) - srcExB(i)))" & vbCrLf
    s = s & "    If e <= cz / 8 Then Exit Function" & vbCrLf
    s = s & "    KonturHucre = -Int(-((e - cz / 8) / cz))" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Maskeyi her yöne d hücre geniþletir (maske sýnýrlarý içinde)" & vbCrLf
    s = s & "Private Sub MaskeGenislet(ByVal off As Long, ByVal nx As Long, ByVal ny As Long, ByVal d As Long)" & vbCrLf
    s = s & "    Dim tl() As Long, tr() As Long, satir As Long, q As Long, a As Long, b As Long" & vbCrLf
    s = s & "    ReDim tl(0 To ny - 1): ReDim tr(0 To ny - 1)" & vbCrLf
    s = s & "    For satir = 0 To ny - 1" & vbCrLf
    s = s & "        a = nx: b = -1" & vbCrLf
    s = s & "        For q = satir - d To satir + d" & vbCrLf
    s = s & "            If q >= 0 And q <= ny - 1 Then" & vbCrLf
    s = s & "                If mL(off + q) <= mR(off + q) Then" & vbCrLf
    s = s & "                    If mL(off + q) < a Then a = mL(off + q)" & vbCrLf
    s = s & "                    If mR(off + q) > b Then b = mR(off + q)" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        If a <= b Then" & vbCrLf
    s = s & "            a = a - d: If a < 0 Then a = 0" & vbCrLf
    s = s & "            b = b + d: If b > nx - 1 Then b = nx - 1" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        tl(satir) = a: tr(satir) = b" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "    For satir = 0 To ny - 1" & vbCrLf
    s = s & "        mL(off + satir) = tl(satir): mR(off + satir) = tr(satir)" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function AyniMaske(ByVal i As Long, ByVal o1 As Long, ByVal o2 As Long) As Boolean" & vbCrLf
    s = s & "    Dim satir As Long, f1 As Long, f2 As Long" & vbCrLf
    s = s & "    If mNx(i, o1) <> mNx(i, o2) Or mNy(i, o1) <> mNy(i, o2) Then Exit Function" & vbCrLf
    s = s & "    f1 = mOff(i, o1): f2 = mOff(i, o2)" & vbCrLf
    s = s & "    For satir = 0 To mNy(i, o1) - 1" & vbCrLf
    s = s & "        If mL(f1 + satir) <> mL(f2 + satir) Or mR(f1 + satir) <> mR(f2 + satir) Then Exit Function" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "    AyniMaske = True" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Izgara ve yerleþtirme ----------" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub IzgaraSifirla()" & vbCrLf
    s = s & "    ReDim gRun(0 To gCols - 1, 0 To gRows - 1)" & vbCrLf
    s = s & "    ReDim gKirli(0 To gRows - 1)" & vbCrLf
    s = s & "    ReDim gBosSay(0 To gRows - 1)" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bir satýrda [c1..c2] hücrelerini dolu yapar ve koþu uzunluklarýný yalnýzca deðiþen yerde günceller." & vbCrLf
    s = s & "'   gRun > 0: o hücreden saða doðru boþ hücre sayýsý,  gRun < 0: dolu hücre sayýsý" & vbCrLf
    s = s & "Private Sub SatirIsaretle(ByVal yy As Long, ByVal c1 As Long, ByVal c2 As Long)" & vbCrLf
    s = s & "    Dim c As Long, k As Long, onceki As Long, v As Long, yeniDolu As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If Not gKirli(yy) Then" & vbCrLf
    s = s & "        ' Ýlk kez dokunulan satýr: tamamý boþ" & vbCrLf
    s = s & "        For c = 0 To gCols - 1" & vbCrLf
    s = s & "            gRun(c, yy) = gCols - c" & vbCrLf
    s = s & "        Next c" & vbCrLf
    s = s & "        gKirli(yy) = True" & vbCrLf
    s = s & "        gBosSay(yy) = gCols" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Sað komþunun durumu" & vbCrLf
    s = s & "    If c2 < gCols - 1 Then" & vbCrLf
    s = s & "        v = gRun(c2 + 1, yy)" & vbCrLf
    s = s & "        If v > 0 Then" & vbCrLf
    s = s & "            onceki = 1: k = v" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            onceki = -1: k = -v" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For c = c2 To 0 Step -1" & vbCrLf
    s = s & "        v = gRun(c, yy)" & vbCrLf
    s = s & "        If c >= c1 Then" & vbCrLf
    s = s & "            ' Ýþaretlenen hücre" & vbCrLf
    s = s & "            If v > 0 Then yeniDolu = yeniDolu + 1" & vbCrLf
    s = s & "            If onceki = -1 Then k = k + 1 Else k = 1" & vbCrLf
    s = s & "            gRun(c, yy) = -k" & vbCrLf
    s = s & "            onceki = -1" & vbCrLf
    s = s & "        ElseIf v < 0 Then" & vbCrLf
    s = s & "            ' Zaten dolu: koþu uzamýþ olabilir" & vbCrLf
    s = s & "            If onceki = -1 Then k = k + 1 Else k = 1" & vbCrLf
    s = s & "            If v = -k Then Exit For         ' deðiþmedi: soldaki her þey ayný kalýr" & vbCrLf
    s = s & "            gRun(c, yy) = -k" & vbCrLf
    s = s & "            onceki = -1" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            ' Boþ" & vbCrLf
    s = s & "            If onceki = 1 Then k = k + 1 Else k = 1" & vbCrLf
    s = s & "            If v = k Then Exit For          ' deðiþmedi" & vbCrLf
    s = s & "            gRun(c, yy) = k" & vbCrLf
    s = s & "            onceki = 1" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next c" & vbCrLf
    s = s & "    gBosSay(yy) = gBosSay(yy) - yeniDolu" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Maske (x, y) hücresine sýðýyor mu? Sýðmýyorsa atla = saða en az kaç hücre kayýlmalý" & vbCrLf
    s = s & "Private Function Sigar(ByVal off As Long, ByVal ny As Long, ByVal x As Long, ByVal y As Long, _" & vbCrLf
    s = s & "                       ByRef atla As Long) As Boolean" & vbCrLf
    s = s & "    Dim satir As Long, a As Long, b As Long, v As Long, yy As Long, c As Long" & vbCrLf
    s = s & "    For satir = 0 To ny - 1" & vbCrLf
    s = s & "        yy = y + satir" & vbCrLf
    s = s & "        If gKirli(yy) Then" & vbCrLf
    s = s & "            a = mL(off + satir): b = mR(off + satir)" & vbCrLf
    s = s & "            If a <= b Then" & vbCrLf
    s = s & "                c = x + a" & vbCrLf
    s = s & "                v = gRun(c, yy)" & vbCrLf
    s = s & "                If v < b - a + 1 Then" & vbCrLf
    s = s & "                    If v < 0 Then" & vbCrLf
    s = s & "                        atla = -v" & vbCrLf
    s = s & "                    Else" & vbCrLf
    s = s & "                        atla = v - gRun(c + v, yy)" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                    Exit Function" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "    Sigar = True" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' i. kaynaðýn o yönü için en alttaki (sonra en soldaki) boþ yeri bulur." & vbCrLf
    s = s & "' ustSinir: üst kenarý bu satýra ulaþan yerler, ySinir: bu satýrdan yukarýdaki yerler aranmaz." & vbCrLf
    s = s & "Private Function YerBul(ByVal i As Long, ByVal o As Long, ByVal ustSinir As Long, ByVal ySinir As Long, _" & vbCrLf
    s = s & "                        ByRef xBulunan As Long, ByRef yBulunan As Long) As Boolean" & vbCrLf
    s = s & "    Dim nx As Long, ny As Long, off As Long, x As Long, y As Long, xSon As Long, ySon As Long" & vbCrLf
    s = s & "    Dim atla As Long, gs As Long, gen As Long, yy As Long, v As Long, eleme As Boolean, sn As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    nx = mNx(i, o): ny = mNy(i, o): off = mOff(i, o)" & vbCrLf
    s = s & "    xSon = gCols - nx" & vbCrLf
    s = s & "    v = Int((gUsW - mWo(i, o)) / mCz + 0.000001)" & vbCrLf
    s = s & "    If v < xSon Then xSon = v" & vbCrLf
    s = s & "    ySon = gRows - ny" & vbCrLf
    s = s & "    v = Int((gUsH - mHo(i, o)) / mCz + 0.000001)" & vbCrLf
    s = s & "    If v < ySon Then ySon = v" & vbCrLf
    s = s & "    If xSon < 0 Or ySon < 0 Then Exit Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    gs = mGenisSat(i, o): gen = mGenis(i, o)" & vbCrLf
    s = s & "    ' Arama, ayný sýnýftan (silüeti ayný) son parçanýn bulunduðu yerden sürer" & vbCrLf
    s = s & "    sn = srcSinif(i)" & vbCrLf
    s = s & "    y = sDevY(sn, o): x = sDevX(sn, o)" & vbCrLf
    s = s & "    Do While y <= ySon" & vbCrLf
    s = s & "        If y + ny >= ustSinir Then Exit Do" & vbCrLf
    s = s & "        If y > ySinir Then Exit Do" & vbCrLf
    s = s & "        yy = y + gs" & vbCrLf
    s = s & "        eleme = False" & vbCrLf
    s = s & "        If gKirli(yy) Then" & vbCrLf
    s = s & "            If gBosSay(yy) < gen Then eleme = True" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If Not eleme Then" & vbCrLf
    s = s & "            Do While x <= xSon" & vbCrLf
    s = s & "                If Sigar(off, ny, x, y, atla) Then" & vbCrLf
    s = s & "                    xBulunan = x: yBulunan = y" & vbCrLf
    s = s & "                    sDevY(sn, o) = y: sDevX(sn, o) = x" & vbCrLf
    s = s & "                    YerBul = True" & vbCrLf
    s = s & "                    Exit Function" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                x = x + atla" & vbCrLf
    s = s & "            Loop" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        y = y + 1" & vbCrLf
    s = s & "        x = 0" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "    sDevY(sn, o) = y: sDevX(sn, o) = x" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Maskeyi ýzgaraya dolu olarak iþler" & vbCrLf
    s = s & "Private Sub SekilIsaretle(ByVal i As Long, ByVal o As Long, ByVal x As Long, ByVal y As Long)" & vbCrLf
    s = s & "    Dim ny As Long, off As Long, satir As Long, a As Long, b As Long" & vbCrLf
    s = s & "    ny = mNy(i, o): off = mOff(i, o)" & vbCrLf
    s = s & "    For satir = 0 To ny - 1" & vbCrLf
    s = s & "        a = mL(off + satir): b = mR(off + satir)" & vbCrLf
    s = s & "        If a <= b Then SatirIsaretle y + satir, x + a, x + b" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Verilen sýrayla tüm parçalarý dizer. Plaka sayýsýný döndürür (-1: olmadý)." & vbCrLf
    s = s & "' yonKurali 0: üst kenarý en alçakta kalan yön seçilir.  1: en alttan (sonra en soldan) baþlayan yön seçilir." & vbCrLf
    s = s & "'           2: önce döndürmeden denenir.  3: önce yan çevrilerek denenir." & vbCrLf
    s = s & "Private Function SekilDiz(ByVal n As Long, ord() As Long, ByVal yonKurali As Long, _" & vbCrLf
    s = s & "                          pS() As Long, pCX() As Long, pCY() As Long, pO() As Long, ByRef toplamUst As Double) As Long" & vbCrLf
    s = s & "    Dim placed() As Boolean, kalan As Long, plaka As Long, konan As Long, m As Long" & vbCrLf
    s = s & "    Dim k As Long, it As Long, i As Long, o As Long, x As Long, y As Long" & vbCrLf
    s = s & "    Dim eniyiUst As Long, bo As Long, xYer As Long, yYer As Long, ust As Double, plakaUst As Double" & vbCrLf
    s = s & "    Dim eniyiY As Long, eniyiX As Long, ust2 As Long, tur As Long, izinli As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    m = UBound(mNx, 1)" & vbCrLf
    s = s & "    ReDim placed(1 To n): ReDim pS(1 To n): ReDim pCX(1 To n): ReDim pCY(1 To n): ReDim pO(1 To n)" & vbCrLf
    s = s & "    kalan = n: plaka = 0: toplamUst = 0" & vbCrLf
    s = s & "    Do While kalan > 0" & vbCrLf
    s = s & "        plaka = plaka + 1" & vbCrLf
    s = s & "        IzgaraSifirla" & vbCrLf
    s = s & "        ReDim sDevY(1 To m, 0 To 3): ReDim sDevX(1 To m, 0 To 3)" & vbCrLf
    s = s & "        konan = 0: plakaUst = 0" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            it = ord(k)" & vbCrLf
    s = s & "            If Not placed(it) Then" & vbCrLf
    s = s & "                i = iSrc(it)" & vbCrLf
    s = s & "                bo = -1" & vbCrLf
    s = s & "                For tur = 1 To 2" & vbCrLf
    s = s & "                    eniyiUst = 2147483647: eniyiY = 2147483647: eniyiX = 2147483647" & vbCrLf
    s = s & "                    For o = 0 To 3" & vbCrLf
    s = s & "                        izinli = Not mAtla(i, o)" & vbCrLf
    s = s & "                        If izinli And tur = 1 Then" & vbCrLf
    s = s & "                            ' Kural 2: yalnýzca döndürmeden (0/180), kural 3: yalnýzca yan çevirerek (90/270)" & vbCrLf
    s = s & "                            If yonKurali = 2 And (o And 1) = 1 Then izinli = False" & vbCrLf
    s = s & "                            If yonKurali = 3 And (o And 1) = 0 Then izinli = False" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                        If izinli Then" & vbCrLf
    s = s & "                            If yonKurali = 1 Then" & vbCrLf
    s = s & "                                If YerBul(i, o, 2147483647, eniyiY, x, y) Then" & vbCrLf
    s = s & "                                    ust2 = y + mNy(i, o)" & vbCrLf
    s = s & "                                    If y < eniyiY Or (y = eniyiY And x < eniyiX) Or _" & vbCrLf
    s = s & "                                       (y = eniyiY And x = eniyiX And ust2 < eniyiUst) Then" & vbCrLf
    s = s & "                                        eniyiY = y: eniyiX = x: eniyiUst = ust2" & vbCrLf
    s = s & "                                        bo = o: xYer = x: yYer = y" & vbCrLf
    s = s & "                                    End If" & vbCrLf
    s = s & "                                End If" & vbCrLf
    s = s & "                            Else" & vbCrLf
    s = s & "                                If YerBul(i, o, eniyiUst, 2147483647, x, y) Then" & vbCrLf
    s = s & "                                    eniyiUst = y + mNy(i, o)" & vbCrLf
    s = s & "                                    bo = o: xYer = x: yYer = y" & vbCrLf
    s = s & "                                End If" & vbCrLf
    s = s & "                            End If" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                    Next o" & vbCrLf
    s = s & "                    ' Kýsýtlý yönlerle yer bulunamadýysa tüm yönler denenir" & vbCrLf
    s = s & "                    If bo >= 0 Or yonKurali < 2 Then Exit For" & vbCrLf
    s = s & "                Next tur" & vbCrLf
    s = s & "                If bo >= 0 Then" & vbCrLf
    s = s & "                    SekilIsaretle i, bo, xYer, yYer" & vbCrLf
    s = s & "                    placed(it) = True" & vbCrLf
    s = s & "                    pS(it) = plaka: pCX(it) = xYer: pCY(it) = yYer: pO(it) = bo" & vbCrLf
    s = s & "                    kalan = kalan - 1" & vbCrLf
    s = s & "                    konan = konan + 1" & vbCrLf
    s = s & "                    ust = yYer * mCz + mHo(i, bo)" & vbCrLf
    s = s & "                    If ust > plakaUst Then plakaUst = ust" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            If k Mod 25 = 0 Then" & vbCrLf
    s = s & "                DoEvents" & vbCrLf
    s = s & "                If durdur Then SekilDiz = -1: Exit Function" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "        If konan = 0 Then SekilDiz = -1: Exit Function" & vbCrLf
    s = s & "        toplamUst = toplamUst + plakaUst" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "    SekilDiz = plaka" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Nesnelerin kýsa kenarlarýnýn küçükten %15'lik dilimindeki deðer: ýzgara inceliði buna göre seçilir" & vbCrLf
    s = s & "' (birkaç çok küçük nesne ýzgarayý gereksiz inceltmesin)" & vbCrLf
    s = s & "Private Function TipikOlcu(ByVal m As Long) As Double" & vbCrLf
    s = s & "    Dim key() As Double, sira() As Long, i As Long, W As Double, H As Double, q As Long" & vbCrLf
    s = s & "    ReDim key(1 To m)" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        KaynakBoyut i, 0, W, H" & vbCrLf
    s = s & "        key(i) = -Min2(W, H)" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    sira = SiraOlustur(key, m)          ' kýsa kenara göre artan" & vbCrLf
    s = s & "    q = Int((m - 1) * 0.15) + 1" & vbCrLf
    s = s & "    TipikOlcu = -key(sira(q))" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Izgara hücresinin boyu (mm)." & vbCrLf
    s = s & "'   hedef: plaka enine en az düþecek hücre,  incelik: tipik nesnenin kýsa kenarýna düþecek hücre," & vbCrLf
    s = s & "'   enCokSutun: plaka enine en çok düþecek hücre" & vbCrLf
    s = s & "Private Function HucreSec(ByVal m As Long, ByVal usW As Double, ByVal usH As Double, ByVal hedef As Long, _" & vbCrLf
    s = s & "                          ByVal incelik As Long, ByVal enCokSutun As Long) As Double" & vbCrLf
    s = s & "    Dim cz As Double, c2 As Double" & vbCrLf
    s = s & "    cz = usW / hedef" & vbCrLf
    s = s & "    c2 = TipikOlcu(m) / incelik" & vbCrLf
    s = s & "    If c2 < cz Then cz = c2" & vbCrLf
    s = s & "    If cz < usW / enCokSutun Then cz = usW / enCokSutun" & vbCrLf
    s = s & "    If cz < 0.5 Then cz = 0.5" & vbCrLf
    s = s & "    If ((usW + pGap) / cz) * ((usH + pGap) / cz) > 3000000# Then cz = Sqr((usW + pGap) * (usH + pGap) / 3000000#)" & vbCrLf
    s = s & "    HucreSec = HucreUydur(m, cz)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bir ýzgara inceliðiyle dizer ve en iyi sonucu tam boþluða yaslar. Plaka sayýsýný döndürür (0: olmadý)." & vbCrLf
    s = s & "' Sonuç: eS() plakalar, eO() yönler, kx1()/ky1() konumlar (motor çerçevesi), toplamUst toplam boy." & vbCrLf
    s = s & "Private Function IzgaraDene(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal hedef As Long, _" & vbCrLf
    s = s & "                            ByVal incelik As Long, ByVal enCokSutun As Long, ByVal maksGecis As Long, _" & vbCrLf
    s = s & "                            ByVal usW As Double, ByVal usH As Double, ByVal aynaX As Boolean, ByVal aynaY As Boolean, _" & vbCrLf
    s = s & "                            ByVal t0 As Single, ByVal sureSinir As Single, ByVal yaslaSure As Single, _" & vbCrLf
    s = s & "                            ByRef toplamUst As Double) As Long" & vbCrLf
    s = s & "    Dim cz As Double, W As Double, H As Double, altSinir As Double, d As Double" & vbCrLf
    s = s & "    Dim i As Long, k As Long, gecis As Long, sira As Long, kuralSay As Long, iyilesmeyen As Long" & vbCrLf
    s = s & "    Dim key() As Double, ord() As Long, rast As Single" & vbCrLf
    s = s & "    Dim pS() As Long, pCX() As Long, pCY() As Long, pO() As Long" & vbCrLf
    s = s & "    Dim bCX() As Long, bCY() As Long, topE() As Double" & vbCrLf
    s = s & "    Dim s As Long, ust As Double, bestS As Long, bestUst As Double" & vbCrLf
    s = s & "    Dim imzalar() As Double, imzaSay As Long, imza As Double, q As Long, vardi As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Alt sýnýr: tek sýraya sýðan iþte boy en uzun nesneden kýsa olamaz" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        KaynakBoyut i, 0, W, H" & vbCrLf
    s = s & "        If allowRot Then d = Min2(W, H) Else d = H" & vbCrLf
    s = s & "        If d > altSinir Then altSinir = d" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    cz = HucreSec(m, usW, usH, hedef, incelik, enCokSutun)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    gUsW = usW: gUsH = usH" & vbCrLf
    s = s & "    gCols = -Int(-((usW + pGap) / cz)) + 1" & vbCrLf
    s = s & "    gRows = -Int(-((usH + pGap) / cz)) + 1" & vbCrLf
    s = s & "    MaskeleriKur m, cz, allowRot, aynaX, aynaY, usW, usH" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Her sýralama, yön seçme kurallarýnýn hepsiyle denenir" & vbCrLf
    s = s & "    If allowRot Then kuralSay = 4 Else kuralSay = 2" & vbCrLf
    s = s & "    ReDim key(1 To n)" & vbCrLf
    s = s & "    ReDim imzalar(1 To maksGecis)" & vbCrLf
    s = s & "    rast = Rnd(-1)" & vbCrLf
    s = s & "    Randomize 11" & vbCrLf
    s = s & "    For gecis = 1 To maksGecis" & vbCrLf
    s = s & "        sira = (gecis - 1) \ kuralSay + 1" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            i = iSrc(k)" & vbCrLf
    s = s & "            KaynakBoyut i, 0, W, H" & vbCrLf
    s = s & "            Select Case sira" & vbCrLf
    s = s & "                Case 1: key(k) = srcAlan(i)" & vbCrLf
    s = s & "                Case 2: key(k) = Max2(W, H) * 10000000000# + srcAlan(i)" & vbCrLf
    s = s & "                Case 3: key(k) = H * 10000000000# + srcAlan(i)" & vbCrLf
    s = s & "                Case 4: key(k) = W * 10000000000# + srcAlan(i)" & vbCrLf
    s = s & "                Case Else: key(k) = srcAlan(i) * (0.55 + 0.9 * Rnd)" & vbCrLf
    s = s & "            End Select" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "        ord = SiraOlustur(key, n)" & vbCrLf
    s = s & "        ' Ayný sýnýf sýrasý ayný kuralla daha önce denendiyse sonuç da ayný olur: atla" & vbCrLf
    s = s & "        imza = (gecis - 1) Mod kuralSay" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            imza = imza * 31# + srcSinif(iSrc(ord(k)))" & vbCrLf
    s = s & "            imza = imza - Int(imza / 2147483647#) * 2147483647#" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "        vardi = False" & vbCrLf
    s = s & "        For q = 1 To imzaSay" & vbCrLf
    s = s & "            If imzalar(q) = imza Then" & vbCrLf
    s = s & "                vardi = True" & vbCrLf
    s = s & "                Exit For" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        iyilesmeyen = iyilesmeyen + 1" & vbCrLf
    s = s & "        If Not vardi Then" & vbCrLf
    s = s & "            imzaSay = imzaSay + 1" & vbCrLf
    s = s & "            imzalar(imzaSay) = imza" & vbCrLf
    s = s & "            s = SekilDiz(n, ord, (gecis - 1) Mod kuralSay, pS, pCX, pCY, pO, ust)" & vbCrLf
    s = s & "            If s > 0 Then" & vbCrLf
    s = s & "                If bestS = 0 Or s < bestS Or (s = bestS And ust < bestUst - 0.01) Then" & vbCrLf
    s = s & "                    bestS = s: bestUst = ust" & vbCrLf
    s = s & "                    eS = pS: eO = pO: bCX = pCX: bCY = pCY" & vbCrLf
    s = s & "                    iyilesmeyen = 0" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        DoEvents" & vbCrLf
    s = s & "        If durdur Then Exit For" & vbCrLf
    s = s & "        If bestS > 0 Then" & vbCrLf
    s = s & "            ' Tek sýraya sýðdýysa daha iyisi olamaz; bir süredir iyileþme yoksa da aramayý býrak" & vbCrLf
    s = s & "            If bestS = 1 And bestUst <= altSinir + cz Then Exit For" & vbCrLf
    s = s & "            If gecis >= kuralSay * 2 And iyilesmeyen >= kuralSay * 3 Then Exit For" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If Abs(Timer - t0) > sureSinir Then Exit For" & vbCrLf
    s = s & "    Next gecis" & vbCrLf
    s = s & "    If bestS = 0 Then Exit Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Parçalarý komþularýna tam boþluk kalana dek aþaðý ve sola yasla" & vbCrLf
    s = s & "    ParcalariHazirla n, bCX, bCY, eO, aynaX, aynaY" & vbCrLf
    s = s & "    If n <= 2500 And Not durdur Then Sikistir n, eS, yaslaSure" & vbCrLf
    s = s & "    ReDim topE(1 To bestS)" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        If ky2(k) > topE(eS(k)) Then topE(eS(k)) = ky2(k)" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    toplamUst = 0" & vbCrLf
    s = s & "    For s = 1 To bestS" & vbCrLf
    s = s & "        toplamUst = toplamUst + topE(s)" & vbCrLf
    s = s & "    Next s" & vbCrLf
    s = s & "    IzgaraDene = bestS" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Gerçek þekil dizmesini dener. Dikdörtgen sonucundan iyiyse rS/rX/rY/rO'yu" & vbCrLf
    s = s & "' doldurur ve True döner." & vbCrLf
    s = s & "Private Function SekilYerlesimi(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal kalite As Long, _" & vbCrLf
    s = s & "                                ByVal usW As Double, ByVal usH As Double) As Boolean" & vbCrLf
    s = s & "    Dim i As Long, k As Long, s As Long, deneme As Long, denemeSay As Long, kuralSay As Long, siraSay As Long" & vbCrLf
    s = s & "    Dim aynaX As Boolean, aynaY As Boolean" & vbCrLf
    s = s & "    Dim hedefler(1 To 3) As Long, incelikler(1 To 3) As Long, sutunlar(1 To 3) As Long" & vbCrLf
    s = s & "    Dim sureSinir As Single, yaslaSure As Single, t0 As Single" & vbCrLf
    s = s & "    Dim zS() As Long, zO() As Long, zX() As Double, zY() As Double" & vbCrLf
    s = s & "    Dim bestS As Long, bestUst As Double, ust As Double, usHE As Double" & vbCrLf
    s = s & "    Dim rectUst As Double, topE() As Double, xe As Double, ye As Double, Wo As Double, Ho As Double" & vbCrLf
    s = s & "    Dim kutuSay As Long, sekilSay As Long, siraIle As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Dikdörtgen sonucunun toplam boyu" & vbCrLf
    s = s & "    For s = 1 To rSheets" & vbCrLf
    s = s & "        rectUst = rectUst + ustY(s) - pGap" & vbCrLf
    s = s & "    Next s" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        If srcTamam(i) Then sekilSay = sekilSay + 1 Else kutuSay = kutuSay + 1" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    If sekilSay = 0 Then" & vbCrLf
    s = s & "        If sekilApiYok Then" & vbCrLf
    s = s & "            sekilNot = ""Bu CorelDRAW sürümünde þekiller okunamadý, dikdörtgen dizme kullanýldý.""" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            sekilNot = ""Nesnelerin þekli okunamadý, dikdörtgen dizme kullanýldý.""" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    aynaX = (pBasla = 2 Or pBasla = 4)" & vbCrLf
    s = s & "    aynaY = (pBasla = 3 Or pBasla = 4)" & vbCrLf
    s = s & "    If allowRot Then kuralSay = 4 Else kuralSay = 2" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Arama düzeyi: kaç farklý ýzgara inceliði ve kaç sýralama denenecek; arama ve yaslama için süre sýnýrý" & vbCrLf
    s = s & "    Select Case kalite" & vbCrLf
    s = s & "        Case 0" & vbCrLf
    s = s & "            denemeSay = 1" & vbCrLf
    s = s & "            hedefler(1) = 100: incelikler(1) = 4: sutunlar(1) = 200" & vbCrLf
    s = s & "            siraSay = 1: sureSinir = 3: yaslaSure = 2" & vbCrLf
    s = s & "        Case 1" & vbCrLf
    s = s & "            denemeSay = 2" & vbCrLf
    s = s & "            hedefler(1) = 130: incelikler(1) = 4: sutunlar(1) = 260" & vbCrLf
    s = s & "            hedefler(2) = 190: incelikler(2) = 4: sutunlar(2) = 380" & vbCrLf
    s = s & "            siraSay = 4: sureSinir = 6: yaslaSure = 3" & vbCrLf
    s = s & "        Case Else" & vbCrLf
    s = s & "            denemeSay = 3" & vbCrLf
    s = s & "            hedefler(1) = 120: incelikler(1) = 4: sutunlar(1) = 240" & vbCrLf
    s = s & "            hedefler(2) = 170: incelikler(2) = 6: sutunlar(2) = 340" & vbCrLf
    s = s & "            hedefler(3) = 240: incelikler(3) = 8: sutunlar(3) = 480" & vbCrLf
    s = s & "            siraSay = 6: sureSinir = 20: yaslaSure = 6" & vbCrLf
    s = s & "    End Select" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Tek plakalýk dikdörtgen sonucundan belirgin uzun bir yerleþim iþe yaramaz: arama o boyla sýnýrlanýr" & vbCrLf
    s = s & "    ' (uzun ruloda ýzgara gereksiz büyümesin)" & vbCrLf
    s = s & "    usHE = usH" & vbCrLf
    s = s & "    If rSheets = 1 Then" & vbCrLf
    s = s & "        If rectUst * 1.05 + 10 < usHE Then usHE = rectUst * 1.05 + 10" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Bütün nesneler ayný þekildeyse önce sýra sýra dizme denenir" & vbCrLf
    s = s & "    lblBilgi.Caption = ""Gerçek þekil dizme...""" & vbCrLf
    s = s & "    DoEvents" & vbCrLf
    s = s & "    s = SiraDizme(n, m, allowRot, usW, usHE, aynaX, aynaY, yaslaSure, ust)" & vbCrLf
    s = s & "    If s > 0 Then" & vbCrLf
    s = s & "        bestS = s: bestUst = ust" & vbCrLf
    s = s & "        zS = kPl: zO = eO: zX = kx1: zY = ky1" & vbCrLf
    s = s & "        siraIle = True" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Çok sayýda tek tip nesnede sýra dizme yeterlidir; ýzgara aramasý atlanýr" & vbCrLf
    s = s & "    If Not (siraIle And n > 120) And Not durdur Then" & vbCrLf
    s = s & "        t0 = Timer" & vbCrLf
    s = s & "        For deneme = 1 To denemeSay" & vbCrLf
    s = s & "            lblBilgi.Caption = ""Gerçek þekil dizme...  "" & deneme & "" / "" & denemeSay" & vbCrLf
    s = s & "            DoEvents" & vbCrLf
    s = s & "            s = IzgaraDene(n, m, allowRot, hedefler(deneme), incelikler(deneme), sutunlar(deneme), _" & vbCrLf
    s = s & "                           kuralSay * siraSay, usW, usHE, aynaX, aynaY, t0, sureSinir, yaslaSure, ust)" & vbCrLf
    s = s & "            If s > 0 Then" & vbCrLf
    s = s & "                If bestS = 0 Or s < bestS Or (s = bestS And ust < bestUst - 0.01) Then" & vbCrLf
    s = s & "                    bestS = s: bestUst = ust" & vbCrLf
    s = s & "                    zS = eS: zO = eO: zX = kx1: zY = ky1" & vbCrLf
    s = s & "                    siraIle = False" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            If durdur Then Exit For" & vbCrLf
    s = s & "            If Abs(Timer - t0) > sureSinir Then Exit For" & vbCrLf
    s = s & "        Next deneme" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If bestS = 0 Then" & vbCrLf
    s = s & "        sekilNot = ""Gerçek þekil dizme sonuç vermedi, dikdörtgen dizme kullanýldý.""" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If Not (bestS < rSheets Or (bestS = rSheets And bestUst < rectUst - 0.5)) Then" & vbCrLf
    s = s & "        sekilNot = ""Bu iþ için dikdörtgen dizme daha kýsa sonuç verdi, o kullanýldý.""" & vbCrLf
    s = s & "        Exit Function" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Sonucu gerçek konumlara çevir (baþlangýç köþesine göre aynala)" & vbCrLf
    s = s & "    ReDim topE(1 To bestS)" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        KaynakBoyut iSrc(k), zO(k), Wo, Ho" & vbCrLf
    s = s & "        If zY(k) + Ho > topE(zS(k)) Then topE(zS(k)) = zY(k) + Ho" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        KaynakBoyut iSrc(k), zO(k), Wo, Ho" & vbCrLf
    s = s & "        xe = zX(k)" & vbCrLf
    s = s & "        ye = zY(k)" & vbCrLf
    s = s & "        If aynaX Then xe = usW - xe - Wo" & vbCrLf
    s = s & "        If aynaY Then" & vbCrLf
    s = s & "            If pRulo Then" & vbCrLf
    s = s & "                ye = topE(zS(k)) - ye - Ho" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                ye = usH - ye - Ho" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        rS(k) = zS(k): rX(k) = xe: rY(k) = ye: rO(k) = zO(k)" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    rSheets = bestS" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If siraIle Then" & vbCrLf
    s = s & "        sekilNot = ""Gerçek þekil dizme kullanýldý (sýralar iç içe).""" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        sekilNot = ""Gerçek þekil dizme kullanýldý.""" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If kutuSay > 0 Then sekilNot = sekilNot & "" "" & kutuSay & "" nesnenin þekli okunamadý, kutu sayýldý.""" & vbCrLf
    s = s & "    SekilYerlesimi = True" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Hücre boyunu en sýk görülen nesne ölçüsüne tam bölünecek þekilde ayarlar" & vbCrLf
    s = s & "' (ayný ölçüdeki nesneler aralarýnda boþluk kalmadan yan yana gelebilsin)" & vbCrLf
    s = s & "Private Function HucreUydur(ByVal m As Long, ByVal cz As Double) As Double" & vbCrLf
    s = s & "    Dim i As Long, j As Long, d As Double, W As Double, H As Double" & vbCrLf
    s = s & "    Dim enIyi As Double, enCok As Long, say As Long, W2 As Double, H2 As Double, kat As Long, yeni As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    HucreUydur = cz" & vbCrLf
    s = s & "    For i = 1 To m" & vbCrLf
    s = s & "        KaynakBoyut i, 0, W, H" & vbCrLf
    s = s & "        For j = 0 To 1" & vbCrLf
    s = s & "            If j = 0 Then d = W Else d = H" & vbCrLf
    s = s & "            say = 0" & vbCrLf
    s = s & "            For kat = 1 To m" & vbCrLf
    s = s & "                KaynakBoyut kat, 0, W2, H2" & vbCrLf
    s = s & "                If Abs(W2 - d) < 0.05 Then say = say + 1" & vbCrLf
    s = s & "                If Abs(H2 - d) < 0.05 Then say = say + 1" & vbCrLf
    s = s & "            Next kat" & vbCrLf
    s = s & "            If say > enCok Then enCok = say: enIyi = d" & vbCrLf
    s = s & "        Next j" & vbCrLf
    s = s & "        If i > 60 Then Exit For" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "    If enIyi <= 0 Then Exit Function" & vbCrLf
    s = s & "    kat = Int((enIyi + pGap) / cz + 0.5)" & vbCrLf
    s = s & "    If kat < 1 Then kat = 1" & vbCrLf
    s = s & "    yeni = (enIyi + pGap) / kat" & vbCrLf
    s = s & "    If yeni >= cz * 0.7 And yeni <= cz * 1.35 Then HucreUydur = yeni" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Sýkýþtýrma: parçalarý komþularýna tam boþluk kalana dek aþaðý ve sola yaslar ----------" & vbCrLf
    s = s & "' Izgara yerleþimi boþluðu ""en az"" olarak korur ama bir ýzgara gözü kadar fazlalýk býrakabilir." & vbCrLf
    s = s & "' Burada nesnelerin gerçek dýþ hatlarýyla ölçülerek o fazlalýk alýnýr." & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Yerleþimdeki parçalarýn dýþ hatlarýný motor çerçevesinde (mm) hazýrlar" & vbCrLf
    s = s & "Private Sub ParcalariHazirla(ByVal n As Long, pCX() As Long, pCY() As Long, pO() As Long, _" & vbCrLf
    s = s & "                             ByVal aynaX As Boolean, ByVal aynaY As Boolean)" & vbCrLf
    s = s & "    Dim k As Long, i As Long, j As Long, son As Long, toplam As Long, o As Long, p As Long, cevir As Long" & vbCrLf
    s = s & "    Dim W As Double, H As Double, Wo As Double, Ho As Double, ex As Double, ey As Double" & vbCrLf
    s = s & "    Dim u As Double, v As Double, t As Double, x0 As Double, y0 As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        i = iSrc(k)" & vbCrLf
    s = s & "        If srcTamam(i) Then toplam = toplam + srcAdet(i) Else toplam = toplam + 5" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    ReDim kX(1 To toplam): ReDim kY(1 To toplam)" & vbCrLf
    s = s & "    ReDim kYeni(1 To toplam): ReDim kEgri(1 To toplam): ReDim kSol(1 To toplam)" & vbCrLf
    s = s & "    ReDim kIlk(1 To n): ReDim kAdet(1 To n): ReDim kKont(1 To n)" & vbCrLf
    s = s & "    ReDim kx1(1 To n): ReDim ky1(1 To n): ReDim kx2(1 To n): ReDim ky2(1 To n)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Aynalama, zincirin dolu tarafýnýn hangi yanda kaldýðýný deðiþtirir" & vbCrLf
    s = s & "    cevir = 1" & vbCrLf
    s = s & "    If aynaX Then cevir = -cevir" & vbCrLf
    s = s & "    If aynaY Then cevir = -cevir" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        i = iSrc(k): o = pO(k)" & vbCrLf
    s = s & "        KaynakBoyut i, o, Wo, Ho" & vbCrLf
    s = s & "        x0 = pCX(k) * mCz: y0 = pCY(k) * mCz" & vbCrLf
    s = s & "        kx1(k) = x0: ky1(k) = y0: kx2(k) = x0 + Wo: ky2(k) = y0 + Ho" & vbCrLf
    s = s & "        kIlk(k) = p + 1" & vbCrLf
    s = s & "        If srcTamam(i) Then" & vbCrLf
    s = s & "            If pKontur Then" & vbCrLf
    s = s & "                ex = srcExL(i): ey = srcExB(i): W = srcOW(i): H = srcOH(i)" & vbCrLf
    s = s & "                kKont(k) = Max2(Max2(ex, ey), Max2(W - srcGW(i) - ex, H - srcGH(i) - ey))" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                ex = 0: ey = 0: W = srcGW(i): H = srcGH(i)" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            son = srcIlk(i) + srcAdet(i) - 1" & vbCrLf
    K_frmDizme_5 = s
End Function

Private Function K_frmDizme_6() As String
    Dim s As String
    s = s & "            For j = srcIlk(i) To son" & vbCrLf
    s = s & "                ' iç zincirler (ptSol = 2) yaslamada kullanýlmaz" & vbCrLf
    s = s & "                If ptSol(j) <> 2 Then" & vbCrLf
    s = s & "                    u = ptX(j) + ex: v = ptY(j) + ey" & vbCrLf
    s = s & "                    ' Dýþ hat kutusunun dýþýna taþamaz (ýzgara maskesi de kutuya sýðdýrýlýr; ikisi tutarlý olsun)" & vbCrLf
    s = s & "                    If u < 0 Then u = 0" & vbCrLf
    s = s & "                    If u > W Then u = W" & vbCrLf
    s = s & "                    If v < 0 Then v = 0" & vbCrLf
    s = s & "                    If v > H Then v = H" & vbCrLf
    s = s & "                    Select Case o" & vbCrLf
    s = s & "                        Case 1" & vbCrLf
    s = s & "                            t = u: u = H - v: v = t" & vbCrLf
    s = s & "                        Case 2" & vbCrLf
    s = s & "                            u = W - u: v = H - v" & vbCrLf
    s = s & "                        Case 3" & vbCrLf
    s = s & "                            t = u: u = v: v = W - t" & vbCrLf
    s = s & "                    End Select" & vbCrLf
    s = s & "                    If aynaX Then u = Wo - u" & vbCrLf
    s = s & "                    If aynaY Then v = Ho - v" & vbCrLf
    s = s & "                    p = p + 1" & vbCrLf
    s = s & "                    kX(p) = x0 + u: kY(p) = y0 + v" & vbCrLf
    s = s & "                    kYeni(p) = ptYeni(j)" & vbCrLf
    s = s & "                    kEgri(p) = ptEgri(j)" & vbCrLf
    s = s & "                    kSol(p) = ptSol(j) * cevir" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next j" & vbCrLf
    s = s & "        Else" & vbCrLf
    s = s & "            ' Þekli okunamayan nesne: kutusu (saat yönünün tersine çizilir: dolu taraf solda)" & vbCrLf
    s = s & "            p = p + 1: kX(p) = x0: kY(p) = y0: kYeni(p) = True: kSol(p) = 1" & vbCrLf
    s = s & "            p = p + 1: kX(p) = x0 + Wo: kY(p) = y0: kSol(p) = 1" & vbCrLf
    s = s & "            p = p + 1: kX(p) = x0 + Wo: kY(p) = y0 + Ho: kSol(p) = 1" & vbCrLf
    s = s & "            p = p + 1: kX(p) = x0: kY(p) = y0 + Ho: kSol(p) = 1" & vbCrLf
    s = s & "            p = p + 1: kX(p) = x0: kY(p) = y0: kSol(p) = 1" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        kAdet(k) = p - kIlk(k) + 1" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' a parçasýný (dx, dy) kadar taþýr" & vbCrLf
    s = s & "Private Sub ParcaTasi(ByVal a As Long, ByVal dx As Double, ByVal dy As Double)" & vbCrLf
    s = s & "    Dim j As Long" & vbCrLf
    s = s & "    For j = kIlk(a) To kIlk(a) + kAdet(a) - 1" & vbCrLf
    s = s & "        kX(j) = kX(j) + dx: kY(j) = kY(j) + dy" & vbCrLf
    s = s & "    Next j" & vbCrLf
    s = s & "    kx1(a) = kx1(a) + dx: kx2(a) = kx2(a) + dx" & vbCrLf
    s = s & "    ky1(a) = ky1(a) + dy: ky2(a) = ky2(a) + dy" & vbCrLf
    s = s & "    ' Sýralý listelerin ne kadar eskidiði (komþu ararken pay olarak eklenir)" & vbCrLf
    s = s & "    kKayX(a) = kKayX(a) + dx: kKayY(a) = kKayY(a) + dy" & vbCrLf
    s = s & "    If Abs(kKayX(a)) > kSapX Then kSapX = Abs(kKayX(a))" & vbCrLf
    s = s & "    If Abs(kKayY(a)) > kSapY Then kSapY = Abs(kKayY(a))" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' o() sýrasýný key'e göre artan olacak þekilde yerinde düzeltir (neredeyse sýralý giriþte hýzlýdýr)" & vbCrLf
    s = s & "Private Sub SiraYenile(o() As Long, key() As Double, ByVal n As Long)" & vbCrLf
    s = s & "    Dim i As Long, j As Long, t As Long, kt As Double" & vbCrLf
    s = s & "    For i = 2 To n" & vbCrLf
    s = s & "        t = o(i): kt = key(t)" & vbCrLf
    s = s & "        j = i - 1" & vbCrLf
    s = s & "        Do While j >= 1" & vbCrLf
    s = s & "            If key(o(j)) > kt Then" & vbCrLf
    s = s & "                o(j + 1) = o(j)" & vbCrLf
    s = s & "                j = j - 1" & vbCrLf
    s = s & "            Else" & vbCrLf
    s = s & "                Exit Do" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        o(j + 1) = t" & vbCrLf
    s = s & "    Next i" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Parçalarý x'e ve y'ye göre sýralar; o andaki deðerleri saklar (komþu adayý aramak için)." & vbCrLf
    s = s & "' ilk: diziler baþtan kurulur." & vbCrLf
    s = s & "Private Sub SiralariKur(ByVal n As Long, ByVal ilk As Boolean)" & vbCrLf
    s = s & "    Dim k As Long" & vbCrLf
    s = s & "    If ilk Then" & vbCrLf
    s = s & "        ReDim kSiraX(1 To n): ReDim kSiraY(1 To n)" & vbCrLf
    s = s & "        ReDim kAnlikX(1 To n): ReDim kAnlikY(1 To n)" & vbCrLf
    s = s & "        ReDim kKayX(1 To n): ReDim kKayY(1 To n)" & vbCrLf
    s = s & "        kEnGenisX = 0: kEnGenisY = 0: kEnKont = 0" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            kSiraX(k) = k: kSiraY(k) = k" & vbCrLf
    s = s & "            If kx2(k) - kx1(k) > kEnGenisX Then kEnGenisX = kx2(k) - kx1(k)" & vbCrLf
    s = s & "            If ky2(k) - ky1(k) > kEnGenisY Then kEnGenisY = ky2(k) - ky1(k)" & vbCrLf
    s = s & "            If kKont(k) > kEnKont Then kEnKont = kKont(k)" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        kAnlikX(k) = kx1(k): kAnlikY(k) = ky1(k)" & vbCrLf
    s = s & "        kKayX(k) = 0: kKayY(k) = 0" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    kSapX = 0: kSapY = 0" & vbCrLf
    s = s & "    SiraYenile kSiraX, kAnlikX, n" & vbCrLf
    s = s & "    SiraYenile kSiraY, kAnlikY, n" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' sira içinde anlik >= deger olan ilk yer (yoksa n + 1)" & vbCrLf
    s = s & "Private Function IlkAday(sira() As Long, anlik() As Double, ByVal n As Long, ByVal esik As Double) As Long" & vbCrLf
    s = s & "    Dim lo As Long, hi As Long, orta As Long" & vbCrLf
    s = s & "    lo = 1: hi = n + 1" & vbCrLf
    s = s & "    Do While lo < hi" & vbCrLf
    s = s & "        orta = (lo + hi) \ 2" & vbCrLf
    s = s & "        If anlik(sira(orta)) < esik Then lo = orta + 1 Else hi = orta" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "    IlkAday = lo" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' a parçasý b parçasýna doðru yon yönünde (0: aþaðý, 1: sola) en çok ne kadar kayabilir (en fazla dMaks)" & vbCrLf
    s = s & "Private Function CiftPayi(ByVal a As Long, ByVal b As Long, ByVal yon As Long, ByVal dMaks As Double, _" & vbCrLf
    s = s & "                          ByVal basA As Long, ByVal basB As Long) As Double" & vbCrLf
    s = s & "    Dim gg As Double" & vbCrLf
    s = s & "    gg = pGap + kKont(a) + kKont(b)" & vbCrLf
    s = s & "    If yon = 0 Then" & vbCrLf
    s = s & "        CiftPayi = KaymaPayi(a, b, gg, dMaks, kX, kY, kx1, kx2, ky1, ky2, 1, basA, basB)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        ' sola kayma: eksenler yer deðiþtirir (çerçeve aynalanmýþ olur)" & vbCrLf
    s = s & "        CiftPayi = KaymaPayi(a, b, gg, dMaks, kY, kX, ky1, ky2, kx1, kx2, -1, basA, basB)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' a parçasý yon yönünde (0: aþaðý, 1: sola) en çok ne kadar kayabilir (en fazla dMaks)." & vbCrLf
    s = s & "' pS(): parçalarýn plakasý (yalnýzca ayný plakadakiler birbirini engeller)" & vbCrLf
    s = s & "Private Function SerbestPay(ByVal n As Long, pS() As Long, ByVal a As Long, ByVal yon As Long, _" & vbCrLf
    s = s & "                            ByVal dMaks As Double) As Double" & vbCrLf
    s = s & "    Dim d As Double, c As Double, ggMaks As Double, eng As Long, q As Long, b As Long" & vbCrLf
    s = s & "    Dim altDeger As Double, ustDeger As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    d = dMaks" & vbCrLf
    s = s & "    If d <= 0.000001 Then Exit Function" & vbCrLf
    s = s & "    ggMaks = pGap + kKont(a) + kEnKont" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Önce son engel olan parçaya, son deðme yerinden baþlayarak bak: çoðu zaman pay hemen sýfýr çýkar" & vbCrLf
    s = s & "    eng = kEngel(yon, a)" & vbCrLf
    s = s & "    If eng > 0 And eng <> a Then" & vbCrLf
    s = s & "        If pS(eng) = pS(a) Then" & vbCrLf
    s = s & "            c = CiftPayi(a, eng, yon, d, kEngJA(yon, a), kEngJB(yon, a))" & vbCrLf
    s = s & "            If c < d Then" & vbCrLf
    s = s & "                d = c" & vbCrLf
    s = s & "                If kSonJA >= 0 Then kEngJA(yon, a) = kSonJA" & vbCrLf
    s = s & "                If kSonJB >= 0 Then kEngJB(yon, a) = kSonJB" & vbCrLf
    s = s & "                If d <= 0.000001 Then Exit Function" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If yon = 0 Then" & vbCrLf
    s = s & "        ' aþaðý kaymada x'i yakýn olanlar adaydýr" & vbCrLf
    s = s & "        altDeger = kx1(a) - ggMaks - kEnGenisX - kSapX" & vbCrLf
    s = s & "        ustDeger = kx2(a) + ggMaks + kSapX" & vbCrLf
    s = s & "        q = IlkAday(kSiraX, kAnlikX, n, altDeger)" & vbCrLf
    s = s & "        Do While q <= n" & vbCrLf
    s = s & "            b = kSiraX(q)" & vbCrLf
    s = s & "            If kAnlikX(b) >= ustDeger Then Exit Do" & vbCrLf
    s = s & "            If b <> a And b <> eng Then" & vbCrLf
    s = s & "                If pS(b) = pS(a) Then" & vbCrLf
    s = s & "                    c = CiftPayi(a, b, yon, d, 0, 0)" & vbCrLf
    s = s & "                    If c < d Then" & vbCrLf
    s = s & "                        d = c" & vbCrLf
    s = s & "                        kEngel(yon, a) = b: kEngJA(yon, a) = 0: kEngJB(yon, a) = 0" & vbCrLf
    s = s & "                        If kSonJA >= 0 Then kEngJA(yon, a) = kSonJA" & vbCrLf
    s = s & "                        If kSonJB >= 0 Then kEngJB(yon, a) = kSonJB" & vbCrLf
    s = s & "                        If d <= 0.000001 Then Exit Function" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            q = q + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        ' sola kaymada y'si yakýn olanlar adaydýr" & vbCrLf
    s = s & "        altDeger = ky1(a) - ggMaks - kEnGenisY - kSapY" & vbCrLf
    s = s & "        ustDeger = ky2(a) + ggMaks + kSapY" & vbCrLf
    s = s & "        q = IlkAday(kSiraY, kAnlikY, n, altDeger)" & vbCrLf
    s = s & "        Do While q <= n" & vbCrLf
    s = s & "            b = kSiraY(q)" & vbCrLf
    s = s & "            If kAnlikY(b) >= ustDeger Then Exit Do" & vbCrLf
    s = s & "            If b <> a And b <> eng Then" & vbCrLf
    s = s & "                If pS(b) = pS(a) Then" & vbCrLf
    s = s & "                    c = CiftPayi(a, b, yon, d, 0, 0)" & vbCrLf
    s = s & "                    If c < d Then" & vbCrLf
    s = s & "                        d = c" & vbCrLf
    s = s & "                        kEngel(yon, a) = b: kEngJA(yon, a) = 0: kEngJB(yon, a) = 0" & vbCrLf
    s = s & "                        If kSonJA >= 0 Then kEngJA(yon, a) = kSonJA" & vbCrLf
    s = s & "                        If kSonJB >= 0 Then kEngJB(yon, a) = kSonJB" & vbCrLf
    s = s & "                        If d <= 0.000001 Then Exit Function" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            q = q + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    SerbestPay = d" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Plaka kenarýna olan uzaklýk (en fazla sinir)" & vbCrLf
    s = s & "Private Function TabanPayi(ByVal a As Long, ByVal yon As Long, ByVal sinir As Double) As Double" & vbCrLf
    s = s & "    Dim d As Double" & vbCrLf
    s = s & "    If yon = 0 Then d = ky1(a) Else d = kx1(a)" & vbCrLf
    s = s & "    If d > sinir Then d = sinir" & vbCrLf
    s = s & "    TabanPayi = d" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub ParcaKaydir(ByVal a As Long, ByVal yon As Long, ByVal d As Double)" & vbCrLf
    s = s & "    If yon = 0 Then ParcaTasi a, 0, -d Else ParcaTasi a, -d, 0" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' a parçasýný yon yönünde bir engele dayanana dek kaydýrýr; toplam kaymayý döndürür." & vbCrLf
    s = s & "' Her adým en çok sinir kadardýr (kýsa adýmda komþu taramasý ucuzdur)." & vbCrLf
    s = s & "Private Function TamKaydir(ByVal n As Long, pS() As Long, ByVal a As Long, ByVal yon As Long, _" & vbCrLf
    s = s & "                           ByVal sinir As Double) As Double" & vbCrLf
    s = s & "    Dim toplam As Double, tekrar As Long, istenen As Double, d As Double" & vbCrLf
    s = s & "    istenen = TabanPayi(a, yon, sinir)" & vbCrLf
    s = s & "    Do While istenen > 0.000001" & vbCrLf
    s = s & "        d = SerbestPay(n, pS, a, yon, istenen)" & vbCrLf
    s = s & "        If d <= 0.000001 Then Exit Do" & vbCrLf
    s = s & "        ParcaKaydir a, yon, d" & vbCrLf
    s = s & "        toplam = toplam + d" & vbCrLf
    s = s & "        ' Ýstenen kadar kaydýysa önü hâlâ açýktýr: sürdür. Çok küçük bir kayma da, uç uca deðen" & vbCrLf
    s = s & "        ' iki köþenin birbirini sýyýrýp geçtiðini gösterir: asýl dayanacaðý yere gelene dek sürdür." & vbCrLf
    s = s & "        If d < istenen - 0.000001 And d >= 0.002 Then Exit Do" & vbCrLf
    s = s & "        tekrar = tekrar + 1" & vbCrLf
    s = s & "        If tekrar >= 60 Then Exit Do" & vbCrLf
    s = s & "        istenen = TabanPayi(a, yon, sinir)" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "    TamKaydir = toplam" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Function SureDoldu() As Boolean" & vbCrLf
    s = s & "    SureDoldu = (Abs(Timer - kBaslangic) > kSure)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Parçalarý aþaðý ve sola yaslar; hiçbiri kýpýrdamayana dek yineler." & vbCrLf
    s = s & "' Önce hepsi aþaðý (alttakinden baþlayarak), sonra hepsi sola (soldakinden baþlayarak)." & vbCrLf
    s = s & "' Süre dolarsa ya da durdurulursa o ana kadarki (her zaman geçerli) yerleþimle býrakýlýr." & vbCrLf
    s = s & "Private Sub Oturt(ByVal n As Long, pS() As Long, ByVal sinir As Double)" & vbCrLf
    s = s & "    Dim tur As Long, yon As Long, q As Long, a As Long, k As Long, ic As Long" & vbCrLf
    s = s & "    Dim hareket As Double, h As Double, h2 As Double, oynadi() As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim oynadi(1 To n)" & vbCrLf
    s = s & "    For tur = 1 To 40" & vbCrLf
    s = s & "        hareket = 0" & vbCrLf
    s = s & "        For k = 1 To n" & vbCrLf
    s = s & "            oynadi(k) = False" & vbCrLf
    s = s & "        Next k" & vbCrLf
    s = s & "        For yon = 0 To 1" & vbCrLf
    s = s & "            SiralariKur n, False" & vbCrLf
    s = s & "            For q = 1 To n" & vbCrLf
    s = s & "                If yon = 0 Then a = kSiraY(q) Else a = kSiraX(q)" & vbCrLf
    s = s & "                h = TamKaydir(n, pS, a, yon, sinir)" & vbCrLf
    s = s & "                If h > hareket Then hareket = h" & vbCrLf
    s = s & "                If h >= 0.0005 Then oynadi(a) = True" & vbCrLf
    s = s & "                If q Mod 40 = 0 Then" & vbCrLf
    s = s & "                    DoEvents" & vbCrLf
    s = s & "                    If durdur Then Exit Sub" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next q" & vbCrLf
    s = s & "            If SureDoldu() Then Exit Sub" & vbCrLf
    s = s & "        Next yon" & vbCrLf
    s = s & "        If hareket < 0.0005 Then Exit For" & vbCrLf
    s = s & "        ' Ýki eðik kenarýn arasýna sýkýþan parça her turda biraz aþaðý, biraz sola kayarak yerine" & vbCrLf
    s = s & "        ' yaklaþýr. Ýkinci turdan sonra hâlâ oynayan parçalar tek tek, yerlerine oturana dek sürdürülür." & vbCrLf
    s = s & "        If tur >= 2 Then" & vbCrLf
    s = s & "            SiralariKur n, False" & vbCrLf
    s = s & "            For q = 1 To n" & vbCrLf
    s = s & "                a = kSiraY(q)" & vbCrLf
    s = s & "                If oynadi(a) Then" & vbCrLf
    s = s & "                    For ic = 1 To 30" & vbCrLf
    s = s & "                        h = TamKaydir(n, pS, a, 0, sinir)" & vbCrLf
    s = s & "                        h2 = TamKaydir(n, pS, a, 1, sinir)" & vbCrLf
    s = s & "                        If h2 > h Then h = h2" & vbCrLf
    s = s & "                        If h < 0.0005 Then Exit For" & vbCrLf
    s = s & "                    Next ic" & vbCrLf
    s = s & "                    DoEvents" & vbCrLf
    s = s & "                    If durdur Then Exit Sub" & vbCrLf
    s = s & "                    If SureDoldu() Then Exit Sub" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next q" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next tur" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Izgara yerleþimini gerçek dýþ hatlara göre tam boþluða yaslar." & vbCrLf
    s = s & "' sure: en çok bu kadar saniye (süre dolunca o ana kadarki geçerli yerleþimle býrakýlýr)" & vbCrLf
    s = s & "Private Sub Sikistir(ByVal n As Long, pS() As Long, ByVal sure As Single)" & vbCrLf
    s = s & "    ReDim kEngel(0 To 1, 1 To n): ReDim kEngJA(0 To 1, 1 To n): ReDim kEngJB(0 To 1, 1 To n)" & vbCrLf
    s = s & "    kBaslangic = Timer: kSure = sure" & vbCrLf
    s = s & "    SiralariKur n, True" & vbCrLf
    s = s & "    Oturt n, pS, 2.5 * mCz + 1" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Kenarýn g kadar þiþirilmiþ hâlinin (stadyum) px sütunundaki üst ve alt sýnýrý." & vbCrLf
    s = s & "' marj: yanlardan bu kadar içeri girmeyen nokta kenarý görmez (bkz. KaymaPayi)." & vbCrLf
    s = s & "Private Function Stadyum(ByVal px As Double, ByVal q1x As Double, ByVal q1y As Double, ByVal q2x As Double, _" & vbCrLf
    s = s & "                         ByVal q2y As Double, ByVal g As Double, ByVal marj As Double, _" & vbCrLf
    s = s & "                         ByRef ust As Double, ByRef alt As Double) As Boolean" & vbCrLf
    s = s & "    Dim xmin As Double, xmax As Double, dx As Double, dy As Double, hh As Double, uz As Double" & vbCrLf
    s = s & "    Dim nx As Double, ny As Double, t As Double, y As Double, var As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If q1x < q2x Then" & vbCrLf
    s = s & "        xmin = q1x: xmax = q2x" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        xmin = q2x: xmax = q1x" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    If px <= xmin - g + marj Or px >= xmax + g - marj Then Exit Function" & vbCrLf
    s = s & "    ust = -1E+30: alt = 1E+30" & vbCrLf
    s = s & "    If g > 0 Then" & vbCrLf
    s = s & "        ' uçlardaki yarým daireler" & vbCrLf
    s = s & "        dx = px - q1x" & vbCrLf
    s = s & "        If Abs(dx) < g - marj Then" & vbCrLf
    s = s & "            hh = Sqr(g * g - dx * dx)" & vbCrLf
    s = s & "            If q1y + hh > ust Then ust = q1y + hh" & vbCrLf
    s = s & "            If q1y - hh < alt Then alt = q1y - hh" & vbCrLf
    s = s & "            var = True" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        dx = px - q2x" & vbCrLf
    s = s & "        If Abs(dx) < g - marj Then" & vbCrLf
    s = s & "            hh = Sqr(g * g - dx * dx)" & vbCrLf
    s = s & "            If q2y + hh > ust Then ust = q2y + hh" & vbCrLf
    s = s & "            If q2y - hh < alt Then alt = q2y - hh" & vbCrLf
    s = s & "            var = True" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    ' kenara koþut iki doðru" & vbCrLf
    s = s & "    dx = q2x - q1x: dy = q2y - q1y" & vbCrLf
    s = s & "    If Abs(dx) > 0.000000001 Then" & vbCrLf
    s = s & "        uz = Sqr(dx * dx + dy * dy)" & vbCrLf
    s = s & "        nx = -dy / uz: ny = dx / uz" & vbCrLf
    s = s & "        t = (px - q1x - g * nx) / dx" & vbCrLf
    s = s & "        If t >= 0 And t <= 1 Then" & vbCrLf
    s = s & "            y = q1y + t * dy + g * ny" & vbCrLf
    s = s & "            If y > ust Then ust = y" & vbCrLf
    s = s & "            If y < alt Then alt = y" & vbCrLf
    s = s & "            var = True" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If g > 0 Then" & vbCrLf
    s = s & "            t = (px - q1x + g * nx) / dx" & vbCrLf
    s = s & "            If t >= 0 And t <= 1 Then" & vbCrLf
    s = s & "                y = q1y + t * dy - g * ny" & vbCrLf
    s = s & "                If y > ust Then ust = y" & vbCrLf
    s = s & "                If y < alt Then alt = y" & vbCrLf
    s = s & "                var = True" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    Stadyum = var" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' a parçasý, b parçasýna g mesafe kalana dek -V yönünde en çok ne kadar kayabilir? (en fazla dMaks)" & vbCrLf
    s = s & "'   U(), V(): nokta koordinatlarý (kayma -V yönünde);  u1()..v2(): parça kutularý." & vbCrLf
    s = s & "'   cev: çerçevenin eli (+1: U saða V yukarý ile ayný elde, -1: aynalý); kenarýn dolu yanýný bulmak için." & vbCrLf
    s = s & "'   basA, basB: kenar taramasýna hangi kenardan baþlanacaðý (son deðme yeri)." & vbCrLf
    s = s & "'   kSonJA / kSonJB: en küçük payýn bulunduðu kenar (bulunmadýysa -1)." & vbCrLf
    s = s & "' Kenarlarýn uçlarýndan UC kadar içerideki noktalar (sonda) karþý parçanýn kenarlarýna göre sýnanýr." & vbCrLf
    s = s & "Private Function KaymaPayi(ByVal a As Long, ByVal b As Long, ByVal g As Double, ByVal dMaks As Double, _" & vbCrLf
    s = s & "                           U() As Double, V() As Double, u1() As Double, u2() As Double, _" & vbCrLf
    s = s & "                           v1() As Double, v2() As Double, ByVal cev As Long, _" & vbCrLf
    s = s & "                           ByVal basA As Long, ByVal basB As Long) As Double" & vbCrLf
    s = s & "    Const TOL As Double = 0.000001" & vbCrLf
    s = s & "    Const UC As Double = 0.0002" & vbCrLf
    s = s & "    Const EGRI_PAYI As Double = 0.06    ' eðriler doðru parçalarýyla temsil edildiði için ek pay" & vbCrLf
    s = s & "    Const BINME As Double = 0.00002     ' boþluk 0 iken bu kadar iç içe geçmiþ kenarlar ""deðiyor"" sayýlýr" & vbCrLf
    s = s & "    Dim d As Double, c As Double, c2 As Double, ek As Double, marj As Double" & vbCrLf
    s = s & "    Dim ax1 As Double, ax2 As Double, ay1 As Double, ay2 As Double" & vbCrLf
    s = s & "    Dim bx1 As Double, bx2 As Double, by1 As Double, by2 As Double" & vbCrLf
    s = s & "    Dim ilkA As Long, sonA As Long, ilkB As Long, sonB As Long, adetA As Long, adetB As Long" & vbCrLf
    s = s & "    Dim j As Long, jj As Long, m As Long, tp As Long, sifir As Boolean" & vbCrLf
    s = s & "    Dim p1x As Double, p1y As Double, p2x As Double, p2y As Double, uz As Double, f As Double" & vbCrLf
    s = s & "    Dim px As Double, py As Double, vx As Double, vy As Double" & vbCrLf
    s = s & "    Dim q1x As Double, q1y As Double, q2x As Double, q2y As Double" & vbCrLf
    s = s & "    Dim xmin As Double, xmax As Double, enAlt As Double, enUst As Double, segAlt As Double" & vbCrLf
    s = s & "    Dim ust As Double, alt As Double, xk As Double, yk As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    kSonJA = -1: kSonJB = -1" & vbCrLf
    s = s & "    d = dMaks" & vbCrLf
    s = s & "    KaymaPayi = d" & vbCrLf
    s = s & "    ax1 = u1(a): ax2 = u2(a): ay1 = v1(a): ay2 = v2(a)" & vbCrLf
    s = s & "    bx1 = u1(b): bx2 = u2(b): by1 = v1(b): by2 = v2(b)" & vbCrLf
    s = s & "    If bx2 + g <= ax1 Or bx1 - g >= ax2 Then Exit Function" & vbCrLf
    s = s & "    If by1 >= ay2 Then Exit Function" & vbCrLf
    s = s & "    If ay1 - by2 - g >= d Then Exit Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    sifir = (g <= TOL)" & vbCrLf
    s = s & "    ' Yan pay: bir köþeye dayanarak duran parça o köþeye boþluktan 0,0002 mm kadar yakýn kalabilir" & vbCrLf
    s = s & "    ' (köþenin kendisi deðil hemen yaný ölçülür). Öbür yönde kayarken bu kadarcýk yakýnlýk engel" & vbCrLf
    s = s & "    ' sayýlmasýn diye stadyumlarýn yan uçlarýndaki 0,0005 mm'lik dilim görülmez." & vbCrLf
    s = s & "    If sifir Then" & vbCrLf
    s = s & "        marj = TOL" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        marj = 0.0005" & vbCrLf
    s = s & "        If marj > g / 4 Then marj = g / 4" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    ilkA = kIlk(a): sonA = ilkA + kAdet(a) - 1" & vbCrLf
    s = s & "    ilkB = kIlk(b): sonB = ilkB + kAdet(b) - 1" & vbCrLf
    s = s & "    adetA = sonA - ilkA: adetB = sonB - ilkB" & vbCrLf
    s = s & "    If basA >= adetA Then basA = 0" & vbCrLf
    s = s & "    If basB >= adetB Then basB = 0" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 1) a'nýn kenar uçlarý b'nin kenarlarýna" & vbCrLf
    s = s & "    For jj = 0 To adetA - 1" & vbCrLf
    s = s & "        j = ilkA + 1 + basA + jj" & vbCrLf
    s = s & "        If j > sonA Then j = j - adetA" & vbCrLf
    s = s & "        If Not kYeni(j) Then" & vbCrLf
    s = s & "            p1x = U(j - 1): p1y = V(j - 1): p2x = U(j): p2y = V(j)" & vbCrLf
    s = s & "            If p1y < p2y Then enAlt = p1y Else enAlt = p2y" & vbCrLf
    s = s & "            If enAlt - by2 - g < d Then" & vbCrLf
    s = s & "                If (p1x > bx1 - g Or p2x > bx1 - g) And (p1x < bx2 + g Or p2x < bx2 + g) Then" & vbCrLf
    s = s & "                    uz = Sqr((p2x - p1x) * (p2x - p1x) + (p2y - p1y) * (p2y - p1y))" & vbCrLf
    s = s & "                    For tp = 1 To 2" & vbCrLf
    s = s & "                        ' sonda noktasý kenarýn ucundan UC kadar içeridedir; (vx, vy) o ucun kendisidir" & vbCrLf
    s = s & "                        If uz > 3 * UC Then" & vbCrLf
    s = s & "                            f = UC / uz" & vbCrLf
    s = s & "                            If tp = 1 Then" & vbCrLf
    s = s & "                                px = p1x + (p2x - p1x) * f: py = p1y + (p2y - p1y) * f" & vbCrLf
    s = s & "                                vx = p1x: vy = p1y" & vbCrLf
    s = s & "                            Else" & vbCrLf
    s = s & "                                px = p2x - (p2x - p1x) * f: py = p2y - (p2y - p1y) * f" & vbCrLf
    s = s & "                                vx = p2x: vy = p2y" & vbCrLf
    s = s & "                            End If" & vbCrLf
    s = s & "                        Else" & vbCrLf
    s = s & "                            px = (p1x + p2x) / 2: py = (p1y + p2y) / 2" & vbCrLf
    s = s & "                            vx = px: vy = py" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                        If py - by2 - g < d And px > bx1 - g And px < bx2 + g Then" & vbCrLf
    s = s & "                            For m = ilkB + 1 To sonB" & vbCrLf
    s = s & "                                If Not kYeni(m) Then" & vbCrLf
    s = s & "                                    q1x = U(m - 1): q2x = U(m)" & vbCrLf
    s = s & "                                    If q1x < q2x Then" & vbCrLf
    s = s & "                                        xmin = q1x: xmax = q2x" & vbCrLf
    s = s & "                                    Else" & vbCrLf
    s = s & "                                        xmin = q2x: xmax = q1x" & vbCrLf
    s = s & "                                    End If" & vbCrLf
    s = s & "                                    If px > xmin - g + marj And px < xmax + g - marj Then" & vbCrLf
    s = s & "                                        q1y = V(m - 1): q2y = V(m)" & vbCrLf
    s = s & "                                        If q1y > q2y Then enUst = q1y Else enUst = q2y" & vbCrLf
    s = s & "                                        If enUst + g > py - d Then" & vbCrLf
    s = s & "                                            If Stadyum(px, q1x, q1y, q2x, q2y, g, marj, ust, alt) Then" & vbCrLf
    s = s & "                                                If kEgri(m) Then ek = EGRI_PAYI Else ek = 0" & vbCrLf
    s = s & "                                                If sifir Then" & vbCrLf
    s = s & "                                                    ' Boþluk 0: aþaðý inen nokta b'ye ancak üstü açýk (dolu yaný altta) bir" & vbCrLf
    s = s & "                                                    ' kenardan girebilir. Alttan deðilen kenar kaymayý engellemez." & vbCrLf
    s = s & "                                                    ' Kenarýn çok az (BINME) altýnda kalan nokta da kenara deðiyor sayýlýr:" & vbCrLf
    s = s & "                                                    ' sayý yuvarlamasýndan gelen kýl payý binmeler parçayý öbürünün içine sokmasýn." & vbCrLf
    s = s & "                                                    If kSol(m) * (q2x - q1x) * cev <= 0 And py >= ust - BINME Then" & vbCrLf
    s = s & "                                                        c = py - ust" & vbCrLf
    s = s & "                                                        ' Mesafe sonda noktasýndan deðil köþenin kendisinden ölçülür (taþma olmasýn):" & vbCrLf
    s = s & "                                                        ' köþe kenarýn üstündeyse köþe-kenar arasý, kenarýn ucunu aþmýþsa" & vbCrLf
    s = s & "                                                        ' a'nýn kenarý ile b'nin o ucu arasý." & vbCrLf
    s = s & "                                                        If vx >= xmin And vx <= xmax Then" & vbCrLf
    s = s & "                                                            c2 = vy - (q1y + (vx - q1x) * (q2y - q1y) / (q2x - q1x))" & vbCrLf
    s = s & "                                                        Else" & vbCrLf
    s = s & "                                                            If vx < xmin Then xk = xmin Else xk = xmax" & vbCrLf
    s = s & "                                                            If q1x = xk Then yk = q1y Else yk = q2y" & vbCrLf
    s = s & "                                                            c2 = vy + (xk - vx) * (py - vy) / (px - vx) - yk" & vbCrLf
    s = s & "                                                        End If" & vbCrLf
    s = s & "                                                        If c2 < c Then c = c2" & vbCrLf
    s = s & "                                                        c = c - ek" & vbCrLf
    s = s & "                                                        If c < 0 Then c = 0" & vbCrLf
    s = s & "                                                        If c < d Then" & vbCrLf
    s = s & "                                                            d = c" & vbCrLf
    s = s & "                                                            kSonJA = j - ilkA - 1" & vbCrLf
    s = s & "                                                        End If" & vbCrLf
    s = s & "                                                    End If" & vbCrLf
    s = s & "                                                ElseIf py >= ust - TOL Then" & vbCrLf
    s = s & "                                                    c = py - ust - ek" & vbCrLf
    s = s & "                                                    If c < 0 Then c = 0" & vbCrLf
    s = s & "                                                    If c < d Then" & vbCrLf
    s = s & "                                                        d = c" & vbCrLf
    s = s & "                                                        kSonJA = j - ilkA - 1" & vbCrLf
    s = s & "                                                    End If" & vbCrLf
    s = s & "                                                ElseIf py > alt + TOL Then" & vbCrLf
    s = s & "                                                    ' nokta þiþirilmiþ kenarýn içinde: daha da girecekse dur" & vbCrLf
    s = s & "                                                    If py >= (ust + alt) / 2 Then" & vbCrLf
    s = s & "                                                        d = 0" & vbCrLf
    s = s & "                                                        kSonJA = j - ilkA - 1" & vbCrLf
    s = s & "                                                    End If" & vbCrLf
    s = s & "                                                End If" & vbCrLf
    s = s & "                                            End If" & vbCrLf
    s = s & "                                        End If" & vbCrLf
    s = s & "                                    End If" & vbCrLf
    s = s & "                                End If" & vbCrLf
    s = s & "                            Next m" & vbCrLf
    s = s & "                        End If" & vbCrLf
    s = s & "                        If uz <= 3 * UC Then Exit For" & vbCrLf
    s = s & "                    Next tp" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        If d <= 0 Then Exit For" & vbCrLf
    s = s & "    Next jj" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' 2) b'nin kenar uçlarý a'nýn kenarlarýna" & vbCrLf
    s = s & "    If d > 0 Then" & vbCrLf
    s = s & "        For jj = 0 To adetB - 1" & vbCrLf
    s = s & "            j = ilkB + 1 + basB + jj" & vbCrLf
    s = s & "            If j > sonB Then j = j - adetB" & vbCrLf
    s = s & "            If Not kYeni(j) Then" & vbCrLf
    s = s & "                p1x = U(j - 1): p1y = V(j - 1): p2x = U(j): p2y = V(j)" & vbCrLf
    s = s & "                If p1y > p2y Then" & vbCrLf
    s = s & "                    enUst = p1y: enAlt = p2y" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    enUst = p2y: enAlt = p1y" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                If ay1 - enUst - g < d And enAlt < ay2 Then" & vbCrLf
    s = s & "                    If (p1x > ax1 - g Or p2x > ax1 - g) And (p1x < ax2 + g Or p2x < ax2 + g) Then" & vbCrLf
    s = s & "                        uz = Sqr((p2x - p1x) * (p2x - p1x) + (p2y - p1y) * (p2y - p1y))" & vbCrLf
    s = s & "                        For tp = 1 To 2" & vbCrLf
    s = s & "                            If uz > 3 * UC Then" & vbCrLf
    s = s & "                                f = UC / uz" & vbCrLf
    s = s & "                                If tp = 1 Then" & vbCrLf
    s = s & "                                    px = p1x + (p2x - p1x) * f: py = p1y + (p2y - p1y) * f" & vbCrLf
    s = s & "                                    vx = p1x: vy = p1y" & vbCrLf
    s = s & "                                Else" & vbCrLf
    s = s & "                                    px = p2x - (p2x - p1x) * f: py = p2y - (p2y - p1y) * f" & vbCrLf
    s = s & "                                    vx = p2x: vy = p2y" & vbCrLf
    s = s & "                                End If" & vbCrLf
    s = s & "                            Else" & vbCrLf
    s = s & "                                px = (p1x + p2x) / 2: py = (p1y + p2y) / 2" & vbCrLf
    s = s & "                                vx = px: vy = py" & vbCrLf
    s = s & "                            End If" & vbCrLf
    s = s & "                            If ay1 - py - g < d And py < ay2 And px > ax1 - g And px < ax2 + g Then" & vbCrLf
    s = s & "                                For m = ilkA + 1 To sonA" & vbCrLf
    s = s & "                                    If Not kYeni(m) Then" & vbCrLf
    s = s & "                                        q1x = U(m - 1): q2x = U(m)" & vbCrLf
    s = s & "                                        If q1x < q2x Then" & vbCrLf
    s = s & "                                            xmin = q1x: xmax = q2x" & vbCrLf
    s = s & "                                        Else" & vbCrLf
    s = s & "                                            xmin = q2x: xmax = q1x" & vbCrLf
    s = s & "                                        End If" & vbCrLf
    s = s & "                                        If px > xmin - g + marj And px < xmax + g - marj Then" & vbCrLf
    s = s & "                                            q1y = V(m - 1): q2y = V(m)" & vbCrLf
    s = s & "                                            If q1y < q2y Then segAlt = q1y Else segAlt = q2y" & vbCrLf
    s = s & "                                            If segAlt - g < py + d Then" & vbCrLf
    s = s & "                                                If Stadyum(px, q1x, q1y, q2x, q2y, g, marj, ust, alt) Then" & vbCrLf
    s = s & "                                                    If kEgri(m) Then ek = EGRI_PAYI Else ek = 0" & vbCrLf
    s = s & "                                                    If sifir Then" & vbCrLf
    s = s & "                                                        ' Boþluk 0: b'nin noktasý a'ya ancak altý açýk (dolu yaný üstte) bir kenardan girer" & vbCrLf
    s = s & "                                                        If kSol(m) * (q2x - q1x) * cev >= 0 And py <= alt + BINME Then" & vbCrLf
    s = s & "                                                            c = alt - py" & vbCrLf
    s = s & "                                                            If vx >= xmin And vx <= xmax Then" & vbCrLf
    s = s & "                                                                c2 = (q1y + (vx - q1x) * (q2y - q1y) / (q2x - q1x)) - vy" & vbCrLf
    s = s & "                                                            Else" & vbCrLf
    s = s & "                                                                If vx < xmin Then xk = xmin Else xk = xmax" & vbCrLf
    s = s & "                                                                If q1x = xk Then yk = q1y Else yk = q2y" & vbCrLf
    s = s & "                                                                c2 = yk - (vy + (xk - vx) * (py - vy) / (px - vx))" & vbCrLf
    s = s & "                                                            End If" & vbCrLf
    s = s & "                                                            If c2 < c Then c = c2" & vbCrLf
    s = s & "                                                            c = c - ek" & vbCrLf
    s = s & "                                                            If c < 0 Then c = 0" & vbCrLf
    s = s & "                                                            If c < d Then" & vbCrLf
    s = s & "                                                                d = c" & vbCrLf
    s = s & "                                                                kSonJB = j - ilkB - 1" & vbCrLf
    s = s & "                                                            End If" & vbCrLf
    s = s & "                                                        End If" & vbCrLf
    K_frmDizme_6 = s
End Function

Private Function K_frmDizme_7() As String
    Dim s As String
    s = s & "                                                    ElseIf py <= alt + TOL Then" & vbCrLf
    s = s & "                                                        c = alt - py - ek" & vbCrLf
    s = s & "                                                        If c < 0 Then c = 0" & vbCrLf
    s = s & "                                                        If c < d Then" & vbCrLf
    s = s & "                                                            d = c" & vbCrLf
    s = s & "                                                            kSonJB = j - ilkB - 1" & vbCrLf
    s = s & "                                                        End If" & vbCrLf
    s = s & "                                                    ElseIf py < ust - TOL Then" & vbCrLf
    s = s & "                                                        If py <= (ust + alt) / 2 Then" & vbCrLf
    s = s & "                                                            d = 0" & vbCrLf
    s = s & "                                                            kSonJB = j - ilkB - 1" & vbCrLf
    s = s & "                                                        End If" & vbCrLf
    s = s & "                                                    End If" & vbCrLf
    s = s & "                                                End If" & vbCrLf
    s = s & "                                            End If" & vbCrLf
    s = s & "                                        End If" & vbCrLf
    s = s & "                                    End If" & vbCrLf
    s = s & "                                Next m" & vbCrLf
    s = s & "                            End If" & vbCrLf
    s = s & "                            If uz <= 3 * UC Then Exit For" & vbCrLf
    s = s & "                        Next tp" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            If d <= 0 Then Exit For" & vbCrLf
    s = s & "        Next jj" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "    KaymaPayi = d" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Sýra dizme: bütün nesneler ayný þekildeyse ----------" & vbCrLf
    s = s & "' Nesneler sýra sýra dizilir; üst sýra alttakine göre kaydýrýlarak çukurlara oturtulur (yuvarlaklarda" & vbCrLf
    s = s & "' petek dizilimi). Ölçüler gerçek dýþ hatlarla, tam boþluða göre bulunur." & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Ölçüm / kurulum için ilk n parçayý hazýrlar: ilk kacA parça yonA, kalaný yonB yönünde; hepsi boþta (plaka 0)" & vbCrLf
    s = s & "Private Sub SiraHazirla(ByVal n As Long, ByVal yonA As Long, ByVal yonB As Long, ByVal kacA As Long, _" & vbCrLf
    s = s & "                        ByVal aynaX As Boolean, ByVal aynaY As Boolean)" & vbCrLf
    s = s & "    Dim sifir() As Long, k As Long" & vbCrLf
    s = s & "    ReDim sifir(1 To n): ReDim eO(1 To n)" & vbCrLf
    s = s & "    For k = 1 To n" & vbCrLf
    s = s & "        If k <= kacA Then eO(k) = yonA Else eO(k) = yonB" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    ParcalariHazirla n, sifir, sifir, eO, aynaX, aynaY" & vbCrLf
    s = s & "    ReDim kPl(1 To n)" & vbCrLf
    s = s & "    ReDim kEngel(0 To 1, 1 To n): ReDim kEngJA(0 To 1, 1 To n): ReDim kEngJB(0 To 1, 1 To n)" & vbCrLf
    s = s & "    SiralariKur n, True" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' a parçasýný sol-alt köþesi (x, y) olacak þekilde koyar" & vbCrLf
    s = s & "Private Sub ParcaKoy(ByVal a As Long, ByVal x As Double, ByVal y As Double, ByVal plaka As Long)" & vbCrLf
    s = s & "    ParcaTasi a, x - kx1(a), y - ky1(a)" & vbCrLf
    s = s & "    kPl(a) = plaka" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Sabit sýranýn (1..sabitSay parçalarý) üzerine, s kadar kaydýrýlmýþ konan parçanýn oturduðu yükseklik" & vbCrLf
    s = s & "Private Function SiraYukseklik(ByVal n As Long, ByVal sabitSay As Long, ByVal s As Double, _" & vbCrLf
    s = s & "                               ByVal yBas As Double, ByVal inis As Double) As Double" & vbCrLf
    s = s & "    Dim a As Long, d As Double" & vbCrLf
    s = s & "    a = sabitSay + 1" & vbCrLf
    s = s & "    ParcaKoy a, s, yBas, 1" & vbCrLf
    s = s & "    SiralariKur n, False" & vbCrLf
    s = s & "    d = TamKaydir(n, kPl, a, 0, inis)" & vbCrLf
    s = s & "    SiraYukseklik = ky1(a)" & vbCrLf
    s = s & "    kPl(a) = 0" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Ölçüm için sabit sýrayý kurar: sabitSay parça yan yana (adým px), ortadaki x = 0'da" & vbCrLf
    s = s & "Private Sub SiraSabitKur(ByVal nOlc As Long, ByVal yonSabit As Long, ByVal yonGezen As Long, ByVal sabitSay As Long, _" & vbCrLf
    s = s & "                         ByVal komsu As Long, ByVal px As Double, ByVal aynaX As Boolean, ByVal aynaY As Boolean)" & vbCrLf
    s = s & "    Dim k As Long" & vbCrLf
    s = s & "    SiraHazirla nOlc, yonSabit, yonGezen, sabitSay, aynaX, aynaY" & vbCrLf
    s = s & "    For k = 1 To sabitSay" & vbCrLf
    s = s & "        ParcaKoy k, (k - 1 - komsu) * px, 0, 1" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Verilen sýra ölçüleriyle n parçanýn kaç plaka (dönen deðer) ve toplam ne kadar boy tuttuðunu hesaplar" & vbCrLf
    s = s & "Private Function SiraToplam(ByVal n As Long, ByVal Ho As Double, ByVal h1 As Double, ByVal h2 As Double, _" & vbCrLf
    s = s & "                            ByVal cA As Long, ByVal cB As Long, ByVal usH As Double, ByRef toplam As Double) As Long" & vbCrLf
    s = s & "    Dim kalan As Long, plaka As Long, y As Double, sr As Long, konan As Long, ust As Double, c As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    kalan = n: toplam = 0" & vbCrLf
    s = s & "    Do While kalan > 0" & vbCrLf
    s = s & "        plaka = plaka + 1" & vbCrLf
    s = s & "        y = 0: sr = 0: konan = 0: ust = 0" & vbCrLf
    s = s & "        Do While kalan > 0 And y + Ho <= usH + EPS" & vbCrLf
    s = s & "            If sr Mod 2 = 0 Then c = cA Else c = cB" & vbCrLf
    s = s & "            If c > kalan Then c = kalan" & vbCrLf
    s = s & "            kalan = kalan - c: konan = konan + c" & vbCrLf
    s = s & "            ust = y + Ho" & vbCrLf
    s = s & "            If sr Mod 2 = 0 Then y = y + h1 Else y = y + h2" & vbCrLf
    s = s & "            sr = sr + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        If konan = 0 Or plaka > 100000 Then" & vbCrLf
    s = s & "            toplam = 0" & vbCrLf
    s = s & "            Exit Function" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        toplam = toplam + ust" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "    SiraToplam = plaka" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bir yön ve düzen için sýra dizme ölçülerini bulur." & vbCrLf
    s = s & "'   cift = 0: bütün sýralar ayný yönde,  cift = 1: sýralar 180 derece dönüþümlü." & vbCrLf
    s = s & "' Bulursa True döner: pl plaka sayýsý, boy toplam boy, sEn üst sýranýn kaydýrmasý, px yan yana adým," & vbCrLf
    s = s & "' h1En / h2En sýra yükseklikleri, cA / cBEn bir sýraya sýðan parça sayýsý." & vbCrLf
    s = s & "Private Function SiraOlc(ByVal n As Long, ByVal t As Long, ByVal o As Long, ByVal cift As Long, _" & vbCrLf
    s = s & "                         ByVal usW As Double, ByVal usH As Double, ByVal aynaX As Boolean, ByVal aynaY As Boolean, _" & vbCrLf
    s = s & "                         ByRef pl As Long, ByRef boy As Double, ByRef sEn As Double, ByRef px As Double, _" & vbCrLf
    s = s & "                         ByRef h1En As Double, ByRef h2En As Double, ByRef cA As Long, ByRef cBEn As Long) As Boolean" & vbCrLf
    s = s & "    Const ORNEK As Long = 24" & vbCrLf
    s = s & "    Dim o2 As Long, Wo As Double, Ho As Double, inis As Double, komsu As Long, sabitSay As Long, nOlc As Long" & vbCrLf
    s = s & "    Dim yBas As Double, q As Long, s As Double, a1 As Double, a2 As Double, hDuz As Double, d As Double" & vbCrLf
    s = s & "    Dim h1(0 To 23) As Double, h2(0 To 23) As Double, cB As Long, plD As Long, boyD As Double" & vbCrLf
    s = s & "    Dim bulundu As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If cift = 1 Then o2 = (o + 2) Mod 4 Else o2 = o" & vbCrLf
    s = s & "    KaynakBoyut t, o, Wo, Ho" & vbCrLf
    s = s & "    If Wo > usW + EPS Or Ho > usH + EPS Or n < 2 Then Exit Function" & vbCrLf
    s = s & "    inis = Ho + pGap + 1" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' --- yan yana adým (px): ikinci parça saðdan sola yaslanýr (ölçümde yalnýzca ilk birkaç parça kullanýlýr)" & vbCrLf
    s = s & "    SiraHazirla 2, o, o, 2, aynaX, aynaY" & vbCrLf
    s = s & "    ParcaKoy 1, 0, 0, 1" & vbCrLf
    s = s & "    ParcaKoy 2, Wo + pGap + 2 * kKont(1), 0, 1" & vbCrLf
    s = s & "    SiralariKur 2, False" & vbCrLf
    s = s & "    d = TamKaydir(2, kPl, 2, 1, Wo + pGap + 1)" & vbCrLf
    s = s & "    px = kx1(2)" & vbCrLf
    s = s & "    If px < 0.5 Then Exit Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' sabit sýradaki komþu sayýsý" & vbCrLf
    s = s & "    komsu = Int((Wo + pGap + 2 * kKont(1)) / px) + 1" & vbCrLf
    s = s & "    sabitSay = 2 * komsu + 2" & vbCrLf
    s = s & "    If n < sabitSay + 1 Then Exit Function" & vbCrLf
    s = s & "    nOlc = sabitSay + 1" & vbCrLf
    s = s & "    yBas = Ho + pGap + 2 * kKont(1)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' --- üst sýranýn alt sýraya göre kaydýrmasýna (s) baðlý oturma yüksekliði" & vbCrLf
    s = s & "    SiraSabitKur nOlc, o, o2, sabitSay, komsu, px, aynaX, aynaY" & vbCrLf
    s = s & "    For q = 0 To ORNEK - 1" & vbCrLf
    s = s & "        h1(q) = SiraYukseklik(nOlc, sabitSay, q * px / ORNEK, yBas, inis)" & vbCrLf
    s = s & "    Next q" & vbCrLf
    s = s & "    If cift = 1 Then" & vbCrLf
    s = s & "        ' alttaki sýra dönük, üstteki düz: üst sýra alttakine göre -s kaymýþ olur" & vbCrLf
    s = s & "        SiraSabitKur nOlc, o2, o, sabitSay, komsu, px, aynaX, aynaY" & vbCrLf
    s = s & "        For q = 0 To ORNEK - 1" & vbCrLf
    s = s & "            h2(q) = SiraYukseklik(nOlc, sabitSay, ((ORNEK - q) Mod ORNEK) * px / ORNEK, yBas, inis)" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        ' ayný yönlü iki sýra üst üste (araya giren sýra bunlarý birbirine yaklaþtýrmasýn)" & vbCrLf
    s = s & "        SiraSabitKur nOlc, o, o, sabitSay, komsu, px, aynaX, aynaY" & vbCrLf
    s = s & "        hDuz = SiraYukseklik(nOlc, sabitSay, 0, yBas, inis)" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        For q = 0 To ORNEK - 1" & vbCrLf
    s = s & "            h2(q) = h1((ORNEK - q) Mod ORNEK)" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        hDuz = h1(0)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    cA = Int((usW - Wo) / px + 0.000001) + 1" & vbCrLf
    s = s & "    For q = 0 To ORNEK - 1" & vbCrLf
    s = s & "        s = q * px / ORNEK" & vbCrLf
    s = s & "        a1 = h1(q): a2 = h2(q)" & vbCrLf
    s = s & "        If a1 + a2 < hDuz Then a2 = hDuz - a1" & vbCrLf
    s = s & "        cB = Int((usW - Wo - s) / px + 0.000001) + 1" & vbCrLf
    s = s & "        If usW - Wo - s < -0.000001 Then cB = 0" & vbCrLf
    s = s & "        If cB >= 1 Then" & vbCrLf
    s = s & "            plD = SiraToplam(n, Ho, a1, a2, cA, cB, usH, boyD)" & vbCrLf
    s = s & "            If plD > 0 Then" & vbCrLf
    s = s & "                If Not bulundu Or plD < pl Or (plD = pl And boyD < boy - 0.01) Then" & vbCrLf
    s = s & "                    bulundu = True" & vbCrLf
    s = s & "                    pl = plD: boy = boyD: sEn = s: h1En = a1: h2En = a2: cBEn = cB" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next q" & vbCrLf
    s = s & "    SiraOlc = bulundu" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Seçilen ölçülerle parçalarý sýra sýra koyar. Her sýra önce alttakilerin üstünde boþta durur," & vbCrLf
    s = s & "' sonra parçalar tek tek gerçek hatlarýyla ölçülerek aþaðý indirilir: sonuç her durumda geçerlidir." & vbCrLf
    s = s & "' Plaka sayýsýný döndürür (0: olmadý). Sonuç: kPl() plakalar, eO() yönler, kx1()/ky1() konumlar." & vbCrLf
    s = s & "Private Function SiraKur(ByVal n As Long, ByVal s As Double, ByVal px As Double, ByVal h1 As Double, _" & vbCrLf
    s = s & "                         ByVal h2 As Double, ByVal cA As Long, ByVal cB As Long, ByVal o As Long, ByVal o2 As Long, _" & vbCrLf
    s = s & "                         ByVal usW As Double, ByVal usH As Double, ByVal aynaX As Boolean, ByVal aynaY As Boolean, _" & vbCrLf
    s = s & "                         ByVal sure As Single, ByRef toplamUst As Double) As Long" & vbCrLf
    s = s & "    Dim Wo As Double, Ho As Double, k As Long, plaka As Long, y As Double, sr As Long, ilk As Long" & vbCrLf
    s = s & "    Dim c As Long, j As Long, son As Long, q As Long, yBas As Double, x As Double, inis As Double, d As Double" & vbCrLf
    s = s & "    Dim sira() As Long, sutun() As Long, plk() As Long, sifir() As Long, topE() As Double" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    KaynakBoyut iSrc(1), o, Wo, Ho" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Hangi parça hangi sýrada: yönler önceden belirlenir" & vbCrLf
    s = s & "    ReDim eO(1 To n): ReDim sira(1 To n): ReDim sutun(1 To n): ReDim plk(1 To n)" & vbCrLf
    s = s & "    k = 1" & vbCrLf
    s = s & "    Do While k <= n" & vbCrLf
    s = s & "        plaka = plaka + 1" & vbCrLf
    s = s & "        y = 0: sr = 0: ilk = k" & vbCrLf
    s = s & "        Do While k <= n And y + Ho <= usH + EPS" & vbCrLf
    s = s & "            If sr Mod 2 = 0 Then c = cA Else c = cB" & vbCrLf
    s = s & "            For j = 0 To c - 1" & vbCrLf
    s = s & "                If k > n Then Exit For" & vbCrLf
    s = s & "                If sr Mod 2 = 0 Then eO(k) = o Else eO(k) = o2" & vbCrLf
    s = s & "                sira(k) = sr: sutun(k) = j: plk(k) = plaka" & vbCrLf
    s = s & "                k = k + 1" & vbCrLf
    s = s & "            Next j" & vbCrLf
    s = s & "            If sr Mod 2 = 0 Then y = y + h1 Else y = y + h2" & vbCrLf
    s = s & "            sr = sr + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        If k = ilk Then Exit Function" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim sifir(1 To n)" & vbCrLf
    s = s & "    ParcalariHazirla n, sifir, sifir, eO, aynaX, aynaY" & vbCrLf
    s = s & "    ReDim kPl(1 To n)" & vbCrLf
    s = s & "    ReDim kEngel(0 To 1, 1 To n): ReDim kEngJA(0 To 1, 1 To n): ReDim kEngJB(0 To 1, 1 To n)" & vbCrLf
    s = s & "    SiralariKur n, True" & vbCrLf
    s = s & "    inis = Ho + pGap + 1" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    k = 1" & vbCrLf
    s = s & "    Do While k <= n" & vbCrLf
    s = s & "        ' bu sýranýn parçalarý: k..son" & vbCrLf
    s = s & "        son = k" & vbCrLf
    s = s & "        Do While son < n" & vbCrLf
    s = s & "            If plk(son + 1) <> plk(k) Or sira(son + 1) <> sira(k) Then Exit Do" & vbCrLf
    s = s & "            son = son + 1" & vbCrLf
    s = s & "        Loop" & vbCrLf
    s = s & "        ' sýranýn baþlangýç yüksekliði: plakadaki en üst noktanýn bir boþluk üstü" & vbCrLf
    s = s & "        yBas = 0" & vbCrLf
    s = s & "        If sira(k) > 0 Then" & vbCrLf
    s = s & "            For q = 1 To k - 1" & vbCrLf
    s = s & "                If plk(q) = plk(k) Then" & vbCrLf
    s = s & "                    If ky2(q) + kKont(q) > yBas Then yBas = ky2(q) + kKont(q)" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next q" & vbCrLf
    s = s & "            yBas = yBas + pGap + kKont(k)" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        For q = k To son" & vbCrLf
    s = s & "            x = sutun(q) * px" & vbCrLf
    s = s & "            If sira(q) Mod 2 = 1 Then x = x + s" & vbCrLf
    s = s & "            ParcaKoy q, x, yBas, plk(q)" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        SiralariKur n, False" & vbCrLf
    s = s & "        If sira(k) > 0 Then" & vbCrLf
    s = s & "            For q = k To son" & vbCrLf
    s = s & "                d = TamKaydir(n, kPl, q, 0, inis)" & vbCrLf
    s = s & "            Next q" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "        For q = k To son" & vbCrLf
    s = s & "            If ky2(q) > usH + 0.001 Or kx2(q) > usW + 0.001 Then Exit Function" & vbCrLf
    s = s & "            ' son oturtmada sola bakarken ilk denenecek komþu: sýradaki bir önceki parça" & vbCrLf
    s = s & "            If q > k Then kEngel(1, q) = q - 1" & vbCrLf
    s = s & "        Next q" & vbCrLf
    s = s & "        k = son + 1" & vbCrLf
    s = s & "        DoEvents" & vbCrLf
    s = s & "        If durdur Then Exit Function" & vbCrLf
    s = s & "    Loop" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Son olarak hepsini aþaðý ve sola yasla (sýra sonlarýnda boþta kalan parça olmasýn)" & vbCrLf
    s = s & "    kBaslangic = Timer: kSure = sure" & vbCrLf
    s = s & "    Oturt n, kPl, 2" & vbCrLf
    s = s & "    If durdur Then Exit Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim topE(1 To plk(n))" & vbCrLf
    s = s & "    For q = 1 To n" & vbCrLf
    s = s & "        If ky2(q) > topE(plk(q)) Then topE(plk(q)) = ky2(q)" & vbCrLf
    s = s & "    Next q" & vbCrLf
    s = s & "    toplamUst = 0" & vbCrLf
    s = s & "    For q = 1 To plk(n)" & vbCrLf
    s = s & "        toplamUst = toplamUst + topE(q)" & vbCrLf
    s = s & "    Next q" & vbCrLf
    s = s & "    SiraKur = plk(n)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Bütün nesneler ayný þekildeyse sýra sýra dizer. Dört düzen ölçülür (düz / 90 derece döndürülmüþ," & vbCrLf
    s = s & "' sýralar ayný yönde / 180 derece dönüþümlü), en kýsasý kurulur. Plaka sayýsýný döndürür (0: uygun deðil)." & vbCrLf
    s = s & "Private Function SiraDizme(ByVal n As Long, ByVal m As Long, ByVal allowRot As Boolean, ByVal usW As Double, _" & vbCrLf
    s = s & "                           ByVal usH As Double, ByVal aynaX As Boolean, ByVal aynaY As Boolean, _" & vbCrLf
    s = s & "                           ByVal sure As Single, ByRef toplamUst As Double) As Long" & vbCrLf
    s = s & "    Dim t As Long, k As Long, o As Long, cift As Long" & vbCrLf
    s = s & "    Dim pl As Long, boy As Double, s As Double, px As Double, h1 As Double, h2 As Double, cA As Long, cB As Long" & vbCrLf
    s = s & "    Dim enVar As Boolean, enPl As Long, enBoy As Double, enS As Double, enPx As Double" & vbCrLf
    s = s & "    Dim enH1 As Double, enH2 As Double, enCA As Long, enCB As Long, enO As Long, enO2 As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    If n < 2 Then Exit Function" & vbCrLf
    s = s & "    t = srcSinif(iSrc(1))" & vbCrLf
    s = s & "    If Not srcTamam(t) Then Exit Function" & vbCrLf
    s = s & "    For k = 2 To n" & vbCrLf
    s = s & "        If srcSinif(iSrc(k)) <> t Then Exit Function" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    For o = 0 To 1" & vbCrLf
    s = s & "        If o = 1 And Not allowRot Then Exit For" & vbCrLf
    s = s & "        For cift = 0 To 1" & vbCrLf
    s = s & "            If cift = 1 And Not allowRot Then Exit For" & vbCrLf
    s = s & "            If SiraOlc(n, t, o, cift, usW, usH, aynaX, aynaY, pl, boy, s, px, h1, h2, cA, cB) Then" & vbCrLf
    s = s & "                If Not enVar Or pl < enPl Or (pl = enPl And boy < enBoy - 0.01) Then" & vbCrLf
    s = s & "                    enVar = True" & vbCrLf
    s = s & "                    enPl = pl: enBoy = boy: enS = s: enPx = px" & vbCrLf
    s = s & "                    enH1 = h1: enH2 = h2: enCA = cA: enCB = cB" & vbCrLf
    s = s & "                    enO = o" & vbCrLf
    s = s & "                    If cift = 1 Then enO2 = (o + 2) Mod 4 Else enO2 = o" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "            DoEvents" & vbCrLf
    s = s & "            If durdur Then Exit Function" & vbCrLf
    s = s & "        Next cift" & vbCrLf
    s = s & "    Next o" & vbCrLf
    s = s & "    If Not enVar Then Exit Function" & vbCrLf
    s = s & "    SiraDizme = SiraKur(n, enS, enPx, enH1, enH2, enCA, enCB, enO, enO2, usW, usH, aynaX, aynaY, sure, toplamUst)" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Dönüþ yönü ölçümü ----------" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Ýki kaynaðýn (yönleriyle) 24 satýrlýk kaba maskeleri arasýndaki fark" & vbCrLf
    s = s & "Private Function MaskeFarki(ByVal i1 As Long, ByVal o1 As Long, ByVal i2 As Long, ByVal o2 As Long) As Long" & vbCrLf
    s = s & "    Dim L1(0 To 23) As Long, R1(0 To 23) As Long, L2(0 To 23) As Long, R2(0 To 23) As Long" & vbCrLf
    s = s & "    Dim W1 As Double, H1 As Double, W2 As Double, H2 As Double, satir As Long, f As Long" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    KaynakBoyut i1, o1, W1, H1" & vbCrLf
    s = s & "    KaynakBoyut i2, o2, W2, H2" & vbCrLf
    s = s & "    If W1 <= 0 Or H1 <= 0 Or W2 <= 0 Or H2 <= 0 Then Exit Function" & vbCrLf
    s = s & "    For satir = 0 To 23" & vbCrLf
    s = s & "        L1(satir) = 24: R1(satir) = -1: L2(satir) = 24: R2(satir) = -1" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "    AralikCikar i1, o1, False, False, 0, 24 / W1, 0, 24 / H1, 0, 0, 0.5, 24, 24, L1, R1, 0" & vbCrLf
    s = s & "    AralikCikar i2, o2, False, False, 0, 24 / W2, 0, 24 / H2, 0, 0, 0.5, 24, 24, L2, R2, 0" & vbCrLf
    s = s & "    For satir = 0 To 23" & vbCrLf
    s = s & "        f = f + Abs(L1(satir) - L2(satir)) + Abs(R1(satir) - R2(satir))" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "    MaskeFarki = f" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' CorelDRAW'un döndürme yönünü bir nesne üzerinde ölçer:" & vbCrLf
    s = s & "'   +1: saat yönünün tersine (beklenen),  -1: saat yönünde" & vbCrLf
    s = s & "Private Function DonusYonuOlc(shp() As Object) As Long" & vbCrLf
    s = s & "    Dim k As Long, i As Long, gecici As Long, f1 As Long, f2 As Long, deneme As Long" & vbCrLf
    s = s & "    Dim sh As Shape, donuk As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    DonusYonuOlc = 1" & vbCrLf
    s = s & "    On Error GoTo Bitti" & vbCrLf
    s = s & "    gecici = UBound(srcTamam)" & vbCrLf
    s = s & "    For k = 1 To nItem" & vbCrLf
    s = s & "        i = iSrc(k)" & vbCrLf
    s = s & "        If (rO(k) And 1) = 1 And srcTamam(i) Then" & vbCrLf
    s = s & "            deneme = deneme + 1" & vbCrLf
    s = s & "            If deneme > 4 Then Exit For" & vbCrLf
    s = s & "            Set sh = shp(k)" & vbCrLf
    s = s & "            sh.Rotate 90" & vbCrLf
    s = s & "            donuk = True" & vbCrLf
    s = s & "            KaynakOku gecici, sh, False" & vbCrLf
    s = s & "            sh.Rotate -90" & vbCrLf
    s = s & "            donuk = False" & vbCrLf
    s = s & "            If srcTamam(gecici) Then" & vbCrLf
    s = s & "                f1 = MaskeFarki(gecici, 0, i, 1)" & vbCrLf
    s = s & "                f2 = MaskeFarki(gecici, 0, i, 3)" & vbCrLf
    s = s & "                ptN = srcIlk(gecici) - 1" & vbCrLf
    s = s & "                srcTamam(gecici) = False" & vbCrLf
    s = s & "                srcAdet(gecici) = 0" & vbCrLf
    s = s & "                If f2 + 6 < f1 Then" & vbCrLf
    s = s & "                    DonusYonuOlc = -1" & vbCrLf
    s = s & "                    Exit Function" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                If f1 + 6 < f2 Then Exit Function" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Bitti:" & vbCrLf
    s = s & "    If donuk Then" & vbCrLf
    s = s & "        On Error Resume Next" & vbCrLf
    s = s & "        sh.Rotate -90" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' ---------- Gerçek þekilli önizleme resmi ----------" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BmpLong(ByVal konum As Long, ByVal v As Long)" & vbCrLf
    s = s & "    bm(konum) = v And 255" & vbCrLf
    s = s & "    bm(konum + 1) = (v \ 256) And 255" & vbCrLf
    s = s & "    bm(konum + 2) = (v \ 65536) And 255" & vbCrLf
    s = s & "    bm(konum + 3) = (v \ 16777216) And 255" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Boþ (yalnýzca zemin rengiyle dolu) resmi hazýrlar. Zemin bir kez boyanýr, sonraki" & vbCrLf
    s = s & "' çizimlerde hazýr kopyasý kullanýlýr (her seferinde yeniden boyamak yavaþtýr)." & vbCrLf
    s = s & "Private Sub BmpHazirla(ByVal renk As Long)" & vbCrLf
    s = s & "    Dim boyut As Long, x As Long, y As Long, p As Long, kr As Byte, kg As Byte, kb As Byte" & vbCrLf
    s = s & "    bmSatir = ((bmW * 3 + 3) \ 4) * 4" & vbCrLf
    s = s & "    If bmBosW <> bmW Or bmBosH <> bmH Then" & vbCrLf
    s = s & "        boyut = 54 + bmSatir * bmH" & vbCrLf
    s = s & "        ReDim bm(0 To boyut - 1)" & vbCrLf
    s = s & "        bm(0) = 66: bm(1) = 77" & vbCrLf
    s = s & "        BmpLong 2, boyut" & vbCrLf
    s = s & "        BmpLong 10, 54" & vbCrLf
    s = s & "        BmpLong 14, 40" & vbCrLf
    s = s & "        BmpLong 18, bmW" & vbCrLf
    s = s & "        BmpLong 22, bmH" & vbCrLf
    s = s & "        bm(26) = 1" & vbCrLf
    s = s & "        bm(28) = 24" & vbCrLf
    s = s & "        BmpLong 34, bmSatir * bmH" & vbCrLf
    s = s & "        BmpLong 38, 2835" & vbCrLf
    s = s & "        BmpLong 42, 2835" & vbCrLf
    s = s & "        kr = renk And 255: kg = (renk \ 256) And 255: kb = (renk \ 65536) And 255" & vbCrLf
    s = s & "        For y = 0 To bmH - 1" & vbCrLf
    s = s & "            p = 54 + y * bmSatir" & vbCrLf
    s = s & "            For x = 0 To bmW - 1" & vbCrLf
    s = s & "                bm(p) = kb: bm(p + 1) = kg: bm(p + 2) = kr" & vbCrLf
    s = s & "                p = p + 3" & vbCrLf
    s = s & "            Next x" & vbCrLf
    s = s & "        Next y" & vbCrLf
    s = s & "        bmBos = bm" & vbCrLf
    s = s & "        bmBosW = bmW: bmBosH = bmH" & vbCrLf
    s = s & "    Else" & vbCrLf
    s = s & "        bm = bmBos" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BmpYatay(ByVal satir As Long, ByVal c1 As Long, ByVal c2 As Long, ByVal renk As Long)" & vbCrLf
    s = s & "    Dim p As Long, x As Long, kr As Byte, kg As Byte, kb As Byte" & vbCrLf
    s = s & "    If satir < 0 Or satir > bmH - 1 Then Exit Sub" & vbCrLf
    s = s & "    If c1 < 0 Then c1 = 0" & vbCrLf
    s = s & "    If c2 > bmW - 1 Then c2 = bmW - 1" & vbCrLf
    s = s & "    If c1 > c2 Then Exit Sub" & vbCrLf
    s = s & "    kr = renk And 255: kg = (renk \ 256) And 255: kb = (renk \ 65536) And 255" & vbCrLf
    s = s & "    p = 54 + (bmH - 1 - satir) * bmSatir + c1 * 3" & vbCrLf
    s = s & "    For x = c1 To c2" & vbCrLf
    s = s & "        bm(p) = kb: bm(p + 1) = kg: bm(p + 2) = kr" & vbCrLf
    s = s & "        p = p + 3" & vbCrLf
    s = s & "    Next x" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BmpKutu(ByVal x1 As Long, ByVal y1 As Long, ByVal x2 As Long, ByVal y2 As Long, ByVal renk As Long)" & vbCrLf
    s = s & "    Dim y As Long" & vbCrLf
    s = s & "    For y = y1 To y2" & vbCrLf
    s = s & "        BmpYatay y, x1, x2, renk" & vbCrLf
    s = s & "    Next y" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "Private Sub BmpCerceve(ByVal x1 As Long, ByVal y1 As Long, ByVal x2 As Long, ByVal y2 As Long, ByVal renk As Long)" & vbCrLf
    s = s & "    Dim y As Long" & vbCrLf
    s = s & "    BmpYatay y1, x1, x2, renk" & vbCrLf
    s = s & "    BmpYatay y2, x1, x2, renk" & vbCrLf
    s = s & "    For y = y1 To y2" & vbCrLf
    s = s & "        BmpYatay y, x1, x1, renk" & vbCrLf
    s = s & "        BmpYatay y, x2, x2, renk" & vbCrLf
    s = s & "    Next y" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Satýr aralýklarýyla verilen þekli içi dolu ve kenar çizgili olarak boyar" & vbCrLf
    s = s & "Private Sub BmpSekil(ByVal r1 As Long, ByVal r2 As Long, L() As Long, R() As Long, ByVal ic As Long, ByVal kenar As Long)" & vbCrLf
    s = s & "    Dim satir As Long, a As Long, b As Long, pa As Long, pb As Long, q As Long" & vbCrLf
    s = s & "    For satir = r1 To r2" & vbCrLf
    s = s & "        a = L(satir): b = R(satir)" & vbCrLf
    s = s & "        If a <= b Then" & vbCrLf
    s = s & "            BmpYatay satir, a, b, ic" & vbCrLf
    s = s & "            BmpYatay satir, a, a, kenar" & vbCrLf
    s = s & "            BmpYatay satir, b, b, kenar" & vbCrLf
    s = s & "            For q = -1 To 1 Step 2" & vbCrLf
    s = s & "                If satir + q < r1 Or satir + q > r2 Then" & vbCrLf
    s = s & "                    BmpYatay satir, a, b, kenar" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    pa = L(satir + q): pb = R(satir + q)" & vbCrLf
    s = s & "                    If pa > pb Then" & vbCrLf
    s = s & "                        BmpYatay satir, a, b, kenar" & vbCrLf
    s = s & "                    Else" & vbCrLf
    s = s & "                        If pa > a Then BmpYatay satir, a, Min2(b, pa), kenar" & vbCrLf
    s = s & "                        If pb < b Then BmpYatay satir, Max2(a, pb), b, kenar" & vbCrLf
    s = s & "                    End If" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            Next q" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next satir" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "' Gösterilen plakayý nesnelerin gerçek þekilleriyle bir resme çizer ve önizlemeye koyar" & vbCrLf
    s = s & "Private Function CizResim(ByVal hs As Double) As Boolean" & vbCrLf
    s = s & "    Dim sc As Double, sx As Double, sy As Double, k As Long, c As Long, i As Long" & vbCrLf
    s = s & "    Dim x As Double, y As Double, w As Double, h As Double" & vbCrLf
    s = s & "    Dim x1 As Long, y1 As Long, x2 As Long, y2 As Long, r1 As Long, r2 As Long, satir As Long" & vbCrLf
    s = s & "    Dim satL() As Long, satR() As Long, cL As Long, cR As Long" & vbCrLf
    s = s & "    Dim yol As String, f As Integer, im As MSForms.Image, acik As Boolean" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    On Error GoTo Olmadi" & vbCrLf
    s = s & "    bmW = CLng(frOn.InsideWidth * 1.5)" & vbCrLf
    s = s & "    bmH = CLng(frOn.InsideHeight * 1.5)" & vbCrLf
    s = s & "    If bmW < 60 Or bmH < 60 Then Exit Function" & vbCrLf
    s = s & "    BmpHazirla RGB(236, 238, 240)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    sc = Min2((bmW - 46) / pMatW, (bmH - 46) / hs)" & vbCrLf
    s = s & "    sx = (bmW - pMatW * sc) / 2" & vbCrLf
    s = s & "    sy = (bmH - hs * sc) / 2" & vbCrLf
    s = s & "    x1 = Int(sx): y1 = Int(sy): x2 = Int(sx + pMatW * sc): y2 = Int(sy + hs * sc)" & vbCrLf
    s = s & "    BmpKutu x1 + 4, y1 + 4, x2 + 4, y2 + 4, RGB(212, 215, 219)" & vbCrLf
    s = s & "    BmpKutu x1, y1, x2, y2, RGB(255, 255, 255)" & vbCrLf
    s = s & "    If pKenar > 0 Then" & vbCrLf
    s = s & "        BmpCerceve Int(sx + pKenar * sc), Int(sy + pKenar * sc), _" & vbCrLf
    s = s & "                   Int(sx + (pMatW - pKenar) * sc), Int(sy + (hs - pKenar) * sc), RGB(215, 215, 215)" & vbCrLf
    s = s & "    End If" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ReDim satL(0 To bmH - 1): ReDim satR(0 To bmH - 1)" & vbCrLf
    s = s & "    For k = 1 To nItem" & vbCrLf
    s = s & "        If rS(k) = gosterPlaka And c < MAKS_ONIZLEME Then" & vbCrLf
    s = s & "            c = c + 1" & vbCrLf
    s = s & "            Konum k, x, y, w, h" & vbCrLf
    s = s & "            i = iSrc(k)" & vbCrLf
    s = s & "            r1 = Int(sy + (hs - pKenar - y - h) * sc) - 2" & vbCrLf
    s = s & "            r2 = Int(sy + (hs - pKenar - y) * sc) + 2" & vbCrLf
    s = s & "            If r1 < 0 Then r1 = 0" & vbCrLf
    s = s & "            If r2 > bmH - 1 Then r2 = bmH - 1" & vbCrLf
    s = s & "            If r1 <= r2 Then" & vbCrLf
    s = s & "                For satir = r1 To r2" & vbCrLf
    s = s & "                    satL(satir) = bmW: satR(satir) = -1" & vbCrLf
    s = s & "                Next satir" & vbCrLf
    s = s & "                If srcTamam(i) Then" & vbCrLf
    s = s & "                    AralikCikar i, rO(k), False, False, sx + (pKenar + x) * sc, sc, _" & vbCrLf
    s = s & "                                sy + (hs - pKenar - y) * sc, -sc, 0, 0, 0.5, bmW, bmH, satL, satR, 0" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    cL = Int(sx + (pKenar + x) * sc)" & vbCrLf
    s = s & "                    cR = Int(sx + (pKenar + x + w) * sc)" & vbCrLf
    s = s & "                    For satir = r1 To r2" & vbCrLf
    s = s & "                        satL(satir) = cL: satR(satir) = cR" & vbCrLf
    s = s & "                    Next satir" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "                If rO(k) <> 0 Then" & vbCrLf
    s = s & "                    BmpSekil r1, r2, satL, satR, RGB(214, 232, 160), RGB(120, 150, 30)" & vbCrLf
    s = s & "                Else" & vbCrLf
    s = s & "                    BmpSekil r1, r2, satL, satR, RGB(178, 226, 220), RGB(20, 150, 135)" & vbCrLf
    s = s & "                End If" & vbCrLf
    s = s & "            End If" & vbCrLf
    s = s & "        End If" & vbCrLf
    s = s & "    Next k" & vbCrLf
    s = s & "    BmpCerceve x1, y1, x2, y2, RGB(220, 40, 40)" & vbCrLf
    s = s & "    BmpCerceve x1 + 1, y1 + 1, x2 - 1, y2 - 1, RGB(220, 40, 40)" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    ' Dosyaya yaz ve önizlemeye yükle" & vbCrLf
    s = s & "    If onKlasor = """" Then onKlasor = modAtolye.DosyaKlasoru()" & vbCrLf
    s = s & "    If onKlasor = """" Then GoTo Olmadi" & vbCrLf
    s = s & "    bmSayac = bmSayac + 1" & vbCrLf
    s = s & "    yol = onKlasor & ""\onizleme"" & (bmSayac Mod 2) & "".bmp""" & vbCrLf
    s = s & "    If Dir$(yol) <> """" Then Kill yol" & vbCrLf
    s = s & "    f = FreeFile" & vbCrLf
    s = s & "    Open yol For Binary Access Write As #f" & vbCrLf
    s = s & "    acik = True" & vbCrLf
    s = s & "    Put #f, , bm" & vbCrLf
    s = s & "    Close #f" & vbCrLf
    s = s & "    acik = False" & vbCrLf
    s = s & "" & vbCrLf
    s = s & "    Set im = frOn.Controls.Add(""Forms.Image.1"")" & vbCrLf
    s = s & "    im.Left = 0: im.Top = 0" & vbCrLf
    s = s & "    im.Width = frOn.InsideWidth: im.Height = frOn.InsideHeight" & vbCrLf
    s = s & "    im.BorderStyle = fmBorderStyleNone" & vbCrLf
    s = s & "    im.PictureSizeMode = fmPictureSizeModeStretch" & vbCrLf
    s = s & "    Set im.Picture = LoadPicture(yol)" & vbCrLf
    s = s & "    CizResim = True" & vbCrLf
    s = s & "    Exit Function" & vbCrLf
    s = s & "Olmadi:" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    If acik Then Close #f" & vbCrLf
    s = s & "    frOn.Controls.Clear" & vbCrLf
    s = s & "    CizResim = False" & vbCrLf
    s = s & "End Function" & vbCrLf
    s = s & "" & vbCrLf
    K_frmDizme_7 = s
End Function

Private Function K_baslangic_1() As String
    Dim s As String
    s = s & "" & vbCrLf
    s = s & "' Atölye Araçlarý: CorelDRAW her açýldýðýnda araç çubuðunu kontrol eder," & vbCrLf
    s = s & "' yoksa kendiliðinden yeniden kurar." & vbCrLf
    s = s & "Private Sub GlobalMacroStorage_Start()" & vbCrLf
    s = s & "    On Error Resume Next" & vbCrLf
    s = s & "    modAtolye.AracCubuguOtomatik" & vbCrLf
    s = s & "End Sub" & vbCrLf
    s = s & "" & vbCrLf
    K_baslangic_1 = s
End Function
