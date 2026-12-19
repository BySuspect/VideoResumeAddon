# Store listing (English)

## Name

Video Resume

## Summary

Remembers where you stopped watching a YouTube video and resumes from the same second when you open it again. Your history stays on your computer.

## Description

Close the tab, come back to the same video later, and it continues from where you left off.

Video Resume saves your position while you watch on YouTube. When you open the video again, it jumps to that position and shows a small notice with a "Start over" button.

Features

- Saves your position automatically, also when you pause, seek or close the tab
- Ads, live streams and Shorts are not tracked
- Links with a start time (such as ?t=90) are left alone
- Finished videos are removed from the list
- Popup with your saved videos, their progress and when you last watched them
- Choose how many videos to keep and for how many days
- Light, dark and cyberpunk themes
- English and Turkish

Privacy

Your history is stored only in your browser and is never sent anywhere. There are no accounts, ads or analytics. The popup loads video thumbnails from YouTube's image server.

Open source (MIT): https://github.com/BySuspect/VideoResumeAddon

Video Resume is not affiliated with YouTube or Google.

## Other fields

- License: MIT License
- Support site: https://github.com/BySuspect/VideoResumeAddon/issues
- Homepage: https://github.com/BySuspect/VideoResumeAddon
- Tags: youtube, video

## Notes to reviewers (addons.mozilla.org)

The package contains the original source files: no build step, minified code or third-party libraries.
To test: play any regular YouTube video for more than 10 seconds, close the tab and open the same video again. It resumes from the saved position and shows a notice. No account is needed.
wrappedJSObject is used only to call YouTube's own player methods (reading the current video and time, and seeking).
