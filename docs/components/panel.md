# Panel

`createPanel(options?, ownerDocument?)` creates a workspace region with a header, optional header actions and an independently scrollable content area. It is not a floating window, dialog or split view. Unlike Card, its content fills the available vertical space while its header remains in place.

```ts
const panel = createPanel({ title: "Files" });
panel.actions.append(createElement("button", { text: "New" }));
panel.content.append(createElement("div", { text: "Files appear here." }));
setLayoutSize(panel, { height: 320 });
root.append(panel);
```

The title defaults to an empty string. A nonempty title names the native section region. The variant defaults to standard and accepts the fixed Surface variants: standard, inset, raised and transparent. The header is hidden when both its title and actions are empty. Adding or removing direct action children updates header visibility on the next mutation observer delivery.

Use content for the main body and actions for header controls. Both regions are managed elements and preserve their identity during property updates. Use layout sizing or a constrained parent to give a panel a finite height; without a height constraint it may grow with its content. Only the content region scrolls when space is limited. Native scrollbars and browser keyboard scrolling are retained.

Panel uses the shared surface renderer with flush geometry, fixed internal spacing and no outer border. The panel clips ordinary overflowing descendants to its boundary; use the overlay system for floating content. Disposing a panel releases its regions, observer and all owned content.
