# Dialog

`createDialog(root, options)` creates a native modal dialog with a heading, optional description, close button, content region and action region.

```ts
const dialog = createDialog(root, {
  title: "Rename project",
  description: "Enter a new project name.",
  onClose: reason => updateStatus(reason)
});

dialog.content.append(createInput({ label: "Project name" }));
dialog.actions.append(createButton({ label: "Cancel", variant: "ghost", onClick: () => dialog.close() }));
dialog.open();
```

A nonempty title is required. The description defaults to empty. Backdrop dismissal is disabled by default; enable dismissOnOutside to allow a pointer press and click outside the surface to close it. Escape and the built-in close button dismiss the dialog. onClose reports user dismissals with the reason escape, outside or button. Programmatic close does not emit the callback.

The component uses native showModal, inert background behavior, native modal focus navigation, accessible heading and description references, and focus restoration to the previously focused element when possible. Modal Escape handling participates in the shared overlay stack. The dialog is automatically attached to the supplied root, initially closed. Append content and footer controls to their managed regions. The default width is 420 pixels, constrained to the viewport; content scrolls if space is limited. Footer controls wrap. Content remains mounted between openings.

Use open and close for lifecycle control. Native close events release dismissal resources; do not call showModal directly. Disposal closes the dialog and releases all owned content and listeners. No opening animation, automatic submission or nested nonmodal overlay support is provided. Native modal dialog support is required.
