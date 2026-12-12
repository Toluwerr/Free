# Overlays

`createOverlay(root, anchor, options?)` creates a managed floating container attached to an existing interface root. It uses the native manual Popover API and browser top layer, preserving the root's DOM ownership and escaping ordinary stacking and overflow clipping.

```ts
const overlay = createOverlay(root, button.element, {
  placement: "bottom",
  onDismiss: () => button.update({ attributes: { "aria-expanded": "false" } })
});

overlay.content.append(createElement("div", { text: "Menu content" }));
overlay.open();
overlay.close();
overlay.dispose();
```

Placement defaults to bottom; top, left and right are also available. Positioning flips to the opposite side when it has more available space and clamps the container to the layout viewport in both standards-mode and quirks-mode documents. Resize and scroll events and changes in anchor or panel dimensions schedule repositioning while open. Call reposition after other position changes that do not emit those events.

Open overlays share a dismissal stack within their document. Escape and outside pointer interaction dismiss only the most recently opened overlay. The anchor and overlay content are treated as inside. Escape attempts to restore previous focus if focus was inside the overlay; outside interaction does not explicitly restore focus. The onDismiss callback reports user dismissal, not programmatic close or disposal.

Closing preserves the content for reopening. Disposing releases the owned content, observer, pending positioning frame and listeners. Root disposal also disposes its overlays. Treat the native popover element as managed; use the overlay API rather than calling native popover methods directly.

The primitive requires native Popover API support and an active document. It does not implement modal focus trapping, visual styling, animations, menu keyboard navigation or component-specific ARIA semantics. Those belong to the component layer. Anchors and overlays should be in the same document and use open shadow roots for composed-path dismissal.
