/*
 * Applies the last used theme before the popup is drawn, so it does not flash in the
 * default colors while the settings load. popup.js keeps the cached value up to date.
 */
try {
  const theme = localStorage.getItem('video-resume-theme');
  if (theme) document.documentElement.dataset.theme = theme;
} catch (_) {
  /* storage not available */
}
