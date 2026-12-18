const { settings: Settings, sites: Sites, i18n } = globalThis.VideoResume;
const { t, tn } = i18n;

const $ = (id) => document.getElementById(id);
const groupsEl = $('groups');
const emptyEl = $('empty');
const summaryEl = $('summary');
const enabledEl = $('enabled');
const viewList = $('view-list');
const viewSettings = $('view-settings');
const clearToggle = $('clear-toggle');
const clearMenu = $('clear-menu');
const maxVideosEl = $('maxVideos');
const retentionEl = $('retentionDays');
const languageEl = $('language');
const savedEl = $('saved');

let settings = Settings.DEFAULTS;
let groups = []; // [{ site, name, entries: [[key, entry], ...] }]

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

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- History ---------- */

async function loadGroups() {
  const bySite = new Map();
  for (const [key, entry] of await Settings.getEntries()) {
    if (typeof entry.time !== 'number') continue;
    const site = Settings.siteOf(key, entry);
    if (!bySite.has(site)) bySite.set(site, []);
    bySite.get(site).push([key, entry]);
  }

  groups = [...bySite]
    .map(([site, entries]) => ({
      site,
      name: Sites.name(site),
      entries: entries.sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function renderEntry([key, v]) {
  const li = el('li');

  const info = el('div', 'info');
  info.title = v.title || v.id;
  info.addEventListener('click', () => {
    browser.tabs.create({ url: v.url });
    window.close();
  });

  const bar = el('div', 'bar');
  const fill = el('span');
  fill.style.width = `${Math.min(100, (v.time / v.duration) * 100) || 0}%`;
  bar.appendChild(fill);

  info.append(
    el('span', 'title', v.title || v.id),
    el('span', 'meta', `${formatTime(v.time)} / ${formatTime(v.duration)} · ${timeAgo(v.updatedAt)}`),
    bar
  );

  const remove = el('button', 'remove', '×');
  remove.type = 'button';
  remove.title = t('removeEntry');
  remove.setAttribute('aria-label', t('removeEntry'));
  remove.addEventListener('click', () => browser.storage.local.remove(key));

  li.append(info, remove);
  return li;
}

function renderGroups() {
  const limit = settings.maxVideos;
  groupsEl.replaceChildren(
    ...groups.map((group) => {
      const section = el('section', 'group');
      const header = el('h2', 'group-header');
      const count = group.entries.length;
      const countEl = el('span', 'group-count', limit === Settings.UNLIMITED ? `${count}` : `${count} / ${limit}`);
      countEl.title = tn('videoCount', count);
      header.append(el('span', '', group.name), countEl);

      const ul = el('ul');
      ul.append(...group.entries.map(renderEntry));
      section.append(header, ul);
      return section;
    })
  );

  const total = groups.reduce((n, g) => n + g.entries.length, 0);
  emptyEl.hidden = total > 0;
  clearToggle.disabled = total === 0;
  if (total === 0) closeClearMenu();
  return total;
}

async function renderSummary(total) {
  const size = formatBytes(await Settings.bytesInUse());
  summaryEl.textContent = `${tn('videoCount', total)} · ${size}`;
  summaryEl.title = t('storageUsed', { size });
}

enabledEl.addEventListener('change', () => Settings.update({ enabled: enabledEl.checked }));

/* ---------- Clear menu ---------- */

// confirm() does not work in Firefox popups: each menu item needs a second click to confirm.
let armedItem = null;
let armTimer = null;

function disarm() {
  clearTimeout(armTimer);
  if (armedItem) {
    armedItem.classList.remove('armed');
    armedItem.querySelector('.label').textContent = armedItem.dataset.label;
  }
  armedItem = null;
}

function menuItem(label, count, site, danger) {
  const item = el('button', `menu-item${danger ? ' danger' : ''}`);
  item.type = 'button';
  item.setAttribute('role', 'menuitem');
  item.dataset.label = label;
  item.append(el('span', 'label', label), el('span', 'count', String(count)));
  item.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (armedItem !== item) {
      disarm();
      armedItem = item;
      item.classList.add('armed');
      item.querySelector('.label').textContent = t('clearConfirm');
      armTimer = setTimeout(disarm, 3000);
      return;
    }
    disarm();
    closeClearMenu();
    await Settings.clearEntries(site);
  });
  return item;
}

function buildClearMenu() {
  const total = groups.reduce((n, g) => n + g.entries.length, 0);
  const items = [menuItem(t('clearAll'), total, undefined, true)];
  if (groups.length) items.push(el('div', 'menu-sep'));
  for (const g of groups) items.push(menuItem(t('clearSite', { site: g.name }), g.entries.length, g.site));
  clearMenu.replaceChildren(...items);
}

function openClearMenu() {
  buildClearMenu();
  clearMenu.hidden = false;
  clearToggle.setAttribute('aria-expanded', 'true');
  const first = clearMenu.querySelector('.menu-item');
  if (first) first.focus();
}

function closeClearMenu() {
  disarm();
  clearMenu.hidden = true;
  clearToggle.setAttribute('aria-expanded', 'false');
}

clearToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  if (clearMenu.hidden) openClearMenu();
  else closeClearMenu();
});

document.addEventListener('click', (e) => {
  if (!clearMenu.hidden && !clearMenu.contains(e.target)) closeClearMenu();
});

document.addEventListener('keydown', (e) => {
  if (clearMenu.hidden) return;
  if (e.key === 'Escape') {
    closeClearMenu();
    clearToggle.focus();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const items = [...clearMenu.querySelectorAll('.menu-item')];
    const i = items.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[next].focus();
  }
});

/* ---------- Settings ---------- */

function showView(name) {
  closeClearMenu();
  viewList.hidden = name !== 'list';
  viewSettings.hidden = name !== 'settings';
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
      const opt = el('option', '', name);
      opt.value = code;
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
    if (input.value.trim() !== '' && Settings.isValidLimit(Number(input.value))) setFieldError(input, '');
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

/* ---------- Startup ---------- */

async function renderAll() {
  i18n.setLanguage(settings.language);
  i18n.apply();
  fillSettingsForm();
  await loadGroups();
  const total = renderGroups();
  if (!clearMenu.hidden && !armedItem) buildClearMenu();
  await renderSummary(total);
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
