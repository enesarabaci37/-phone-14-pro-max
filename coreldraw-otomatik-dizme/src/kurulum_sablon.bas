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
Private Const BLOK As Long = 100          ' kod, bu kadar satırlık parçalar hâlinde yazılır
Private rapor As String
Private hataVar As Boolean
Private sonHata As String

Public Sub Kur()
    Dim vbeObj As Object, prj As Object, kaydet As Object, formAdi As String

    rapor = ""
    hataVar = False
    On Error Resume Next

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

    ' 1) Başlatıcı. Önce o kurulur: açık kalmış Otomatik Dizme penceresini kapatabilmek için.
    If Not BilesenKur(prj, "modAtolye", 1, {{modAtolye}}) Then hataVar = True
    If Not hataVar Then
        Application.GMSManager.RunMacro PROJE, "modAtolye.PencereleriKapat"
        Err.Clear
    End If

    ' 2) Pencere
    If Not hataVar Then
        formAdi = FormKur(prj, {{frmDizme}})
        If formAdi = "" Then hataVar = True
    End If

    ' 3) Olay sınıfı ve otomatik başlatma
    If Not hataVar Then
        If Not BilesenKur(prj, "clsOlay", 2, {{clsOlay}}) Then hataVar = True
    End If
    If Not hataVar Then BaslangicKur prj, {{baslangic}}

    ' Kaydet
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

    ' Araç düğmesi
    If Not hataVar Then
        Err.Clear
        Application.GMSManager.RunMacro PROJE, "modAtolye.AracCubuguOtomatik"
        If Err.Number <> 0 Then
            rapor = rapor & "• Araç düğmesi otomatik eklenemedi (" & Err.Description & ")." & vbCrLf & _
                    "  Araçlar > Betikler > Betikler > GlobalMacros > modAtolye > AracCubuguKur ile ekleyin." & vbCrLf
            Err.Clear
        Else
            rapor = rapor & "• Araç düğmesi hazır." & vbCrLf
        End If
    End If

    If hataVar Then
        MsgBox "Kurulum tamamlanamadı:" & vbCrLf & vbCrLf & rapor & vbCrLf & _
               "Yazılamayan parçanın önceki sürümü yerinde bırakıldı." & vbCrLf & vbCrLf & _
               "ÇÖZÜM: CorelDRAW'u tamamen kapatıp açın ve Otomatik Dizme düğmesine" & vbCrLf & _
               "BASMADAN bu kurulumu yeniden çalıştırın.", _
               vbExclamation, "Atölye Araçları - Kurulum"
    Else
        MsgBox "Kurulum tamamlandı." & vbCrLf & vbCrLf & rapor & vbCrLf & _
               "Bu boş belgeyi KAYDETMEDEN kapatabilirsiniz." & vbCrLf & _
               "Kullanım: nesneleri seçin, üst bardaki Otomatik Dizme düğmesine basın.", _
               vbInformation, "Atölye Araçları - Kurulum"
    End If
End Sub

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
    Set c = prj.VBComponents.Item(adi)
    Err.Clear
    If c Is Nothing Then
        Set c = prj.VBComponents.Add(tur)
        If Err.Number <> 0 Or c Is Nothing Then
            rapor = rapor & "• " & adi & " eklenemedi (" & Err.Description & ")." & vbCrLf
            Err.Clear
            Exit Function
        End If
        c.Name = adi
        If Err.Number <> 0 Then
            rapor = rapor & "• " & adi & " adı verilemedi (" & Err.Description & ")." & vbCrLf
            Err.Clear
            prj.VBComponents.Remove c
            Err.Clear
            Exit Function
        End If
    End If
    If KodYaz(prj, adi, kod) Then
        rapor = rapor & "• " & adi & " kuruldu." & vbCrLf
        BilesenKur = True
    Else
        rapor = rapor & "• " & adi & " kodu yazılamadı (" & sonHata & ")." & vbCrLf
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
        DoEvents
        Set cm = KodModulu(prj, adi)
        Err.Clear
        v = cm.CountOfLines
        If Err.Number <> 0 Then v = -1
    End If
    Err.Clear
    SatirSay = v
End Function

' "adet" satırlık metni modülün SONUNA ekler; hata olursa modülü yeniden alıp dener. Eklendiyse True.
' Yer, her seferinde modülün o anki satır sayısından bulunur: satırlar hiçbir durumda araya girmez.
Private Function SatirEkle(prj As Object, ByVal adi As String, cm As Object, _
                           ByVal metin As String, ByVal adet As Long, ByVal asama As String) As Boolean
    Dim once As Long, deneme As Long, v As Long
    On Error Resume Next
    once = SatirSay(prj, adi, cm)
    If once < 0 Then Exit Function
    For deneme = 1 To 4
        Err.Clear
        cm.InsertLines once + 1, metin
        If Err.Number = 0 Then
            SatirEkle = True
            Exit Function
        End If
        HataYaz asama
        DoEvents
        Set cm = KodModulu(prj, adi)
        v = SatirSay(prj, adi, cm)
        If v = once + adet Then
            SatirEkle = True                ' hata verdi ama yazmış
            Exit Function
        End If
        If v <> once Then Exit Function     ' beklenmeyen durum: dokunma
    Next deneme
End Function

' Modülden satır siler; hata olursa modülü yeniden alıp dener. Silindiyse True.
Private Function SatirSil(prj As Object, ByVal adi As String, cm As Object, ByVal ilk As Long, ByVal adet As Long) As Boolean
    Dim once As Long, deneme As Long, v As Long
    On Error Resume Next
    If adet <= 0 Then
        SatirSil = True
        Exit Function
    End If
    once = SatirSay(prj, adi, cm)
    If once < 0 Then Exit Function
    For deneme = 1 To 3
        Err.Clear
        cm.DeleteLines ilk, adet
        If Err.Number = 0 Then
            SatirSil = True
            Exit Function
        End If
        HataYaz "eski kod silinirken"
        DoEvents
        Set cm = KodModulu(prj, adi)
        v = SatirSay(prj, adi, cm)
        If v = once - adet Then
            SatirSil = True                 ' hata verdi ama silmiş
            Exit Function
        End If
        If v <> once Then Exit Function     ' beklenmeyen durum: dokunma
    Next deneme
End Function

' Bileşenin kodunu yenisiyle değiştirir.
' Yeni kod önce eskisinin ALTINA, parça parça yazılır; tamamı yazılınca eskisi silinir. Böylece yazma
' yarıda kalırsa yazılan kısım geri alınır ve eski kod yerinde durur (araç çalışmaya devam eder).
' Bir çağrı hata verirse kod modülü yeniden alınıp kaldığı yerden sürdürülür: CorelDRAW, kodu
' değişen projeyi sıfırlarken düzenleyici nesneleriyle bağlantıyı koparabiliyor.
Private Function KodYaz(prj As Object, ByVal adi As String, ByVal kod As String) As Boolean
    Dim satir() As String, n As Long, eski As Long, i As Long, j As Long, q As Long
    Dim cm As Object, blok As String, v As Long, yazilir As Boolean

    On Error Resume Next
    sonHata = ""
    satir = Split(kod, vbCrLf)
    n = UBound(satir) + 1
    Do While n > 0                           ' sondaki boş satırlar yazılmaz
        If Len(Trim$(satir(n - 1))) > 0 Then Exit Do
        n = n - 1
    Loop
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

    ' Deneme satırı: modül hem yazdırıyor hem sildiriyor mu? (Yazdırıp sildirmeseydi yeni kod
    ' eskisinin altında kalırdı; bu yüzden asıl koda başlamadan önce ikisi de denenir.)
    yazilir = SatirEkle(prj, adi, cm, "' kurulum denemesi", 1, "deneme satırı yazılırken")
    If yazilir Then yazilir = SatirSil(prj, adi, cm, eski + 1, 1)

    i = 0                                    ' yeni koddan yazılmış satır sayısı
    Do While yazilir And i < n
        j = i + BLOK
        If j > n Then j = n
        ' Parça, satır devamının (" _") ortasında ya da boş satırla bitmesin
        Do While j < n
            If Right$(satir(j - 1), 2) <> " _" And Len(Trim$(satir(j - 1))) > 0 Then Exit Do
            j = j + 1
        Loop
        blok = satir(i)
        For q = i + 1 To j - 1
            blok = blok & vbCrLf & satir(q)
        Next q
        If SatirEkle(prj, adi, cm, blok, j - i, "satır " & (i + 1) & " yazılırken") Then
            i = j
        Else
            yazilir = False
        End If
    Loop

    If i < n Then
        ' Yarıda kaldı: yazılan kısım geri alınır
        Set cm = KodModulu(prj, adi)
        v = SatirSay(prj, adi, cm)
        If v > eski Then SatirSil prj, adi, cm, eski + 1, v - eski
        ' Modül zaten boşsa kod bir de tek parça olarak denenir
        If eski = 0 Then
            If SatirSay(prj, adi, cm) = 0 Then
                Err.Clear
                cm.AddFromString kod
                If Err.Number = 0 Then
                    KodYaz = True
                Else
                    v = SatirSay(prj, adi, cm)
                    If v > 0 Then SatirSil prj, adi, cm, 1, v
                End If
                Err.Clear
            End If
        End If
        Exit Function
    End If

    ' Yeni kodun tamamı yazıldı: eski kod silinir
    If eski > 0 Then
        If Not SatirSil(prj, adi, cm, 1, eski) Then
            ' Eskisi silinemedi: yeni yazılan geri alınır, eski kod kalır
            v = SatirSay(prj, adi, cm)
            If v = eski + n Then SatirSil prj, adi, cm, eski + 1, n
            Exit Function
        End If
    End If
    KodYaz = True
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
