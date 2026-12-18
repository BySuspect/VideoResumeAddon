<div align="center">

<img src="resources/icons/icon.svg" alt="Video Resume simgesi" width="96" height="96">

# Video Resume

**Her videoya tam kaldığın yerden devam et.**

Bir videoyu ne kadar izlediğini hatırlayan ve bir dahaki sefere oradan devam ettiren bir Firefox eklentisi.

[![Release](https://img.shields.io/github/v/release/BySuspect/VideoResumeAddon?label=release)](../../releases/latest)
[![Firefox 128+](https://img.shields.io/badge/Firefox-128%2B-FF7139?logo=firefoxbrowser&logoColor=white)](#kurulum)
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
    <td><img src="resources/previews/p1.png" alt="Sitelere göre gruplanmış kayıtlı videoları gösteren popup" width="360"></td>
    <td><img src="resources/previews/p2.png" alt="Popup'ın ayarlar sayfası" width="360"></td>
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
  - Her video için bir ilerleme çubuğu; tıklayınca video açılır, × ile silinir.
  - Sol altta video sayısı ve kullanılan alan.
  - Sağ altta **Temizle** menüsü: her şeyi ya da yalnızca bir sitenin videolarını sil
    (onaylamak için iki kez tıkla).
  - Takibi açıp kapatan bir düğme.
- Ayarlar (popup'taki ⚙ düğmesi):
  - **Site başına tutulacak video sayısı**: varsayılan 5, `-1` = limitsiz. Bir site limiti
    aşınca o sitenin en uzun süredir izlenmeyen videosu silinir ve yenisine yer açılır.
  - **Hafızada kalma süresi (gün)**: varsayılan 7, `-1` = süresiz. Bu kadar süre izlenmeyen
    videolar silinir.
  - **Dil**: varsayılan olarak tarayıcı dili; şimdilik İngilizce ve Türkçe.
- Tüm veriler bilgisayarında kalır (`browser.storage.local`). Hiçbir yere gönderilmez.

## Kurulum

### Release dosyasından

En son sürümün `.xpi` dosyasını [Releases](../../releases) sayfasından indir.

Release dosyaları Mozilla tarafından **imzalanmıştır** (listelenmemiş eklenti olarak), bu yüzden
normal Firefox bunları kalıcı olarak kurar: `.xpi` dosyasını Firefox'ta aç ya da bir Firefox
penceresine sürükle ve onayla. Eklenti Firefox yeniden başlatılınca da kalır.

### Kaynak koddan

1. Bu depoyu klonla ya da indir.
2. Firefox'ta `about:debugging#/runtime/this-firefox` adresini aç.
3. **Geçici Eklenti Yükle…** düğmesine tıkla ve `manifest.json` dosyasını seç.

Bu şekilde yüklenen eklenti Firefox kapanınca kaldırılır. Kalıcı kurulum için release
dosyasını kullan ya da [kendi derlemeni imzalat](#geliştirme).

Firefox 128 veya daha yeni bir sürüm gerekir.

## Geliştirme

[Node.js](https://nodejs.org/) 20.6 veya daha yenisi ve Firefox gerekir.

```bash
npm install        # web-ext'i kurar
npm start          # eklentiyle Firefox'u açar, dosyalar değişince eklentiyi yeniden yükler
npm run lint       # eklentiyi sorunlara karşı denetler
npm run build      # imzasız paket, web-ext-artifacts/ içine
npm run sign       # Mozilla imzalı paket, kalıcı olarak kurulur
```

`npm start` yeni ve geçici bir Firefox profili kullanır, kendi profiline dokunmaz.

`npm run sign` için bir [addons.mozilla.org API anahtarı](https://addons.mozilla.org/developers/addon/api/key/)
gerekir. `.env.example` dosyasını `.env` olarak kopyala ve `WEB_EXT_API_KEY` ("JWT issuer")
ile `WEB_EXT_API_SECRET` ("JWT secret") değerlerini doldur. `.env` git tarafından yok sayılır,
asla commit'lenmez. İmzalı `.xpi` dosyası `web-ext-artifacts/` içine kaydedilir. Mozilla her
sürümü yalnızca bir kez imzalar, bu yüzden tekrar imzalamadan önce `manifest.json` içindeki
`version` değerini artır.

## Proje yapısı

```
manifest.json
src/
  background.js           süresi dolan ve limiti aşan kayıtları siler
  shared/settings.js      ayarlar, varsayılanlar, limit uygulama, kullanılan alan
  shared/sites.js         desteklenen sitelerin görünen adları
  i18n/
    i18n.js               çeviri sistemi
    locales/<kod>.js      dil sözlükleri (en.js yedek dildir)
  content/
    core.js               siteden bağımsız takip ve geri yükleme mantığı
    sites/youtube.js      YouTube adaptörü
popup/                    araç çubuğu penceresi (geçmiş + ayarlar)
_locales/                 eklenti adı ve açıklaması için Firefox çevirileri
resources/
  icons/icon.svg          eklenti simgesi
  previews/               bu README için ekran görüntüleri (pakete girmez)
package.json              web-ext için npm script'leri
web-ext-config.mjs        web-ext ayarları (pakete giren dosyalar, imzalama kanalı)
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

Adaptörün en önemli görevi `getVideoId()`: oynatıcıda **gerçekten yüklü** olan videonun sabit
bir kimliğini döndürmeli (video hâlâ yükleniyorsa `null`); aksi halde bir videonun konumu
başka bir videoya yazılabilir.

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
   Mozilla'ya listelenmemiş eklenti olarak imzalatır ve imzalı `video-resume-<sürüm>.xpi`
   dosyasıyla, o sürümün changelog'unu açıklama olarak kullanan bir GitHub release'i yayınlar.

İmzalama için bir [addons.mozilla.org API anahtarı](https://addons.mozilla.org/developers/addon/api/key/)
gerekir. Bunu iki depo secret'ı olarak kaydet (**Settings → Secrets and variables → Actions**):
`AMO_JWT_ISSUER` ("JWT issuer" değeri) ve `AMO_JWT_SECRET` ("JWT secret" değeri). Bunlar yoksa
release workflow'u hata verip durur ve hiçbir şey yayınlamaz.

Yeni bir sürüm yayınlamak için `manifest.json` içindeki `version` değerini artır ve ana dala
push et. Mozilla her sürümü yalnızca bir kez imzalar, bu yüzden her release yeni bir sürüm
numarası ister. İki workflow da **Actions** sekmesinden elle başlatılabilir.

## Lisans

[MIT](LICENSE): bu kodu istediğin gibi kullanabilir, kopyalayabilir, değiştirebilir ve paylaşabilirsin.
