/* English — the fallback language: every key must exist here. */
(() => {
  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  (NS.locales = NS.locales || {}).en = {
    _name: 'English',

    // Content script (video page)
    toastResumed: 'Resuming where you left off: {time}',
    toastRestart: 'Start over',

    // Popup — list
    appName: 'Video Resume',
    toggleTracking: 'Turn tracking on / off',
    openSettings: 'Settings',
    openInfo: 'About',
    emptyList: 'No saved videos yet.',
    emptyHint: 'Start watching a video and your place will show up here.',
    removeEntry: 'Remove',
    clearMenu: 'Clear',
    clearAll: 'Clear all',
    clearSite: 'Clear {site}',
    clearConfirm: 'Sure? Click again',
    videoCount_one: '{count} video',
    videoCount_other: '{count} videos',

    // Popup — settings
    back: 'Back',
    settingsTitle: 'Settings',
    maxVideosLabel: 'Videos to keep per site',
    maxVideosHint: 'When a site goes over the limit, its least recently watched video is removed. -1 = unlimited.',
    retentionLabel: 'Keep videos for (days)',
    retentionHint: 'Videos not watched for this many days are removed. -1 = forever.',
    sectionHistory: 'History',
    sectionAppearance: 'Appearance',
    themeLabel: 'Theme',
    theme_auto: 'System',
    theme_light: 'Light',
    theme_dark: 'Dark',
    theme_cyberpunk: 'Cyberpunk',
    languageLabel: 'Language',
    languageAuto: 'Browser language ({name})',
    invalidNumber: 'Enter -1 or a whole number of 1 or more.',
    saved: 'Saved',
    storageUsed: 'Storage used: {size}',

    // Popup — about
    infoTitle: 'About',
    infoVersion: 'Version {version}',
    infoDescription:
      'Remembers where you stopped watching a video and picks up from there the next time you open it.',
    sourceCode: 'Source code',
    sourceCodeHint: 'View the project on GitHub',
    reportIssue: 'Report an issue',
    reportIssueHint: 'Found a bug or have an idea? Let us know.',
    developer: 'Developer',
    license: 'License',
    privacy: 'Privacy',
    privacyText: 'Your history stays on this device',
  };
})();
