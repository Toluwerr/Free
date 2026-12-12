# Popover

`createPopover(root, trigger, options)` creates a nonmodal, anchored content surface using the managed overlay foundation.

```ts
const trigger = createButton({ label: "Filters", variant: "secondary" });
root.append(trigger);

const popover = createPopover(root, trigger, {
  label: "Filters",
  placement: "bottom",
  onOpenChange: open => updateStatus(open)
});

popover.append(createText({ text: "Filter options", variant: "heading" }));
popover.append(createCheckbox({ label: "Include archived" }));

popover.open();
popover.close();
```

The trigger must be a managed native button inside the supplied root. Use one popover per trigger. A nonempty label is required for the nonmodal dialog. Placement is fixed at construction and defaults to bottom; top, left and right are supported. The existing overlay system handles top-layer rendering, viewport clamping, placement flipping, and resize and scroll repositioning. No extra root append is necessary for the popover itself.

The popover uses the fixed raised surface with regular padding and medium elevation. Append arbitrary managed components directly, and use layout sizing to constrain the content. The surface is hidden initially. Clicking the trigger toggles visibility. Outside pointer interaction and Escape dismiss it; opening focuses the panel, and closing with focus inside or pressing Escape returns focus to the trigger. Focus is not trapped, and outside content remains interactive.

open, close and toggle are programmatic controls. isOpen reflects current overlay state, and reposition requests immediate placement recalculation. onOpenChange reports changes from trigger interaction and dismissal, not programmatic operations. Content remains mounted between openings. Native popover support is required.

The popover owns its content, not the trigger. Disposing the popover restores the trigger's previous accessibility attributes and releases its listeners. Disposing the trigger also disposes the popover. Use managed disposal instead of removing the trigger or manipulating native popover state directly. No modal backdrop, automatic menu semantics or animated transition is included.
