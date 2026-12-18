/*
 * Video Resume — makes the `browser` namespace available everywhere.
 *
 * Firefox provides `browser`; Chrome provides `chrome`, whose MV3 APIs also return
 * promises, so the rest of the code can use `browser.*` in both.
 */
if (typeof globalThis.browser === 'undefined' && typeof globalThis.chrome !== 'undefined') {
  globalThis.browser = globalThis.chrome;
}
