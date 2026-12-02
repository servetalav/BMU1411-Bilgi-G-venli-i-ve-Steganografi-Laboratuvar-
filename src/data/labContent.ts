import type {
  EquifaxRow,
  LabState,
  ManualLsbRow,
  RiskRow,
  ScenarioItem,
  SecurityPropertyOption,
} from '../types/lab';

export const SECURITY_PROPERTIES: SecurityPropertyOption[] = [
  {
    id: 'gizlilik',
    label: 'Gizlilik',
    shortDesc: 'Bilginin yalnızca yetkili kişilerce görülebilmesi.',
  },
  {
    id: 'butunluk',
    label: 'Bütünlük',
    shortDesc: 'Bilginin yetkisiz veya fark edilmeden değiştirilmemesi.',
  },
  {
    id: 'erisilebilirlik',
    label: 'Erişilebilirlik',
    shortDesc: 'Yetkili kullanıcıların ihtiyaç duyduğunda sisteme ve veriye erişebilmesi.',
  },
  {
    id: 'inkar_edilemezlik',
    label: 'İnkâr edilemezlik',
    shortDesc: 'Bir işlemi yapan tarafın sonradan o işlemi reddedememesi.',
  },
  {
    id: 'yetkilendirme',
    label: 'Yetkilendirme',
    shortDesc: 'Kimliği doğrulanan kullanıcının yalnızca izinli işlemleri yapabilmesi.',
  },
  {
    id: 'kimlik_sinamasi',
    label: 'Kimlik sınaması',
    shortDesc: 'Kullanıcının veya karşı tarafın gerçekten iddia ettiği kişi/kurum olduğunun doğrulanması.',
  },
  {
    id: 'izlenebilirlik',
    label: 'İzlenebilirlik (kayıt tutma)',
    shortDesc: 'Sistemdeki eylemlerin kim tarafından ve ne zaman yapıldığının kaydedilmesi.',
  },
];

export const CONCEPT_ROWS = [
  {
    concept: 'Varlık (asset)',
    definition: 'Korunması gereken, kurum için değeri olan her şey',
    homeExample: 'Evdeki eşyalar',
    itExample: 'Öğrenci not veritabanı, sunucu, parola dosyası',
  },
  {
    concept: 'Tehdit (threat)',
    definition: 'Varlığa zarar verebilecek olası kişi ya da olay',
    homeExample: 'Hırsız, yangın',
    itExample: 'Saldırgan, kötü amaçlı yazılım, elektrik kesintisi',
  },
  {
    concept: 'Açıklık (vulnerability, zafiyet)',
    definition: 'Tehdidin kullanabileceği zayıf nokta',
    homeExample: 'Kilitlenmemiş pencere',
    itExample: 'Güncellenmemiş yazılım, zayıf parola',
  },
  {
    concept: 'Saldırı (attack)',
    definition: 'Tehdidin bir açıklığı kullanarak gerçekleştirdiği eylem',
    homeExample: 'Hırsızın pencereden girmesi',
    itExample: 'Saldırganın güncellenmemiş yazılımdaki hatayı kullanarak sunucuya girmesi',
  },
  {
    concept: 'Risk (risk)',
    definition: 'Bir tehdidin bir açıklığı kullanma olasılığı ile doğuracağı zararın birlikte değerlendirilmesi',
    homeExample: 'Hırsızlık olasılığı × kaybın büyüklüğü',
    itExample: 'Veri sızma olasılığı × sızmanın kuruma zararı',
  },
  {
    concept: 'Önlem (kontrol, control)',
    definition: 'Riski azaltmak için alınan teknik ya da yönetsel tedbir',
    homeExample: 'Pencereye kilit, alarm',
    itExample: 'Güncelleme, güçlü parola, yedekleme',
  },
];

export const STAGE1_SCENARIOS: ScenarioItem[] = [
  {
    id: 1,
    text: 'Sınav sonuçlarının duyurulduğu gün öğrenci bilgi sistemi aşırı yük nedeniyle saatlerce açılmıyor.',
    correctProperty: 'erisilebilirlik',
    sampleJustification: 'Yetkili kullanıcılar (öğrenciler) ihtiyaç duydukları anda sisteme ve sınav sonuçlarına ulaşamamaktadır.',
  },
  {
    id: 2,
    text: 'Bir öğrenci, arkadaşının unuttuğu açık oturumdan onun notlarını görüntülüyor.',
    correctProperty: 'gizlilik',
    sampleJustification: 'Not bilgisi, görme yetkisi olmayan bir başka kişi tarafından okunarak gizliliği ihlal edilmiştir.',
  },
  {
    id: 3,
    text: 'Bir saldırgan, bankaya giden havale talebindeki alıcı hesap numarasını yolda değiştiriyor.',
    correctProperty: 'butunluk',
    sampleJustification: 'İletim sırasında verinin içeriği yetkisiz biçimde değiştirildiği için veri bütünlüğü bozulmuştur.',
  },
  {
    id: 4,
    text: 'Barış, gönderdiği e-postadaki teklifi daha sonra "ben göndermedim" diyerek reddediyor; sistemde bunu çürütecek kanıt yok.',
    correctProperty: 'inkar_edilemezlik',
    sampleJustification: 'Göndericinin eylemi sonradan reddetmesini engelleyecek sayısal imza veya doğrulanabilir kanıt bulunmamaktadır.',
  },
  {
    id: 5,
    text: 'Kayıt görevlisi Ayşe, yalnızca not görüntüleme yetkisi olmasına rağmen bir öğrencinin notunu değiştirebiliyor.',
    correctProperty: 'yetkilendirme',
    sampleJustification: 'Kullanıcının rolüne tanımlı erişim sınırları zorunlu tutulmadığı için yetki aşımı gerçekleşmiştir.',
  },
  {
    id: 6,
    text: 'Sunucuya kimin, ne zaman girdiği hiçbir yerde tutulmadığı için bir veri silme olayının sorumlusu bulunamıyor.',
    correctProperty: 'izlenebilirlik',
    sampleJustification: 'Erişim ve işlem kayıtları (log) tutulmadığı için olay geriye dönük olarak izlenememektedir.',
  },
  {
    id: 7,
    text: 'Banka adına gönderilmiş gibi görünen bir e-postadaki bağlantı, sahte bir giriş sayfasına götürüyor; kullanıcı gönderenin gerçekten banka olup olmadığını denetlemeden parolasını giriyor.',
    correctProperty: 'kimlik_sinamasi',
    sampleJustification: 'Karşı tarafın gerçekten yetkili banka olup olmadığı doğrulanmadığı (kimlik sınaması yapılmadığı) için oltalama başarılı olmuştur.',
  },
  {
    id: 8,
    text: 'Fidye yazılımı bir hastanenin dosyalarını kullanılamaz hâle getiriyor; doktorlar hasta kayıtlarına ulaşamıyor.',
    correctProperty: 'erisilebilirlik',
    sampleJustification: 'Sağlık verileri şifrelenip kilitlendiği için doktorların kritik hasta kayıtlarına erişimi engellenmiştir.',
  },
];

export const STAGE1_DISCUSSION = {
  s1Question:
    'S1. 8. senaryodaki fidye yazılımı saldırganları, ödeme yapılmazsa dosyaları internette yayımlamakla da tehdit ediyorsa hangi özellik daha ihlal edilmiş olur?',
  s1ModelAnswer:
    'Gizlilik özelliği de ihlal edilmiş olur. Çift taraflı şantaj (double extortion) senaryosunda verilerin erişilemez kılınması erişilebilirliği bozarken, verilerin sızdırılıp yayımlanma tehdidi gizliliği doğrudan ihlal eder.',
  s2Question:
    'S2. Ders notunda bilgiyi korumanın iki yolu "bilgiyi gizleme" ve "bilgiyi şifreleme" olarak verilmiştir (slayt 6). Bu iki yol gizlilik özelliğini nasıl farklı biçimlerde sağlar?',
  s2ModelAnswer:
    'Bilgiyi gizleme (steganografi), gizli mesajın varlığını dahi görünmez kılarak dikkat çekmeden iletmeyi amaçlar. Bilgiyi şifreleme (kriptografi) ise mesajın varlığını saklamaz; içeriği yalnızca anahtara sahip kişinin okuyabileceği anlaşılmaz bir biçime dönüştürür.',
};

export const EQUIFAX_TIMELINE = [
  {
    date: '7 Mart 2017',
    title: 'Açıklık ve yama duyuruldu',
    detail: 'Apache Struts çatısında uzaktan komut çalıştırmaya izin veren CVE-2017-5638 yayımlandı; düzeltme yaması aynı gün sunuldu.',
  },
  {
    date: 'Mayıs 2017 ortası',
    title: 'Sızma başladı',
    detail: 'Equifax yamayı uygulamadığı için saldırganlar müşteri itiraz portalı üzerinden sistemlere girdi ve veri çıkardı.',
  },
  {
    date: '29 Temmuz 2017',
    title: 'İhlal fark edildi',
    detail: 'Saldırı yaklaşık iki buçuk ay boyunca fark edilmeden sürdükten sonra tespit edilebildi.',
  },
  {
    date: 'GAO-18-559 Raporu',
    title: '145,5 milyon kişi etkilendi',
    detail: 'Kimlik numarası, doğum tarihi ve adres gibi milyonlarca hassas kişisel kayıt açığa çıktı.',
  },
];

export const EQUIFAX_ROWS: EquifaxRow[] = [
  {
    id: 'asset',
    question: 'Korunması gereken varlık neydi?',
    placeholder: 'Örn. Müşterilerin kişisel verileri...',
    modelAnswer:
      'Yaklaşık 145,5 milyon kişinin kimlik numarası, doğum tarihi ve adres bilgilerini içeren müşteri veritabanları.',
  },
  {
    id: 'threat',
    question: 'Tehdit kimdi?',
    placeholder: 'Örn. Dış saldırganlar...',
    modelAnswer:
      'İnternet üzerinden itiraz portalındaki zafiyeti sömüren kötü niyetli dış saldırganlar.',
  },
  {
    id: 'vulnerability',
    question: 'Kullanılan açıklık neydi?',
    placeholder: 'Örn. Yamalanmamış yazılım...',
    modelAnswer:
      'Müşteri itiraz portalında kullanılan Apache Struts web çatısındaki yamalanmamış uzaktan komut çalıştırma açıklığı (CVE-2017-5638) ve yama yönetimi eksikliği.',
  },
  {
    id: 'attack',
    question: 'Saldırı nasıl gerçekleşti?',
    placeholder: 'Örn. Açıklık kullanılarak...',
    modelAnswer:
      'Saldırganlar Mayıs–Temmuz 2017 arasında yamalanmamış Apache Struts açıklığını kullanarak sisteme uzaktan komut gönderip sızdı ve veritabanlarından kişisel verileri dışarı çıkardı.',
  },
  {
    id: 'property',
    question: 'İhlal edilen temel güvenlik özelliği',
    placeholder: 'Örn. Gizlilik...',
    modelAnswer: 'Gizlilik (yetkisiz kişilerin milyonlarca müşterinin kişisel verisini ele geçirmesi).',
  },
  {
    id: 'controls',
    question: 'Olayı önleyebilecek ya da etkisini azaltabilecek iki önlem',
    placeholder: 'Örn. 1) Zamanında yama uygulama, 2) Ağ bölümleme / izleme...',
    modelAnswer:
      '1) Kritik güvenlik yamalarının düzenli ve zamanında uygulanması (yama yönetimi). 2) Ağ bölümleme, şifreli veri depolama ve anormal veri çıkışlarını tespit eden izleme/kayıt sistemleri.',
  },
];

export const EQUIFAX_DISCUSSION = {
  s1Question:
    'S1. Yama aynı gün yayımlandığı hâlde saldırı neden başarılı oldu? Bu olayda açıklık yazılımda mıydı, yoksa kurumun süreçlerinde mi?',
  s1ModelAnswer:
    'Başlangıçta teknik açıklık yazılımda (Apache Struts) bulunsa da yama aynı gün yayımlanmıştır. İhlalin aylarca mümkün olmasının temel nedeni kurumun varlık envanteri, yama yönetimi ve doğrulama süreçlerindeki ihmaldir.',
  s2Question:
    'S2. Saldırının yaklaşık iki buçuk ay fark edilmemesi hangi güvenlik özelliğinin (H1, slayt 5) yetersiz kaldığını gösterir?',
  s2ModelAnswer:
    'İzlenebilirlik (kayıt tutma ve izleme) özelliğinin yetersiz kaldığını gösterir. Etkili günlük (log) analizi ve saldırı tespit mekanizmaları olsaydı aylarca süren veri sızıntısı çok daha erken fark edilirdi.',
};

export const INITIAL_RISK_ROWS: RiskRow[] = [
  {
    id: 'row-1',
    asset: 'Not veritabanı',
    property: 'Bütünlük',
    threat: 'Notunu değiştirmek isteyen öğrenci',
    vulnerability: 'Zayıf öğretim elemanı parolası',
    likelihood: 2,
    impact: 3,
    control: 'Güçlü parola ve iki aşamalı doğrulama',
    isExample: true,
  },
  {
    id: 'row-2',
    asset: '',
    property: 'Gizlilik',
    threat: '',
    vulnerability: '',
    likelihood: 2,
    impact: 2,
    control: '',
  },
  {
    id: 'row-3',
    asset: '',
    property: 'Erişilebilirlik',
    threat: '',
    vulnerability: '',
    likelihood: 2,
    impact: 3,
    control: '',
  },
  {
    id: 'row-4',
    asset: '',
    property: 'Yetkilendirme',
    threat: '',
    vulnerability: '',
    likelihood: 1,
    impact: 3,
    control: '',
  },
];

export const RISK_ROW_SUGGESTIONS: Omit<RiskRow, 'id'>[] = [
  {
    asset: 'Öğrenci kişisel kayıtları',
    property: 'Gizlilik',
    threat: 'Dış saldırgan / meraklı kullanıcı',
    vulnerability: 'Şifrelenmemiş oturum veya API erişim kontrolü hatası',
    likelihood: 2,
    impact: 3,
    control: 'HTTPS (TLS) zorunluluğu ve nesne düzeyi yetki denetimi',
  },
  {
    asset: 'Fakülte web sunucusu',
    property: 'Erişilebilirlik',
    threat: 'DDoS saldırısı veya donanım arızası',
    vulnerability: 'Yedek sunucu ve trafik sınırlaması olmaması',
    likelihood: 2,
    impact: 3,
    control: 'Hız sınırlama (rate limiting), yedeklilik ve düzenli yedekleme',
  },
  {
    asset: 'Devamsızlık ve yoklama modülü',
    property: 'Bütünlük',
    threat: 'Yetkisiz değişiklik yapmaya çalışan kullanıcı',
    vulnerability: 'İşlem kayıtlarının tutulmaması ve eksik rol denetimi',
    likelihood: 2,
    impact: 2,
    control: 'Rol tabanlı erişim kontrolü (RBAC) ve değiştirilemez denetim kayıtları',
  },
  {
    asset: 'Öğretim elemanı hesapları',
    property: 'Kimlik sınaması',
    threat: 'Oltalama (phishing) yapan saldırgan',
    vulnerability: 'Tek faktörlü kimlik doğrulama',
    likelihood: 3,
    impact: 3,
    control: 'Çok faktörlü doğrulama (MFA) ve güvenlik farkındalığı eğitimi',
  },
];

export const STAGE3_DISCUSSION = {
  s1Question:
    'S1. Tablonuzdaki en yüksek riskli satır hangisi? Kurum sınırlı bütçeyle yalnızca bir önlem alabilseydi hangisini seçerdiniz? Neden?',
  s1ModelAnswer:
    'En yüksek risk puanına (ör. 6 veya 9) sahip kritik varlık önceliklendirilir. Sınırlı bütçede genellikle çok faktörlü doğrulama (MFA) veya düzenli yama/yedekleme gibi birden fazla varlığı aynı anda koruyan ve yüksek etki-maliyet oranı sunan önlem tercih edilir.',
  s2Question:
    'S2. Varlıklarınızdan birini "erişilebilirlik" açısından ele alın. Sunucu bir gün boyunca kapalı kalırsa kimler, nasıl etkilenir?',
  s2ModelAnswer:
    'Kayıt yenileme veya sınav döneminde sunucu bir gün kapalı kalırsa öğrenciler ders seçimi/not görüntüleme işlemlerini yapamaz, öğretim elemanları not ve devamsızlık giremez, öğrenci işleri süreçleri durur ve kurumsal güven zedelenir.',
};

export const STAGE4_ORIGINAL_BYTES = [150, 203, 64, 77, 120, 33, 254, 91];

export const INITIAL_STAGE4_ROWS: ManualLsbRow[] = STAGE4_ORIGINAL_BYTES.map((val, idx) => ({
  byteIndex: idx + 1,
  originalDecimal: val,
  binaryInput: idx === 0 ? '10010110' : '',
  messageBitInput: '',
  newBinaryInput: '',
  newDecimalInput: '',
  changedInput: '',
}));

export const STAGE4_DISCUSSION = {
  s1Question:
    'S1. Sekiz baytın kaçı değişti? Rastgele bir mesajda ortalama kaç baytın değişmesini beklersiniz? Neden?',
  s1ModelAnswer:
    'K harfi (01001011) için 8 baytın 5 tanesi değişmiştir (3, 4, 6, 7 ve 8. baytlar; 1, 2 ve 5. baytların son biti zaten mesaj bitiyle aynıydı). Rastgele bir mesajda mesaj bitinin pikselin son bitiyle çakışma olasılığı %50 olduğundan ortalama 8 baytın 4 tanesinin (%50) değişmesi beklenir.',
  s2Question:
    'S2. Bitleri son bit yerine baytın ilk (en önemli) bitine yazsaydık değer en fazla ne kadar değişirdi? Bu durum resimde nasıl görünürdü?',
  s2ModelAnswer:
    'En önemli bit (MSB) 2^7 = 128 değerini taşır; dolayısıyla bir baytın değeri tek seferde 128 kadar artabilir veya azalabilirdi. Bu büyük sıçrama renk kanallarında keskin bozulmalara yol açar ve gizlenen veri resmin üzerinde gözle açıkça görülen lekeler/parazitler oluştururdu.',
};

export const PYTHON_STEGO_CODE = `# stego.py - En onemsiz bite ekleme (EOB / LSB) yontemiyle resme mesaj gizleme
import struct

W, H = 200, 100                                  # resmin genislik ve yuksekligi (piksel)

def bmp_yaz(ad, veri):
    """24 bitlik BMP dosyasi yazar: 54 baytlik baslik + piksel verisi."""
    baslik = b"BM" + struct.pack("<IHHI", 54 + len(veri), 0, 0, 54)
    bilgi  = struct.pack("<IiiHHIIiiII", 40, W, H, 1, 24, 0, len(veri), 2835, 2835, 0, 0)
    open(ad, "wb").write(baslik + bilgi + veri)

# 1) Ortu nesnesi: renk gecisli bir resim (her piksel 3 bayt: mavi, yesil, kirmizi)
veri = bytearray()
for y in range(H):
    for x in range(W):
        veri += bytes([x % 256, (2 * y) % 256, (x + y) % 256])
bmp_yaz("resim.bmp", bytes(veri))

# 2) Mesaji bitlere cevir; sona bitis bayti (0) ekle
mesaj = "BEU-2026".encode("ascii") + b"\\x00"
bitler = []
for bayt in mesaj:
    for i in range(7, -1, -1):                   # en soldaki bitten baslayarak
        bitler.append((bayt >> i) & 1)

# 3) Her bitin, sirasiyla bir piksel baytinin son bitine yazilmasi
stego = bytearray(veri)
for i, bit in enumerate(bitler):
    stego[i] = (stego[i] & 0b11111110) | bit     # son biti sifirla, mesaj bitini koy
bmp_yaz("stego.bmp", bytes(stego))

degisen = sum(1 for a, b in zip(veri, stego) if a != b)
print("Gizlenen bit sayisi:", len(bitler))
print("Degisen bayt sayisi:", degisen, "/", len(veri))
print("En buyuk deger farki:", max(abs(a - b) for a, b in zip(veri, stego)))
print("Ilk 12 bayt (once):", list(veri[:12]))
print("Ilk 12 bayt (sonra):", list(stego[:12]))`;

export const PYTHON_COZ_CODE = `# coz.py - stego.bmp icindeki mesaji okur
veri = open("stego.bmp", "rb").read()[54:]       # ilk 54 bayt basliktir, atlanir
mesaj = bytearray()
for i in range(0, len(veri) - 7, 8):
    bayt = 0
    for j in range(8):
        bayt = (bayt << 1) | (veri[i + j] & 1)   # her bayttan yalnizca son bit alinir
    if bayt == 0:                                # bitis bayti: mesaj bitti
        break
    mesaj.append(bayt)
print("Gizli mesaj:", mesaj.decode("ascii"))`;

export const STAGE5_DISCUSSION = {
  s1Question:
    'S1. 60.000 baytlık piksel verisine bu yöntemle en fazla kaç karakterlik mesaj gizlenebilir? (Bitiş baytını da hesaba katın.)',
  s1ModelAnswer:
    'Her karakter 8 bit (8 piksel baytı) kaplar. 60.000 / 8 = 7.500 bayt saklanabilir. Son 1 bayt bitiş baytı (0x00) olarak ayrıldığı için en fazla 7.500 - 1 = 7.499 ASCII karakterlik mesaj gizlenebilir.',
  s2Question:
    'S2. Mesajın varlığı gizlendi ama mesajın kendisi şifrelenmedi. coz.py programını bilen biri ne yapabilir? Steganografi ile şifreleme birlikte nasıl kullanılabilir?',
  s2ModelAnswer:
    'coz.py yöntemini bilen herkes resmin içindeki gizli mesajı doğrudan düz metin olarak okuyabilir. Güvenliği artırmak için mesaj önce şifrelenir (kriptografi), ardından elde edilen şifreli metin EÖB yöntemiyle resmin içine gizlenir (steganografi).',
  s3Question:
    'S3. stego.bmp dosyası JPEG biçimine çevrilip gönderilirse alıcı mesajı okuyabilir mi? Neden? (İpucu: JPEG, dosyayı küçültmek için piksel değerlerini az da olsa değiştirir.)',
  s3ModelAnswer:
    'Hayır, okuyamaz. JPEG kayıplı (lossy) sıkıştırma kullanır ve dosya boyutunu azaltmak için piksel renk değerlerini değiştirir. Piksel baytlarının en önemsiz bitleri bu sıkıştırma sırasında bozulduğu için gizlenen bitler ve bitiş baytı kaybolur.',
};

export const COMMON_ERRORS = [
  {
    title: "'python' is not recognized",
    cause: "Python kurulu değil ya da PATH'e eklenmemiş. py komutunu deneyin; olmazsa kurarken 'Add python.exe to PATH' kutusunu işaretleyin.",
  },
  {
    title: 'No such file or directory: stego.bmp',
    cause: "coz.py, stego.py'den önce ya da başka bir klasörde çalıştırıldı. İki program da aynı klasörde olmalıdır.",
  },
  {
    title: 'UnicodeEncodeError',
    cause: 'Mesajda Türkçe karakter (ç, ğ, ı, ö, ş, ü) kullanıldı. Bu föydeki program yalnızca 7-bit ASCII karakterlerle çalışır.',
  },
  {
    title: 'Gizli mesaj anlamsız karakterler',
    cause: 'stego.bmp bir resim programında açılıp yeniden kaydedildi (özellikle JPEG gibi kayıplı biçimde); dosyayı stego.py ile yeniden üretin.',
  },
  {
    title: "Risk puanı 9'dan büyük",
    cause: 'Olasılık ve etki yalnızca 1–3 arasında puanlanmalıdır (en fazla 3 × 3 = 9).',
  },
];

export const DEFAULT_LAB_STATE: LabState = {
  studentName: '',
  studentNumber: '',
  partnerName: '',
  stage0Checks: [false, false, false],
  stage1Responses: Object.fromEntries(
    STAGE1_SCENARIOS.map((s) => [s.id, { selectedProperty: '', justification: '', checked: false }])
  ),
  stage1S1: '',
  stage1S2: '',
  stage2Responses: Object.fromEntries(EQUIFAX_ROWS.map((r) => [r.id, ''])),
  stage2S1: '',
  stage2S2: '',
  stage3Rows: INITIAL_RISK_ROWS,
  stage3S1: '',
  stage3S2: '',
  stage4TargetChar: 'K',
  stage4Rows: INITIAL_STAGE4_ROWS,
  stage4S1: '',
  stage4S2: '',
  stage5Measurements: {
    beuBitCount: '',
    beuChangedBytes: '',
    beuMaxDiff: '',
    beuVisualDiff: '',
    beuDecoded: '',
    customName: '',
    customBitCount: '',
    customChangedBytes: '',
    customMaxDiff: '',
    customVisualDiff: '',
    customDecoded: '',
  },
  stage5S1: '',
  stage5S2: '',
  stage5S3: '',
};
