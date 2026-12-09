# iOS (WKWebView / SwiftUI) example

1. Build the library (`npm run build`) and add `dist/split-flap.global.js` to your Xcode target.
2. Add `SplitFlapView.swift` and use `SplitFlapView(lines: [...])`.

Notes
- This is an integration example, not a tested iOS support matrix. Validate Shadow DOM, CSS transforms and `color-mix()` on the OS versions you support.
- iOS only starts sound after a user tap; the library unlocks audio on the first touch.
- Update text from Swift by setting `window.board.lines = [...]` via `evaluateJavaScript`.
- Android hosts can start with the IIFE build; test the target WebView’s loading, updates, media policy and cleanup.
- The repository’s automated browser suite runs in Chromium, not on iOS or Android devices.
