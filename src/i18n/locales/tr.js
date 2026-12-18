/* Turkish */
(() => {
  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  (NS.locales = NS.locales || {}).tr = {
    _name: 'Türkçe',

    // Content script (video page)
    toastResumed: 'Kaldığın yerden devam: {time}',
    toastRestart: 'Baştan başla',

    // Popup — list
    appName: 'Video Resume',
    toggleTracking: 'Takibi aç / kapat',
    openSettings: 'Ayarlar',
    openInfo: 'Hakkında',
    emptyHint: 'Bir video izlemeye başla, kaldığın yer burada görünecek.',
    emptyList: 'Henüz kaydedilmiş video yok.',
    removeEntry: 'Kaydı sil',
    clearMenu: 'Temizle',
    clearAll: 'Tümünü sil',
    clearSite: '{site} videolarını sil',
    clearConfirm: 'Emin misin? Tekrar tıkla',
    videoCount_one: '{count} video',
    videoCount_other: '{count} video',

    // Popup — settings
    back: 'Geri',
    settingsTitle: 'Ayarlar',
    maxVideosLabel: 'Site başına tutulacak video sayısı',
    maxVideosHint: 'Bir site limiti aşınca o sitenin en uzun süredir izlenmeyen videosu silinir. -1 = limitsiz.',
    retentionLabel: 'Hafızada kalma süresi (gün)',
    retentionHint: 'Bu kadar gün izlenmeyen videolar silinir. -1 = süresiz.',
    sectionHistory: 'Geçmiş',
    sectionAppearance: 'Görünüm',
    themeLabel: 'Tema',
    theme_auto: 'Sistem',
    theme_light: 'Aydınlık',
    theme_dark: 'Karanlık',
    theme_cyberpunk: 'Cyberpunk',
    languageLabel: 'Dil',
    languageAuto: 'Tarayıcı dili ({name})',
    invalidNumber: '-1 ya da 1 ve üzeri bir tam sayı gir.',
    saved: 'Kaydedildi',
    storageUsed: 'Kullanılan alan: {size}',

    // Popup — about
    infoTitle: 'Hakkında',
    infoVersion: 'Sürüm {version}',
    infoDescription: 'Bir videoyu nerede bıraktığını hatırlar ve bir dahaki açışında oradan devam ettirir.',
    sourceCode: 'Kaynak kod',
    sourceCodeHint: 'Projeyi GitHub\'da görüntüle',
    reportIssue: 'Sorun bildir',
    reportIssueHint: 'Bir hata mı buldun ya da bir fikrin mi var? Bize yaz.',
    developer: 'Geliştirici',
    license: 'Lisans',
    privacy: 'Gizlilik',
    privacyText: 'Geçmişin bu cihazda kalır',
  };
})();
