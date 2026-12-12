# Segmented Control

`createSegmentedControl(items, options, ownerDocument?)` groups mutually exclusive choices in a compact shared surface.

```ts
const view = createSegmentedControl([
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" }
], {
  label: "View",
  value: "list",
  onChange: value => updateView(value)
});

root.append(view);
view.setProps({ value: "grid" });
```

The component shares the native radio group implementation and form behavior, rather than duplicating selection logic. The default orientation is horizontal and the default value is the first enabled item, or null if all options are disabled. Explicit null clears the selection. Vertical orientation is also supported. Options and native name are fixed at creation.

Labels are visible; the group label provides its accessible name. The selected segment has a distinct surface, border and accent foreground inside a shared inset container. The native radio inputs overlay their complete segment and keep native keyboard and pointer activation. Disabled options and group states are supported.

Unlike Tabs, this component does not create content panels. Consumers apply the selected value to their own display or settings. Required validation, form submission, native reset synchronization and programmatic updates follow Radio Group. No arbitrary styling or custom palettes are included.
