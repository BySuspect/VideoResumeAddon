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
- 180 günden eski kayıtlar ve 2000'i aşan en eski kayıtlar otomatik temizlenir.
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
  background.js           eski kayıtları temizler
  content/
    core.js               siteden bağımsız takip ve geri yükleme mantığı
    sites/youtube.js      YouTube adaptörü
popup/                    araç çubuğu penceresi
icons/icon.svg
```

## Yeni site eklemek

1. `src/content/sites/<site>.js` oluştur ve bir adaptör nesnesi yaz
   (arayüz `core.js` dosyasının başında açıklanıyor), sonunda
   `new window.VideoResume.ResumeTracker(adaptor).start()` çağır.
2. `manifest.json` içindeki `content_scripts` listesine o sitenin `matches` desenleriyle
   `["src/content/core.js", "src/content/sites/<site>.js"]` girdisini ekle.

Adaptörün en önemli görevi `getVideoId()`: oynatıcıda **gerçekten yüklü** olan videonun
sabit bir kimliğini döndürmeli (video henüz yüklenmediyse `null`), aksi halde bir
videonun süresi başka bir videoya yazılabilir.
