# Tooltip

`createTooltip(root, target, options)` associates a short descriptive text with a managed target inside the supplied root.

```ts
const button = createIconButton({ label: "Refresh", icon: "refresh-cw" });
root.append(button);

const tooltip = createTooltip(root, button, {
  text: "Refresh the current view",
  placement: "bottom"
});

tooltip.setProps({ text: "Refresh the results" });
```

Text must be nonempty. Delay is measured in milliseconds and defaults to 400. Placement is fixed at creation and defaults to top. The shared overlay handles viewport boundaries, placement flips and scroll and resize positioning. The compact dark surface uses the fixed theme and wraps long text.

Pointer hover or keyboard focus schedules opening without transferring focus. Moving the pointer onto the tooltip keeps it open; a 150-millisecond leave delay permits crossing the gap. Escape, outside interaction and pointer activation dismiss it. Touch hover is ignored. The tooltip does not create a tab stop, so choose a naturally focusable target for keyboard access. Disabled native controls do not open it.

The accessible description is linked using aria-describedby without replacing existing description references. Tooltip content is descriptive text only, not interactive controls or a substitute for an accessible control label. A changed delay applies to future openings. Use one tooltip per target. Nested modal use is not yet supported by the shared overlay.

The overlay is attached automatically and starts closed. isOpen reports visibility. Disposing either the tooltip or its target releases the overlay, event listeners and timers. The tooltip removes only its own description reference when disposed. No animation or custom theme is included.
