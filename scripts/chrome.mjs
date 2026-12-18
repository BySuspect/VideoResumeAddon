// Builds the Chrome version of the extension into dist/chrome.
//
// The source is written for Firefox; Chrome needs a few manifest changes:
// - the background runs as one service worker (src/service-worker.js) instead of scripts,
// - page-bridge.js runs in the page ("MAIN" world) so content scripts can reach the
//   YouTube player API (Firefox uses wrappedJSObject instead),
// - PNG icons, because Chrome does not accept SVG icons,
// - no Firefox-only keys.
//
// Usage:
//   node scripts/chrome.mjs          build dist/chrome
//   node scripts/chrome.mjs --run    build, open Chromium with it and rebuild on changes
import { cpSync, mkdirSync, readFileSync, rmSync, watch, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'chrome');

const COPY = ['_locales', 'popup', 'src', 'LICENSE'];
const ICON_SIZES = [16, 32, 48, 128];
const FIREFOX_ONLY_KEYS = ['browser_specific_settings', 'developer'];

function chromeManifest() {
  const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
  for (const key of FIREFOX_ONLY_KEYS) delete manifest[key];

  manifest.minimum_chrome_version = '111';
  manifest.background = { service_worker: 'src/service-worker.js' };

  const icons = Object.fromEntries(ICON_SIZES.map((size) => [size, `resources/icons/icon-${size}.png`]));
  manifest.icons = icons;
  manifest.action = { ...manifest.action, default_icon: icons };

  const bridges = manifest.content_scripts.map((entry) => ({
    matches: entry.matches,
    js: ['src/content/page-bridge.js'],
    run_at: 'document_start',
    world: 'MAIN',
  }));
  manifest.content_scripts = [...bridges, ...manifest.content_scripts];
  return manifest;
}

function build() {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'resources', 'icons'), { recursive: true });
  for (const item of COPY) cpSync(join(root, item), join(out, item), { recursive: true });
  // The PNGs are the extension icons; the popup shows the SVG.
  for (const icon of ['resources/icons/icon.svg', ...ICON_SIZES.map((size) => `resources/icons/icon-${size}.png`)]) {
    cpSync(join(root, icon), join(out, icon));
  }
  writeFileSync(join(out, 'manifest.json'), JSON.stringify(chromeManifest(), null, 2) + '\n');
  console.log(`Chrome build ready: ${out}`);
}

function run() {
  let timer;
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        build();
      } catch (err) {
        console.error(err.message);
      }
    }, 200);
  };
  for (const item of ['manifest.json', ...COPY, 'resources/icons']) {
    watch(join(root, item), { recursive: true }, rebuild);
  }

  const webExt = spawn(
    process.execPath,
    [
      join(root, 'node_modules', 'web-ext', 'bin', 'web-ext.js'),
      'run',
      '--no-config-discovery',
      '--target', 'chromium',
      '--source-dir', out,
      '--start-url', 'https://www.youtube.com/',
    ],
    { stdio: 'inherit' },
  );
  webExt.on('exit', (code) => process.exit(code ?? 0));
}

build();
if (process.argv.includes('--run')) run();
