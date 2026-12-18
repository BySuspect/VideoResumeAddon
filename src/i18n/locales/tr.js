/* Türkçe */
(() => {
  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  (NS.locales = NS.locales || {}).tr = {
    _name: 'Türkçe',

    // İçerik betiği (video sayfası)
    toastResumed: 'Kaldığın yerden devam: {time}',
    toastRestart: 'Baştan başla',

    // Popup — liste
    appName: 'Video Resume',
    toggleTracking: 'Takibi aç / kapat',
    openSettings: 'Ayarlar',
    emptyList: 'Henüz kaydedilmiş video yok.',
    removeEntry: 'Kaydı sil',
    clearAll: 'Tümünü temizle',
    clearConfirm: 'Emin misin? Tekrar tıkla',
    videoCount_one: '{count} video',
    videoCount_other: '{count} video',

    // Popup — ayarlar
    back: 'Geri',
    settingsTitle: 'Ayarlar',
    maxVideosLabel: 'Hafızada tutulacak video sayısı',
    maxVideosHint: 'Limit aşılınca en uzun süredir izlenmeyen video silinir. -1 = limitsiz.',
    retentionLabel: 'Hafızada kalma süresi (gün)',
    retentionHint: 'Bu kadar gün izlenmeyen videolar silinir. -1 = süresiz.',
    languageLabel: 'Dil',
    languageAuto: 'Tarayıcı dili ({name})',
    invalidNumber: '-1 ya da 1 ve üzeri bir tam sayı gir.',
    saved: 'Kaydedildi',
    storageUsed: 'Kullanılan alan: {size}',
  };
})();
