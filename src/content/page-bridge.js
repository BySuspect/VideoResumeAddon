/*
 * Video Resume — page-side half of page.js, used in Chrome only.
 *
 * Runs in the page's own JavaScript world ("MAIN"), so it can call methods of page
 * objects. It only calls a method of the element page.js has marked, and only passes
 * JSON data back and forth.
 */
(() => {
  'use strict';

  const TARGET_ATTR = 'data-video-resume-target';
  const CALL_EVENT = 'video-resume:call';
  const RESULT_EVENT = 'video-resume:result';

  document.addEventListener(CALL_EVENT, (e) => {
    let response = { ok: false };
    try {
      const { method, args } = JSON.parse(e.detail);
      const target = document.querySelector(`[${TARGET_ATTR}]`);
      if (target && typeof method === 'string' && typeof target[method] === 'function') {
        const value = target[method](...(Array.isArray(args) ? args : []));
        response = { ok: true, value: value === undefined ? null : value };
      }
    } catch (_) {
      response = { ok: false };
    }
    let detail;
    try {
      detail = JSON.stringify(response);
    } catch (_) {
      detail = JSON.stringify({ ok: false });
    }
    document.dispatchEvent(new CustomEvent(RESULT_EVENT, { detail }));
  });
})();
