/*
 * Video Resume — calls methods of page objects (such as YouTube's player API) from a
 * content script.
 *
 * Content scripts cannot see the page's own JavaScript objects.
 * - Firefox lets them through `element.wrappedJSObject`.
 * - Chrome does not, so page-bridge.js runs in the page ("MAIN" world) and answers
 *   requests sent as DOM events. Events are dispatched synchronously, so the result is
 *   available as soon as dispatchEvent returns.
 */
(() => {
  'use strict';

  const ns = (globalThis.VideoResume = globalThis.VideoResume || {});

  const TARGET_ATTR = 'data-video-resume-target';
  const CALL_EVENT = 'video-resume:call';
  const RESULT_EVENT = 'video-resume:result';

  // The element page-bridge.js should call. It stays marked between calls, so the page's
  // DOM is not changed on every call.
  let marked = null;

  function mark(element) {
    if (marked === element && element.hasAttribute(TARGET_ATTR)) return;
    if (marked) marked.removeAttribute(TARGET_ATTR);
    document.querySelectorAll(`[${TARGET_ATTR}]`).forEach((el) => el.removeAttribute(TARGET_ATTR));
    element.setAttribute(TARGET_ATTR, '');
    marked = element;
  }

  /**
   * Calls `element[method](...args)` in the page and returns the result.
   * Arguments and results must be JSON-serializable. Returns undefined if the method
   * is missing or throws.
   */
  function call(element, method, ...args) {
    if (!element) return undefined;

    const direct = element.wrappedJSObject;
    if (direct) {
      try {
        if (typeof direct[method] !== 'function') return undefined;
        return direct[method](...args);
      } catch (_) {
        return undefined;
      }
    }

    let result;
    const onResult = (e) => {
      try {
        result = e.detail ? JSON.parse(e.detail) : undefined;
      } catch (_) {
        result = undefined;
      }
    };
    mark(element);
    document.addEventListener(RESULT_EVENT, onResult, { once: true });
    try {
      document.dispatchEvent(new CustomEvent(CALL_EVENT, { detail: JSON.stringify({ method, args }) }));
    } finally {
      document.removeEventListener(RESULT_EVENT, onResult);
    }
    return result && result.ok ? result.value : undefined;
  }

  ns.page = { call };
})();
