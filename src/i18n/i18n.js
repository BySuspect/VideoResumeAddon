/*
 * Video Resume — a small translation system.
 *
 * Firefox's built-in `browser.i18n` API cannot switch language at runtime, so we use
 * our own dictionaries. Each locale file (src/i18n/locales/<code>.js) registers itself
 * under `VideoResume.locales[<code>]`.
 *
 * Adding a language: see README.md > "Adding a language".
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.i18n) return;

  const LOCALES = (NS.locales = NS.locales || {});
  const FALLBACK = 'en';
  let current = FALLBACK;

  /** The browser's language code if it matches a supported language, else the fallback. */
  function browserLanguage() {
    const candidates = [];
    try {
      candidates.push(browser.i18n.getUILanguage());
    } catch (_) {
      /* not available */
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

  /** Takes 'auto' or a language code, sets the active language and returns it. */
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

  /** Translate: t('toastResumed', { time: '1:23' }) fills the {time} placeholder. */
  function t(key, vars) {
    const text = lookup(key);
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  }

  /** Plural forms by count: key_one / key_other ({count} placeholder). */
  function tn(key, count, vars) {
    const form = new Intl.PluralRules(current).select(count);
    const full = `${key}_${form}`;
    const chosen = lookup(full) !== full ? full : `${key}_other`;
    return t(chosen, Object.assign({ count }, vars));
  }

  /** Supported languages: [{ code, name }] — name is the language's own name. */
  function available() {
    return Object.keys(LOCALES)
      .map((code) => ({ code, name: LOCALES[code]._name || code }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Translates data-i18n, data-i18n-title, data-i18n-aria and data-i18n-placeholder attributes. */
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
