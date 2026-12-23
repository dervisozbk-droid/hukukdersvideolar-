# Vergi Hukuku vize videosu: tek kaynak senaryo. (konuşan, metin)
ROL = {"N":"ANLATICI","S":"SELİN (müdür)","O":"MÜFETTİŞ ORHAN","C":"MUHASEBECİ CEM","R":"ORTAK RIZA","H":"HÂKİM"}
SES = {"N":"Mia","S":"Gökçe Deniz","O":"Adam","C":"Alp","R":"Fatih Yıldırım","H":"Emrullah Uzun"}
A,D,X="KONU ANLATIMI","CANLANDIRMA","SINAVDA BÖYLE YAZ"
S = [
("Giriş. Kapıdaki zarf", "Kurabiye dükkânı, akşam. Selin zarfı açar, kâğıt yere kadar uzanır. Görüntü geri sarar, yedi konu kartı dizilir.", "Yol haritası", [
 (D,[("S","Ödeme emri mi? Ama bu borç şirketin! Neden benim adıma gelmiş?"),
     ("N","Selin, Lokma Kurabiye Limited'in müdürü. İdare, şirketin borcunu doğrudan ondan istiyor. Haklı mı? Cevabı sonda. Önce, vizede en çok çıkan yedi konuyu, Selin'in hikâyesiyle öğrenelim.")])]),
("1. Verginin yasallığı", "Bina Meclis'e dönüşür, kanun kitabından AY m. 73/3 yükselir. Apartman toplantısında yönetici cetveldeki sürgüyü oynatır. DOKU kartları açılır.", "AY m. 73/3-4, 167/2", [
 (A,[("N","Birinci konu, yasallık ilkesi. Anayasa yetmiş üç, fıkra üç: vergi kanunla konulur, değiştirilir ve kaldırılır. Amaç, keyfî vergiyi önlemektir. Birey yönünden üç boyutu var. Temsilsiz vergi olmaz. Yasasız vergi olmaz. Vergi belirgin olmalıdır, yani konu, mükellef, matrah ve oran kanunda yazmalıdır.")]),
 (D,[("R","Apartman yöneticisiyim, aidatı iki katına çıkardım!"),
     ("S","Çıkaramazsınız. Aidatı kat malikleri kurulu belirler. Siz ancak onun çizdiği sınırlar içinde oynarsınız."),
     ("N","Kurul Meclis'tir, yönetici ise Cumhurbaşkanı. Fıkra dörde göre yalnızca muafiyet, istisna, indirim ve oranı, kanundaki alt ve üst sınır içinde değiştirebilir. Mükellefe ve matraha dokunamaz."),
     ("N","İstisnaların kodu DOKU. Dış ticaret, olağanüstü hâl kararnamesi, kanun sınırları içinde Cumhurbaşkanı kararı ve uzlaşma. Dikkat, uzlaşma iki bin yirmi dörtten beri yalnız cezalar için.")]),
 (X,[("N","Sınavda önce sor: yetki kime verilmiş, hangi unsur için verilmiş, sınırı çizilmiş mi?")])]),
("2. Vergi incelemesi", "Üç kapı: termometre (yoklama), mikroskop (inceleme), kilit ve tokmak (arama). Sonra 5 yıllık takvim ve 1 yıl, 6 ay, 3 ay çubukları.", "VUK m. 127, 134-142", [
 (A,[("N","İkinci konu, en çok çıkan: vergi incelemesi. Ödenmesi gereken verginin doğruluğunu araştırmak, tespit etmek ve sağlamak için, defter ve belgeler üzerinde yapılan derin araştırmadır. Yoklama ateş ölçmektir, o anki durumu saptar. İnceleme tahlildir, defterin içine girer. Arama ise sulh ceza hâkiminin kararını gerektirir.")]),
 (D,[("O","İyi günler, vergi müfettişiyim. İhbar üzerine, iki bin yirmi iki defterlerinizi inceleyeceğim."),
     ("C","İhbar varsa bu bir arama mı?"),
     ("O","Hayır. Hâkim kararı yoksa arama yoktur."),
     ("S","Haber vermeden gelebilir misiniz? Üstelik yıllar geçti!"),
     ("O","Haber vermem gerekmez. Zamanaşımı dolana kadar da gelebilirim.")]),
 (A,[("N","Zamanaşımı beş yıldır ve ertesi yılın başında başlar. İki bin yirmi iki için, iki bin yirmi yedinin son günü biter. Bunu, incelemeyi bitirme süresiyle karıştırma. Tam inceleme bir yıl, sınırlı inceleme altı ay, KDV iadesi üç aydır."),
     ("N","Yer kuralı ise değişti. Bir Temmuz iki bin yirmi ikiden önce kural iş yeriydi, artık dairedir.")]),
 (X,[("N","Cevabı şu sırayla yaz: tür, amaç, yer, zamanaşımı, bitirme süresi.")])]),
("3. Ekonomik yaklaşım ve kıyas yasağı", "Rıza kasadan çuval taşır, etiketi BORÇ. Müfettiş etiketi soyar, altından KÂR PAYI çıkar. Üç sonuç üç kutudan fırlar, etraflarına KIYAS YASAĞI çiti çekilir.", "VUK m. 3/B, 9/2", [
 (A,[("N","Üçüncü konu, üç kez aynı cümleyle soruldu: ekonomik yaklaşım ilkesi. Vergilendirmede hukuki biçimin ötesine geçilir, gerçek ekonomik içeriğe ağırlık verilir. Dayanağı, Vergi Usul Kanunu madde üç.")]),
 (D,[("R","Şirketten para alsam, adına borç desem, hiç geri ödemesem?"),
     ("O","Ben etikete değil, kutunun içine bakarım. Kâr dağıtımı olduğunu ispatlarsam, öyle vergilendiririm."),
     ("R","O zaman canınızın istediğini vergilendirirsiniz!"),
     ("O","Hayır. Kanunda olmayan vergiyi, benzeterek yaratamam.")]),
 (A,[("N","Üç sonucu var. Peçeleme dikkate alınmaz. Geçersiz işlem, ekonomik sonucunu doğurmuşsa vergilendirilir. Yasak faaliyet de vergilendirilir.")]),
 (X,[("N","Son cümlen hep sınır olsun: ekonomik yaklaşımın sınırı, kıyas yasağıdır.")])]),
("4. İspat yükü ve tarhiyat türleri", "Mutfak tenis kortuna döner, topun üstünde İSPAT YÜKÜ yazar. Sonra paketleme makinesi beş dilime bölünür: 500.000 / 5 = 100.000.", "VUK m. 3/B, 29-30", [
 (A,[("N","Dördüncü konu, ispat yükü. Defteri düzgün olan şirketin kayıtları doğru sayılır. İdare, olağan dışı bir durum gösterirse, ispat yükü şirkete geçer. Tıpkı tenis topu gibi.")]),
 (D,[("O","Hamurun yüzde otuzu fire görünüyor. Bu sektörde böyle fire olmaz!"),
     ("C","Hamur makinemiz bozuktu. Buyurun, servis raporları."),
     ("O","Peki, fireyi kabul ediyorum. Ama beş yüz bin liralık paketleme makinesini, tek seferde gider yazmışsınız."),
     ("C","Eyvah! Amortismanla beş yıla bölmeliydim.")]),
 (A,[("N","O yılın gideri yüz bin olmalıydı. Matrah farkı, dört yüz bin lira. Defter güvenilir, hata kayıttan hesaplanıyor: ikmalen tarhiyat. Sahte fatura olsaydı, deftere güven kalmazdı: re'sen tarhiyat. Mükellef, kanunun aradığı başvuruyu yapmamışsa: idarece tarhiyat.")]),
 (X,[("N","Hata varsa ikmalen, güven yoksa re'sen. Ama nedenini mutlaka olaydan göster.")])]),
("5. Tebliğ", "Postacı zarfı 13 yaşındaki çocuğa uzatır, çocuk ondan kâğıt uçak yapar. 30 günlük sayaç donar. İhbarnamenin eksik alanları kırmızı yanar.", "VUK m. 94, 102-108", [
 (A,[("N","Beşinci konu, tebliğ. Tebliğ hem haber verir, hem de otuz günlük dava süresini başlatır. Hata iki yerde olabilir: belgede ya da yöntemde.")]),
 (D,[("S","İhbarname gelmiş mi?"),
     ("C","Gelmiş. Postacı, on üç yaşındaki yeğeninize vermiş. O da uçak yapmış.")]),
 (A,[("N","Bu, yöntem hatasıdır. Belge doğru, yol yanlış. Tebligat geçersizdir, dava süresi işlemez. Belge hatası ise farklı. Ad, verginin türü, miktarı veya dava süresi hiç yazılmamışsa, ya da belgeyi görevli makam düzenlememişse, belge hükümsüzdür.")]),
 (X,[("N","Her küçük şekil hatası belgeyi hükümsüz kılmaz. Bunu mutlaka ekle.")])]),
("6. Mücbir sebep", "Sokak, gece. Komşu dükkân yanar, itfaiye gelir. Dev kronometre durur, hakem kartını cebine koyar.", "VUK m. 13, 15", [
 (A,[("N","Altıncı konu, mücbir sebep. İrade dışında gerçekleşen, önlenemeyen ve öngörülemeyen, vergi ödevini engelleyen olaydır. Ağır hastalık, afet, zorunlu kayıplık ve defterlerin elden çıkması gibi.")]),
 (D,[("R","Yan dükkân yandı, defterleri kül oldu! Artık vergi ödemez, değil mi?"),
     ("C","Öder. Ceza kesilmez ama matrahı re'sen belirlenir. İtfaiye tutanağını da saklasın.")]),
 (X,[("N","Mücbir sebep maçı durdurur. Süreler ve zamanaşımı durur, sonra kaldığı yerden sürer. Olay herkesçe bilinmeli ya da belgelenmelidir.")])]),
("7. Kanuni temsilcinin sorumluluğu", "Mahkeme salonu. Üç halkalı zincir: MÜKELLEF, ACİZ, KUSUR. İlk halka boş, zincir kopar, ödeme emri yırtılır.", "VUK m. 10; 6183 m. 35", [
 (A,[("N","Ve son konu, Selin'in sorusu. Vergi Usul Kanunu madde on. Şirketin ödevlerini kanuni temsilci yerine getirir. Ama sorumluluğu ikincildir ve kusura dayanır. Şirket borcunu ödemedi, idare de şirketi hiç takip etmeden Selin'e geldi. Selin on beş günde dava açtı.")]),
 (D,[("S","Sayın Hâkim, şirketin kapısını bile çalmadılar!"),
     ("O","Ama defterlerden müdür sorumludur."),
     ("H","Sorumludur, fakat sırası var. Önce şirket takip edilir. Tahsil edilemediği, kural olarak aciz vesikasıyla gösterilir. En son kusura bakılır. Bu sıra izlenmemiş. Ödeme emrinin iptaline!"),
     ("R","Oh, ben de kurtuldum!"),
     ("H","Siz ortaksınız. Borç şirketten alınamazsa, kusurunuz aranmaz. Sermaye payınız oranında ödersiniz.")]),
 (X,[("N","Kodun MAK: önce mükellef, sonra aciz, en son kusur.")])]),
("Kapanış. Kâğıda nasıl yazılır?", "Sınav salonu, bütün karakterler sıralarda. Dört basamak ışıklanır, kod kartları tek tek döner.", "Cevap tekniği", [
 (A,[("N","Olay sorusunda dört adım yeter: kurumu adlandır, kuralı maddesiyle yaz, olaya uygula, sonucu söyle.")]),
 (D,[("S","Bu, kanuni temsilcinin sorumluluğudur. Madde on uyarınca önce şirket takip edilmelidir. Olayda edilmemiştir. Öyleyse işlem hukuka aykırıdır.")]),
 (A,[("N","Şimdi videoyu durdur ve MAK'ı kendi cümlenle anlat. Anlatabiliyorsan, hazırsın. Başarılar!")])]),
]
if __name__=="__main__":
    import html,collections
    n=sum(len(t) for *_,B in S for _,L in B for _,t in L); c=collections.Counter()
    for *_,B in S:
        for _,L in B:
            for r,t in L: c[r]+=len(t)
    print("karakter",n,"tahmini kredi",round(n*.614),"süre dk",round(n/900,1),dict(c))
    e=html.escape
    h="""<meta charset=utf-8><style>@page{size:A4;margin:16mm}body{font:12.5pt/1.5 'Liberation Sans',sans-serif;color:#1c1c1c}h1{font-size:22pt;margin:0}h2{font-size:15pt;margin:0;color:#a3182c}section{margin-top:9mm}.k{font-size:10.5pt;color:#555;margin:0 0 2mm}.g{background:#f3efe6;padding:2.5mm 3.5mm;font-size:11pt;margin:2mm 0 3mm;break-inside:avoid}h3{font-size:10pt;letter-spacing:.04em;color:#1f5f8b;margin:3mm 0 1mm}h2,h3,.k,.g{break-after:avoid}p{margin:0 0 2.2mm;break-inside:avoid}</style><h1>Vergi Hukuku vize videosu: senaryo</h1>"""
    h+="<p>Sesler: "+", ".join(f"{ROL[r].capitalize() if r in 'NH' else ROL[r]}: {SES[r]}" for r in ROL)+"</p>"
    for b,g,k,B in S:
        h+=f"<section><h2>{e(b)}</h2><div class=k>{e(k)}</div><div class=g><b>Görüntü:</b> {e(g)}</div>"+"".join(f"<h3>{e(y)}</h3>"+"".join(f"<p><b>{ROL[r]}:</b> {e(t)}</p>" for r,t in L) for y,L in B)+"</section>"
    open("senaryo.html","w").write(h)
