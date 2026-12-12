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

## Layout primitives

- `createBox(options?)` is a neutral block container with border-box sizing and zero minimum dimensions. Options are shared layout properties.
- `createContainer(options?)` fills the available width and centers horizontally. Set `maxWidth` to constrain content. It introduces no surface styling.
- `createSpacer(options?)` reserves space along the main axis of a flex layout. Without a size it grows to fill available space. Pass `size` for a fixed spacer or `grow` to adjust how free space is distributed. It is decorative and should not contain children. For uniform spacing use the parent gap instead.
- Stack and Grid accept an optional `layout` object for additional shared layout properties at creation. Their existing options and defaults are preserved.

All three primitives return managed handles and accept an optional owner document. Use `setLayout` to adjust them after creation.

```js
const root = UI.createRoot(document.body, { isolate: true });
UI.applyTheme(root);
const content = UI.createContainer({ maxWidth: 720, padding: 16 });
const column = UI.createStack({ gap: 12 });
const row = UI.createStack({
  direction: "horizontal", align: "center",
  layout: { minHeight: 44 }
});
row.append(UI.createText({ text: "Actions" }));
row.append(UI.createSpacer());
row.append(UI.createButton({ label: "Save" }));
const box = UI.createBox({ minHeight: 80, padding: 12 });
box.append(UI.createText({ text: "Content" }));
column.append(row).append(box);
content.append(column);
root.append(content);
```

For a centered group, use a Stack with `align: "center"` and `justify: "center"`. Use a wrapping horizontal Stack for a flowing row. For aspect ratios, sticky content, absolute positioning and layers use shared layout properties on the relevant handle rather than introducing additional container types. Viewport-relative dimensions can use values such as `"100dvh"`.

## Responsive layout

Use `setResponsive(rules)` on any managed handle. Each rule contains a minimum viewport width in CSS pixels and a layout patch. Rules are applied from smallest to largest; a larger matching breakpoint overrides only the properties it declares. Base layout remains active below the first breakpoint.

```js
const actions = UI.createStack({ gap: 8 });
actions.setResponsive([
  { minWidth: 640, layout: { flexDirection: "row", gap: 16 } }
]);

const cards = UI.createGrid({ columns: 1, gap: 12 });
cards.setResponsive([
  { minWidth: 640, layout: { columns: 2 } },
  { minWidth: 1024, layout: { columns: 3 } }
]);

const details = UI.createBox({ padding: 16 });
details.setResponsive([
  { minWidth: 0, layout: { display: "none" } },
  { minWidth: 800, layout: { display: null } }
]);
```

A null breakpoint value suppresses the shared layout setting for that property and restores the underlying component declaration. Calling `setResponsive([])` removes all rules. Calling `setResponsive` again replaces the previous rule set. Rule widths must be unique and non-negative. Rules react to viewport changes through native media queries, without resize polling. Media query listeners are released on replacement or disposal. The owner document must have a viewport when rules are supplied.

Stack and Grid also accept `responsive` at creation. Plain managed elements accept it through creation and update properties. Layout options now also include display, flexDirection, flexWrap and a positive integer columns count. These are opt-in layout settings; the fixed theme and default designs are unchanged.

## Overflow and scrolling

Shared layout properties include `overflow`, `overflowX` and `overflowY`. Choose visible, hidden, clip, auto or scroll. Use a Scroll Area for an accessible, named scrolling region with native scrollbar sizing, gutter reservation, content insets and scroll chaining control. See [Scroll Area](components/scroll-area.md).
