# Changelog

## 1.0.1 (pending release)

### Fixed

- Reattach a custom element's board when it reconnects, retaining working property updates.
- Stop animation work for cells removed when rows or columns shrink or text is cleared.
- Avoid scheduling an animation frame when settled text has not changed.
- Settle active flips and cancel pending animation when a text update requests reduced motion.
- Remove pending audio-unlock listeners on mute or teardown, and close an unlocked audio context on teardown.
- Wait for custom-element registration before setting properties in the departure example and HTML quick start.

### Added

- Nine Chromium regression checks covering layout, changed text, reconnects, animation cleanup, reduced motion, plain-class/style fallbacks, audio cleanup, module loading and demo controls.
- Production-build CI and a static GitHub Pages workflow that deploys only after its build and regression checks pass.
- An interactive sample-data demo with optional sound and auto cycling, plus theme and layout controls.

### Documentation

- Distinguish automated Chromium checks from framework, extension and mobile WebView integration examples.
- Explain the application-specific flight-board use case and source installation's versioning limits.

The package version and these prepared notes do not imply that a Git tag or GitHub release has been published. See the repository's releases for published versions.
