const listEl = document.getElementById('list');
const emptyEl = document.getElementById('empty');
const countEl = document.getElementById('count');
const clearBtn = document.getElementById('clear');
const enabledEl = document.getElementById('enabled');

function formatTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function timeAgo(ts) {
  const diff = Math.round((Date.now() - ts) / 1000);
  if (diff < 60) return 'az önce';
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  return `${Math.floor(diff / 86400)} gün önce`;
}

async function render() {
  const all = await browser.storage.local.get(null);
  const settings = all.settings || {};
  enabledEl.checked = settings.enabled !== false;

  const entries = Object.entries(all)
    .filter(([key, v]) => key.startsWith('v:') && v && typeof v.time === 'number')
    .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));

  listEl.replaceChildren();
  for (const [key, v] of entries) {
    const li = document.createElement('li');

    const info = document.createElement('div');
    info.className = 'info';
    info.title = v.title || v.id;
    info.addEventListener('click', () => {
      browser.tabs.create({ url: v.url });
      window.close();
    });

    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = v.title || v.id;

    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = `${formatTime(v.time)} / ${formatTime(v.duration)} · ${timeAgo(v.updatedAt)}`;

    const bar = document.createElement('div');
    bar.className = 'bar';
    const fill = document.createElement('span');
    fill.style.width = `${Math.min(100, (v.time / v.duration) * 100) || 0}%`;
    bar.appendChild(fill);

    info.append(title, meta, bar);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.title = 'Kaydı sil';
    remove.setAttribute('aria-label', 'Kaydı sil');
    remove.textContent = '×';
    remove.addEventListener('click', async () => {
      await browser.storage.local.remove(key);
      render();
    });

    li.append(info, remove);
    listEl.appendChild(li);
  }

  emptyEl.hidden = entries.length > 0;
  countEl.textContent = entries.length ? `${entries.length} video` : '';
  clearBtn.disabled = entries.length === 0;
}

enabledEl.addEventListener('change', async () => {
  const { settings = {} } = await browser.storage.local.get('settings');
  await browser.storage.local.set({ settings: { ...settings, enabled: enabledEl.checked } });
});

// Firefox popup'larında confirm() çalışmaz: iki tıklamalı onay kullanılıyor.
let clearArmed = false;
let clearTimer = null;
clearBtn.addEventListener('click', async () => {
  if (!clearArmed) {
    clearArmed = true;
    clearBtn.textContent = 'Emin misin? Tekrar tıkla';
    clearTimer = setTimeout(() => {
      clearArmed = false;
      clearBtn.textContent = 'Tümünü temizle';
    }, 3000);
    return;
  }
  clearTimeout(clearTimer);
  clearArmed = false;
  clearBtn.textContent = 'Tümünü temizle';
  const all = await browser.storage.local.get(null);
  await browser.storage.local.remove(Object.keys(all).filter((k) => k.startsWith('v:')));
  render();
});

render();
