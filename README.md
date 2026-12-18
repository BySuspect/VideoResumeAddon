<div align="center">

<img src="Resources/icons/icon.svg" alt="Video Resume icon" width="96" height="96">

# Video Resume

**Pick up every video right where you left off.**

A Firefox extension that remembers how far you watched and resumes from there next time.

[![Release](https://img.shields.io/github/v/release/BySuspect/VideoResumeAddon?label=release)](../../releases/latest)
[![Firefox 128+](https://img.shields.io/badge/Firefox-128%2B-FF7139?logo=firefoxbrowser&logoColor=white)](#installation)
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
    <td><img src="Resources/Previews/p1.png" alt="Popup with saved videos grouped by site" width="360"></td>
    <td><img src="Resources/Previews/p2.png" alt="Settings page of the popup" width="360"></td>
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
  - A progress bar for each video; click to reopen it, × to remove it.
  - Video count and storage used at the bottom left.
  - A **Clear** menu at the bottom right: clear everything, or only one site's videos
    (click twice to confirm).
  - A switch to turn tracking on or off.
- Settings (the ⚙ button in the popup):
  - **Videos to keep per site**: default 5, `-1` = unlimited. When a site goes over the limit,
    its least recently watched video is removed to make room for the new one.
  - **Keep videos for (days)**: default 7, `-1` = forever. Videos not watched for that long are removed.
  - **Language**: defaults to the browser language; English and Turkish for now.
- All data stays on your computer (`browser.storage.local`). Nothing is sent anywhere.

## Installation

### From a release

Download the `.xpi` file of the latest version from the [Releases](../../releases) page.

Release files are **signed by Mozilla** (as an unlisted add-on), so regular Firefox installs
them permanently: open the `.xpi` in Firefox, or drag it onto a Firefox window, and confirm.
Firefox keeps the extension after a restart.

### From source

1. Clone or download this repository.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on…** and pick the `manifest.json` file.

An add-on loaded this way is removed when Firefox closes. For a permanent install, use a
release file or [sign your own build](#development).

Requires Firefox 128 or newer.

## Development

Needs [Node.js](https://nodejs.org/) 20.6 or newer and Firefox.

```bash
npm install        # installs web-ext
npm start          # opens Firefox with the extension and reloads it when files change
npm run lint       # checks the extension for problems
npm run build      # unsigned package in web-ext-artifacts/
npm run sign       # package signed by Mozilla, installs permanently
```

`npm start` uses a fresh, temporary Firefox profile, so your own profile is not touched.

`npm run sign` needs an [addons.mozilla.org API key](https://addons.mozilla.org/developers/addon/api/key/).
Copy `.env.example` to `.env` and fill in `WEB_EXT_API_KEY` (the "JWT issuer") and
`WEB_EXT_API_SECRET` (the "JWT secret"). `.env` is ignored by git and is never committed.
The signed `.xpi` is saved in `web-ext-artifacts/`. Mozilla signs each version only once, so
raise `version` in `manifest.json` before signing again.

## Project layout

```
manifest.json
src/
  background.js           removes expired entries and entries over the limit
  shared/settings.js      settings, defaults, limit enforcement, storage usage
  shared/sites.js         display names of supported sites
  i18n/
    i18n.js               translation system
    locales/<code>.js     dictionaries (en.js is the fallback)
  content/
    core.js               site-independent tracking and restore logic
    sites/youtube.js      YouTube adapter
popup/                    toolbar popup (history + settings)
_locales/                 Firefox translations of the extension name and description
Resources/
  icons/icon.svg          extension icon
  Previews/               screenshots for this README (not packaged)
package.json              npm scripts for web-ext
web-ext-config.cjs        web-ext settings (packaged files, signing channel)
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

The adapter's key job is `getVideoId()`: it must return a stable id of the video **actually
loaded** in the player (`null` while it is still loading); otherwise one video's position can
be written to another video.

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
   `version` in `manifest.json` has no `v<version>` tag yet, it lints the extension, has it
   signed by Mozilla as an unlisted add-on, and publishes a GitHub release with the signed
   `video-resume-<version>.xpi` and that version's changelog as the release notes.

Signing needs an [addons.mozilla.org API key](https://addons.mozilla.org/developers/addon/api/key/)
stored as two repository secrets (**Settings → Secrets and variables → Actions**):
`AMO_JWT_ISSUER` (the "JWT issuer") and `AMO_JWT_SECRET` (the "JWT secret"). Without them the
release workflow stops with an error and publishes nothing.

To publish a new version, raise `version` in `manifest.json` and push to the main branch.
Mozilla signs each version only once, so every release needs a new version number.
Both workflows can also be started by hand from the **Actions** tab.

## License

[MIT](LICENSE): you can use, copy, change and share this code however you like.
