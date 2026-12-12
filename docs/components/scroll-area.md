# Scroll Area

`createScrollArea(options?, ownerDocument?)` creates a transparent, independently scrollable container. Its children are appended directly to the managed element.

```js
const area = UI.createScrollArea({
  label: "Documents",
  gutter: "stable",
  chain: "contain",
  inset: 8
}).setLayout({ height: 240 });

area.append(documentList);
root.append(area);
```

Vertical scrolling is enabled by default and horizontal scrolling is disabled. Change either axis with `setProps`. Disabled axes hide overflow and prevent ordinary user scrolling, though programmatic scrolling may still occur.

| Option | Default | Behavior |
| --- | --- | --- |
| scrollbar | thin | Native thin, normal (auto) or hidden (none) scrollbar |
| gutter | auto | Use stable to reserve classic scrollbar space, or both-edges for symmetric gutters |
| visibility | auto | Use always to request persistent scroll tracks on enabled axes |
| chain | auto | Use contain to stop scroll chaining or none to also suppress overscroll effects |
| inset | 0 | Extra content padding on the logical end of enabled axes, in pixels |
| onScroll | null | Receives a snapshot of the scroll position and dimensions |

Constrain the size along the intended scrolling axis with layout sizing or a parent flex or grid. For nested scrolling, give the inner viewport a bounded size and use chain containment if the outer viewport should not scroll at the inner boundary. Avoid creating a Scroll Area for content that should scroll with its parent.

Native scrolling preserves touch, wheel and keyboard behavior. Enabled scroll areas are keyboard-focusable named regions. The fixed scrollbar color is unchanged. Width, placement, overlay behavior and automatic hiding remain subject to browser and operating-system support. Stable gutters reserve space for classic scrollbars but do not reserve space for overlay scrollbars. An inset adds breathing room for overlay scrollbars; it does not prevent deliberately oversized children from extending beneath them. Native placement follows the document writing direction. No custom scroll thumb, forced direction change or wheel interception is used.

Use `area.getScrollState()` to read top, left, scrollWidth, scrollHeight, clientWidth and clientHeight. Left follows the native RTL scroll convention. Use `area.scrollTo({ top: 0 })` for programmatic scrolling. The method is chainable. Native scroll methods remain available on the element.

```js
area.setProps({
  onScroll: state => console.log(state.top)
});
area.scrollTo({ top: 0 });
```

Updates preserve the DOM node and managed children. Disposal releases owned content and the managed scroll listener. Existing defaults are preserved; gutter and inset are opt-in.
