# Oranges

A DOM UI library with a fixed visual system, typed components and explicit resource ownership. Use individual components or compose complete interfaces without a framework.

39 components, 2,025 icon names, no runtime dependencies.

## Build

Requires Node.js 22.12 or newer for development.

```sh
npm install
npm run build
```

The output contains ES modules, TypeScript declarations and a standalone script. The standalone distribution exposes `UI`. Loading the library does not create an interface.

## Start

```js
import { createRoot, applyTheme, createStack, createButton, createText } from "./dist/index.js";

const root = createRoot(document.body, { isolate: true });
applyTheme(root);

const stack = createStack({ gap: 8, padding: 16 });
const status = createText({ text: "Ready" });

stack.append(createButton({
  label: "Continue",
  onClick: () => status.setProps({ text: "Complete" })
})).append(status);

root.append(stack);
```

Use `root.dispose()` to remove the interface and its managed resources. Existing host content is preserved.

## Examples

Open the hosted examples or download their HTML source and open it in a browser with network access. The examples load the library from its hosted standalone URL; no local build or server is required.

| Example | Description |
| --- | --- |
| [Basic](examples/basic.html) | Standalone loading and state updates |
| [Workspace](examples/workspace.html) | Responsive project cards, settings and dialogs |
| [Components](examples/components.html) | Controls, fields, feedback and overlays |

The examples use the compiled library, not a separate mock implementation. The deployment also generates self-contained offline copies at `offline/` for use without network access. See [Hosted distribution](docs/hosting.md).

## Reference

| Area | Documentation |
| --- | --- |
| Core | [Elements and roots](docs/core.md) |
| Appearance | [Fixed design system](docs/theme.md) |
| Layout | [Containers and sizing](docs/layout.md) |
| Components | [Component inventory and API](docs/components.md) |
| Composition | [Ownership and composition](docs/composition.md) |
| Interaction | [Input and focus](docs/interaction.md), [Overlays](docs/overlay.md) |
| Motion | [Transitions](docs/motion.md) |
| Integration | [Distribution and mounting](docs/integration.md), [Runtime requirements](docs/runtime.md) |
| Development | [Builds and validation](docs/development.md) |

## Release status

The initial internal build is `0.1.0-alpha.1`. Package publication remains disabled. The package identifier is provisional. The API may change before a stable release. Current automated coverage spans Chromium, Firefox and WebKit; physical-device and assistive-technology validation is not complete.

Lucide icon assets are bundled with their upstream license.
