/*
 * Video Resume — arka plan: eski kayıtları temizler.
 */
const MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000; // 180 gün
const MAX_ENTRIES = 2000;

async function prune() {
  const all = await browser.storage.local.get(null);
  const now = Date.now();
  const entries = Object.entries(all).filter(([key]) => key.startsWith('v:'));

  const toRemove = [];
  const kept = [];
  for (const [key, value] of entries) {
    if (!value || typeof value.updatedAt !== 'number' || now - value.updatedAt > MAX_AGE_MS) {
      toRemove.push(key);
    } else {
      kept.push([key, value.updatedAt]);
    }
  }

  if (kept.length > MAX_ENTRIES) {
    kept.sort((a, b) => b[1] - a[1]);
    for (const [key] of kept.slice(MAX_ENTRIES)) toRemove.push(key);
  }

  if (toRemove.length) await browser.storage.local.remove(toRemove);
}

browser.runtime.onInstalled.addListener(prune);
browser.runtime.onStartup.addListener(prune);
