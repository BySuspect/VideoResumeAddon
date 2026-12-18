const { settings: Settings, i18n } = globalThis.VideoResume;
const { t, tn } = i18n;

const $ = (id) => document.getElementById(id);
const listEl = $('list');
const emptyEl = $('empty');
const countEl = $('count');
const clearBtn = $('clear');
const enabledEl = $('enabled');
const viewList = $('view-list');
const viewSettings = $('view-settings');
const maxVideosEl = $('maxVideos');
const retentionEl = $('retentionDays');
const languageEl = $('language');
const savedEl = $('saved');
const storageUsedEl = $('storage-used');

let settings = Settings.DEFAULTS;

/* ---------- Formatting ---------- */

function formatTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function timeAgo(ts) {
  const rtf = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' });
  const diff = Math.round((Date.now() - ts) / 1000);
  if (diff < 60) return rtf.format(0, 'second');
  if (diff < 3600) return rtf.format(-Math.floor(diff / 60), 'minute');
  if (diff < 86400) return rtf.format(-Math.floor(diff / 3600), 'hour');
  return rtf.format(-Math.floor(diff / 86400), 'day');
}

function formatBytes(bytes) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  const n = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: i ? 1 : 0 }).format(bytes);
  return `${n} ${units[i]}`;
}

/* ---------- List ---------- */

async function renderList() {
  const entries = (await Settings.getEntries())
    .filter(([, v]) => typeof v.time === 'number')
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
    remove.title = t('removeEntry');
    remove.setAttribute('aria-label', t('removeEntry'));
    remove.textContent = '×';
    remove.addEventListener('click', () => browser.storage.local.remove(key));

    li.append(info, remove);
    listEl.appendChild(li);
  }

  emptyEl.hidden = entries.length > 0;
  countEl.textContent = entries.length ? tn('videoCount', entries.length) : '';
  clearBtn.disabled = entries.length === 0;
}

enabledEl.addEventListener('change', () => Settings.update({ enabled: enabledEl.checked }));

// confirm() does not work in Firefox popups, so a two-click confirmation is used.
let clearArmed = false;
let clearTimer = null;
function disarmClear() {
  clearTimeout(clearTimer);
  clearArmed = false;
  clearBtn.textContent = t('clearAll');
}
clearBtn.addEventListener('click', async () => {
  if (!clearArmed) {
    clearArmed = true;
    clearBtn.textContent = t('clearConfirm');
    clearTimer = setTimeout(disarmClear, 3000);
    return;
  }
  disarmClear();
  const entries = await Settings.getEntries();
  await browser.storage.local.remove(entries.map(([key]) => key));
});

/* ---------- Settings ---------- */

function showView(name) {
  viewList.hidden = name !== 'list';
  viewSettings.hidden = name !== 'settings';
  if (name === 'settings') renderStorageUsed();
}

$('open-settings').addEventListener('click', () => showView('settings'));
$('back').addEventListener('click', () => showView('list'));

function fillLanguageOptions() {
  const browserLang = i18n.available().find((l) => l.code === i18n.browserLanguage());
  const options = [{ code: 'auto', name: t('languageAuto', { name: browserLang ? browserLang.name : '' }) }].concat(
    i18n.available()
  );
  languageEl.replaceChildren(
    ...options.map(({ code, name }) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = name;
      return opt;
    })
  );
  languageEl.value = settings.language;
  if (languageEl.value !== settings.language) languageEl.value = 'auto';
}

function fillSettingsForm() {
  enabledEl.checked = settings.enabled;
  // Don't overwrite the value while the user is typing.
  if (document.activeElement !== maxVideosEl) maxVideosEl.value = settings.maxVideos;
  if (document.activeElement !== retentionEl) retentionEl.value = settings.retentionDays;
  fillLanguageOptions();
}

let savedTimer = null;
function flashSaved() {
  savedEl.textContent = `✓ ${t('saved')}`;
  savedEl.classList.add('visible');
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => savedEl.classList.remove('visible'), 1500);
}

function setFieldError(input, message) {
  const error = input.parentElement.querySelector('.error');
  error.textContent = message || '';
  error.hidden = !message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function bindLimitField(input, settingName) {
  const commit = async () => {
    const raw = input.value.trim();
    const n = Number(raw);
    if (raw === '' || !Settings.isValidLimit(n)) {
      setFieldError(input, t('invalidNumber'));
      return;
    }
    setFieldError(input, '');
    if (n === settings[settingName]) return;
    settings = await Settings.update({ [settingName]: n });
    await Settings.enforceLimits(settings);
    flashSaved();
  };
  input.addEventListener('change', commit);
  input.addEventListener('input', () => {
    if (Settings.isValidLimit(Number(input.value)) && input.value.trim() !== '') setFieldError(input, '');
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    }
  });
}

bindLimitField(maxVideosEl, 'maxVideos');
bindLimitField(retentionEl, 'retentionDays');

languageEl.addEventListener('change', async () => {
  settings = await Settings.update({ language: languageEl.value });
  flashSaved();
});

$('settings-form').addEventListener('submit', (e) => e.preventDefault());

async function renderStorageUsed() {
  storageUsedEl.textContent = t('storageUsed', { size: formatBytes(await Settings.bytesInUse()) });
}

/* ---------- Startup ---------- */

function applyLanguage() {
  i18n.setLanguage(settings.language);
  i18n.apply();
  if (!clearArmed) clearBtn.textContent = t('clearAll');
}

async function renderAll() {
  applyLanguage();
  fillSettingsForm();
  await renderList();
  if (!viewSettings.hidden) await renderStorageUsed();
}

// Keep the popup up to date as storage changes (saves, removals, settings).
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.settings) settings = Settings.normalize(changes.settings.newValue);
  renderAll();
});

(async () => {
  settings = await Settings.load();
  await renderAll();
})();
