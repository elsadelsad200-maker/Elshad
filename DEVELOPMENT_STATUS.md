# SOUL CLASH V4 — AWAKENING

**4.4.0 · Yeni 3D karakter modelleri** [Oyunu aç](https://elsadelsad200-maker.github.io/Elshad/) · [Depo](https://github.com/elsadelsad200-maker/Elshad) · [İlk sürüm](https://github.com/elsadelsad200-maker/Elshad/tree/66c6469)

[Ana menü](docs/menu-4.2.png) · [Mod seçimi](docs/modlar.png) · [Kalkan antrenmanı](docs/shield.png)

## 4.4.0 · Yeni 3D karakter modelleri

[Altı karakter](docs/kadro-4.4.png) · [Kuro 4.3](docs/kuro-4.3.png) → [Kuro 4.4](docs/kuro-4.4.png) · [Kritik can](docs/kritik-4.4.png) · [Kara Pençe](docs/pence-4.4.png) · [Kaito ve kurt](docs/kaito-4.4.png)

- Kaito, Akira, Raizen, Kuro, Renga ve Soren'in menü ve savaş modelleri aynı eklem sistemini kullanıyor. Yüzler, saç tutamları ve kıyafetler Three.js ile üç boyutlu üretiliyor. Portreler de bu modellerden alındı. Yeni bir harici model dosyası gerekmiyor.
- `portrait.js` yüz geometrisini, karaktere özgü gözleri ve kritik can ifadesini yönetiyor. `locks.js` uzaktaki saçların üçgen sayısını yakın çekimin üçte birinin altına indiriyor. `outfits.js` hareketli ceket parçalarını, parmakları, katmanlı giysileri ve ayakkabıları oluşturuyor.
- `fighters.js`, `arsenal.js` ve `geometry.js` duruşları, silah tutuşlarını, Soren'in elektrik küresini, konturları ve gölgelendirmeyi güncelliyor.
- `spirits.js` Kuro'nun bileğinden uzanan beş parmaklı Kara Pençe'yi, Kaito'nun hareketli Beyaz Kurt'unu ve ağzından çıkan köpüklü su akışını oluşturuyor. Kamerayı kapatan sütunlar sadece ilgili ulti çekiminde gizleniyor. Hasar, menzil ve 0,5 saniyelik yüz çekimi korunuyor.
- `python tests/verify.py` Chromium 156 ve Playwright ile geçti. Yeni `tests/art.js` 57 model ve efekt kontrolü içeriyor. Sekiz ekran boyutu, yedi arena, tekrar maçları, çift dokunma ve çevrimdışı açılış da denendi. Gerçek telefon performansı, Safari ve Firefox bu sürümde doğrulanmadı. Sonraki kontrol düşük donanımlı cihazlarda kare süresi ve silahların hareket sırasında giysiyle kesişmesi.
- Önceki sürüm [d2aab44](https://github.com/elsadelsad200-maker/Elshad/tree/d2aab44). Eski önbellek kalırsa tüm oyun sekmelerini kapatıp yeniden açın. Menüde **V4.4.0** görünmeli.

## 4.3.0 · Renga ve Soren

[Gökyüzünden ve yanlardan gelen mızraklar](docs/renga.png) · [Volt Çekirdeği](docs/soren.png) · [Ulti kadrajı](docs/ulti.png)

Altı karakterde de yüz yakın çekimi 30 simülasyon adımı sürüyor. Bu, 60 Hz'de 0,5 saniye. Bağlantı beklerken oyun durursa görüntü de bekler. İki telefonda da menüde **V4.3.0** görünmeli. Önceki sürüm kaldıysa açık oyun sekmelerini kapatıp yeniden açın. Arkadaşlar aynı tarayıcıda kayıtlı kalır. Yeni dövüş seçimi için protokol 44 kullanılıyor.

**Antrenman** için Oyun Modları → Klasikler → Antrenman yolunu izleyin. Telefonda kitap simgeli I ve II tuşuyla teknik grubunu değiştirin. Turnuva dört kişilik kalır. Diğer yarı final için kalan dört karakterden ikisi seçilir.

| Grup ve tuş | Renga | Soren |
|---|---|---|
| I · U | Kor Sahası, 7 saniye boyunca 5,6 m içinde %40 hız verir. | Volt Çekirdeği, kısa hamleden sonra ancak yakından vurur. |
| I · I | Kehribar Siper, eller birleşince her yönden korur. Savunma kırıcılar veya dayanıklılığın bitmesi siperi bozar. | Akım Çarkı, ön koldaki çubuğu dört vuruş boyunca döndürür. |
| I · H | Fay Kıran, yere çekiç indirir. Zıplayarak kaçılabilir. | Gök Pervanesi ile yön vererek uçun. Yeniden basarak erken dalın. |
| II · Y | Kor Yörüngesi üç kez süpürür. | Voltaj Koşusu 4 saniye voltaj sağlar. |
| II · N | Yer Mızrağı hedefi havalandırır. | Ark Atışı uzaktan vurur, siper arkasına ulaşmaz. |
| II · G | Meteor Koşusu hızla yaklaşır. | Akım Hücumu kol çarkıyla ileri atılır. |
| Ulti · O | Gök Kubbenin Mızrakları, 10 metrelik alanı dört dalgayla tarar. | Altın Fırtına, iki elektrik arkından sonra dalışla biter. |

Renga'nın her mızrak dalgası rakibin o anki konumunu kaydeder. Yön sonradan değişmez. Havada da vurabilir. Dokuz mızrağın ortak isabeti dalga başına en çok bir kez hesaplanır. Soren özel tekniklerin enerji maliyetini geçici voltaja çevirir. Tam voltajda koşu hızı %16 artar. Sarı ayak izleri ve gövdedeki elektrik görsel geri bildirim sağlar.

**Geliştirme ve doğrulama** · Önceki sürüm [fb5f69a](https://github.com/elsadelsad200-maker/Elshad/commit/fb5f69a). Ana modeller ve pozlar `src/arsenal.js`, alanlar ve uçuş `src/domains.js`, değerler `src/rules.js` içinde. Modeller mevcut eklemli 3D sistemle üretildi. Portreler oyun motorundan alındı. Menüye yeni kategori eklenmedi.

- Chromium ve Playwright ile `python tests/verify.py` çalıştırılır. Altı dövüşçü, 30 sıralı eşleşme, özel tekniklerin isabet ve kaçış koşulları, 7 arena, 8 ekran ölçüsü, çoklu dokunuş, maç geçişleri, yüz kadrajı ve çevrimdışı açılış kapsanır.
- `tests/domains.js` içinde yeni dövüşçülere özgü 53 kontrol bulunur. `tests/social.py` ile ayrı Firefox oturumlarında arkadaş daveti, oda kodu, Renga ve Soren eşleşmesi, duraklatma ve durum eşitliği hem WebRTC hem de zorlanmış yedek aktarımla denendi.
- Gerçek telefonlarda, Safari'de ve iki farklı mobil operatörde doğrulama bekliyor. Fiziksel cihazlarda kare hızı ve rekabetçi denge ölçülmedi.

## Geçmiş sürüm 4.2.1 · Ulti kamerası

Dört dövüşçünün ultisinden önce baş konumunu izleyen ayrı 3D kamera 78 simülasyon adımı boyunca (1,3 saniye) yüzü ve teknik adını gösterir. Sakin kamera veya azaltılmış ışık efektleri açıkken kadraj sabittir. Çekim boyunca maç süresi, saha hedefleri ve saldırı ilerlemez. Ardından arena kamerası devreye girer. Eski sürümde Akira’nın zincirinde kamera sayacı ilerlemiyordu. Diğer ultilerde yüzün tam kadrajda kaldığı süre yaklaşık 0,2 saniyeydi. Tek ekranda ortak kamera yakın çekimin yerini alıyordu.

İki cihazda da 4.2.1 açılmalı. Yeni duraklama iki oyuncuda aynı adımları kullandığı için ağ protokolü 43 oldu. Chromium’da `tests/camera.js` ile dört dövüşçü, dikey ve yatay kadraj, göz konumu, tek ekran, sakin kamera, çekim süresi ve arenaya dönüş denetlendi. `tests/rooms.py` ile iki yerel oturumda misafir oyuncu Akira’nın ultisini kullandı. Mola sırasında kalan adımlar, saldırıdan sonra da can ve süre eşleşti.

## 4.2.0 ile gelenler

Ana menüde beş seçenek var. Hızlı Savaş ve İki Oyuncu doğrudan açılır. **Oyun Modları → Klasikler** altında Düello, Antrenman, Turnuva, Ruh Kulesi ve Hayatta Kalma yer alır. Teknik Rehberi, Karakterler ekranına taşındı.

**Oyun Modları → Yeni modlar** ekranında üç tek rauntluk mücadele var. Her biri için tek oyunculu zafer sayısı ve en hızlı galibiyet bu tarayıcıda saklanır. İki kişilik maçlar rekorları etkilemez.

| Mod | Nasıl kazanılır? | Süre | Oyuncu |
|---|---|---|---|
| Mühür Savaşı | Mühürde tek başına toplam 12 saniye kal veya rakibini yen. Her 10 saniyede mühür taşınır. İkiniz de içerideyken puan durur. Süre bitince mühür puanı, eşitlikte can karşılaştırılır. | 75 sn | 1 veya 2 |
| Son Çember | Rakibini daralan sınırın dışına it. Dışarıda geçirilen her kesintisiz yarım saniye 5 can götürür. Süre bitince daha çok canı kalan kazanır. | 60 sn | 1 veya 2 |
| Titan Avı | Seçtiğin 190 canlı rakibi yen. Kırmızı hedefin dışına kaç, ikinci evreden itibaren dalganın üzerinden zıpla. Son evrede saldırılar hızlanır. | 100 sn | 1 |

**Kor Adaları** yedinci arena. Tutulma, havada asılı adalar ve altı kırılabilir sütun içerir. Titan Avı için başlangıç arenasıdır. Tüm modlarda arena seçilebilir, Hızlı Savaş rastgele seçer.

Kurallar, süreler, alanlar ve Titan eklentileri `src/challenges.js` içinde. Özel maçların süresi 60 Hz simülasyon adımlarından hesaplanır. Mola ve vuruş duraklamasında süre ilerlemez. `src/islands.js` sabit dekoru iki gruba toplar. Kart görselleri ve arena önizlemesi oyunun kendi 3D sahnelerinden alındı. Önceki sürüm [4c4b441](https://github.com/elsadelsad200-maker/Elshad/tree/4c4b441) ile geri alınabilir.

## İki ayrı telefonda oynamak

1. Her iki telefonda [Arkadaşlar](https://elsadelsad200-maker.github.io/Elshad/#arkadaslar) ekranını açın. “Çevrimiçi” yazısını bekleyin. Profil kullanmıyorsanız görünen adınızı bu ekranda değiştirebilirsiniz.
2. Biriniz **Paylaş** ile arkadaş bağlantısını göndersin. Diğer oyuncu bağlantıyı açıp **İstek gönder** düğmesine dokunsun. Aynı işlem ilk seferde sekiz karakterli kodu yazarak da yapılabilir. Karşı taraf kabul edince iki tarayıcının listesi güncellenir.
3. Sonraki buluşmalarda ikiniz de İki Oyuncu ekranındayken **Davet et** ve **Kabul et** yeterli. Daveti gönderen veya oda sahibi **Oyun modu** ve **Arena** alanlarını maç başlamadan seçer. Düello, Mühür Savaşı ve Son Çember desteklenir. Tek ekran için de önce modu seçin. Tek ekranda Yaklaş düğmesi, alanın dışındayken oyuncuyu önce hedefe götürür. İki farklı dövüşçü seçildiğinde maç başlar. Aynı karakter seçildiğinde birinizin seçimini değiştirmesi gerekir.
4. Arkadaş olmadan oynamak için [Odalar](https://elsadelsad200-maker.github.io/Elshad/#odalar) ekranından **Oda kur** seçeneğini kullanın. Oda bağlantısını paylaşın veya altı haneli kodu söyleyin. Diğer oyuncu **Katıl** düğmesine dokunur ve oda sahibi isteği onaylar. Boş oda beş dakika bekler. Uygun telefonlarda yerleşik paylaşım menüsü açılır. Bu özellik yoksa bağlantıyı kopyalama denenir.

Bir bağlantı uygulama içi tarayıcıda açılıyorsa daha önce kullandığınız ana tarayıcıyı seçin. Aynı tarayıcıda tek bir lobi açık tutun. İki Oyuncu ekranından çıkınca davet alınmaz. Bir oyuncu çevrimdışıyken istek bekletilmez. Oyun açıkken ana menüye dönmek eşleşmeyi sona erdirir.

### 4.1.1 bağlantı düzeltmesi

4.1.0 sürümünde oda kodu oluşturulsa ve PeerJS iki oyuncuyu bulsa bile WebRTC veri kanalı açılmadığında iki taraf 22 saniye “Bağlantı kuruluyor” mesajında kalıyordu. Oda sahibi bu sırada katılım isteğini göremiyordu. Bu durum iki bağımsız Chromium oturumunda yeniden üretildi.

Her iki oyuncu da güncel sürümü açmalı. Farklı oyun kurallarıyla maça girilmesini önlemek için 4.2.0 sürümü eşleşme sırasında eski istemcileri uyarır. Oda kodunu ilettikten sonra iki telefonda da oyun ön planda kalsın. Yaklaşık 4,2 saniyede doğrudan bağlantı açılmazsa aynı kodla yedek bağlantı denenir. Oda sahibi gelen isteği kabul eder. Arkadaşlık isteği ve davetler de bu yolu kullanabilir. Her iki yol başarısız olursa 19 saniye sonunda yeniden deneme mesajı gösterilir. Eşleşme sırasında iki oyuncu da vazgeçebilir.

### Ağ, kayıt ve gizlilik

- GitHub Pages yalnızca dosyaları sunar. src/social.js eşleştirme için PeerJS Cloud hizmetini, oyun için öncelikle WebRTC veri kanalını kullanır. PeerJS 1.5.5 ve MIT lisansı vendor klasöründe bulunur. Kütüphane İki Oyuncu ekranında başlatılır. Tarayıcının gerçek zamanlı bağlantı desteği, hizmetin erişilebilirliği ve ağ koşulları gerekir. Tek ekran seçeneği ve önceki elle eşleştirme yöntemi korunur.
- src/transport.js yalnızca ihtiyaç halinde MQTT.js 5.18.0 (MIT) yükleyerek [EMQX ortak deneme sunucusuna](https://www.emqx.com/en/mqtt/public-mqtt5-broker) şifreli WebSocket üzerinden bağlanır. EMQX bağlantı adreslerini, tek kullanımlık konu adlarını, ileti zaman ve boyutlarını görebilir. Ortak sunucuda paketleri diğer kullanıcılar da okuyabildiği için içerikler tarayıcıda Web Crypto AES-GCM ile şifrelenir. Anahtar PeerJS üzerinden eşleşme verisiyle iletilir. Bu tasarım eşleştirme hizmetine güvenir. MQTT üzerinden anahtar, açık oyuncu kodu veya oda kodu gönderilmez. Kalıcı ileti ve kalıcı MQTT oturumu talep edilmez.
- İki taşıma yolundan biri seçilir. Yedek yolda değişmeyen girişler ayıklanır, simülasyon adımları kısa gruplar halinde taşınır ve misafir tarafından karelere dağıtılır. Mola ve yeni raunt öncesi bekleyen adımlar işlenir. İletilerin sırası izlenir. Bağlantı kaybında maç kapatılır. Ortak deneme hizmeti gecikme veya erişilebilirlik garantisi vermez. Kendi hizmetini kullanmak için boot.js öncesinde `window.SOUL_MQTT_URL` değerini WSS adresine ayarla. Boş dize yedek yolu kapatır.
- Oyuncu kimliği tarayıcıdaki IndexedDB deposunda, arkadaş listesi ve misafir adı localStorage içinde kalır. Aynı tarayıcıdaki oyun profilleri arkadaş listesini paylaşır. Site verilerini silme, gizli oturumun bitmesi veya başka bir tarayıcıya geçme durumunda tekrar eklemek gerekebilir. Arkadaş silme yereldir. Listeden çıkardığınız kişinin sonraki daveti kabul edilmez.
- Kod bir iletişim adresidir. Kabul edilen arkadaşın açık anahtarı saklanır. Sonraki bağlantılarda Web Crypto ile tek kullanımlık veriye verilen imza doğrulanır. Bu sadece tarayıcı kimliğini doğrular. Gerçek kişiyi tanıdığınızdan emin olun. Eşleşme hizmeti bağlantı tanımlayıcılarını alır. Karşı oyuncuyla bağlantı kurulurken, kabulden önce de, görünen ad, oyuncu kodu, açık anahtar ve ağ adresi paylaşılabilir.
- src/multiplayer.js oda sahibinin gönderdiği sabit zaman adımlarını iki tarafta uygular. Misafir mola isteyince iki taraf aynı adımda durur. Eşleşme ekranında gizli 3D sahne tekrar çizilmez. 4.1.0 için geri dönüş noktası [7585e24](https://github.com/elsadelsad200-maker/Elshad/tree/7585e24).

## Başlangıç ve yayın

Depo ilk incelemede yalnızca 723.493 baytlık index.html dosyasını içeriyordu. İçeriği gönderilen SoulClashV5.html ile birebir aynıydı. Eski başlık V5 İki Ruh idi. Yeni ad isteğe göre V4 Awakening olarak belirlendi. 66c6469 geri dönüş noktasıdır. Eski dosya gerektiğinde ayrı bir klasöre `git show 66c6469:index.html > eski.html` ile çıkarılabilir.

GitHub Pages mevcut main dalının kökünü kullanıyor. Çalıştırmak için proje kökünde `python -m http.server 8080` yeterli. Üretimde paket yöneticisi ve CDN gerekmiyor. Three.js r160 mevcut MIT bildirimleriyle vendor altında, Barlow yazı tipleri OFL metinleriyle assets altında bulunuyor. 3D modeller çalışma anında üretiliyor. WebP portreler ve arena resimleri oyun motorundan alındı.

## İnceleme ve değişiklikler

- **Motor** — Tek HTML içindeki Three.js, CSS ve JS ayrıldı. src/engine.js ve src/geometry.js sahneyi, src/rules.js ortak değerleri, src/main.js kare döngüsünü kuruyor. Klasik betikler yükleme sırasına ve ortak isimlere bağlı. Tam ES modülü ayrımı yapılmadı.
- **Simülasyon** — Eski tek oyuncu döngüsü kare süresini değişken dilimlere bölüyordu. src/simulation.js ve src/combat.js artık 60 Hz adımlar, kesilebilen eylemler, savunma dayanıklılığı, 180 ms tam savunma, beşli seriler, ağır vuruş, havaya kaldırma, hava atılması, dalış, silah çarpışması ve kısa vuruş duraklaması kullanıyor. Geçişler tek etkin eylem, durum etiketleri ve sayaçlarla yönetiliyor. Yakın dövüşte aktif zaman aralığında ileri doğrultuda örnekleme, baş, gövde, kol ve bacak bölgeleri var.
- **Akira** — Eski basınç iki merkez arasındaki 2,25 m eşiğine bağlıydı. Kilit bittiğinde kuyruktaki komut menzil kontrolünden önce siliniyordu. Eski hatanın her çeşidi sahada tekrar üretilemedi. Yeni zincir komutu 1,13 saniyeye kadar tutuyor. Yakalama sonrasında hedef yakına gelince çalışıyor. Yaklaşık uzatılmış avuç konumundan hedef yüzeyine açıklık en fazla 0,66 m olmalı. Başlangıçta ve 0,20 saniyelik hazırlıktan sonra tekrar kontrol ediliyor. Boşa giderse bedel yok. Temas 30 enerji, 4,5 saniye bekleme, 23 temel hasar ve savunma kırma getiriyor. Basınç halkaları ateşten ayrı. Kama sapı ve el arasına yönlendirilmiş oval halkalar yerleştiriliyor. Zincir uzunluğu 13 m ile sınırlı.
- **Raizen** — Eski kalkanın önünde 1,5 m mesafede bekleyen hedef 100 canda kalıyordu. Eski mermi kontrolü yönü önemsemiyordu. Yeni kalkan 2,6 saniye sürüyor. Ön bölgede 2,15 m içinde ve yükseklik farkı en çok 1,25 m iken ilk uygun temasın ardından 0,4 saniye arayla 2 temel hasar veriyor. Üst sınır 14 temel hasar. Savunma ve kule çarpanları gerçek kaybı değiştirebilir. Kaçınma, arkaya geçme, kırılma ve süre sonu kontrol ediliyor. Temas tek başına uzun sersemletme vermiyor.
- **Kaito** — Eski çember de son olayı bekliyordu. Yeni sürümde iz 0,70 saniyede tamamlanıyor, 0,77 saniyede hedefin o anki konumu kontrol ediliyor. Darbe hazırlığı iptal ediyor. Çevre nesneleri de kesilebiliyor. Beyaz kurt uyanışta takip, hücum, dönüş ve sınırlı iyileşme davranışı kullanıyor.
- **Kuro** — Klon tek küresel nesne yerine dövüşçüye bağlı. Yakın saldırı ve mermiler klonu vurabiliyor. Süre sonu ve maç temizliği var. İyileşme dört aşamalı ve kesilebilir. Sarmaşık hareketi tutuyor, uygun su ve ateş teknikleriyle çözülebiliyor.
- **Model ve efekt** — src/fighters.js kesit geometrileri, katmanlı saç, parmaklar, yüz, göz kırpma, hareketli kaş ve ceket, katana, çift uçlu Bō ve kama içeriyor. Hareketler nefes, yönlü koşu, sıçrama, iniş, takla, ağır saldırı, tekme, savunma, özel teknik ve darbe pozlarını kapsıyor. src/effects.js ve src/camera.js silah izi, parçacık, takip, görüş açısı, kamera engel kontrolü ve ulti yakın planlarını destekliyor.
- **Haritalar** — src/maps.js içinde Yıkık Sütunlar ve Kiraz Tapınağı geliştirildi, Ay Kristalleri korundu. Karanlık Orman, Yıkılmış Şehir ve Fırtına Vadisi eklendi. Her arenada altı kırılabilir siper, çarpışma, enkaz ve yeniden başlatma var.
- **Menü ve giriş** — src/ui.js, src/game.css, src/controls.js ve src/match.js Türkçe menü, karakter bilgileri, hareketli arena önizlemesi, HUD, ikili teknik grubu, çoklu dokunma, solak düzen, eğitim ayarları, beş zorluk, hızlı savaş, düello, turnuva, hayatta kalma ve Ruh Kulesi içeriyor. Eski mod döngüsünde dört indis için üç etiket vardı. Profil ve tek ekranlı maç korundu. Oyuncunun girmediği yarı final kura ile belirleniyor.
- **Ses ve yükleme** — src/audio.js Web Audio osilatörleri, süzülen gürültü, özgün nota döngüsü ve ayrı kanal seviyeleri kullanıyor. src/boot.js betiklerin yüklenmesini sayıyor. manifest.webmanifest ve sw.js ağ öncelikli çevrimdışı yedek sağlar. Yeni varlık eklerken sw.js listesini ve sürümünü de değiştir. İlk ziyaret çevrimiçi olmalı.

## Kontroller ve teknikler

WASD hareket, J seri saldırı, B ağır saldırı veya dalış, K savunma, L kaçınma, boşluk zıplama, R uyanış, Esc mola. Uyanış can %32 ve altına düştüğünde bir kez kullanılabilir. Mobilde I ve II düğmesiyle teknik grubunu değiştir. O için 100 enerji gerekir.

| Karakter | U | I | H | Y | N | G | O |
|---|---|---|---|---|---|---|---|
| Kaito | Su Mermisi | Doğa Çemberi | Akıntı | Su Bıçağı | Su Kayışı | Doğada İz Sürüsü | Okyanusun Beyaz Hükmü |
| Akira | Zincir | Genetik Basınç | Alev Çemberi | Alev Kesiği | Basınç Adımı | Alev Kasırgası | Cehennem Çöküşü |
| Raizen | Yıldırım Küresi | Dönen Kalkan | Gök Darbesi | Yıldırım İletimi | Sonik Adım | Sonik Kombo | Bin Yıldırım |
| Kuro | Dikenli Sarmaşık | Klon Tekniği | Rejenerasyon | Kara Pençe | Kunai | Yeşil Enerji Hücumu | Lanetin Son Hükmü |

Bu tabloda oynanabilen eylemler var. Ayrıntılı sinematikler, animasyon ve efektler aşağıda belirtilen sınırlar içinde.

## Doğrulama

Python Playwright ve Chromium ile depo kökünden `python tests/verify.py` çalıştır. Yerel sunucuyu test kendi açar. Oda testi için ayrıca `python -m pip install -r server/requirements.txt` ve `python tests/rooms.py` kullan.

- 4.2.0 için `tests/challenges.js` içindeki 66 denetim geçti. Mühür puanı, çekişme, taşınma, süre, nakavt, tek ekran ve rövanş denendi. Çember dışında iki saniye duran karakter 30, 60 ve 120 FPS simülasyonlarında 20 can kaybetti. Dört Titan için can sınırı, üç evre, hedef uyarısı, dalgadan zıplayarak kaçış, zaman aşımı ve model sıfırlaması denetlendi. Bazı evreler ve bitişler doğrudan can veya simülasyon sayacı ayarlanarak tetiklendi. Bu testler zorluk dengesini ölçmez.
- Chromium'da sekiz ekran boyutunda mod kartları, klasikler ve harita seçimleri kontrol edildi. İlk yüklemeden sonra çevrimdışı üç yeni moda da girildi. İki yerel Chromium oturumu ve WebSocket oda sunucusuyla mühür taşındıktan sonra 720 adımlık hedefe ulaşıldı. Maç iki tarafta aynı sonuçla bitti ve rövanşta puanlar sıfırlandı.
- Firefox 153, yerel PeerServer ve iki bağımsız oturumla arkadaş davetinde Son Çember, oda kodunda Mühür Savaşı denendi. WebRTC ve zorunlu yedek bağlantı deneylerinde daralan yarıçap ve biriken puanlar iki tarafta aynıydı. Gerçek telefon veya farklı mobil operatörler kullanılmadı.
- Linux Chromium 156.0.8078.79, yazılımsal WebGL. tests/combat.js içinde 365 denetim geçti. Altı eşleşmenin iki yönünde eylem başlangıcı ve temizlik kontrol edildi. Her karakterin ağır vuruşu, seri, zıplaması, hava saldırısı giriş durumu, kaçınması, tam savunması, uyanışı ve ulti isabeti için ayrı kontroller var. Her teknik için her koşulda isabet veya denge kanıtı değildir.
- Kalkan 30, 60 ve 120 FPS zaman dilimlerinde 14 hasar verdi. Yaklaşma, çıkma, arkaya geçme, dokunulmazlık, mermi, kesinti, basınç ve süre sonu sınandı. Zincir sonrası basınç, yetersiz enerji, bekleme süresi, yükseklik, sınır, uzaklaşma, savunma, darbe ve nesne hedefleri geçti. Çember iptali, kaçış, klon ve iyileşme kontrolleri geçti.
- 360×800, 390×844, 412×915, 800×360, 844×390, 915×412, 1280×720, 1920×1080 boyutlarında varsayılan joystick ve tuş sınırları ile iki el düzeni denetlendi. İki eşzamanlı dokunuş iki bırakma sırasında sınandı. Alt dizin, ayar kaydı ve çevrimdışı yeniden yükleme geçti.
- Yedi arenada yıkım ve sıfırlama, duraklama, yedi ardışık raunt sonu ve yeniden başlatma, turnuva, kule, hayatta kalma ve tek ekran geçişleri denetlendi. Bazı maç bitişleri testte can sıfırlanarak tetiklendi. Son yedi yeniden başlatmada her ölçümde 27 sahne çocuğu ve 146 GPU geometrisi vardı. Bu sayımlar tüm bellek sızıntılarını dışlamaz. Aynı yerel senaryoda sabit dekor birleştirilince Kiraz Tapınağı çizim çağrıları 526'dan 68'e, Yıkık Sütunlar 185'ten 58'e indi. Parçacıklar 240 yuvalı havuzu kullanıyor.
- Firefox 153 ve Playwright ile iki bağımsız tarayıcı oturumunda gerçek WebRTC bağlantısı kuruldu. Yerel PeerServer ile ve ayrıca PeerJS Cloud üzerinden arkadaş ekleme, kayıt kalıcılığı, davet, ret, iptal, aynı dövüşçü uyarısı, arena seçimi, oda kodu, kapatılan oda, vuruş, mola, bağlantının sonlanması ve arkadaş silme denendi. Son Çember'de Kaito'nun su mermisi 12 hasar verdi. Mühür Savaşı'nda çatışmaların daha uzun sürmesi için saldırı hasarı %30 daha düşüktür. Sekiz ekran boyutunda lobi düğmeleri ve alanları için yatay sınırlar kontrol edildi. İki oturum da aynı Linux makinesindeydi. Ayrı telefonlar, farklı mobil ağlar ve telefonun yerleşik paylaşım menüsü ayrıca doğrulanmalı.
- Lobi testini tekrarlamak için Playwright Firefox, WebGL destekli ekran ve yerel test sunucusu için npm paketinden `peer@1.0.2` gerekir. `peerjs` komutu PATH içindeyken `xvfb-run -a python -u tests/social.py` yerel sunucuyu açar. `PUBLIC_BROKER=1` ile gerçek eşleştirme hizmeti, `GAME_URL` ile sonu / olan bir oyun adresi seçilebilir. Paylaş düğmesinin ürettiği bağlantı test içinde yakalanır ve diğer oturumda açılır.
- Yedek aktarım testi için `peer@1.0.2`, `aedes@0.51.3`, `ws@8` paketlerinin erişilebilir olduğu ortamda `TEST_FALLBACK=1 xvfb-run -a python -u tests/social.py` çalıştırılır. tests/mqtt.cjs yalnızca yerel makinede ve test süresince devreye girer. WebRTC adayları olmayan iki Firefox oturumunda arkadaş ve oda maçları, iki yönlü giriş, mola ve ayrılma geçti. Aynı sorun Chromium’da da PeerJS Cloud ve EMQX ile sınandı. Oda sahibi isteği alabildi, oyuncular maça girdi, vuruş, kaçınma ve mola sonrasında can, süre ve konum eşleşti.
- Chromium 156 ortamında PeerJS kayıt ve oda açma başarılı oldu. Bu ortamın Chromium tarayıcısı WebRTC için aday adres üretmedi. Ayrı server/rooms.py süreci ile iki yerel Chromium istemcisinde oda oluşturma, katılma, vuruş, eşit can ve süre, duraklatma ve kopma geçti.

## Devam planı

1. Dövüş programı ve denge. Hasar zamanlamasını gerçek silahın önceki ve sonraki dünya dönüşümlerine bağla. Mevcut örnekleme tam sürekli çarpışma değil. Avuç hesabı iskeletin gerçek el eklemi yerine uzanma tahmini kullanıyor. Zincirin eğrisi görsel, gerçek Verlet çözümü yok. Hasar ve zamanlamaların bir bölümü hâlâ yetenek işlevlerinin içinde. Tüm yedi karakter puanını gerçek ölçümle ilişkilendir ve uzun AI karşılaşmalarıyla dengele.
2. Modeller, animasyon ve VFX. Prosedürel eklem grupları ortak rig kullanıyor. Profesyonel GLB, tam vücut IK, tüm kombinasyonlar için bağımsız hareketler, geçiş karıştırma ve tüm zafer animasyonları eksik. Kurt, alev, su, sarmaşık ve pençe geometrisini ilerlet. Uyanışların ayrıntılı dönüşümleri, Kuro'nun çoklu klon finali, tüm kamera kesmeleri ve karakter menüsü atmosferleri henüz taslak düzeyinde.
3. Haritalar ve arayüz. Mimari, köprüler, sular, şehir araçları, hava geçişleri, yansıma, gerçek dinamik gölge, bloom, hareket bulanıklığı, kalıcı zemin izleri ve daha gelişmiş ses katmanları gerekiyor. Antrenman halkaları yaklaşık yakın dövüş erişimini gösteriyor. Tam vuruş kutusu görüntüleyicisi ve teknik bazlı döküm ekle. İkinci yarı final için gerçek AI simülasyonu ve aynı karakter seçimi ekle.
4. Ağ. PeerJS Cloud ilk eşleşme için hâlâ gerekiyor. EMQX deneme hizmeti yerine yüksek trafikte özel ve kimlik doğrulamalı bir aktarım hizmeti kullanılmalı. Otomatik yeniden bağlanma, çevrimdışı bildirim, cihazlar arası hesap eşitleme, gecikme telafisi ve sunucu tarafında oyun durumu doğrulama eklenmedi. Önceki isteğe bağlı WebSocket oda sunucusu `python server/rooms.py` ile 127.0.0.1:8765 üzerinde çalışır. Testte boot.js öncesi window.SOUL_ROOM_URL ayarı kullanılır. Bu alternatif oda kodu ile doğrudan eşleştirir ve canlı sitede etkin değildir. Herkese açık sunucuya dönüştürmeden önce TLS, karşılıklı onay, kimlik doğrulama ve trafik sınırları gerekir.
5. Gerçek Galaxy ve iPhone/iPad cihazlarında Android Chrome, Samsung Internet, Safari ve Edge testi yapılmadı. Isınma, pil, FPS, dokunma ergonomisi, PWA kurulumu ve uzun süreli bellek profili doğrulanmalı. Otomatik çözünürlük ilk ekran ölçüsüne dayanıyor, sürekli kare süresi geri beslemesi yok.
