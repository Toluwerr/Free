# Layout

Layout primitives are managed HTML elements. They do not impose a background, border, shadow or theme variant. Append them using the core ownership API.

```ts
import { createRoot, createStack, createGrid, createElement, setLayoutSize } from "ui-library";

const root = createRoot(document.body);
const stack = createStack({ gap: 16, padding: 24 });
const grid = createGrid({ minColumnWidth: 180, gap: 12 });

grid.append(createElement("article", { text: "First" }));
grid.append(createElement("article", { text: "Second" }));
stack.append(grid);
root.append(stack);
setLayoutSize(stack, { maxWidth: 720, width: "100%" });
```

## Stack

`createStack(options?, ownerDocument?)` uses native flexbox. Direction defaults to vertical. Horizontal stacks can wrap at the available width. Alignment refers to the cross axis; justification distributes items along the main axis. Gaps and padding default to zero.

## Grid

`createGrid(options?, ownerDocument?)` uses native CSS grid. Choose a positive fixed column count or a minimum column width for automatic responsive columns. The minimum width is capped at the available container width. Fixed columns divide available space equally. The default is one column.

## Sizing

`setLayoutSize(handle, size)` updates width, height, minimum and maximum dimensions, and flex grow, shrink and basis. Omitted properties are preserved and null removes the corresponding inline declaration. Numeric lengths are pixels; strings accept native CSS lengths and sizing expressions. Grid minimum column width strings must be valid CSS length or percentage expressions. Containers use border-box sizing.

Responsive layout uses the browser's layout engine without resize listeners or breakpoint tracking. Layout options configure composition, not theme overrides. Component surface styling and positioning of overlays are separate stages.

## Shared layout properties

Every managed element and component supports `setLayout(patch)`. It returns the same handle, so composition remains chainable.

```ts
const actions = createStack({ direction: "horizontal", gap: 8 });
const save = createButton({ label: "Save" })
  .setLayout({ grow: 1, minWidth: 120, marginLeft: 8 });

actions.append(save);
save.setLayout({ minWidth: null, marginLeft: 0 });
```

Supported properties cover dimensions, flex growth and basis, padding, margins, individual sides, gaps, alignment, grid placement, ordering, positioning, offsets, stacking and aspect ratios. Layout numbers are pixels for lengths and unitless where appropriate. Shorthands apply before individual sides in the same patch. Omitted properties stay unchanged; null removes the layout setting and restores the underlying component declaration. Component updates using the managed style API preserve active layout settings. Direct native style mutations are outside this contract.

Plain managed elements also accept `layout` in `createElement` and `update`. Existing component factories use their normal component options followed by `setLayout`.

No theme, color, font, border, shadow or animation settings are exposed through this API. Responsive behavior and advanced scrolling are separate features.
