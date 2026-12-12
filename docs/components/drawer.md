# Drawer

`createDrawer(root, options)` creates a modal panel attached to a physical viewport edge.

```ts
const drawer = createDrawer(root, {
  title: "Project settings",
  edge: "right",
  onClose: reason => updateStatus(reason)
});

drawer.content.append(settings);
drawer.actions.append(saveButton);
drawer.open();
```

Drawer shares the native modal implementation with Dialog. The title, optional description, content and actions follow the same contract. The edge is fixed at construction and defaults to right. Left and right drawers are 400 pixels wide, constrained to the viewport, and fill the dynamic viewport height. Top and bottom drawers fit their contents up to 85 percent of the dynamic viewport height. They span the viewport width. The attached corners are square and exposed corners rounded. Layout sizing can further constrain the surface.

The backdrop blocks background interaction. Backdrop dismissal defaults to true for Drawer and may be disabled. Escape and the built-in close button dismiss the panel; onClose reports user dismissal reasons. Programmatic open and close do not report a dismissal. Focus is restored when possible, and content stays mounted between openings. Disposal releases the modal and all managed content.

Drawer is not a persistent sidebar. Swipe gestures, drag resizing, sliding animations and nested nonmodal overlays are not included. Native modal dialog support is required.
