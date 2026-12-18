/*
 * Video Resume — settings and entry storage (shared by content scripts, popup and background).
 *
 * Settings live under the `settings` key, video entries under `v:<site>:<id>` keys.
 * A value of -1 means "unlimited".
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
    maxVideos: 5, // videos to keep per site (-1 = unlimited)
    retentionDays: 7, // days to keep entries (-1 = forever)
    language: 'auto', // 'auto' = browser language
    theme: 'auto', // 'auto' = follow the system light/dark setting; see src/shared/themes.js
  });

  /** Is it -1 or an integer of 1 or more? */
  function isValidLimit(n) {
    return Number.isInteger(n) && (n === UNLIMITED || n >= 1);
  }

  function normalize(raw) {
    const s = { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
    s.enabled = s.enabled !== false;
    if (!isValidLimit(s.maxVideos)) s.maxVideos = DEFAULTS.maxVideos;
    if (!isValidLimit(s.retentionDays)) s.retentionDays = DEFAULTS.retentionDays;
    if (typeof s.language !== 'string' || !s.language) s.language = DEFAULTS.language;
    if (typeof s.theme !== 'string' || !s.theme) s.theme = DEFAULTS.theme;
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

  /** Site of an entry, from the entry itself or its `v:<site>:<id>` key. */
  function siteOf(key, entry) {
    if (entry && typeof entry.site === 'string' && entry.site) return entry.site;
    return key.slice(ENTRY_PREFIX.length).split(':')[0];
  }

  /** Video entries, optionally for one site only: [[key, entry], ...] */
  async function getEntries(site) {
    const all = await browser.storage.local.get(null);
    return Object.entries(all).filter(
      ([key, v]) => key.startsWith(ENTRY_PREFIX) && v && typeof v === 'object' && (!site || siteOf(key, v) === site)
    );
  }

  /** Removes all video entries, or only those of one site. Returns the number removed. */
  async function clearEntries(site) {
    const keys = (await getEntries(site)).map(([key]) => key);
    if (keys.length) await browser.storage.local.remove(keys);
    return keys.length;
  }

  /**
   * Removes expired entries; for each site over the limit, removes its least recently
   * watched entries until the count fits. Returns the number of removed entries.
   */
  async function enforceLimits(settings) {
    settings = settings || (await load());
    const now = Date.now();
    const remove = [];
    const keptBySite = new Map();

    for (const [key, entry] of await getEntries()) {
      if (isExpired(entry, settings, now)) {
        remove.push(key);
        continue;
      }
      const site = siteOf(key, entry);
      if (!keptBySite.has(site)) keptBySite.set(site, []);
      keptBySite.get(site).push([key, entry.updatedAt]);
    }

    if (settings.maxVideos !== UNLIMITED) {
      for (const kept of keptBySite.values()) {
        if (kept.length <= settings.maxVideos) continue;
        kept.sort((a, b) => b[1] - a[1]); // newest first
        for (const [key] of kept.slice(settings.maxVideos)) remove.push(key);
      }
    }

    if (remove.length) await browser.storage.local.remove(remove);
    return remove.length;
  }

  /** Storage used by the extension, in bytes. */
  async function bytesInUse() {
    const local = browser.storage.local;
    if (typeof local.getBytesInUse === 'function') {
      try {
        return await local.getBytesInUse(null);
      } catch (_) {
        /* not supported: estimated below */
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
    siteOf,
    isExpired,
    getEntries,
    clearEntries,
    enforceLimits,
    bytesInUse,
  };
})();
