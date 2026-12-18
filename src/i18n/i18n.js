/*
 * Video Resume — basit çeviri sistemi.
 *
 * Firefox'un yerleşik `browser.i18n` API'si dili çalışma anında değiştirmeye izin
 * vermediği için kendi sözlüklerimizi kullanıyoruz. Her dil dosyası
 * (src/i18n/locales/<kod>.js) kendini `VideoResume.locales[<kod>]` altına kaydeder.
 *
 * Yeni dil eklemek: README.md > "Yeni dil eklemek".
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.i18n) return;

  const LOCALES = (NS.locales = NS.locales || {});
  const FALLBACK = 'en';
  let current = FALLBACK;

  /** Tarayıcının dili, desteklenen dillerden biriyle eşleşirse onun kodu. */
  function browserLanguage() {
    const candidates = [];
    try {
      candidates.push(browser.i18n.getUILanguage());
    } catch (_) {
      /* yok */
    }
    candidates.push(...(navigator.languages || []), navigator.language);

    for (const lang of candidates) {
      if (!lang) continue;
      const lc = lang.toLowerCase();
      if (LOCALES[lc]) return lc;
      const base = lc.split(/[-_]/)[0];
      if (LOCALES[base]) return base;
    }
    return FALLBACK;
  }

  /** 'auto' ya da dil kodu alır, kullanılacak dili ayarlar ve döndürür. */
  function setLanguage(preference) {
    current = preference && preference !== 'auto' && LOCALES[preference] ? preference : browserLanguage();
    return current;
  }

  function lookup(key) {
    const dict = LOCALES[current] || {};
    if (key in dict) return dict[key];
    const fallback = LOCALES[FALLBACK] || {};
    return key in fallback ? fallback[key] : key;
  }

  /** Çeviri: t('toastResumed', { time: '1:23' }) — metindeki {time} yer tutucusu doldurulur. */
  function t(key, vars) {
    const text = lookup(key);
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  }

  /** Sayıya göre tekil/çoğul: anahtar_one / anahtar_other ({count} yer tutucusu). */
  function tn(key, count, vars) {
    const form = new Intl.PluralRules(current).select(count);
    const full = `${key}_${form}`;
    const chosen = lookup(full) !== full ? full : `${key}_other`;
    return t(chosen, Object.assign({ count }, vars));
  }

  /** Desteklenen diller: [{ code, name }] — name, dilin kendi dilindeki adı. */
  function available() {
    return Object.keys(LOCALES)
      .map((code) => ({ code, name: LOCALES[code]._name || code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** data-i18n, data-i18n-title, data-i18n-aria, data-i18n-placeholder özniteliklerini çevirir. */
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    root.querySelectorAll('[data-i18n-title]').forEach((el) => (el.title = t(el.dataset.i18nTitle)));
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    root
      .querySelectorAll('[data-i18n-placeholder]')
      .forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
    if (root === document) document.documentElement.lang = current;
  }

  NS.i18n = {
    t,
    tn,
    apply,
    available,
    setLanguage,
    browserLanguage,
    get language() {
      return current;
    },
  };

  setLanguage('auto');
})();
