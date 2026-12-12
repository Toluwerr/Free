# Context Menu

`createContextMenu(root, target, items, options)` creates a nonmodal action menu attached to a managed element inside the supplied root.

```ts
const menu = createContextMenu(root, file, [
  { id: "rename", label: "Rename", icon: "pencil" },
  { id: "duplicate", label: "Duplicate", icon: "copy" },
  { id: "delete", label: "Delete", icon: "trash-2", disabled: true }
], {
  label: "File actions",
  onSelect: id => runAction(id)
});

menu.open({ x: 120, y: 80 });
menu.close();
```

The target remains owned by the consumer. Item IDs must be unique, labels nonempty, and the inventory is fixed at creation. Items support optional Lucide icons and disabled states. The menu provides its own accessible label and selection callback.

Right-click opens near the pointer. Shift+F10 and the Context Menu key open relative to the focused target. Targets without a native tab stop or explicit tabindex receive a tab stop. Use one context menu per target. The target's previous accessibility attributes are restored on disposal.

The shared overlay handles top-layer placement, viewport clamping and outside dismissal; an optional getAnchorRect callback lets the positioning foundation use a point rather than the native anchor rectangle. Arrow keys wrap between enabled actions, Home and End select the first and last focusable actions, and native Enter and Space activate them. Escape, Tab and pointer interaction outside the menu dismiss it. Escape and selection restore target focus; outside interaction does not steal focus. Selection closes the menu before invoking onSelect with the action ID and event.

The menu remains mounted while closed and uses fixed theme styling. open accepts optional finite viewport coordinates and otherwise anchors to the target. close dismisses it programmatically. isOpen reflects the overlay state. Disposal of either the target or menu releases the overlay and listeners. Native popover support is required. Submenus, arbitrary content slots, separators and custom touch long-press gestures are not included.
