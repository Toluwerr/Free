# Icon Button

`createIconButton(options, ownerDocument?)` creates a square native button with a Lucide icon and an accessible name.

```ts
const settings = createIconButton({
  icon: "settings",
  label: "Settings",
  onClick: () => openSettings()
});

toolbar.trailing.append(settings);
settings.setProps({ icon: "x", label: "Close settings" });
```

Icon and nonempty label are required. The label is accessible but not visually rendered. Variant accepts primary, secondary, ghost (default) and danger. Size accepts small, medium (default) and large, with square dimensions of 28, 36 and 44 pixels respectively. The medium icon is 16 pixels. Use the large size where a larger touch target is appropriate.

Icon Button shares Button's internal native control, scoped stylesheet, keyboard activation, form types, disabled behavior and click callback. The icon inherits the current foreground color and is decorative. Property updates retain the button element and focus where possible. No tooltip is automatically created; compose a tooltip separately when that component is available.

Disposal releases the owned icon, event bindings and stylesheet reference.
