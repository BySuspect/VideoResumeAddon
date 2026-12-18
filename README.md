# Video Resume (Firefox)

Tracks the playback position of the video you are watching; when you close the tab and open
the same video again, it resumes where you left off. **YouTube** is supported for now.

## Features

- The position is saved about every 3 seconds, and also on pause, seek, when the tab is hidden and when it is closed.
- When the video is opened again it seeks to the saved position and shows a notice (with a **Start over** button).
- Handles YouTube's single-page navigation (the video changes without a page reload).
- Ads, live streams and Shorts are not tracked.
- If the URL has a start time such as `?t=`, it is left alone.
- The first 5 seconds are not saved; within 20 seconds (or 97%) of the end the video counts as watched and its entry is removed.
- Popup:
  - Saved videos grouped by site, each group titled with the site name and its video count.
  - Progress bar per video, click to reopen, × to remove.
  - Video count and storage used at the bottom left.
  - **Clear** menu at the bottom right: clear everything, or only one site's videos (click twice to confirm).
  - A switch to turn tracking on or off.
- Settings (the ⚙ button in the popup):
  - **Videos to keep per site** — default 5, `-1` = unlimited. When a site goes over the limit,
    its least recently watched video is removed to make room for the new one.
  - **Days to keep videos** — default 7, `-1` = forever. Videos not watched for that long are removed.
  - **Language** — defaults to the browser language; English and Turkish for now.
- All data stays local (`browser.storage.local`).

## Install (development)

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on…**.
3. Pick the `manifest.json` file in this folder.

A temporary add-on is removed when Firefox closes. For a permanent install the extension has to
be signed on [addons.mozilla.org](https://addons.mozilla.org/developers/) (unlisted signing is enough).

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
icons/icon.svg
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
