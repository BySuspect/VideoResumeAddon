/*
 * Video Resume — supported sites. The key is the adapter's `site` value. The popup uses
 * `name` as the group title and, if given, `thumbnail(entry)` for the video's preview image.
 * Add an entry here when you add a site adapter.
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.sites) return;

  const SITES = Object.freeze({
    youtube: {
      name: 'YouTube',
      thumbnail: (entry) => `https://i.ytimg.com/vi/${encodeURIComponent(entry.id)}/mqdefault.jpg`,
    },
  });

  NS.sites = {
    all: SITES,
    /** Display name of a site; unknown sites fall back to their key. */
    name(site) {
      return (SITES[site] && SITES[site].name) || site;
    },
    /** Preview image URL of an entry, or null. */
    thumbnail(site, entry) {
      const fn = SITES[site] && SITES[site].thumbnail;
      return fn && entry && entry.id ? fn(entry) : null;
    },
  };
})();
