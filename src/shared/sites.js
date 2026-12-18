/*
 * Video Resume — supported sites. The key is the adapter's `site` value; the popup uses
 * `name` as the group title. Add an entry here when you add a site adapter.
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.sites) return;

  const SITES = Object.freeze({
    youtube: { name: 'YouTube' },
  });

  NS.sites = {
    all: SITES,
    /** Display name of a site; unknown sites fall back to their key. */
    name(site) {
      return (SITES[site] && SITES[site].name) || site;
    },
  };
})();
