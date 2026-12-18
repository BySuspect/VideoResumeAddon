/*
 * Video Resume — ayarlar ve kayıt deposu (içerik betikleri, popup ve arka plan ortak kullanır).
 *
 * Ayarlar `settings` anahtarında, video kayıtları `v:<site>:<id>` anahtarlarında tutulur.
 * -1 değeri "limitsiz" anlamına gelir.
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.settings) return;

  const UNLIMITED = -1;
  const ENTRY_PREFIX = 'v:';
  const DAY_MS = 24 * 60 * 60 * 1000;

  const DEFAULTS = Object.freeze({
    enabled: true,
    maxVideos: 5, // aynı anda tutulacak video sayısı (-1 = limitsiz)
    retentionDays: 7, // kayıtların saklanacağı gün (-1 = süresiz)
    language: 'auto', // 'auto' = tarayıcı dili
  });

  /** -1 ya da 1 ve üzeri tam sayı mı? */
  function isValidLimit(n) {
    return Number.isInteger(n) && (n === UNLIMITED || n >= 1);
  }

  function normalize(raw) {
    const s = { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
    s.enabled = s.enabled !== false;
    if (!isValidLimit(s.maxVideos)) s.maxVideos = DEFAULTS.maxVideos;
    if (!isValidLimit(s.retentionDays)) s.retentionDays = DEFAULTS.retentionDays;
    if (typeof s.language !== 'string' || !s.language) s.language = DEFAULTS.language;
    return s;
  }

  async function load() {
    const { settings } = await browser.storage.local.get('settings');
    return normalize(settings);
  }

  async function update(patch) {
    const next = normalize({ ...(await load()), ...patch });
    await browser.storage.local.set({ settings: next });
    return next;
  }

  function onChange(callback) {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.settings) callback(normalize(changes.settings.newValue));
    });
  }

  const entryKey = (site, id) => `${ENTRY_PREFIX}${site}:${id}`;

  function isExpired(entry, settings, now = Date.now()) {
    if (!entry || typeof entry.updatedAt !== 'number') return true;
    if (settings.retentionDays === UNLIMITED) return false;
    return now - entry.updatedAt > settings.retentionDays * DAY_MS;
  }

  /** Tüm video kayıtları: [[anahtar, kayıt], ...] */
  async function getEntries() {
    const all = await browser.storage.local.get(null);
    return Object.entries(all).filter(([key, v]) => key.startsWith(ENTRY_PREFIX) && v && typeof v === 'object');
  }

  /**
   * Süresi dolan kayıtları siler; limit aşıldıysa en uzun süredir izlenmeyen
   * kayıtları silerek sayıyı limite indirir. Silinen kayıt sayısını döndürür.
   */
  async function enforceLimits(settings) {
    settings = settings || (await load());
    const now = Date.now();
    const remove = [];
    const kept = [];

    for (const [key, entry] of await getEntries()) {
      if (isExpired(entry, settings, now)) remove.push(key);
      else kept.push([key, entry.updatedAt]);
    }

    if (settings.maxVideos !== UNLIMITED && kept.length > settings.maxVideos) {
      kept.sort((a, b) => b[1] - a[1]); // en yeni başta
      for (const [key] of kept.slice(settings.maxVideos)) remove.push(key);
    }

    if (remove.length) await browser.storage.local.remove(remove);
    return remove.length;
  }

  /** Eklentinin depoda kapladığı alan (bayt). */
  async function bytesInUse() {
    const local = browser.storage.local;
    if (typeof local.getBytesInUse === 'function') {
      try {
        return await local.getBytesInUse(null);
      } catch (_) {
        /* desteklenmiyor: aşağıda hesaplanır */
      }
    }
    const enc = new TextEncoder();
    let total = 0;
    for (const [key, value] of Object.entries(await local.get(null))) {
      total += enc.encode(key).length + enc.encode(JSON.stringify(value)).length;
    }
    return total;
  }

  NS.settings = {
    UNLIMITED,
    DEFAULTS,
    ENTRY_PREFIX,
    isValidLimit,
    normalize,
    load,
    update,
    onChange,
    entryKey,
    isExpired,
    getEntries,
    enforceLimits,
    bytesInUse,
  };
})();
