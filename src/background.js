/*
 * Video Resume — background: removes expired entries and entries over the limit.
 */
const { settings: Settings } = globalThis.VideoResume;

function prune() {
  return Settings.enforceLimits().catch((err) => console.warn('[Video Resume] cleanup failed:', err));
}

browser.runtime.onInstalled.addListener(prune);
browser.runtime.onStartup.addListener(prune);
Settings.onChange((settings) => Settings.enforceLimits(settings).catch(() => {}));
