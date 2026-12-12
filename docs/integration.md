# HTML integration

The library is framework-independent. Build the distribution with Node.js 22.12 or newer:

```sh
npm install
npm run build
```

Serve the HTML document and compiled distribution through an HTTP server. The examples assume the dist directory is served relative to the HTML document. Generated builds are not committed.

## Standalone script

```html
<div id="app"></div>
<script src="./dist/browser.js"></script>
<script>
  const root = UI.createRoot(document.getElementById("app"), { isolate: true });
  UI.applyTheme(root);

  const panel = UI.createPanel({ title: "Settings" });
  panel.content.append(UI.createInput({ label: "Project name" }));
  root.append(panel);
</script>
```

The standalone build exposes the provisional UI global. It includes all components and icon assets and does not require a module loader or runtime dependencies. Mount after the target exists.

## ES modules

```html
<div id="app"></div>
<script type="module">
  import { createRoot, applyTheme, createPanel, createInput } from "./dist/index.js";

  const root = createRoot(document.getElementById("app"), { isolate: true });
  applyTheme(root);

  const panel = createPanel({ title: "Settings" });
  panel.content.append(createInput({ label: "Project name" }));
  root.append(panel);
</script>
```

Serve the complete dist directory for ES modules, including its shared chunks. Serve JavaScript files with a JavaScript MIME type. Loading ES modules directly through a file URL is not a supported deployment assumption. The package's bare module specifiers require a bundler or an import map in browsers.

Choose one distribution format per composed interface. Handles from separate copies of the library cannot be mixed. Use root.dispose to remove the managed interface and its owned resources without removing the existing mount target or unrelated page content.

Shadow DOM isolation is optional and not a security boundary. The fixed theme applies typography but does not automatically download DM Sans or impose a background. Native modal and popover support remains required for relevant overlays.

## Verification

The HTML regression tests serve actual compiled assets from a local HTTP server. They cover classic script and ES module loading, shared module identity, component composition, native field interaction, state updates and disposal while preserving existing document content.

## Browser console

On a page you own or are authorized to modify, the standalone distribution can be loaded after the document is ready. For example, serve the built assets alongside a local development page and enter the following in Chromium DevTools:

```js
await new Promise((resolve, reject) => {
  const script = document.createElement("script");
  script.src = "/dist/browser.js";
  script.onload = () => {
    script.remove();
    resolve();
  };
  script.onerror = () => {
    script.remove();
    reject(new Error("Library loading failed"));
  };
  document.head.append(script);
});

const root = UI.createRoot(document.body, { isolate: true });
UI.applyTheme(root);
root.append(UI.createButton({ label: "Ready" }));
```

Keep the returned root handle. Call `root.dispose()` to remove the interface. The loaded UI namespace remains available for creating another root. Do not reload the standalone script while existing handles are in use. Use a trusted build and do not paste unfamiliar code into a developer console.

The asset URL in this example refers to the current page's own origin. The page must allow the script and styles under its security policy; the library does not bypass browser restrictions. The console regression exercises Chromium's DevTools Runtime evaluation interface on a controlled HTTP-served host without a preloaded library. Tampermonkey and additional browser security and compatibility verification remain separate steps.
