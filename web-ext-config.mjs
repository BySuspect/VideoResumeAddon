// Firefox settings for web-ext (https://extensionworkshop.com/documentation/develop/web-ext-command-reference/),
// used by the npm scripts and by the release workflow.
export default {
  // Files that are not part of the extension. Dotfiles (.env, .github, ...) and
  // node_modules are left out by web-ext anyway.
  ignoreFiles: [
    'README*.md',
    'CHANGELOG.md',
    'package.json',
    'package-lock.json',
    'web-ext-config.mjs',
    'web-ext-artifacts',
    'resources/previews',
    'resources/store',
    'dist',
    'scripts',
    // Chrome-only files (see scripts/chrome.mjs).
    'src/service-worker.js',
    'src/content/page-bridge.js',
    'resources/icons/*.png',
  ],
  build: {
    filename: 'video-resume-firefox-{version}.zip',
    overwriteDest: true,
  },
  run: {
    startUrl: ['https://www.youtube.com/'],
  },
  sign: {
    // Public on addons.mozilla.org. scripts/amo.mjs waits for the approval itself.
    channel: 'listed',
    approvalTimeout: 0,
  },
};
