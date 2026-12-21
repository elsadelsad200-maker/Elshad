# SOUL CLASH V4 — AWAKENING

**4.0.1 · Oynanabilir ara sürüm.** [Oyunu aç](https://elsadelsad200-maker.github.io/Elshad/) · [Depo](https://github.com/elsadelsad200-maker/Elshad) · [İlk sürüm](https://github.com/elsadelsad200-maker/Elshad/tree/66c6469)

[Önceki menü](docs/before.png) · [Yeni menü](docs/awakening.png) · [Kalkan antrenmanı](docs/shield.png)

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
- Altı arenada yıkım ve sıfırlama, duraklama, yedi ardışık raunt sonu ve yeniden başlatma, turnuva, kule, hayatta kalma ve tek ekran geçişleri denetlendi. Bazı maç bitişleri testte can sıfırlanarak tetiklendi. Son yedi yeniden başlatmada her ölçümde 25 sahne çocuğu ve 115 GPU geometrisi vardı. Bu sayımlar tüm bellek sızıntılarını dışlamaz. Aynı yerel senaryoda sabit dekor birleştirilince Kiraz Tapınağı çizim çağrıları 526'dan 68'e, Yıkık Sütunlar 185'ten 58'e indi. Parçacıklar 240 yuvalı havuzu kullanıyor.
- src/multiplayer.js doğrudan WebRTC davetini ve isteğe bağlı oda bağlantısını içeriyor. WebRTC denemesinde tarayıcı aday adres vermedi. Ayrı server/rooms.py süreci ile iki yerel Chromium istemcisinde oda oluşturma, katılma, vuruş, eşit can ve süre, duraklatma ve kopma geçti. Bu test internet üzerinden iki telefon testi değildir.

## Devam planı

1. Dövüş programı ve denge. Hasar zamanlamasını gerçek silahın önceki ve sonraki dünya dönüşümlerine bağla. Mevcut örnekleme tam sürekli çarpışma değil. Avuç hesabı iskeletin gerçek el eklemi yerine uzanma tahmini kullanıyor. Zincirin eğrisi görsel, gerçek Verlet çözümü yok. Hasar ve zamanlamaların bir bölümü hâlâ yetenek işlevlerinin içinde. Tüm yedi karakter puanını gerçek ölçümle ilişkilendir ve uzun AI karşılaşmalarıyla dengele.
2. Modeller, animasyon ve VFX. Prosedürel eklem grupları ortak rig kullanıyor. Profesyonel GLB, tam vücut IK, tüm kombinasyonlar için bağımsız hareketler, geçiş karıştırma ve tüm zafer animasyonları eksik. Kurt, alev, su, sarmaşık ve pençe geometrisini ilerlet. Uyanışların ayrıntılı dönüşümleri, Kuro'nun çoklu klon finali, tüm kamera kesmeleri ve karakter menüsü atmosferleri henüz taslak düzeyinde.
3. Haritalar ve arayüz. Mimari, köprüler, sular, şehir araçları, hava geçişleri, yansıma, gerçek dinamik gölge, bloom, hareket bulanıklığı, kalıcı zemin izleri ve daha gelişmiş ses katmanları gerekiyor. Antrenman halkaları yaklaşık yakın dövüş erişimini gösteriyor. Tam vuruş kutusu görüntüleyicisi ve teknik bazlı döküm ekle. İkinci yarı final için gerçek AI simülasyonu ve aynı karakter seçimi ekle.
4. Ağ. Pages statik yayın yapar. İnternet odaları için ayrı bir sunucuda `python server/rooms.py` çalıştırıp 127.0.0.1:8765 üzerindeki /room/ yolunu TLS destekli bir ters vekille yayınla. Dağıtımda boot.js öncesinde window.SOUL_ROOM_URL değerini bu WSS kök adresine ayarla. Mevcut canlı sayfada yapılandırılmış sunucu yok. Açık dağıtımdan önce kimlik, trafik sınırları, yeniden bağlanma ve durum düzeltme tasarımı gerekiyor.
5. Gerçek Galaxy ve iPhone/iPad cihazlarında Android Chrome, Samsung Internet, Safari, ayrıca Firefox ve Edge testi yapılmadı. Isınma, pil, FPS, dokunma ergonomisi, PWA kurulumu ve uzun süreli bellek profili doğrulanmalı. Otomatik çözünürlük ilk ekran ölçüsüne dayanıyor, sürekli kare süresi geri beslemesi yok.
