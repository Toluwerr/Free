# Core

`createElement(tag, properties?, ownerDocument?)` creates a detached HTML element and returns its managed handle. The optional document supports independent DOM contexts. Importing the module has no DOM side effects.

```ts
import { createElement } from "./src/index.js";

const container = createElement("section");
const button = createElement("button", { text: "Save", attributes: { type: "button" } });

container.append(button);
document.body.append(container.element);

button.on("click", () => button.update({ text: "Saved" }));
container.dispose();
```

## Contracts

- `element` exposes the native DOM element. Native form properties and APIs remain accessible.
- `update` applies partial changes. Omitted values remain unchanged. Attribute values of null or false remove the attribute; true sets a presence attribute. Use strings for ARIA boolean values. Styles use CSS property names and null removes an override.
- Managed text occupies its own text node and does not replace composed children. Null removes that node.
- `append` transfers ownership from the previous managed parent. Cycles and disposed handles are rejected. Compose handles from the same library instance; native DOM operations are not ownership operations.
- `detach` removes the element and releases parent ownership without disposing it.
- `on` registers a typed DOM listener and returns an idempotent removal function.
- `addCleanup` registers a resource cleanup and returns an idempotent release function.
- `dispose` disposes owned children and releases resources in reverse registration order, removes the element and reports cleanup failures together. Repeated calls are harmless. Other operations on a disposed handle are rejected.

Mounting contexts, style isolation, reactive state, component contracts and visual behavior are outside step 1.3.
