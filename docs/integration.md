# Integration

The library is independent of application frameworks, host environments and loading mechanisms. It requires the DOM, JavaScript and CSS capabilities used by the selected components. No environment-specific adapter or runtime package is required.

## Distribution

Build using Node.js 22.12 or newer:

```sh
npm install
npm run build
```

The distribution contains ES modules, TypeScript declarations and a self-contained standalone script. Node.js is a development requirement, not a runtime dependency.

### ES modules

```js
import { createRoot, applyTheme, createPanel, createInput } from "./dist/index.js";

const root = createRoot(document.body, { isolate: true });
applyTheme(root);

const panel = createPanel({ title: "Settings" });
panel.content.append(createInput({ label: "Project name" }));
root.append(panel);
```

The module path is illustrative. Resolve it using the available module loading mechanism. Package exports support the root and public subpaths. When serving compiled files directly, retain the shared chunks and use the appropriate JavaScript MIME type.

### Standalone distribution

Load `dist/browser.js` using the host's supported script loading mechanism. It exposes the provisional `UI` namespace.

```js
const root = UI.createRoot(document.body, { isolate: true });
UI.applyTheme(root);
root.append(UI.createButton({ label: "Ready" }));
```

The standalone build includes all components and icon assets. Choose one library instance for each managed composition; handles from separately loaded copies cannot be mixed.

## Mounting and lifecycle

Initialize after the target exists. A root can mount into an existing element or shadow root without replacing unrelated content. Isolation is optional. Apply the fixed theme to the root when its typography and foreground inheritance are needed.

Retain the returned root handle. Call `root.dispose()` to release its managed elements, listeners, styles and owned resources. Disposal leaves the original mount target intact. Loading the library alone does not mount an interface. Multiple roots can coexist in a document and can be created after earlier roots are disposed. Each root owns its own managed elements and resources. Identical component styles are reference-counted within each style scope. Keep separate handles for independent roots, and use managed append to transfer elements between roots within the same document.

## Native DOM and custom components

Use `adoptElement` when transferring an existing HTML element to the managed lifecycle. Existing content and native state are preserved. Adoption itself does not move the element. Managed append establishes its parent ownership and disposal removes it.

Custom components use the same public contract as built-in components. Combine `createElement` or `adoptElement` with `createComponent`, compose existing controls, and use the fixed tokens and layout primitives. No adapter, subclass hierarchy or separate component lifecycle is required.

```ts
function createCounter() {
  const surface = createSurface();
  const label = createText({ text: "0" });
  const button = createButton({
    label: "Increment",
    onClick: () => counter.setProps({ value: counter.props.value + 1 })
  });
  const layout = createStack({ direction: "horizontal", gap: 8, align: "center" });
  layout.append(label).append(button);
  surface.append(layout);

  const container = createStack();
  container.append(surface);
  const counter = createComponent(container, { value: 0 }, (_, props) => {
    label.setProps({ text: String(props.value) });
  });
  return counter;
}

root.append(createCounter());
```

Register external cleanup work through addCleanup. Custom components do not define a second theme system; use existing components and fixed design tokens. Native content is not automatically restyled. See [Core](core.md) for adoption constraints.

## Compatibility

Compatibility is determined by available runtime capabilities, not by the name of the host application. The current distribution targets ES2022 and modern DOM and CSS implementations. Components that use native dialogs, popovers, pointer capture or browser animations require the corresponding APIs. A DOM-free runtime cannot render interfaces without a suitable DOM implementation.

Script loading and style application remain subject to the host's security policies and permissions. Shadow DOM isolation is not a security boundary. The library does not override those policies. The fixed typography uses DM Sans when available, with a system fallback.

See [Runtime requirements](runtime.md) for the capability contract and security constraints, and [Core](core.md), [Composition](composition.md) and individual component documentation for ownership and lifecycle.

The [Hosted distribution](hosting.md) is available over HTTPS. It documents the verified script and ES module URLs, version selection, caching and independent examples. A local build is not required when consuming these assets.
