# split-flap

A modern [split-flap (Solari) display](https://en.wikipedia.org/wiki/Split-flap_display) in about 9 KB, with no dependencies. Use it as a `<split-flap>` web component, or as a plain JavaScript class when custom elements aren't available.

Build departure boards, timetables, status displays and other interfaces that update a few characters at a time. Try the [interactive sample-data demo](https://flyptkarsh.github.io/split-flap/), or [run it locally](#develop), then choose the custom element or plain-class API.

The regression suite runs in Chromium. Framework, extension and mobile WebView examples are integration starting points, not a verified compatibility matrix; test the browser and host application you ship to.

A related real-world interface is [Seats Frog’s flights overhead board](https://www.seatsfrog.com/flights-overhead), which uses an application-specific split-flap renderer. This repository’s demo uses sample departures and makes no live flight-data requests.

![Black split-flap departures board changing destinations](docs/demo-black.gif)

![White split-flap departures board changing destinations](docs/demo-white.gif)

## Contents

[Quick start](#quick-start) · [Options](#options) · [Themes](#themes) · [Size](#size) · [Rows and columns](#rows-and-columns) · [Sound](#sound) · [Frameworks](#frameworks) · [Browser extensions](#browser-extensions) · [iOS and WebViews](#ios-and-webviews) · [API](#api) · [Develop](#develop)

## Quick start

The browser and npm examples below pin [release v1.0.1](https://github.com/flyptkarsh/split-flap/releases/tag/v1.0.1). For upgrades, choose another reviewed release tag or Git commit instead of following the default branch. For a local bundle, download the [reviewed distribution ZIP](https://github.com/flyptkarsh/split-flap/releases/download/v1.0.1/split-flap-v1.0.1-dist.zip) and compare its [published SHA-256 checksum](https://github.com/flyptkarsh/split-flap/releases/download/v1.0.1/SHA256SUMS.txt) before extracting it. The ZIP contains the module build, global build and TypeScript declarations in `split-flap-v1.0.1/dist/`.

### 1. Plain HTML (one tag, no build)

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/flyptkarsh/split-flap@v1.0.1/dist/split-flap.js"></script>

<split-flap
  cols="24"
  lines='["LONDON   BA117  ON TIME", "PARIS    AF008  DELAYED"]'
></split-flap>

<script type="module">
  // Wait for registration before assigning properties on the custom element.
  await customElements.whenDefined("split-flap");
  // Change the text any time. The flaps flip to the new message.
  document.querySelector("split-flap").lines = ["TOKYO    JL044  BOARDING"];
</script>
```

### 2. Install with npm from GitHub

This installs the reviewed GitHub tag. It does not imply that the package has been published to the npm registry.

```bash
npm i github:flyptkarsh/split-flap#v1.0.1
```

```js
import "split-flap";                       // registers <split-flap>
import { createSplitFlap } from "split-flap";

const board = createSplitFlap(document.body, {
  lines: ["HELLO", "WORLD"],
  theme: "white",
  size: 40,
});
board.lines = ["GOODBYE", "WORLD"];
```

### 3. A bundled script (no ES modules, works from `file://` and in web views)

Use the global build from the release ZIP inside your own project, extension or app bundle. The CDN module example above is for regular web pages; keep scripts local where the host requires packaged code.

```html
<div id="mount"></div>
<script src="./dist/split-flap.global.js"></script>
<script>
  const board = SplitFlapLib.createSplitFlap(document.getElementById("mount"), {
    lines: ["HELLO FROM A WEBVIEW"], size: 28,
  });
</script>
```

## Options

Every option is an HTML attribute on `<split-flap>`, a property on the element, and a key in `createSplitFlap(container, options)`. All of them can be changed at any time.

| Option | Attribute | Property | Default | What it does |
| --- | --- | --- | --- | --- |
| Text | `lines='["A","B"]'` | `el.lines = ["A","B"]` | none | Rows of text. Letters are uppercased, and unknown characters become blanks. |
| Columns | `cols="24"` | `el.colCount = 24` | longest line | Characters per row. Shorter text is padded and longer text is cut off. |
| Rows | `rows="6"` | `el.rowCount = 6` | number of lines | Number of rows. Blank rows are added or extras are dropped. |
| Size | `size="40"` | `el.size = 40` | `2rem` | Board size: a number (px) or any CSS length such as `3rem`. |
| Theme | `theme="white"` | `el.theme = "white"` | `black` | `black` or `white` board. |
| Sound | `sound` | `el.sound = true` | off | Mechanical click on each flip. |
| Volume | `volume="0.3"` | `el.volume = 0.3` | `0.15` | Click volume from 0 to 1. |
| Speed | `flap-ms="50"` | `el.flapMs = 50` | `70` | Milliseconds per flip. Lower is faster. |
| Characters | `charset=" ABC123"` | not exposed | space, A–Z, 0–9, `: . - /` | The characters on the flap drum, in order. |

## Themes

Set `theme="black"` (the default) or `theme="white"`.

![Black board](docs/hero.png)

![White board](docs/hero-white.png)

Make your own with CSS variables. The examples below are amber, green phosphor and ocean blue:

```css
split-flap.amber {
  --split-flap-bg:    #2a1b05;  /* flap color */
  --split-flap-fg:    #ffb62e;  /* letter color */
  --split-flap-frame: #120b01;  /* board background */
}
```

![All themes: black, white, amber, green, blue](docs/themes.png)

| CSS variable | Controls |
| --- | --- |
| `--split-flap-bg` | Flap color |
| `--split-flap-fg` | Letter color |
| `--split-flap-frame` | Board background |
| `--split-flap-gap` | Space between cells (default `.08em`) |
| `--split-flap-font` | Font family (default Helvetica Neue) |
| `--split-flap-font-size` | Size (same as the `size` option) |

## Size

`size` scales the whole board, so cells, gaps and the frame stay in proportion.

```html
<split-flap size="16" lines='["SIZE 16"]'></split-flap>
<split-flap size="3rem" lines='["SIZE 3REM"]'></split-flap>
```

![Boards at sizes 16, 28, 48 and 72](docs/sizes.png)

For a responsive board, use a CSS length: `size="clamp(.8rem, 3vw, 2rem)"`.

## Rows and columns

![Effect of cols and rows](docs/layout.png)

- With neither option, the board fits your text.
- `cols` makes the board wider (blank padded flaps) or cuts long text off.
- `rows` adds blank rows, or drops extra lines.
- Setting `lines` on a board that already has text only flips the characters that changed.

## Sound

```html
<split-flap sound volume="0.2" lines='["CLICK CLACK"]'></split-flap>
```

```js
el.sound = false;   // mute
el.volume = 0.5;    // louder
```

The click is generated with the Web Audio API, so there are no audio files to load. Browsers (and iOS in particular) only allow sound after a user gesture. The library unlocks audio on the first tap, click or key press, so a board with `sound` set stays silent until then.

## Frameworks

### React / Next.js

```tsx
"use client";
import { useEffect, useRef } from "react";

export function Board({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLElement & { lines: string[] }>(null);
  useEffect(() => {
    let cancelled = false;
    import("split-flap").then(() => {
      if (!cancelled && ref.current) ref.current.lines = lines;
    });
    return () => { cancelled = true; };
  }, [lines]);
  return <split-flap ref={ref} cols={24} theme="white" size={32} />;
}
```

For TypeScript, declare the tag once:

```ts
declare module "react" {
  namespace JSX { interface IntrinsicElements { "split-flap": any } }
}
```

### Vue 3

```vue
<script setup>
import "split-flap";
import { ref, watch } from "vue";
const el = ref(null);
const props = defineProps({ lines: Array });
watch(() => props.lines, (l) => { if (el.value) el.value.lines = l; }, { immediate: true, flush: "post" });
</script>
<template><split-flap ref="el" cols="24" theme="black" /></template>
```

Tell Vue it's a custom element: `compilerOptions.isCustomElement = (t) => t === "split-flap"`.

### Svelte

```svelte
<script>
  import "split-flap";
  export let lines = [];
  let el;
  $: if (el) el.lines = lines;
</script>
<split-flap bind:this={el} cols="24" theme="white" />
```

### Angular

Add `schemas: [CUSTOM_ELEMENTS_SCHEMA]` to the module, `import "split-flap"` in `main.ts`, then use `<split-flap #b cols="24"></split-flap>` and set `b.lines = [...]`.

## Browser extensions

When an extension’s content-script world has no usable `customElements` registry, use the plain-class API. It does not require custom-element registration:

```js
// content.js — loaded after split-flap.global.js
const box = document.createElement("div");
box.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647";
document.documentElement.append(box);

const board = SplitFlapLib.createSplitFlap(box, {
  lines: ["EXTENSION ACTIVE"], size: 18, theme: "black",
});
```

![Board rendered with customElements disabled, as in a content script](docs/webview-no-custom-elements.png)

- The example avoids inline JavaScript and `eval`; review its manifest and your extension’s CSP requirements.
- The renderer prefers `adoptedStyleSheets` and falls back to a `<style>` element when constructable stylesheets are unavailable. Test your target browser’s CSP behavior.
- A shadow root separates the component’s internal styles from the page.
- Integration example: [`examples/chrome-extension`](examples/chrome-extension) (load it unpacked from `chrome://extensions`).
- Popup and options pages with a working custom-elements registry can use `<split-flap>`. The automated fallback test simulates a missing registry in Chromium; it does not install or certify an extension in Chrome, Edge or Firefox.

## iOS and WebViews

Bundle `dist/split-flap.global.js` in your app and load it with a normal `<script>` (WKWebView blocks ES modules from `file://`). A ready-made SwiftUI wrapper is in [`examples/ios/SplitFlapView.swift`](examples/ios):

```swift
SplitFlapView(lines: ["GATE B22", "BOARDING"], theme: "white", size: 28)
    .frame(height: 140)
```

- The SwiftUI wrapper is an integration example. No iOS-device or Android-WebView matrix is automated here.
- The display uses Shadow DOM, CSS 3D transforms and `color-mix()`. Validate appearance and fallbacks in the OS/WebView versions you support.
- Audio requires a user gesture and the host’s media policy; validate those settings in your application.
- Android hosts can start with the global build, then test loading, updates and teardown on the target WebView.

## API

```ts
class SplitFlap {
  constructor(host: HTMLElement, options?: SplitFlapOptions);
  set(options: SplitFlapOptions): this;       // change several options at once
  lines: string[];  cols: number;  rowCount: number;
  size: string | number | null;  theme: "black" | "white";
  sound: boolean;  volume: number;  flapMs: number;
  destroy(): void;                            // cancel animation/audio work and remove the board
}

function createSplitFlap(container: HTMLElement, options?: SplitFlapOptions): SplitFlap;
```

`<split-flap>` is a thin wrapper over `SplitFlap`. The element has the same properties, plus `colCount` (instead of `cols`).

Behavior notes:
- Each flap cycles through the character set on its way to the target, like the real mechanism. A change from `A` to `Z` flips past every letter between them.
- One shared animation loop drives every flap, so hundreds of cells stay smooth. On a slow frame, flaps skip ahead instead of lagging.
- When an update runs with `prefers-reduced-motion`, the board cancels active flips and jumps to the new text.
- Removing a custom element stops animation and audio work; reconnecting it rebuilds the board. Calling `set()` on a connected plain-class host after `destroy()` mounts its board again.
- The board has `role="img"` and an `aria-label` with the current text.

## Develop

```bash
npm ci
npx playwright install chromium
npm run check      # production build, type declarations and Chromium regression tests
npm run demo       # http://127.0.0.1:4173 (interactive demo and examples)
npm run build:demo # static GitHub Pages artifact in _site/
```

Examples live in [`examples/`](examples): `departures.html`, `themes.html`, `sizes.html`, `layout.html`, `plain.html`, plus the extension and iOS projects.

## Validation and deployment

CI builds both distribution formats and TypeScript declarations, then checks fixed layout, changed text, custom-element reconnects, clearing active cells, reduced-motion updates, the missing-custom-elements/style fallback, and audio cleanup in Chromium. These checks do not establish screen-reader conformance or cross-platform support for the framework and mobile examples.

The Pages workflow rebuilds and tests the same static demo before uploading only `index.html`, `dist/`, `examples/` and `docs/`. Enable **Settings → Pages → GitHub Actions** once; pushes to `main` then deploy through the `github-pages` environment. There is no server, API key, paid hosting service or application-data upload in the demo.

## License

MIT
