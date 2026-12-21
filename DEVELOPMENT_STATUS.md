# SOUL CLASH V4 — AWAKENING

**4.1.0 · Arkadaşlar ve Odalar** [Oyunu aç](https://elsadelsad200-maker.github.io/Elshad/) · [Depo](https://github.com/elsadelsad200-maker/Elshad) · [İlk sürüm](https://github.com/elsadelsad200-maker/Elshad/tree/66c6469)

[Önceki menü](docs/before.png) · [Yeni menü](docs/awakening.png) · [Kalkan antrenmanı](docs/shield.png)

## İki ayrı telefonda oynamak

1. Her iki telefonda [Arkadaşlar](https://elsadelsad200-maker.github.io/Elshad/#arkadaslar) ekranını açın. “Çevrimiçi” yazısını bekleyin. Profil kullanmıyorsanız görünen adınızı bu ekranda değiştirebilirsiniz.
2. Biriniz **Paylaş** ile arkadaş bağlantısını göndersin. Diğer oyuncu bağlantıyı açıp **İstek gönder** düğmesine dokunsun. Aynı işlem ilk seferde sekiz karakterli kodu yazarak da yapılabilir. Karşı taraf kabul edince iki tarayıcının listesi güncellenir.
3. Sonraki buluşmalarda ikiniz de İki Oyuncu ekranındayken **Davet et** ve **Kabul et** yeterli. Arenayı daveti gönderen seçer. İki farklı dövüşçü seçildiğinde maç başlar. Aynı karakter seçildiğinde birinizin seçimini değiştirmesi gerekir.
4. Arkadaş olmadan oynamak için [Odalar](https://elsadelsad200-maker.github.io/Elshad/#odalar) ekranından **Oda kur** seçeneğini kullanın. Oda bağlantısını paylaşın veya altı haneli kodu söyleyin. Diğer oyuncu **Katıl** düğmesine dokunur ve oda sahibi isteği onaylar. Boş oda beş dakika bekler. Uygun telefonlarda yerleşik paylaşım menüsü açılır. Bu özellik yoksa bağlantıyı kopyalama denenir.

Bir bağlantı uygulama içi tarayıcıda açılıyorsa daha önce kullandığınız ana tarayıcıyı seçin. Aynı tarayıcıda tek bir lobi açık tutun. İki Oyuncu ekranından çıkınca davet alınmaz. Bir oyuncu çevrimdışıyken istek bekletilmez. Oyun açıkken ana menüye dönmek eşleşmeyi sona erdirir.

### Ağ, kayıt ve gizlilik

- GitHub Pages yalnızca dosyaları sunar. src/social.js eşleştirme için PeerJS Cloud hizmetini, oyun için WebRTC veri kanalını kullanır. PeerJS 1.5.5 ve MIT lisansı vendor klasöründe bulunur. Kütüphane İki Oyuncu ekranında başlatılır. Tarayıcının gerçek zamanlı bağlantı desteği, hizmetin erişilebilirliği ve ağ koşulları gerekir. Tek ekran seçeneği ve önceki elle eşleştirme yöntemi korunur.
- Oyuncu kimliği tarayıcıdaki IndexedDB deposunda, arkadaş listesi ve misafir adı localStorage içinde kalır. Aynı tarayıcıdaki oyun profilleri arkadaş listesini paylaşır. Site verilerini silme, gizli oturumun bitmesi veya başka bir tarayıcıya geçme durumunda tekrar eklemek gerekebilir. Arkadaş silme yereldir. Listeden çıkardığınız kişinin sonraki daveti kabul edilmez.
- Kod bir iletişim adresidir. Kabul edilen arkadaşın açık anahtarı saklanır. Sonraki bağlantılarda Web Crypto ile tek kullanımlık veriye verilen imza doğrulanır. Bu sadece tarayıcı kimliğini doğrular. Gerçek kişiyi tanıdığınızdan emin olun. Eşleşme hizmeti bağlantı tanımlayıcılarını alır. Karşı oyuncuyla bağlantı kurulurken, kabulden önce de, görünen ad, oyuncu kodu, açık anahtar ve ağ adresi paylaşılabilir.
- src/multiplayer.js oda sahibinin gönderdiği sabit zaman adımlarını iki tarafta uygular. Misafir mola isteyince iki taraf aynı adımda durur. Eşleşme ekranında gizli 3D sahne tekrar çizilmez. Önceki yayın için geri dönüş noktası [c650d99](https://github.com/elsadelsad200-maker/Elshad/tree/c650d99).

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

WASD hareket, J seri saldırı, B ağır saldırı veya dalış, K savunma, L kaçınma, boşluk zıplama, R uyanış, Esc mola. Uyanış 32 ve altındaki canda bir kez kullanılabilir. Mobilde I ve II düğmesiyle teknik grubunu değiştir. O için 100 enerji gerekir.

| Karakter | U | I | H | Y | N | G | O |
|---|---|---|---|---|---|---|---|
| Kaito | Su Mermisi | Doğa Çemberi | Akıntı | Su Bıçağı | Su Kayışı | Doğada İz Sürüsü | Okyanusun Beyaz Hükmü |
| Akira | Zincir | Genetik Basınç | Alev Çemberi | Alev Kesiği | Basınç Adımı | Alev Kasırgası | Cehennem Çöküşü |
| Raizen | Yıldırım Küresi | Dönen Kalkan | Gök Darbesi | Yıldırım İletimi | Sonik Adım | Sonik Kombo | Bin Yıldırım |
| Kuro | Dikenli Sarmaşık | Klon Tekniği | Rejenerasyon | Kara Pençe | Kunai | Yeşil Enerji Hücumu | Lanetin Son Hükmü |

Bu tabloda oynanabilen eylemler var. Ayrıntılı sinematikler, animasyon ve efektler aşağıda belirtilen sınırlar içinde.

## Doğrulama

Python Playwright ve Chromium ile depo kökünden `python tests/verify.py` çalıştır. Yerel sunucuyu test kendi açar. Oda testi için ayrıca `python -m pip install -r server/requirements.txt` ve `python tests/rooms.py` kullan.

- Linux Chromium 156.0.8078.79, yazılımsal WebGL. tests/combat.js içinde 365 denetim geçti. Altı eşleşmenin iki yönünde eylem başlangıcı ve temizlik kontrol edildi. Her karakterin ağır vuruşu, seri, zıplaması, hava saldırısı giriş durumu, kaçınması, tam savunması, uyanışı ve ulti isabeti için ayrı kontroller var. Her teknik için her koşulda isabet veya denge kanıtı değildir.
- Kalkan 30, 60 ve 120 FPS zaman dilimlerinde 14 hasar verdi. Yaklaşma, çıkma, arkaya geçme, dokunulmazlık, mermi, kesinti, basınç ve süre sonu sınandı. Zincir sonrası basınç, yetersiz enerji, bekleme süresi, yükseklik, sınır, uzaklaşma, savunma, darbe ve nesne hedefleri geçti. Çember iptali, kaçış, klon ve iyileşme kontrolleri geçti.
- 360×800, 390×844, 412×915, 800×360, 844×390, 915×412, 1280×720, 1920×1080 boyutlarında varsayılan joystick ve tuş sınırları ile iki el düzeni denetlendi. İki eşzamanlı dokunuş iki bırakma sırasında sınandı. Alt dizin, ayar kaydı ve çevrimdışı yeniden yükleme geçti.
- Altı arenada yıkım ve sıfırlama, duraklama, yedi ardışık raunt sonu ve yeniden başlatma, turnuva, kule, hayatta kalma ve tek ekran geçişleri denetlendi. Bazı maç bitişleri testte can sıfırlanarak tetiklendi. Son yedi yeniden başlatmada her ölçümde 25 sahne çocuğu ve 113 GPU geometrisi vardı. Bu sayımlar tüm bellek sızıntılarını dışlamaz. Aynı yerel senaryoda sabit dekor birleştirilince Kiraz Tapınağı çizim çağrıları 526'dan 68'e, Yıkık Sütunlar 185'ten 58'e indi. Parçacıklar 240 yuvalı havuzu kullanıyor.
- Firefox 153 ve Playwright ile iki bağımsız tarayıcı oturumunda gerçek WebRTC bağlantısı kuruldu. Yerel PeerServer ile ve ayrıca PeerJS Cloud üzerinden arkadaş ekleme, kayıt kalıcılığı, davet, ret, iptal, aynı dövüşçü uyarısı, arena seçimi, oda kodu, kapatılan oda, vuruş, mola, bağlantının sonlanması ve arkadaş silme denendi. İki maçta da Kaito'nun su mermisinden sonra rakip canı iki tarafta 88 oldu. Sekiz ekran boyutunda lobi düğmeleri ve alanları için yatay sınırlar kontrol edildi. İki oturum da aynı Linux makinesindeydi. Ayrı telefonlar, farklı mobil ağlar ve telefonun yerleşik paylaşım menüsü ayrıca doğrulanmalı.
- Lobi testini tekrarlamak için Playwright Firefox, WebGL destekli ekran ve yerel test sunucusu için npm paketinden `peer@1.0.2` gerekir. `peerjs` komutu PATH içindeyken `xvfb-run -a python -u tests/social.py` yerel sunucuyu açar. `PUBLIC_BROKER=1` ile gerçek eşleştirme hizmeti, `GAME_URL` ile sonu / olan bir oyun adresi seçilebilir. Paylaş düğmesinin ürettiği bağlantı test içinde yakalanır ve diğer oturumda açılır.
- Chromium 156 ortamında PeerJS kayıt ve oda açma başarılı oldu. Bu ortamın Chromium tarayıcısı WebRTC için aday adres üretmedi. Ayrı server/rooms.py süreci ile iki yerel Chromium istemcisinde oda oluşturma, katılma, vuruş, eşit can ve süre, duraklatma ve kopma geçti.

## Devam planı

1. Dövüş programı ve denge. Hasar zamanlamasını gerçek silahın önceki ve sonraki dünya dönüşümlerine bağla. Mevcut örnekleme tam sürekli çarpışma değil. Avuç hesabı iskeletin gerçek el eklemi yerine uzanma tahmini kullanıyor. Zincirin eğrisi görsel, gerçek Verlet çözümü yok. Hasar ve zamanlamaların bir bölümü hâlâ yetenek işlevlerinin içinde. Tüm yedi karakter puanını gerçek ölçümle ilişkilendir ve uzun AI karşılaşmalarıyla dengele.
2. Modeller, animasyon ve VFX. Prosedürel eklem grupları ortak rig kullanıyor. Profesyonel GLB, tam vücut IK, tüm kombinasyonlar için bağımsız hareketler, geçiş karıştırma ve tüm zafer animasyonları eksik. Kurt, alev, su, sarmaşık ve pençe geometrisini ilerlet. Uyanışların ayrıntılı dönüşümleri, Kuro'nun çoklu klon finali, tüm kamera kesmeleri ve karakter menüsü atmosferleri henüz taslak düzeyinde.
3. Haritalar ve arayüz. Mimari, köprüler, sular, şehir araçları, hava geçişleri, yansıma, gerçek dinamik gölge, bloom, hareket bulanıklığı, kalıcı zemin izleri ve daha gelişmiş ses katmanları gerekiyor. Antrenman halkaları yaklaşık yakın dövüş erişimini gösteriyor. Tam vuruş kutusu görüntüleyicisi ve teknik bazlı döküm ekle. İkinci yarı final için gerçek AI simülasyonu ve aynı karakter seçimi ekle.
4. Ağ. PeerJS Cloud kesintileri ve WebRTC bağlantısını engelleyen ağlar için işletilen bir yedek hizmet yok. Otomatik yeniden bağlanma, çevrimdışı bildirim, cihazlar arası hesap eşitleme, gecikme telafisi ve sunucu tarafında oyun durumu doğrulama eklenmedi. Önceki isteğe bağlı WebSocket oda sunucusu `python server/rooms.py` ile 127.0.0.1:8765 üzerinde çalışır. Testte boot.js öncesi window.SOUL_ROOM_URL ayarı kullanılır. Bu alternatif oda kodu ile doğrudan eşleştirir ve canlı sitede etkin değildir. Herkese açık sunucuya dönüştürmeden önce TLS, karşılıklı onay, kimlik doğrulama ve trafik sınırları gerekir.
5. Gerçek Galaxy ve iPhone/iPad cihazlarında Android Chrome, Samsung Internet, Safari ve Edge testi yapılmadı. Isınma, pil, FPS, dokunma ergonomisi, PWA kurulumu ve uzun süreli bellek profili doğrulanmalı. Otomatik çözünürlük ilk ekran ölçüsüne dayanıyor, sürekli kare süresi geri beslemesi yok.
