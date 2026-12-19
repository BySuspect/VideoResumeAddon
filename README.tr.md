<div align="center">

<img src="resources/icons/icon.svg" alt="Video Resume simgesi" width="96" height="96">

# Video Resume

**Her videoya tam kaldığın yerden devam et.**

Bir videoyu ne kadar izlediğini hatırlayan ve bir dahaki sefere oradan devam ettiren bir Firefox ve Chrome eklentisi.

[![Release](https://img.shields.io/github/v/release/BySuspect/VideoResumeAddon?label=release)](../../releases/latest)
[![Firefox 140+](https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white)](#firefox)
[![Chrome 111+](https://img.shields.io/badge/Chrome-111%2B-4285F4?logo=googlechrome&logoColor=white)](#chrome)
[![Firefox Add-ons](https://img.shields.io/amo/v/video-resume-ext?label=Firefox%20Add-ons&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/video-resume-ext/)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/mnafiaolfjpmcdnjcecmphdmigbiiile?label=Chrome%20Web%20Store&logo=chromewebstore&logoColor=white)](https://chromewebstore.google.com/detail/video-resume/mnafiaolfjpmcdnjcecmphdmigbiiile)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) | **Türkçe**

</div>

> [!NOTE]
> Bu proje yapay zekâ ile yapıldı: kod ve dokümantasyon, bir insanın yönlendirmesi ve
> incelemesiyle [Claude Code](https://claude.com/claude-code) (Anthropic) kullanılarak yazıldı.

## Önizleme

<table>
  <tr>
    <th>İzleme geçmişi</th>
    <th>Ayarlar</th>
  </tr>
  <tr>
    <td><img src="resources/previews/p1-tr.png" alt="Sitelere göre gruplanmış kayıtlı videoları gösteren popup" width="360"></td>
    <td><img src="resources/previews/p2-tr.png" alt="Popup'ın ayarlar sayfası" width="360"></td>
  </tr>
</table>

Sekmeyi kapat, aynı videoya daha sonra geri dön; video aynı saniyeden devam eder.
Şimdilik **YouTube** destekleniyor; kod, başka sitelerin de eklenebileceği şekilde tasarlandı.

## Özellikler

- Oynatma konumu yaklaşık 3 saniyede bir kaydedilir; ayrıca duraklatma, sarma, sekme arka plana
  alındığında ve kapatıldığında da kaydedilir.
- Video tekrar açıldığında kayıtlı konuma atlar ve **Baştan başla** düğmeli bir bildirim gösterir.
- YouTube'un tek sayfa geçişleri (sayfa yenilenmeden video değişmesi) desteklenir.
- Reklamlar, canlı yayınlar ve Shorts takip edilmez.
- URL'de `?t=` gibi bir başlangıç zamanı varsa ona dokunulmaz.
- Videonun ilk 5 saniyesi kaydedilmez. Bitişe 20 saniye (veya %97) kala video izlenmiş sayılır
  ve kaydı silinir.
- Araç çubuğu penceresi (popup):
  - Kayıtlı videolar sitelere göre gruplanır; her grubun başlığında site adı ve video sayısı yazar.
  - Her video küçük resmi, kayıtlı süresi, ilerlemesi ve en son ne zaman izlendiğiyle bir kart
    olarak gösterilir; tıklayınca video açılır, × ile silinir.
  - Sol altta video sayısı ve kullanılan alan.
  - Sağ altta **Temizle** menüsü: her şeyi ya da yalnızca bir sitenin videolarını sil
    (onaylamak için iki kez tıkla).
  - Takibi açıp kapatan bir düğme.
- Ayarlar (popup'taki ⚙ düğmesi):
  - **Site başına tutulacak video sayısı**: varsayılan 5, `-1` = limitsiz. Bir site limiti
    aşınca o sitenin en uzun süredir izlenmeyen videosu silinir ve yenisine yer açılır.
  - **Hafızada kalma süresi (gün)**: varsayılan 7, `-1` = süresiz. Bu kadar süre izlenmeyen
    videolar silinir.
  - **Tema**: Sistem (açık/koyu ayarını izler), Aydınlık, Karanlık ya da Cyberpunk.
  - **Dil**: varsayılan olarak tarayıcı dili; şimdilik İngilizce ve Türkçe.
- Hakkında sayfası (popup'taki ? düğmesi): sürüm, kaynak kod bağlantısı ve sorun bildirme
  bağlantısı.
- Geçmişin bilgisayarında kalır (`browser.storage.local`) ve hiçbir yere gönderilmez. Popup
  yalnızca videoların küçük resimlerini sitenin kendisinden (ör. YouTube'un resim sunucusu) yükler.

## Kurulum

### Firefox

**[Firefox Add-ons'tan yükle](https://addons.mozilla.org/firefox/addon/video-resume-ext/)**: tek tıkla kurulur ve kendini günceller.

Elle kurmak istersen:

1. En son [release](../../releases/latest) sayfasından `video-resume-firefox-<sürüm>.xpi`
   dosyasını indir.
2. Dosyayı Firefox'ta aç (ya da bir Firefox penceresine sürükle) ve onayla.

Dosya **Mozilla tarafından imzalanmıştır**, bu yüzden normal
Firefox'ta yeniden başlatmadan sonra da kurulu kalır. Firefox 140 veya daha yenisi gerekir.

### Chrome

Chrome ve diğer Chromium tabanlı tarayıcılarda (Edge, Brave, Opera, Vivaldi), 111 veya daha
yeni sürümlerde çalışır.

**[Chrome Web Store'dan yükle](https://chromewebstore.google.com/detail/video-resume/mnafiaolfjpmcdnjcecmphdmigbiiile)**: tek tıkla kurulur ve kendini günceller.

Elle kurmak istersen:

1. En son [release](../../releases/latest) sayfasından `video-resume-chrome-<sürüm>.zip`
   dosyasını indir ve silmeyeceğin bir klasöre çıkar.
2. `chrome://extensions` adresini aç ve sağ üstten **Geliştirici modu**nu aç.
3. **Paketlenmemiş öğe yükle** düğmesine tıkla ve çıkardığın klasörü seç.

Eklenti yeniden başlatmadan sonra da kurulu kalır. Klasörü silme: Chrome eklentiyi oradan
yükler. Güncellemek için yeni sürümü aynı klasörün üzerine çıkar ve `chrome://extensions`
sayfasında eklentinin yenile düğmesine tıkla.

### Kaynak koddan

1. Bu depoyu klonla ya da indir.
2. Firefox: `about:debugging#/runtime/this-firefox` adresini aç, **Geçici Eklenti Yükle…**
   düğmesine tıkla ve `manifest.json` dosyasını seç (Firefox kapanınca kaldırılır).
3. Chrome: `npm install` ve `npm run build:chrome` komutlarını çalıştır, sonra `dist/chrome`
   klasörünü yukarıdaki gibi **Paketlenmemiş öğe yükle** ile yükle.

## Geliştirme

[Node.js](https://nodejs.org/) 20.6 veya daha yenisi, ayrıca Firefox ve/veya Chrome (ya da
Chromium) gerekir.

```bash
npm install             # web-ext'i kurar
npm start               # eklentiyle Firefox'u açar, dosyalar değişince eklentiyi yeniden yükler
npm run start:chrome    # aynısı Chrome/Chromium'da
npm run lint            # eklentiyi sorunlara karşı denetler
npm run build           # Firefox ve Chrome paketleri, web-ext-artifacts/ içine
npm run build:firefox   # sadece Firefox paketi (imzasız)
npm run build:chrome    # sadece Chrome paketi (paketlenmemiş hâli dist/chrome içinde kalır)
npm run publish:firefox # Firefox sürümünü addons.mozilla.org'a gönderir
npm run publish:chrome  # Chrome derlemesini Chrome Web Store'a yükler ve incelemeye gönderir
```

`npm start` ve `npm run start:chrome` yeni ve geçici bir tarayıcı profili kullanır, kendi
profiline dokunmaz.

Kaynak kod Firefox için yazılır ve `manifest.json` Firefox manifest'idir. `scripts/chrome.mjs`
Chrome sürümünü bundan üretir: arka plan bir service worker olarak çalışır
(`src/service-worker.js`), SVG simgenin yerine PNG simgeler kullanılır ve content script'lerin
YouTube oynatıcı API'sini çağırabilmesi için `src/content/page-bridge.js` sayfanın içinde
çalışır (Firefox buna `wrappedJSObject` ile doğrudan izin verir). PNG simgeler `icon.svg`
dosyasından üretilir; simgeyi değiştirirsen onları yeniden üret, örneğin
`for n in 16 32 48 128; do rsvg-convert -w $n -h $n resources/icons/icon.svg -o resources/icons/icon-$n.png; done`.

`npm run publish:firefox` için bir [addons.mozilla.org API anahtarı](https://addons.mozilla.org/developers/addon/api/key/)
gerekir. `.env.example` dosyasını `.env` olarak kopyala ve `WEB_EXT_API_KEY` ("JWT issuer")
ile `WEB_EXT_API_SECRET` ("JWT secret") değerlerini doldur. `.env` git tarafından yok sayılır,
asla commit'lenmez. Komut onayı en fazla 15 dakika bekler, sonra imzalı
`.xpi` dosyasını `web-ext-artifacts/` içine kaydeder; inceleme uzarsa daha sonra tekrar
çalıştır. Mozilla her sürümü yalnızca bir kez kabul eder, bu yüzden her gönderimde
`manifest.json` içindeki `version` değerini artır.

`npm run publish:chrome` Chrome Web Store anahtarlarını aynı `.env` dosyasından okur
(`EXTENSION_ID`, `PUBLISHER_ID`, `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`; bkz.
`.env.example`). Yeni sürüm mağazanın incelemesinden sonra yayına girer.

## Proje yapısı

```
manifest.json             Firefox manifest'i (Chrome'unki bundan üretilir)
src/
  background.js           süresi dolan ve limiti aşan kayıtları siler
  service-worker.js       Chrome arka plan giriş noktası (background.js'i yükler)
  shared/browser.js       `browser.*` API'sinin Chrome'da da çalışmasını sağlar
  shared/settings.js      ayarlar, varsayılanlar, limit uygulama, kullanılan alan
  shared/sites.js         desteklenen sitelerin görünen adları
  i18n/
    i18n.js               çeviri sistemi
    locales/<kod>.js      dil sözlükleri (en.js yedek dildir)
  shared/themes.js        popup temalarının listesi
  content/
    core.js               siteden bağımsız takip ve geri yükleme mantığı
    page.js               YouTube oynatıcı API'si gibi sayfa nesnelerini çağırır
    page-bridge.js        page.js'in sayfa tarafındaki yarısı (sadece Chrome)
    sites/youtube.js      YouTube adaptörü
popup/                    araç çubuğu penceresi (geçmiş, ayarlar, hakkında)
  themes.css              tema renkleri
_locales/                 eklenti adı ve açıklaması için çeviriler
resources/
  icons/icon.svg          eklenti simgesi (Firefox)
  icons/icon-<boyut>.png  simgenin PNG kopyaları (Chrome)
  previews/               bu README için ekran görüntüleri (pakete girmez)
  store/<dil>/            mağaza metinleri, ekran görüntüleri ve tanıtım görselleri (pakete girmez)
scripts/chrome.mjs        Chrome sürümünü dist/chrome içine derler
scripts/amo.mjs           Firefox sürümünü addons.mozilla.org'da yayınlar
package.json              npm script'leri
web-ext-config.mjs        Firefox için web-ext ayarları (pakete giren dosyalar, imzalama kanalı)
.github/
  workflows/              changelog ve release otomasyonu
  scripts/changelog.py    CHANGELOG.md dosyasını git geçmişinden oluşturur
```

## Yeni site eklemek

1. `src/content/sites/<site>.js` dosyasını oluştur, içine bir adaptör nesnesi yaz (arayüz
   `core.js` dosyasının başında açıklanıyor) ve sonunda
   `new globalThis.VideoResume.ResumeTracker(adapter).start()` çağır.
2. `manifest.json` içinde, sitenin `matches` desenleriyle yeni bir `content_scripts` girdisi ekle.
   `js` listesi YouTube girdisindekiyle aynı olsun, yalnızca son dosya
   `src/content/sites/<site>.js` olsun.
3. Popup'ın grup başlığında görünmesi için sitenin adını `src/shared/sites.js` dosyasına ekle.

Chrome manifest'i yeni `content_scripts` girdilerini otomatik olarak alır. Adaptörün sayfanın
kendi JavaScript nesnelerine (YouTube oynatıcısı gibi) erişmesi gerekiyorsa bunları iki
tarayıcıda da çalışan `VideoResume.page.call(element, method, ...args)` ile çağır.

Adaptörün en önemli görevi `getVideoId()`: oynatıcıda **gerçekten yüklü** olan videonun sabit
bir kimliğini döndürmeli (video hâlâ yükleniyorsa `null`); aksi halde bir videonun konumu
başka bir videoya yazılabilir.

## Yeni tema eklemek

1. `popup/themes.css` içinde bir tema bloğunu kopyala, seçicisini `[data-theme="<kimlik>"]`
   yap ve renkleri ayarla. Her blok aynı değişkenleri tanımlar; `--font-display`,
   `--display-transform` ve `--display-spacing` başlıkların görünümünü, `--glow` neon parıltıyı
   belirler.
2. Kimliği `src/shared/themes.js` içindeki `THEMES` listesine ekle.
3. Dil dosyalarına bir `theme_<kimlik>` adı ekle (eksikse İngilizcesi kullanılır).

Tema, ayarlarda kendi renkleriyle çizilmiş küçük bir önizlemeyle görünür.

## Yeni dil eklemek

1. `src/i18n/locales/en.js` dosyasını `src/i18n/locales/<kod>.js` olarak kopyala (ör. `de.js`),
   dosyanın başındaki `.en = {` kısmını `.<kod> = {` yap, `_name` alanına dilin kendi adını yaz
   (ör. `Deutsch`) ve metinleri çevir. Eksik anahtarlar İngilizceye düşer.
2. Dosyayı iki yere, `src/i18n/i18n.js`'den **önce** gelecek şekilde ekle:
   - `manifest.json` > `content_scripts` > `js`
   - `popup/popup.html` içindeki `<script>` etiketleri
3. (İsteğe bağlı) Eklenti adı ve açıklaması için `_locales/<kod>/messages.json` ekle.

Yeni dil, ayarlardaki dil listesinde kendiliğinden görünür; tarayıcı dili o dilse otomatik seçilir.

## Changelog ve release'ler

İkisi de GitHub Actions ile otomatik:

1. **Changelog** (`.github/workflows/changelog.yml`): ana dala yapılan her push'ta
   [CHANGELOG.md](CHANGELOG.md) dosyasını git geçmişinden yeniden oluşturur ve değiştiyse
   commit'ler. Commit'ler mesajlarının ilk kelimesine göre gruplanır: `Add…` → Added,
   `Fix…` → Fixed, `Remove…` → Removed, diğerleri → Changed. Merge commit'leri atlanır.
2. **Release** (`.github/workflows/release.yml`): changelog workflow'undan sonra çalışır.
   `manifest.json` içindeki `version` için henüz `v<sürüm>` etiketi yoksa eklentiyi denetler,
   Firefox sürümünü addons.mozilla.org'da yayınlar (`scripts/amo.mjs`), Chrome paketini derler
   ve `video-resume-firefox-<sürüm>.xpi` ile `video-resume-chrome-<sürüm>.zip` dosyalarını içeren,
   o sürümün changelog'unu açıklama olarak kullanan bir GitHub release'i yayınlar. Ardından
   Chrome paketini Chrome Web Store'a yükler ve incelemeye gönderir. Mozilla sürümü 15 dakika
   içinde onaylamazsa release `.xpi` olmadan yayınlanır; onaydan sonraki ilk çalışma dosyayı ekler.

Firefox'ta yayınlamak için bir [addons.mozilla.org API anahtarı](https://addons.mozilla.org/developers/addon/api/key/)
gerekir. Bunu iki depo secret'ı olarak kaydet (**Settings → Secrets and variables → Actions**):
`AMO_JWT_ISSUER` ("JWT issuer" değeri) ve `AMO_JWT_SECRET` ("JWT secret" değeri). Bunlar yoksa
release workflow'u hata verip durur ve hiçbir şey yayınlamaz. Herkese açık ilk sürüm
[Developer Hub](https://addons.mozilla.org/developers/) üzerinden elle yüklenmeli ve mağaza
bilgileri orada doldurulmalıdır (metinler `resources/store/<dil>/listing.md` içinde).

Chrome Web Store'da yayınlamak için beş secret daha gerekir: `CWS_EXTENSION_ID`,
`CWS_PUBLISHER_ID`, `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET` ve `CWS_REFRESH_TOKEN` (Google OAuth
anahtarlarının nasıl oluşturulacağı [bu rehberde](https://github.com/fregante/chrome-webstore-upload-keys)
anlatılıyor). Bunlar yoksa mağaza adımı atlanır; GitHub release'i yine de yayınlanır. İlk sürüm
[geliştirici panelinden](https://chrome.google.com/webstore/devconsole) elle yüklenmelidir;
mağaza öğesi ve eklenti kimliği bu sırada oluşur.

Yeni bir sürüm yayınlamak için `manifest.json` içindeki `version` değerini artır ve ana dala
push et. Mozilla her sürümü yalnızca bir kez kabul eder, bu yüzden her release yeni bir sürüm
numarası ister. İki workflow da **Actions** sekmesinden elle başlatılabilir.

## Lisans

[MIT](LICENSE): bu kodu istediğin gibi kullanabilir, kopyalayabilir, değiştirebilir ve paylaşabilirsin.
