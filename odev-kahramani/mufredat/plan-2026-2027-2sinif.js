
/* ===== 2026-2027 MEB Türkiye Yüzyılı Maarif Modeli 2. sınıf taslak çerçeve yıllık planları (tymm.meb.gov.tr) =====
   Her satır: [başlangıç haftası, bitiş haftası, konu, öğrenme çıktısı kodu, Okul Muhabiri sorusu] */
const WEEKS=['2026-09-14','2026-09-21','2026-09-28','2026-10-05','2026-10-12','2026-10-19','2026-10-26','2026-11-02','2026-11-09','2026-11-23','2026-11-30','2026-12-07','2026-12-14','2026-12-21','2026-12-28','2027-01-04','2027-01-11','2027-01-18','2027-02-08','2027-02-15','2027-02-22','2027-03-01','2027-03-15','2027-03-22','2027-03-29','2027-04-05','2027-04-12','2027-04-19','2027-04-26','2027-05-03','2027-05-10','2027-05-17','2027-05-24','2027-05-31','2027-06-07','2027-06-14','2027-06-21'];
const BREAKS=[['2026-11-16','2026-11-20','1. ara tatil'],['2027-01-25','2027-02-05','Yarıyıl tatili'],['2027-03-08','2027-03-12','2. ara tatil (Ramazan Bayramı 9-11 Mart)'],['2027-05-16','2027-05-19','Kurban Bayramı']];
const OTP={mat:[37],tur:[35,37],hay:[37],ing:[8,33,37],san:[27,28,32,36,37],muz:[17,18,36,37],bed:[8,16,24,34,37]};
const PLAN_SUBS=['mat','tur','hay','ing','san','muz','bed'];
const PLAN={
mat:[[1,1,'Geometrik cisimler (küp, küre, silindir…)','MAT.2.3.1','Evde küpe, küreye ya da silindire benzeyen 3 eşya bul ve göster!'],
 [2,2,'Geometrik cisim modelleriyle yapılar','MAT.2.3.2','Küp ve silindirlerle ne inşa ettiniz? Anlat!'],
 [3,3,'Geometrik şekil modelleri','MAT.2.3.3','Üçgen, kare ve daireyle nasıl bir resim yapılır? Anlat.'],
 [4,4,'Şekil ve cisimlerin yönü, konumu, büyüklüğü','MAT.2.3.4','Bir kareyi çevirince hâlâ kare olur mu? Ne dersin?'],
 [5,5,'Sıvı miktarını tahmin etme','MAT.2.3.5','Bir şişe suyla kaç bardak dolar? Tahmin et!'],
 [6,7,"100'e kadar sayılar",'MAT.2.1.1',"100'e kadar bir sayı söyle ve nasıl yazıldığını göster."],
 [7,8,'Sayıları çözümleme (onluk, birlik)','MAT.2.1.2','47 sayısında kaç onluk, kaç birlik var?'],
 [9,10,'Sayıları sıralama','MAT.2.1.3','35 mi büyük, 53 mü? Nasıl anladın?'],
 [10,11,'Ritmik sayma (ikişer, üçer, dörder, beşer)','MAT.2.1.4',"Beşer beşer 50'ye kadar say bakalım!"],
 [12,13,'Sayı ve şekil örüntüleri','MAT.2.1.5','Bana bir örüntü söyle: 2, 4, 6… sonra ne gelir?'],
 [13,14,"Nesne sayısını tahmin etme (50'ye kadar)",'MAT.2.1.6','Bir avuç fasulyede kaç tane var? Önce tahmin et, sonra say!'],
 [14,16,'Toplama ve çıkarma problemleri','MAT.2.2.1','Bana bir toplama problemi uydur, ben çözeyim!'],
 [17,18,'Toplama ve çıkarmada tahmin, zihinden işlem','MAT.2.2.2','29 + 10 kaç eder? Kafandan nasıl buldun?'],
 [19,20,'Toplama ve çıkarmanın ilişkisi','MAT.2.2.3','5 + 3 = 8 ise 8 − 3 kaç eder? Neden?'],
 [20,21,"Çarpma ve bölme (5'e kadar çarpım tablosu)",'MAT.2.2.4','3 tabakta ikişer elma var. Toplam kaç elma eder?'],
 [22,23,'Çarpma ve bölmede tahmin, zihinden işlem','MAT.2.2.5','12 şekeri 3 arkadaşa eşit paylaştır. Kaçar tane düşer?'],
 [24,26,'Dört işlemde eşitlik','MAT.2.2.6','"=" işareti ne demek? Bana bir örnek ver.'],
 [26,27,'Bütün, yarım ve çeyrek','MAT.2.1.7','Bir elmayı nasıl dört eşit parçaya bölersin? Göster!'],
 [27,28,'Paralarımız','MAT.2.1.8','1 lira kaç kuruş eder? Hangi paraları biliyorsun?'],
 [28,29,'Zaman ölçme (saat, gün, ay)','MAT.2.1.9','Saat kaç? Akrebi ve yelkovanı göster.'],
 [30,30,'Uzunluk ve kütle ölçme araçları','MAT.2.1.10','Metreyle ne ölçülür, tartıyla ne ölçülür?'],
 [31,32,'Uzunluk ve kütlede tahmin','MAT.2.1.11','Masamız kaç santimetre? Önce tahmin et!'],
 [32,33,'Yer ve yön bulma','MAT.2.3.6','Kapıdan masana nasıl gidilir? Sağ-sol diye tarif et.'],
 [33,34,'Simetri','MAT.2.3.7','Kelebek neden simetrik? Başka simetrik ne var?'],
 [35,36,'Veriyle çalışma (tablo, grafik)','MAT.2.4.1','Sınıfta en çok hangi meyve seviliyor? Nasıl öğrendiniz?']],
tur:[[1,1,'Hatırlatma haftası (1. sınıf tekrarı)','','Bu hafta Türkçede ne okudunuz?'],
 [2,5,'1. Tema: Değerlerimizle Varız','','Okuduğunuz metinde kim neyi doğru yaptı?'],
 [5,9,'2. Tema: Atatürk ve Çocuk','','Atatürk çocukları neden çok severmiş? Okuduğunuz metni anlat.'],
 [10,13,'3. Tema: Doğada Neler Oluyor?','','Okuduğunuz metinde doğada neler oluyordu?'],
 [13,17,'4. Tema: Okuma Serüvenimiz','','Okuduğunuz hikâyenin kahramanı kimdi, başına ne geldi?'],
 [18,18,'Pekiştirme haftası','','Bu dönem okuduğun en sevdiğin metin hangisi?'],
 [19,19,'Hatırlatma haftası','','Tatilden sonra ilk ne okudunuz?'],
 [20,23,'5. Tema: Yeteneklerimizi Tanıyoruz','','Senin yeteneğin ne? Metindeki çocuğun yeteneği neydi?'],
 [23,27,'6. Tema: Mucit Çocuk','','Bir mucit olsan ne icat ederdin?'],
 [28,31,'7. Tema: Kültür Hazinemiz','','Okuduğunuz masal ya da tekerleme neydi? Anlat!'],
 [31,34,'8. Tema: Haklarımızı Biliyoruz','','Çocukların hangi hakları var?'],
 [36,36,'Pekiştirme haftası','','Bu yıl okuduğun en güzel metin hangisiydi?']],
hay:[[1,2,'Zaman yönetimi, planlı olmak','HB.2.1.1','Günümüzü planlarsak ne olur? Senin bugünkü planın neydi?'],
 [3,3,'İletişim kuralları','HB.2.1.2','Öğretmenle konuşurken nelere dikkat ederiz?'],
 [4,4,'Arkadaşlık ilişkileri','HB.2.1.3','İyi bir arkadaş nasıl davranır?'],
 [5,6,'Sınıf içi karar alma','HB.2.1.4','Sınıfta bir şeye birlikte nasıl karar veriyorsunuz?'],
 [7,8,'Sağlıklı büyüme ve alışkanlıklar','HB.2.2.1','Büyümek için hangi alışkanlıklar iyidir?'],
 [9,10,'İnternette kişisel güvenlik','HB.2.2.2','İnternette hangi bilgilerimizi paylaşmamalıyız?'],
 [11,11,'Trafik işaret levhaları','HB.2.2.3','Hangi trafik işaretlerini biliyorsun? Ne anlama geliyorlar?'],
 [12,13,'Acil durumlarda iletişim (112)','HB.2.2.4','Acil bir durumda hangi numarayı ararız, ne söyleriz?'],
 [13,14,'Ailenin önemi','HB.2.3.1','Ailemiz bizim için neden önemli?'],
 [15,15,'Nezaket ve görgü kuralları','HB.2.3.2','Hangi nezaket sözcüklerini kullanıyoruz?'],
 [16,18,'Görev ve sorumluluklar','HB.2.3.3','Evde senin görevlerin neler?'],
 [18,18,'Tarihî mekânlar ve doğal güzellikler','HB.2.4.1','Yaşadığımız yerde hangi tarihî ya da güzel yerler var?'],
 [19,20,'Yaşadığımız yerin yönetimi (muhtar, belediye, valilik)','HB.2.4.2','Muhtar, belediye başkanı ve vali ne iş yapar?'],
 [21,22,"Atatürk'ün öğrencilik hayatı",'HB.2.4.3','Atatürk küçükken nasıl bir öğrenciymiş?'],
 [22,23,'Millî gün ve bayramlar','HB.2.4.4','Hangi millî bayramları kutlarız? Neden?'],
 [24,25,'Dinî gün ve bayramlar','HB.2.4.5','Bayramlarda neler yaparız?'],
 [26,26,'Hava olayları ve mevsimler','HB.2.5.1','Kışın hava nasıl olur, yazın nasıl?'],
 [27,27,'Doğadan yararlanarak yön bulma','HB.2.5.2','Güneşe bakarak yön nasıl bulunur?'],
 [28,29,'Afetlere karşı önlemler','HB.2.5.3','Deprem olursa ne yaparız? Çök-kapan-tutun hareketini göster!'],
 [30,31,'Doğal kaynakları tasarruflu kullanma','HB.2.5.4','Suyu ve elektriği nasıl tasarruflu kullanırız?'],
 [32,33,'Bilim insanlarının katkıları','HB.2.6.1','Hangi bilim insanını öğrendin? Ne bulmuş?'],
 [33,34,'Teknolojik ürünlerin değişimi','HB.2.6.2','Eskiden telefonlar nasılmış, şimdi nasıl?'],
 [35,36,'Sanatın günlük yaşamdaki yeri','HB.2.6.3','Etrafımızda sanat nerelerde var?']],
ing:[[1,1,'Uyum haftası','',''],
 [2,7,'Theme 1: School Life (okuldaki kişiler ve yerler, selamlaşma, haftanın günleri)','',"Öğretmen ve sınıf İngilizcede nasıl denir?"],
 [9,13,'Theme 2: Classroom Life (sınıf eşyaları, renkler, 1-20 sayılar)','','Kalemin İngilizcesi ne? Bana İngilizce 3 renk söyle!'],
 [14,18,'Theme 3: Personal Life (vücut, kıyafetler, yaş, doğum günü, hava durumu)','',"Burnunu göster: nose! Başka hangi vücut kelimelerini biliyorsun?"],
 [19,24,'Theme 4: Family Life (aile bireyleri)','',"Anne ve babanın İngilizcesi ne? 'This is my…' diye tanıt!"],
 [25,29,'Theme 5: Homes & Houses (odalar, eşyalar, evcil hayvanlar)','','Mutfak ve yatak odası İngilizcede nasıl denir?'],
 [30,36,'Theme 6: Life in the City & the World (yiyecek ve içecekler)','','Sevdiğin 3 meyvenin İngilizcesini söyle!']],
san:[[1,4,'Ana ve ara renkler, doğada renk ve biçim','GS.2.1.1','Ana renkler hangileri? Karıştırınca ne olur?'],
 [5,8,'Türk bayrağındaki semboller ve millî motifler','GS.2.2.1','Bayrağımızdaki ay ve yıldız neyi anlatıyor?'],
 [9,13,'Natürmort (çağdaş Türk ressamları)','GS.2.3.1','Natürmort ne demek? Nasıl bir resim yaptınız?'],
 [14,18,'Farklı çizgilerle doğa peyzajı','GS.2.4.1','Hangi çizgileri kullandınız? Düz, dalgalı, zikzak…'],
 [19,23,'Renkler ve çizgilerle kent peyzajı','GS.2.5.1','Şehir resminde neler çizdin?'],
 [24,26,'Doğa ve vatan sevgisi','GS.2.6.1','Vatanımızın hangi güzelliğini çizdin?'],
 [29,35,'Müze ve kültür: oyuncak müzesi','GS.2.7.1','Sınıfın oyuncak müzesine hangi oyuncağı koyardın?']],
muz:[[1,2,'İstiklâl Marşı','MÜZ.2.1.1',"İstiklâl Marşı'nın ilk kıtasını birlikte söyleyelim mi?"],
 [3,4,'İnce ve kalın sesler','MÜZ.2.1.2','Hangi sesler ince, hangileri kalın? Örnek ver.'],
 [5,6,'Farklı türde şarkılar','MÜZ.2.1.3','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [7,7,'Belirli gün ve haftaların şarkıları','MÜZ.2.1.4','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [8,8,'Farklı türde şarkılar','MÜZ.2.1.3','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [9,10,'Belirli gün ve haftaların şarkıları','MÜZ.2.1.4','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [11,11,'Farklı türde şarkılar','MÜZ.2.1.3','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [12,14,'Ortak repertuvar şarkıları','MÜZ.2.1.5','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [15,16,'Şarkılara bedensel hareketlerle eşlik','MÜZ.2.1.6','Şarkıya hangi hareketlerle eşlik ettiniz? Göster!'],
 [19,19,"İstiklâl Marşı'nın ögeleri",'MÜZ.2.2.1',"İstiklâl Marşı'nı kim yazmış, biliyor musun?"],
 [20,22,'Ezgi veren vurmalı çalgılar','MÜZ.2.2.2','Ksilofon gibi çalgılar nasıl ses çıkarıyor?'],
 [23,23,'Belirli gün ve haftaların şarkıları','MÜZ.2.2.4','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [24,27,'Farklı türde şarkılar','MÜZ.2.2.3','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [28,28,'Belirli gün şarkıları (23 Nisan)','MÜZ.2.2.4','23 Nisan için hangi şarkıyı öğrendiniz?'],
 [29,31,'Ortak repertuvar şarkıları','MÜZ.2.2.5','Bu hafta hangi şarkıyı öğrendiniz? Söyler misin?'],
 [32,32,'Belirli gün şarkıları (19 Mayıs)','MÜZ.2.2.4','19 Mayıs için hangi şarkıyı öğrendiniz?'],
 [33,35,'Şarkılara bedensel hareketlerle eşlik','MÜZ.2.2.6','Şarkıya hangi hareketlerle eşlik ettiniz? Göster!']],
bed:[[1,7,'Temel hareket becerileri (koşma, atlama, sekme)','BEO.2.1.1','Beden eğitiminde hangi hareketleri yaptınız?'],
 [9,14,'Oyunlarda grupla hareket','BEO.2.1.2','Bu hafta hangi oyunu oynadınız? Kuralları neydi?'],
 [15,15,'Oyunlarda hareket kavramları','BEO.2.2.1','Bu hafta hangi oyunu oynadınız?'],
 [17,18,'Oyun kuralları','BEO.2.2.2','Oynadığınız oyunun kuralları neydi?'],
 [18,20,'Oyunlarda taktik ve strateji','BEO.2.2.3','Oyunu kazanmak için nasıl bir plan yaptınız?'],
 [21,22,'Müziğe uygun hareket','BEO.2.3.1','Müzikle hangi hareketleri yaptınız? Göster!'],
 [22,26,'Eşle ya da grupla ritmik hareket','BEO.2.3.2','Arkadaşınla birlikte hangi ritmik hareketi yaptınız?'],
 [27,29,'Hareket edince vücutta olan değişimler','BEO.2.4.1','Koşunca kalbin ve nefesin nasıl değişiyor?'],
 [30,31,'Fiziksel aktiviteye katılım','BEO.2.4.2','Bugün ne kadar hareket ettin?'],
 [31,33,'Fiziksel aktivite hedefleri','BEO.2.4.3','Kendine nasıl bir hareket hedefi koydun?'],
 [33,35,'Fiziksel aktivite ve sağlık','BEO.2.4.4','Hareket etmek sağlığımıza nasıl iyi gelir?'],
 [35,36,'Güvenli oyun ortamı','BEO.2.4.5','Oyun oynarken nasıl güvende kalırız?']]};
const AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const DAYMS=864e5;
const pdate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
function weekInfo(dt=new Date()){
  const t=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()).getTime();
  let cur=0,last=0;
  WEEKS.forEach((w,i)=>{const s=pdate(w).getTime();if(t>=s){last=i+1;if(t<s+7*DAYMS)cur=i+1}});
  const brk=BREAKS.find(b=>t>=pdate(b[0]).getTime()&&t<=pdate(b[1]).getTime()+DAYMS-1)||null;
  const before=t<pdate(WEEKS[0]).getTime(),after=t>=pdate(WEEKS[36]).getTime()+7*DAYMS;
  const nextBrk=BREAKS.find(b=>pdate(b[0]).getTime()>t)||null;
  return {no:cur||last,inWeek:!!cur&&!(brk&&brk[2]!=='Kurban Bayramı'),cur,last,brk,before,after,nextBrk};
}
function wkLabel(n){
  const s=pdate(WEEKS[n-1]),e=new Date(s.getTime()+4*DAYMS);
  return s.getMonth()===e.getMonth()?`${s.getDate()}-${e.getDate()} ${AYLAR[e.getMonth()]}`:`${s.getDate()} ${AYLAR[s.getMonth()]} - ${e.getDate()} ${AYLAR[e.getMonth()]}`;
}
const segsAt=(k,n)=>(OTP[k]||[]).includes(n)?[]:(PLAN[k]||[]).filter(s=>s[0]<=n&&n<=s[1]);
function topicNow(k){const w=weekInfo();if(!w.inWeek)return '';return segsAt(k,w.no).map(s=>s[2]).join(' · ')}
