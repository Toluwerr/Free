# Core

`createElement(tag, properties?, ownerDocument?)` creates a detached HTML element and returns its managed handle. The optional document supports independent DOM contexts. Importing the module has no DOM side effects.

```ts
import { createElement } from "ui-library";

const container = createElement("section");
const button = createElement("button", { text: "Save", attributes: { type: "button" } });

container.append(button);
document.body.append(container.element);

button.on("click", () => button.update({ text: "Saved" }));
container.dispose();
```

## Adopting existing elements

`adoptElement(element)` takes explicit managed ownership of an existing native HTML element, retaining the same DOM node and its existing content. It does not clone, restyle or move the element at creation. Append the returned handle to a managed root or container to transfer it into that composition.

```ts
const existing = document.createElement("button");
existing.textContent = "Existing action";

const action = adoptElement(existing);
root.append(action);
action.on("click", () => action.update({ attributes: { "data-activated": true } }));
```

Disposal removes the adopted element and releases resources registered through its handle. Native listeners and resources registered outside the library remain the caller's responsibility. Adopting is an ownership transfer, not a temporary attachment or a promise to restore the original parent. Do not adopt content still owned by another renderer or library instance.

Active handles cannot be duplicated. Adoption rejects subtrees containing active managed nodes from the same library instance, including accessible open shadow trees. Document body, head and documentElement cannot be adopted. Closed shadow roots are opaque. After disposal, a retained native element may be explicitly adopted again as a new handle; the disposed handle cannot be reused. To keep existing content in place without transferring ownership, mount a separate root instead.

## Contracts

- `element` exposes the native DOM element. Native form properties and APIs remain accessible.
- `update` applies partial changes. Omitted values remain unchanged. Attribute values of null or false remove the attribute; true sets a presence attribute. Use strings for ARIA boolean values. Styles use CSS property names and null removes an override.
- Managed text occupies its own text node and does not replace composed children. Null removes that node.
- `append` transfers ownership from the previous managed parent. Cycles and disposed handles are rejected. Compose handles from the same library instance and owner document. Cross-document managed transfers are rejected before moving the node. Native DOM operations are not ownership operations.
- `detach` removes the element and releases parent ownership without disposing it.
- `on` registers a typed DOM listener and returns an idempotent removal function.
- `addCleanup` registers a resource cleanup and returns an idempotent release function.
- `dispose` disposes owned children and releases resources in reverse registration order, removes the element and reports cleanup failures together. Repeated calls are harmless. Other operations on a disposed handle are rejected.

## Roots

`createRoot(target, { isolate?: boolean })` creates an independent interface root within an existing element or shadow root. Use `append` to transfer managed elements into the root.

```ts
import { createElement, createRoot } from "ui-library";

const root = createRoot(document.body, { isolate: true });
root.append(createElement("button", { text: "Save" }));
root.dispose();
```

- Light DOM is the default. Set `isolate: true` to create an open shadow root and isolate internal selectors from the document.
- The root exposes its native `host`, `container` and optional `shadowRoot`.
- Creation appends only the new host. Existing target content is preserved.
- Disposing a root releases owned elements and registered resources, then removes its host. Repeated disposal is harmless.
- Styles applied to the host, inherited properties and CSS custom properties can still influence an isolated root. Shadow DOM is not a security boundary.
- Native DOM insertions are not managed ownership operations. Use managed append and cleanup for resources that require disposal.
- The library does not automatically dispose a root if external code detaches its host. Independently created roots, including roots mounted inside another interface, have independent ownership. Retain and dispose each root explicitly. If a child root should follow a managed parent's lifecycle, register its disposal with that parent's addCleanup.

See [Component system](components.md) and [Integration](integration.md) for composition, fixed theme application and mounting the compiled library.

## Internal style ownership

Component styles are shared by their exact stylesheet content within a document or shadow root. Each registration retains a separate lease, and releasing a lease more than once is harmless. The last release removes the stylesheet. Moving a managed subtree to another scope transfers its live style leases. Responsive layout subscriptions share one native media query listener for each breakpoint in a window; removing the last subscription releases that listener. These mechanisms do not expose theme overrides or change the fixed design tokens.
