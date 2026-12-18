// Settings for web-ext (https://extensionworkshop.com/documentation/develop/web-ext-command-reference/),
// used by the npm scripts and by the release workflow.
module.exports = {
  // Files that are not part of the extension. Dotfiles (.env, .github, ...) and
  // node_modules are left out by web-ext anyway.
  ignoreFiles: [
    'README*.md',
    'CHANGELOG.md',
    'package.json',
    'package-lock.json',
    'web-ext-config.cjs',
    'web-ext-artifacts',
    'Resources/Previews',
    'dist',
  ],
  build: {
    filename: 'video-resume-{version}.zip',
    overwriteDest: true,
  },
  run: {
    startUrl: ['https://www.youtube.com/'],
  },
  sign: {
    channel: 'unlisted',
    approvalTimeout: 1800000,
  },
};
