# Video Resume (Firefox)

İzlediğin videonun anlık süresini takip eder; sekmeyi kapatıp aynı videoyu tekrar açtığında
kaldığın yerden devam ettirir. Şimdilik **YouTube** destekleniyor.

## Özellikler

- Oynatma konumu ~3 saniyede bir, ayrıca duraklatma, sarma, sekme gizlenmesi ve sekme kapanışında kaydedilir.
- Video tekrar açıldığında kayıtlı konuma atlar ve altta bir bildirim gösterir (**Baştan başla** düğmesiyle).
- YouTube'un SPA geçişleri (sayfa yenilenmeden video değişmesi) desteklenir.
- Reklamlar, canlı yayınlar ve Shorts takip edilmez.
- URL'de `?t=` gibi bir başlangıç zamanı varsa ona dokunulmaz.
- Videonun ilk 5 saniyesi kaydedilmez; bitişe 20 saniye (veya %97) kala video "izlendi" sayılır ve kaydı silinir.
- Popup: kayıtlı videoların listesi, ilerleme çubuğu, tek tek / toplu silme, takibi açıp kapatma.
- Ayarlar (popup'taki ⚙ düğmesi):
  - **Hafızada tutulacak video sayısı** — varsayılan 5, `-1` = limitsiz. Limit aşılınca en uzun
    süredir izlenmeyen video silinir ve yenisi eklenir.
  - **Hafızada kalma süresi (gün)** — varsayılan 7, `-1` = süresiz. Bu kadar gün izlenmeyen videolar silinir.
  - **Dil** — varsayılan tarayıcı dili; şimdilik English ve Türkçe.
  - En altta eklentinin depoda kapladığı alan.
- Tüm veriler yalnızca yerelde (`browser.storage.local`) tutulur.

## Kurulum (geliştirme)

1. Firefox'ta `about:debugging#/runtime/this-firefox` adresini aç.
2. **Load Temporary Add-on… / Geçici Eklenti Yükle…** düğmesine tıkla.
3. Bu klasördeki `manifest.json` dosyasını seç.

Geçici eklenti Firefox kapanınca kaldırılır. Kalıcı kurulum için eklentiyi
[addons.mozilla.org](https://addons.mozilla.org/developers/) üzerinden imzalatman gerekir
(listelenmemiş/"unlisted" imzalama yeterli).

## Proje yapısı

```
manifest.json
src/
  background.js           süresi dolan / limiti aşan kayıtları temizler
  shared/settings.js      ayarlar, varsayılanlar, limit uygulama, kullanılan alan
  i18n/
    i18n.js               çeviri sistemi
    locales/<dil>.js      dil sözlükleri (en.js yedek dildir)
  content/
    core.js               siteden bağımsız takip ve geri yükleme mantığı
    sites/youtube.js      YouTube adaptörü
popup/                    araç çubuğu penceresi (liste + ayarlar)
_locales/                 eklenti adı/açıklaması için Firefox çevirileri
icons/icon.svg
```

## Yeni site eklemek

1. `src/content/sites/<site>.js` oluştur ve bir adaptör nesnesi yaz
   (arayüz `core.js` dosyasının başında açıklanıyor), sonunda
   `new globalThis.VideoResume.ResumeTracker(adaptor).start()` çağır.
2. `manifest.json` içindeki `content_scripts` listesine o sitenin `matches` desenleriyle yeni bir
   girdi ekle; `js` listesi YouTube girdisindekiyle aynı olsun, yalnızca son dosya
   `src/content/sites/<site>.js` olsun.

Adaptörün en önemli görevi `getVideoId()`: oynatıcıda **gerçekten yüklü** olan videonun
sabit bir kimliğini döndürmeli (video henüz yüklenmediyse `null`), aksi halde bir
videonun süresi başka bir videoya yazılabilir.

## Yeni dil eklemek

1. `src/i18n/locales/en.js` dosyasını `src/i18n/locales/<kod>.js` olarak kopyala (ör. `de.js`),
   dosyanın başındaki `.en = {` kısmını `.<kod> = {` yap, `_name` alanına dilin kendi adını yaz
   (ör. `Deutsch`) ve metinleri çevir. Eksik anahtarlar İngilizceye düşer.
2. Dosyayı iki yere, `src/i18n/i18n.js`'den **önce** gelecek şekilde ekle:
   - `manifest.json` > `content_scripts` > `js`
   - `popup/popup.html` içindeki `<script>` etiketleri
3. (İsteğe bağlı) Eklenti adı ve açıklaması için `_locales/<kod>/messages.json` ekle.

Yeni dil, ayarlardaki dil listesinde kendiliğinden görünür; tarayıcı dili o dilse otomatik seçilir.
