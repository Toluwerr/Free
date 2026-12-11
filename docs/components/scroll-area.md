# Scroll Area

`createScrollArea(options?, ownerDocument?)` creates a transparent, independently scrollable container. Its children are appended directly to the managed element.

```ts
const area = createScrollArea({
  label: "Documents",
  horizontal: false,
  vertical: true
});

setLayoutSize(area, { height: 240 });
area.append(documentList);
root.append(area);
```

Vertical scrolling is enabled by default and horizontal scrolling is disabled. Change either axis with setProps. Enabled axes use automatic overflow; disabled axes hide overflow and prevent ordinary user scrolling along that axis. Programmatic scrolling and browser focus scrolling may still occur on hidden axes.

Constrain the container's size along the intended scrolling axis using layout sizing or its parent. Scroll Area does not set a height or width, impose an inner layout, add padding or create a separate viewport wrapper.

Scrolling uses the native browser implementation, preserving touch, wheel and keyboard behavior. Enabled scroll areas have a keyboard-focusable named region. The label defaults to Scrollable content. Scrollbars use fixed thin sizing and theme colors where supported; the operating system and browser retain control over scrollbar visibility and interaction. There are no custom thumb calculations, wheel handlers or scroll animations.

Use the native element's scrollTop, scrollLeft, scrollTo and scroll event for programmatic operations and observation. Updates preserve the DOM node and managed children, although changing overflow can affect scroll position. Disposal releases owned content and registered event listeners.
