# Table

`createTable(columns, options?, ownerDocument?)` creates a native data table with column headers and dynamically managed rows.

```ts
const table = createTable([
  { label: "Name" },
  { label: "Size", align: "end" },
  { label: "Actions", align: "end" }
], { label: "Documents" });

const row = table.addRow(["Report.pdf", "240 KB", openButton]);
row.cells[1]?.update({ text: "250 KB" });
root.append(table);
```

At least one named column is required. Column alignment accepts start, center or end and applies to headers and body cells. The column schema is fixed at creation. Each row must supply exactly one value per column. Cells accept plain strings, numbers, managed elements or null for empty content. The returned row exposes its managed cells for further composition and updates. Dispose a row to remove it and its owned content.

The label names the native table and defaults to Table. Density accepts compact or regular, defaulting to regular. Updating density changes cell padding without recreating rows. Typography, alignment and separators use the fixed design system. Headers use native th elements with column scope. Native table layout determines column widths; use a scroll area for wide tables in constrained layouts.

Table does not implement sorting, selection, pagination, editable grid keyboard behavior or virtualization. Compose appropriate controls in cells and manage application data separately. Dispose the table to release all remaining owned rows and contents.

The headerCells collection exposes the managed column headers for composition. For structured scalar data, automatic sorting and pagination, use [Data Table](data-collections.md) instead.
