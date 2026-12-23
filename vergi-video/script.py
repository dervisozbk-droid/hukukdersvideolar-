# Vergi Hukuku vize videosu: tek kaynak senaryo. (konuşan, metin)
ROL = {"N":"ANLATICI","S":"SELİN (müdür)","O":"MÜFETTİŞ ORHAN","C":"MUHASEBECİ CEM","R":"ORTAK RIZA","H":"HÂKİM"}
SES = {"N":"Mia","S":"Gökçe Deniz","O":"Adam","C":"Alp","R":"Fatih Yıldırım","H":"Emrullah Uzun"}
S = [
("1. Kapıdaki zarf", "Kurabiye dükkânı, akşam. Selin zarfı açar, kâğıt uzayıp yere kadar iner. Görüntü geri sarar.", "Kanca",
 [("S","Ödeme emri mi? Ama bu borç şirketin! Neden benim adıma gelmiş?"),
  ("N","Selin, Lokma Kurabiye Limited'in müdürü. Şirketin vergi borcu, doğrudan ondan isteniyor. Peki idare bunu yapabilir mi? Bu sorunun cevabı, vizede üç kez soruldu. Gelin, hikâyeyi başa saralım. Selin'i kurtarırken, sınavın en çok çıkan konularını da bitirelim.")]),
("2. Aidatı kim belirler?", "Apartman toplantısı: komşular el kaldırır, yönetici cetveldeki sürgüyü iki çizgi arasında oynatır. Bina Meclis'e dönüşür.", "Yasallık · AY m. 73/3-4",
 [("N","Önce temel kural. Bir apartman düşünün. Aidatı kim belirler?"),
  ("R","Ben yöneticiyim, aidatı iki katına çıkardım!"),
  ("S","Çıkaramazsınız. Ona kat malikleri kurulu karar verir."),
  ("N","İşte yasallık ilkesi. Kurul Meclis'tir, karar da kanun. Vergi kanunla konulur, değiştirilir ve kaldırılır. Anayasa yetmiş üç, fıkra üç. Yönetici, yani Cumhurbaşkanı, yalnızca dört şeyi değiştirebilir: muafiyet, istisna, indirim ve oran. Onu da kanunun çizdiği alt ve üst sınır içinde."),
  ("N","Sınav tuzağı! Mükellefi, konuyu ya da matrahı bu yetkiyle değiştiremez.")]),
("3. Müfettiş geldi", "Dükkân kapısı. Üç kapı belirir: termometre (yoklama), mikroskop (inceleme), kilit ve tokmak (arama). Takvim yaprakları uçar.", "İnceleme · VUK m. 134-142",
 [("O","İyi günler, vergi müfettişiyim. Hakkınızda ihbar var. İki bin yirmi iki defterlerinizi inceleyeceğim."),
  ("C","İhbar mı? Yani bu bir arama mı?"),
  ("O","Hayır. Arama için sulh ceza hâkiminin kararı gerekir. Bende öyle bir karar yok."),
  ("N","Aklınızda şöyle kalsın. Yoklama ateş ölçmektir, o anki durumu saptar. İnceleme tahlildir, defterin içine girer. Aramada ise hâkim kararı şarttır."),
  ("S","Haber vermeden gelebilir misiniz? Üstelik kaç yıl geçti!"),
  ("O","Önceden haber vermem gerekmez. Tarh zamanaşımı dolana kadar da inceleyebilirim."),
  ("N","Zamanaşımı beş yıldır ve ertesi yılın başında başlar. İki bin yirmi iki için, iki bin yirmi yedinin son günü biter. Yer kuralına dikkat! Bir Temmuz iki bin yirmi ikiden beri, inceleme kural olarak dairede yapılır. Olay daha eskiyse, kural iş yeridir.")]),
("4. Etikete değil içine bak", "Ofis. Rıza kasadan para çuvalı taşır, çuvalda BORÇ etiketi. Müfettiş etiketi soyar, altından KÂR PAYI çıkar.", "Ekonomik yaklaşım · VUK m. 3",
 [("R","Müfettiş Bey, merak ettim. Şirketten para alsam, adına borç desem, hiç de geri ödemesem?"),
  ("O","Ben etikete değil, kutunun içine bakarım. Gerçekte kâr dağıtımıysa, kâr dağıtımı olarak vergilendiririm."),
  ("N","Ekonomik yaklaşım ilkesi: vergilendirmede hukuki biçim değil, gerçek ekonomik içerik esastır. Üç sonucu var. Peçeleme dikkate alınmaz. Geçersiz işlem, ekonomik sonucunu doğurmuşsa vergilendirilir. Yasak faaliyet de vergiden kurtulmaz."),
  ("R","O zaman canınızın istediği her şeyi vergilendirirsiniz!"),
  ("O","Hayır. Kanunda olmayan vergiyi, benzeterek yaratamam."),
  ("N","Cevabın son cümlesi mutlaka bu olsun: ekonomik yaklaşımın sınırı, kıyas yasağıdır.")]),
("5. Fireyi kim yedi?", "Mutfak tenis kortuna döner. Müfettiş ile Cem raket tutar, top İSPAT YÜKÜ. Sonra teraziye bir paketleme makinesi iner.", "İspat yükü ve tarhiyat · VUK m. 3, 30",
 [("O","Hamurun yüzde otuzu fire görünüyor. Bu sektörde böyle fire olmaz!"),
  ("N","İspat yükü tenis topu gibidir. Defteri düzgün olan şirket önde başlar. İdare olağan dışılığı gösterince, top karşı sahaya geçer."),
  ("C","Hamur makinemiz bozuktu. Buyurun, servis raporları."),
  ("O","Peki, fireyi kabul ediyorum. Ama beş yüz bin liralık paketleme makinesini, tek seferde gider yazmışsınız."),
  ("C","Eyvah. Amortisman! Beş yıla bölmem gerekirdi."),
  ("N","O yılın gideri yüz bin lira olmalıydı. Matrah farkı, dört yüz bin lira. Defterler güvenilir, hata kayıttan hesaplanıyor. Bu, ikmalen tarhiyattır. Sahte fatura olsaydı, deftere güven kalmazdı. O zaman re'sen tarhiyat yapılırdı."),
  ("N","Kısacası: hata varsa ikmalen, güven yoksa re'sen.")]),
("6. Yanlış ele giden zarf", "Dükkân tezgâhı. Postacı zarfı 13 yaşındaki çocuğa uzatır, çocuk ondan kâğıt uçak yapar. 30 günlük sayaç donar.", "Tebliğ · VUK m. 94, 108",
 [("S","İhbarname gelmiş mi?"),
  ("C","Gelmiş. Postacı, on üç yaşındaki yeğeninize vermiş. O da uçak yapmış."),
  ("N","Belge doğru ama yol yanlış. Tebligat geçersizdir ve otuz günlük dava süresi işlemez. Bir de belgenin kendisi sakat olabilir. Ad, verginin türü, miktarı ya da dava süresi hiç yazılmamışsa, veya belgeyi görevli makam düzenlememişse, belge hükümsüzdür."),
  ("N","İdare ihbarnameyi bu kez usulünce tebliğ eder. Şirket otuz gün içinde dava açmaz ve borç kesinleşir.")]),
("7. Yan dükkânda yangın", "Sokak, gece. Komşu dükkân yanar, itfaiye gelir. Dev kronometre durur, hakem kırmızı kartı cebine koyar.", "Mücbir sebep · VUK m. 13, 15",
 [("R","Yan dükkân yandı! Bütün defterleri kül olmuş. Artık vergi ödemez, değil mi?"),
  ("C","Öder. Yangın mücbir sebeptir. Süreler durur, ceza kesilmez. Ama matrahı re'sen belirlenir."),
  ("N","Mücbir sebep, maçın durmasıdır. Kronometre iki takım için de durur, yani tarh zamanaşımı da işlemez. Maç baştan başlamaz, kaldığı yerden sürer. Unutmayın: olay herkesçe bilinmeli ya da belgelenmelidir.")]),
("8. Selin mahkemede", "Mahkeme salonu. Üç halkalı zincir: MÜKELLEF, ACİZ, KUSUR. İlk halka boş, zincir kopar, ödeme emri yırtılır.", "Kanuni temsilci · VUK m. 10",
 [("N","Ve başa döndük. İdare, şirketi hiç takip etmeden Selin'e ödeme emri gönderdi. Selin on beş gün içinde dava açtı."),
  ("S","Sayın Hâkim, borçlu şirket. Şirketin kapısını bile çalmadılar!"),
  ("O","Ama defterlerden müdür sorumludur."),
  ("H","Sorumludur, fakat sırası var. Önce şirket takip edilir. Tahsil edilemediği, aciz vesikasıyla ortaya konur. En son, temsilcinin kusuruna bakılır. Bu sıra izlenmemiş. Ödeme emrinin iptaline!"),
  ("N","Kodumuz MAK: önce mükellef, sonra aciz, en son kusur."),
  ("R","Oh, ben de kurtuldum!"),
  ("H","Siz ortaksınız. Borç şirketten alınamazsa, kusurunuz aranmaz. Sermaye payınız oranında ödersiniz.")]),
("9. Kâğıda nasıl yazılır?", "Sınav salonu. Bütün karakterler sıralarda. Dört basamak ışıklanır, kod kartları tek tek döner.", "Cevap tekniği ve son tekrar",
 [("N","Olay sorusunda dört adım yeter. Kurumu adlandır. Kuralı maddesiyle yaz. Olaya uygula. Sonucu söyle."),
  ("S","Bu, kanuni temsilcinin sorumluluğudur. Vergi Usul Kanunu madde on uyarınca, önce şirket takip edilmelidir. Olayda edilmemiştir. Öyleyse işlem hukuka aykırıdır."),
  ("N","İşte tam puanlık cevap. Şimdi videoyu durdur ve MAK'ı kendi cümlenle anlat. Anlatabiliyorsan, hazırsın. Başarılar!")]),
]
if __name__=="__main__":
    import html,collections
    n=sum(len(t) for *_,L in S for _,t in L); c=collections.Counter()
    for *_,L in S:
        for r,t in L: c[r]+=len(t)
    print("karakter",n,"tahmini kredi",round(n*.614),"süre dk",round(n/900,1),dict(c))
    e=html.escape
    h="""<meta charset=utf-8><style>@page{size:A4;margin:16mm}body{font:12.5pt/1.5 'Liberation Sans',sans-serif;color:#1c1c1c}h1{font-size:22pt;margin:0}h2{font-size:15pt;margin:0;color:#a3182c}section{margin-top:9mm}.k{font-size:10.5pt;color:#555;margin:0 0 2mm}.g{background:#f3efe6;padding:2.5mm 3.5mm;font-size:11pt;margin:2mm 0 3mm;break-inside:avoid}h2,.k,.g{break-after:avoid}p{margin:0 0 2.2mm;break-inside:avoid}</style><h1>Vergi Hukuku vize videosu: senaryo</h1>"""
    h+="<p>Sesler: "+", ".join(f"{ROL[r].capitalize() if r in 'NH' else ROL[r]}: {SES[r]}" for r in ROL)+"</p>"
    for b,g,k,L in S:
        h+=f"<section><h2>{e(b)}</h2><div class=k>{e(k)}</div><div class=g><b>Görüntü:</b> {e(g)}</div>"+"".join(f"<p><b>{ROL[r]}:</b> {e(t)}</p>" for r,t in L)+"</section>"
    open("senaryo.html","w").write(h)
