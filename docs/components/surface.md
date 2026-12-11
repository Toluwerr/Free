# Surface

`createSurface(options?, ownerDocument?)` creates a neutral managed div for grouping arbitrary content. It is not a window, card, navigation region or layout engine. Use a single surface for shared content, several surfaces for independent regions, or nested surfaces for visual hierarchy.

```ts
const surface = createSurface();
const content = createStack({ gap: 12 });
content.append(createElement("p", { text: "Workspace" }));
surface.append(content);
root.append(surface);

surface.setProps({ variant: "inset", density: "compact" });
```

| Property | Values | Default |
| --- | --- | --- |
| variant | standard, inset, raised, transparent | standard |
| density | flush, compact, regular, spacious | regular |

Standard uses the fixed surface color. Inset uses the recessed surface color. Raised adds the low elevation shadow to the standard surface. Transparent has no background or shadow. Surfaces are borderless.

Density selects fixed padding and corner geometry together: flush uses zero padding and 12px corners; compact uses 8px padding and corners; regular uses 16px padding and 12px corners; spacious uses 24px padding and 16px corners. Choose the appropriate density when nesting surfaces. The component does not clip its children or impose flex or grid layout.

Properties are semantic choices within the fixed visual system. No arbitrary colors, radii, shadows or custom theme objects are accepted by the component contract. Use layout primitives and sizing operations for spatial composition. Surface does not provide a semantic landmark or interactive role; use appropriate native elements for meaningful content. Transparent surfaces inherit surrounding text and require an appropriate background for contrast.

Updating a surface preserves its managed children and DOM identity. Disposing it disposes its owned content.
