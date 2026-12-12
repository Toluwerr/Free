# Skeleton

`createSkeleton(options?, ownerDocument?)` creates a decorative placeholder for content that has not loaded.

```ts
const avatar = createSkeleton({ shape: "circle" });
const heading = createSkeleton();
const preview = createSkeleton({ shape: "rectangle" });

setLayoutSize(heading, { width: "65%" });
setLayoutSize(preview, { height: 120 });

container.append(avatar).append(heading).append(preview);
```

Shape defaults to text. Text placeholders fill their available width and are 12 pixels high. Rectangles fill their available width and are 72 pixels high with medium-radius corners. Circles are 40 pixels square and do not shrink in flex layouts. Use the existing layout sizing API to match the anticipated content dimensions. Keep circular placeholders square.

The fixed inset surface uses a subtle opacity pulse by default. Set animated to false to use a static placeholder. Animation also stops when the browser requests reduced motion or forced colors. No JavaScript timers are involved.

All placeholders are hidden from accessibility trees and do not receive pointer events or keyboard focus. Set aria-busy on the relevant content region and provide a separate accessible loading message when needed. The skeleton itself does not fetch data, track loading or replace itself.

Compose multiple placeholders using existing layout components. Change shape and animation through setProps without remounting. Dispose placeholders once the real content is available. No additional layout templates, automatic content measurement or color overrides are included.
