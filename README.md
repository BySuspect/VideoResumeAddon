<div align="center">

<img src="resources/icons/icon.svg" alt="Video Resume icon" width="96" height="96">

# Video Resume

**Pick up every video right where you left off.**

A Firefox and Chrome extension that remembers how far you watched and resumes from there next time.

[![Release](https://img.shields.io/github/v/release/BySuspect/VideoResumeAddon?label=release)](../../releases/latest)
[![Firefox 140+](https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white)](#firefox)
[![Chrome 111+](https://img.shields.io/badge/Chrome-111%2B-4285F4?logo=googlechrome&logoColor=white)](#chrome)
[![Firefox Add-ons](https://img.shields.io/amo/v/video-resume-ext?label=Firefox%20Add-ons&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/video-resume-ext/)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/mnafiaolfjpmcdnjcecmphdmigbiiile?label=Chrome%20Web%20Store&logo=chromewebstore&logoColor=white)](https://chromewebstore.google.com/detail/video-resume/mnafiaolfjpmcdnjcecmphdmigbiiile)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**English** | [Türkçe](README.tr.md)

</div>

> [!NOTE]
> This project was built with AI: the code and documentation were written with
> [Claude Code](https://claude.com/claude-code) (Anthropic), guided and reviewed by a human.

## Preview

<table>
  <tr>
    <th>Watch history</th>
    <th>Settings</th>
  </tr>
  <tr>
    <td><img src="resources/previews/p1.png" alt="Popup with saved videos grouped by site" width="360"></td>
    <td><img src="resources/previews/p2.png" alt="Settings page of the popup" width="360"></td>
  </tr>
</table>

Close the tab, come back to the same video later, and it continues from the same second.
**YouTube** is supported for now; the code is built so that more sites can be added.

## Features

- Saves the playback position about every 3 seconds, and also on pause, seek, when the tab is
  hidden and when it is closed.
- When the video is opened again, it seeks to the saved position and shows a notice with a
  **Start over** button.
- Handles YouTube's single-page navigation (the video changes without a page reload).
- Ads, live streams and Shorts are not tracked.
- If the URL has a start time such as `?t=`, it is left alone.
- The first 5 seconds are not saved. Within 20 seconds (or 97%) of the end, the video counts as
  watched and its entry is removed.
- Toolbar popup:
  - Saved videos grouped by site, each group titled with the site name and its video count.
  - Each video as a card with its thumbnail, saved time, progress and when you last watched
    it; click to reopen it, × to remove it.
  - Video count and storage used at the bottom left.
  - A **Clear** menu at the bottom right: clear everything, or only one site's videos
    (click twice to confirm).
  - A switch to turn tracking on or off.
- Settings (the ⚙ button in the popup):
  - **Videos to keep per site**: default 5, `-1` = unlimited. When a site goes over the limit,
    its least recently watched video is removed to make room for the new one.
  - **Keep videos for (days)**: default 7, `-1` = forever. Videos not watched for that long are removed.
  - **Theme**: System (follows the light/dark setting), Light, Dark or Cyberpunk.
  - **Language**: defaults to the browser language; English and Turkish for now.
- About page (the ? button in the popup): version, a link to the source code and a link to
  report an issue.
- Your history stays on your computer (`browser.storage.local`) and is never sent anywhere.
  The popup only loads video thumbnails from the site itself (e.g. YouTube's image server).

## Installation

### Firefox

**[Install from Firefox Add-ons](https://addons.mozilla.org/firefox/addon/video-resume-ext/)**: one click, and it updates itself.

To install it by hand instead:

1. Download `video-resume-firefox-<version>.xpi` from the latest [release](../../releases/latest).
2. Open it in Firefox (or drag it onto a Firefox window) and confirm.

The file is **signed by Mozilla**, so regular Firefox keeps it installed after a restart. Requires Firefox 140 or newer.

### Chrome

Works in Chrome and other Chromium browsers (Edge, Brave, Opera, Vivaldi), version 111 or newer.

**[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/video-resume/mnafiaolfjpmcdnjcecmphdmigbiiile)**: one click, and it updates itself.

To install it by hand instead:

1. Download `video-resume-chrome-<version>.zip` from the latest
   [release](../../releases/latest) and unzip it to a folder you will keep.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the unzipped folder.

The extension stays installed after a restart. Don't delete the folder: Chrome loads the
extension from there. To update, unzip the new version over the same folder and click the
reload button of the extension in `chrome://extensions`.

### From source

1. Clone or download this repository.
2. Firefox: open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and
   pick `manifest.json` (removed when Firefox closes).
3. Chrome: run `npm install` and `npm run build:chrome`, then load the `dist/chrome` folder
   with **Load unpacked** as above.

## Development

Needs [Node.js](https://nodejs.org/) 20.6 or newer, and Firefox and/or Chrome (or Chromium).

```bash
npm install             # installs web-ext
npm start               # opens Firefox with the extension, reloads it when files change
npm run start:chrome    # same in Chrome/Chromium
npm run lint            # checks the extension for problems
npm run build           # Firefox and Chrome packages in web-ext-artifacts/
npm run build:firefox   # only the Firefox package (unsigned)
npm run build:chrome    # only the Chrome package (also leaves the unpacked build in dist/chrome)
npm run publish:firefox # submits the Firefox version to addons.mozilla.org
npm run publish:chrome  # uploads the Chrome build to the Chrome Web Store and submits it
```

`npm start` and `npm run start:chrome` use a fresh, temporary browser profile, so your own
profile is not touched.

The source is written for Firefox, and `manifest.json` is the Firefox manifest.
`scripts/chrome.mjs` builds the Chrome version from it: the background runs as a service
worker (`src/service-worker.js`), PNG icons replace the SVG, and `src/content/page-bridge.js`
runs in the page so content scripts can call the YouTube player API (Firefox allows that
directly through `wrappedJSObject`). The PNG icons are made from `icon.svg`; after changing the
icon, regenerate them, for example with
`for n in 16 32 48 128; do rsvg-convert -w $n -h $n resources/icons/icon.svg -o resources/icons/icon-$n.png; done`.

`npm run publish:firefox` needs an [addons.mozilla.org API key](https://addons.mozilla.org/developers/addon/api/key/).
Copy `.env.example` to `.env` and fill in `WEB_EXT_API_KEY` (the "JWT issuer") and
`WEB_EXT_API_SECRET` (the "JWT secret"). `.env` is ignored by git and is never committed.
It waits up to 15 minutes for the approval and then saves the signed `.xpi` in
`web-ext-artifacts/`; run it again later if the review takes longer. Mozilla accepts each
version only once, so raise `version` in `manifest.json` for every submission.

`npm run publish:chrome` reads the Chrome Web Store keys from the same `.env` file
(`EXTENSION_ID`, `PUBLISHER_ID`, `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`; see
`.env.example`). The new version goes live after the store's review.

## Project layout

```
manifest.json             Firefox manifest (the Chrome one is generated from it)
src/
  background.js           removes expired entries and entries over the limit
  service-worker.js       Chrome background entry point (loads background.js)
  shared/browser.js       makes `browser.*` work in Chrome too
  shared/settings.js      settings, defaults, limit enforcement, storage usage
  shared/sites.js         display names of supported sites
  i18n/
    i18n.js               translation system
    locales/<code>.js     dictionaries (en.js is the fallback)
  shared/themes.js        list of popup themes
  content/
    core.js               site-independent tracking and restore logic
    page.js               calls page objects such as the YouTube player API
    page-bridge.js        page-side half of page.js (Chrome only)
    sites/youtube.js      YouTube adapter
popup/                    toolbar popup (history, settings, about)
  themes.css              theme colors
_locales/                 translations of the extension name and description
resources/
  icons/icon.svg          extension icon (Firefox)
  icons/icon-<size>.png   PNG copies of the icon (Chrome)
  previews/               screenshots for this README (not packaged)
  store/<lang>/           store texts, screenshots and promo tiles (not packaged)
scripts/chrome.mjs        builds the Chrome version into dist/chrome
scripts/amo.mjs           publishes the Firefox version on addons.mozilla.org
package.json              npm scripts
web-ext-config.mjs        web-ext settings for Firefox (packaged files, signing channel)
.github/
  workflows/              changelog and release automation
  scripts/changelog.py    builds CHANGELOG.md from the git history
```

## Adding a site

1. Create `src/content/sites/<site>.js` with an adapter object (the interface is documented at
   the top of `core.js`) and finish with `new globalThis.VideoResume.ResumeTracker(adapter).start()`.
2. In `manifest.json`, add a new `content_scripts` entry with the site's `matches` patterns. Its
   `js` list is the same as the YouTube entry's, except the last file is `src/content/sites/<site>.js`.
3. Add the site's display name to `src/shared/sites.js` so the popup can title its group.

The Chrome manifest picks up new `content_scripts` entries automatically. If the adapter needs
the page's own JavaScript objects (like the YouTube player), call them through
`VideoResume.page.call(element, method, ...args)`, which works in both browsers.

The adapter's key job is `getVideoId()`: it must return a stable id of the video **actually
loaded** in the player (`null` while it is still loading); otherwise one video's position can
be written to another video.

## Adding a theme

1. In `popup/themes.css`, copy a theme block, change its selector to `[data-theme="<id>"]` and
   set the colors. Every block sets the same variables; `--font-display`,
   `--display-transform` and `--display-spacing` style the titles, `--glow` adds a neon glow.
2. Add the id to the `THEMES` list in `src/shared/themes.js`.
3. Add a `theme_<id>` name to the locale files (English is used when one is missing).

The theme then shows up in the settings with a small preview drawn in its own colors.

## Adding a language

1. Copy `src/i18n/locales/en.js` to `src/i18n/locales/<code>.js` (e.g. `de.js`), change
   `.en = {` near the top to `.<code> = {`, set `_name` to the language's own name
   (e.g. `Deutsch`) and translate the strings. Missing keys fall back to English.
2. Add the file in two places, **before** `src/i18n/i18n.js`:
   - `manifest.json` > `content_scripts` > `js`
   - the `<script>` tags in `popup/popup.html`
3. (Optional) Add `_locales/<code>/messages.json` for the extension name and description.

The new language shows up in the language list in the settings, and is picked automatically
when it is the browser's language.

## Changelog and releases

Both are automated with GitHub Actions:

1. **Changelog** (`.github/workflows/changelog.yml`): on every push to the main branch it
   rebuilds [CHANGELOG.md](CHANGELOG.md) from the git history and commits it if it changed.
   Commits are grouped by the first word of their message: `Add…` → Added, `Fix…` → Fixed,
   `Remove…` → Removed, anything else → Changed. Merge commits are skipped.
2. **Release** (`.github/workflows/release.yml`): runs after the changelog workflow. If the
   `version` in `manifest.json` has no `v<version>` tag yet, it lints the extension, publishes
   the Firefox version on addons.mozilla.org (`scripts/amo.mjs`), builds the Chrome package, and
   publishes a GitHub release with `video-resume-firefox-<version>.xpi`,
   `video-resume-chrome-<version>.zip` and that version's changelog as the release notes.
   Then it uploads the Chrome package to the Chrome Web Store and submits it for review.
   If Mozilla has not approved the version within 15 minutes, the release is published without
   the `.xpi`; the next run adds it once it is approved.

Firefox publishing needs an [addons.mozilla.org API key](https://addons.mozilla.org/developers/addon/api/key/)
stored as two repository secrets (**Settings → Secrets and variables → Actions**):
`AMO_JWT_ISSUER` (the "JWT issuer") and `AMO_JWT_SECRET` (the "JWT secret"). Without them the
release workflow stops with an error and publishes nothing. The first public version has to be
uploaded by hand in the [Developer Hub](https://addons.mozilla.org/developers/), where the
listing details are filled in (texts in `resources/store/<lang>/listing.md`).

Publishing to the Chrome Web Store needs five more secrets: `CWS_EXTENSION_ID`,
`CWS_PUBLISHER_ID`, `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET` and `CWS_REFRESH_TOKEN` (the
[guide](https://github.com/fregante/chrome-webstore-upload-keys) explains how to create the
Google OAuth keys). Without them the store step is skipped; the GitHub release is still
published. The very first version has to be uploaded by hand in the
[developer dashboard](https://chrome.google.com/webstore/devconsole), which creates the
store item and its extension id.

To publish a new version, raise `version` in `manifest.json` and push to the main branch.
Mozilla accepts each version only once, so every release needs a new version number.
Both workflows can also be started by hand from the **Actions** tab.

## License

[MIT](LICENSE): you can use, copy, change and share this code however you like.
