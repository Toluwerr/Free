# Divider

`createDivider(options?, ownerDocument?)` creates a native horizontal rule with a fixed one-pixel line in the design system border color.

```ts
const divider = createDivider();
section.append(first).append(divider).append(second);

const vertical = createDivider({ orientation: "vertical", decorative: true });
toolbar.leading.append(firstAction).append(vertical).append(secondAction);
```

Orientation defaults to horizontal. Use vertical inside a horizontal layout with a defined cross-axis size. The line stretches across the available cross axis of its flex or grid container. Outside a stretching layout, constrain its length using layout sizing. Orientation updates reset the component's intrinsic width and height.

By default the divider exposes separator semantics and its orientation to assistive technology. Set decorative to true for purely visual separation. Dividers are noninteractive and do not receive keyboard focus.

Spacing belongs to the parent layout. No custom colors, line thicknesses or drag behavior are supported. Use Split View when a separator must resize adjacent regions.
