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
