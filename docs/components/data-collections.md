# Data collections

Data Table composes native Table, Scroll Area and Pagination. Supply named columns and scalar rows with unique IDs. A sortable header cycles ascending, descending and original input order. Null and missing values sort last, and equal values retain their input order. Sorting resets the page. Pagination is one-based and pageSize defaults to 25. setRows replaces the dataset and clamps the page; setProps supports explicit valid page and pageSize updates. User callbacks report sort and page changes, not programmatic updates.

```js
const table = UI.createDataTable([
  { key: "name", label: "Name", sortable: true },
  { key: "size", label: "Size", align: "end", sortable: true }
], { rows: [
  { id: "a", values: { name: "Report", size: 240 } },
  { id: "b", values: { name: "Notes", size: 80 } }
], pageSize: 20 });
root.append(table);
```

Columns are fixed at creation. Rows are scalar data, not editable spreadsheet cells. For custom interactive cell content use the underlying Table directly.

Virtual List and Virtual Grid mount only a bounded range of rows near the viewport. Both use the same native scrolling and managed rendering engine. Each item must have a fixed height in CSS pixels; grid columns are explicit and equal width. Gap is in CSS pixels. Overscan is the number of extra rows on each side (default 3). The default viewport is 320px high; use setLayout for other dimensions.

```js
const list = UI.createVirtualList({
  items: Array.from({ length: 10000 }, (_, i) => "Item " + i),
  itemHeight: 36,
  gap: 4,
  renderItem: (item, index, document) => UI.createText({ text: item }, document)
});
list.setLayout({ height: 400 });
root.append(list);
list.scrollToIndex(500);
```

For Virtual Grid add columns to the same options. renderItem must return a fresh, unowned managed element in the supplied document. Items leaving the buffered range are disposed, so durable application state belongs outside their handles. getVisibleRange reports the mounted index interval, end exclusive. Scroll and resize changes update through animation frames and ResizeObserver, not polling. refresh recreates the mounted rows. setProps accepts replacement items, dimensions and renderer; treat item arrays as immutable. The virtual surface is limited to 16 million CSS pixels to avoid unreliable browser scroll dimensions. Focus inside a departing row moves to the scroll region; screen readers can access mounted items and their logical positions, not the entire dataset simultaneously. Variable-height items, horizontal virtualization, automatic column fitting and editable grid navigation are not included.
