# Browser-extension integration example

1. `cp ../../dist/split-flap.global.js .`
2. Chrome: open `chrome://extensions`, enable Developer mode, **Load unpacked**, choose this folder.
3. Visit https://example.com — a board appears bottom-right.

Notes
- If the target content-script world has no usable `customElements` registry, use `SplitFlapLib.createSplitFlap()`.
- Styles prefer `adoptedStyleSheets` and fall back to `<style>`; verify the target extension’s CSP and browser behavior.
- The example has no inline scripts or `eval`. Review the manifest and CSP for the browser you ship to.
- In a popup/options page with custom elements available, you can use `<split-flap>`.
- CI simulates the missing-registry path in Chromium. It does not install this extension or verify Chrome, Edge and Firefox as a platform matrix.
