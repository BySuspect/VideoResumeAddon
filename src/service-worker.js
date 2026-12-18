/*
 * Video Resume — Chrome background entry point.
 *
 * Chrome runs the background as a single service worker file, so this loads the same
 * scripts Firefox lists under background.scripts.
 */
importScripts('shared/browser.js', 'shared/settings.js', 'background.js');
