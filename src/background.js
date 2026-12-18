/*
 * Video Resume — arka plan: süresi dolan ve limiti aşan kayıtları temizler.
 */
const { settings: Settings } = globalThis.VideoResume;

function prune() {
  return Settings.enforceLimits().catch((err) => console.warn('[Video Resume] temizlik hatası:', err));
}

browser.runtime.onInstalled.addListener(prune);
browser.runtime.onStartup.addListener(prune);
Settings.onChange((settings) => Settings.enforceLimits(settings).catch(() => {}));
