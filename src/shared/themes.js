/*
 * Video Resume — popup themes.
 *
 * Each theme is a block of CSS variables in popup/themes.css, selected with
 * [data-theme="<id>"]. This list decides which themes the settings page offers and in
 * which order. 'auto' is not a theme of its own: it picks 'light' or 'dark' from the
 * system setting.
 *
 * Adding a theme:
 *   1. Copy a block in popup/themes.css, change the selector to [data-theme="<id>"] and
 *      set the colors.
 *   2. Add the id below.
 *   3. Add a `theme_<id>` name to each locale file (English is used when one is missing).
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.themes) return;

  const AUTO = 'auto';
  const THEMES = Object.freeze(['light', 'dark', 'cyberpunk']);

  /** The theme to show for a setting value ('auto', a theme id, or something unknown). */
  function resolve(setting, prefersDark) {
    if (THEMES.includes(setting)) return setting;
    return prefersDark ? 'dark' : 'light';
  }

  NS.themes = {
    AUTO,
    /** Setting values in display order, 'auto' first. */
    choices: () => [AUTO, ...THEMES],
    resolve,
  };
})();
