import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface TableColumn {
  label: string;
  align?: "start" | "center" | "end";
}

export type TableCell = string | number | ElementHandle | null;

export interface TableProps {
  label: string;
  density: "compact" | "regular";
}

export interface TableRowHandle extends ElementHandle<HTMLTableRowElement> {
  readonly cells: readonly ElementHandle<HTMLTableCellElement>[];
}

export interface TableHandle extends ComponentHandle<TableProps, HTMLTableElement> {
  readonly headerCells: readonly ElementHandle<HTMLTableCellElement>[];
  addRow(values: readonly TableCell[]): TableRowHandle;
}

const { color, typography, space } = defaultTokens;

function padding(density: TableProps["density"]): string {
  if (density === "compact") return `${space.xs} ${space.sm}`;
  if (density === "regular") return `${space.sm} ${space.md}`;
  throw new TypeError("Invalid table density");
}

export function createTable(
  columns: readonly TableColumn[],
  options: Partial<TableProps> = {},
  ownerDocument?: Document
): TableHandle {
  const schema = columns.map(column => ({
    label: column.label,
    align: column.align ?? "start"
  }));

  if (!schema.length || schema.some(column =>
    !column.label.trim() || !["start", "center", "end"].includes(column.align)
  )) {
    throw new TypeError("Table requires valid named columns");
  }

  const density = options.density ?? "regular";
  padding(density);

  const table = createElement("table", {
    styles: {
      width: "100%",
      "border-collapse": "collapse",
      "font-family": typography.fontFamily,
      "font-size": typography.sizeMd,
      "line-height": typography.lineHeightNormal,
      color: color.text
    }
  }, ownerDocument);
  const document = table.element.ownerDocument;
  const head = createElement("thead", {}, document);
  const body = createElement("tbody", {}, document);
  const header = createElement("tr", {}, document);

  function createCell(tag: "th" | "td", column: typeof schema[number], current: TableProps["density"]) {
    return createElement(tag, {
      styles: {
        padding: padding(current),
        "text-align": column.align,
        "vertical-align": "middle",
        "overflow-wrap": "anywhere",
        "border-bottom": `1px solid ${color.border}`,
        "font-weight": tag === "th" ? typography.weightMedium : typography.weightRegular,
        color: tag === "th" ? color.textSecondary : color.text
      }
    }, document);
  }

  const headerCells: ElementHandle<HTMLTableCellElement>[] = [];
  for (const column of schema) {
    const cell = createCell("th", column, density);
    cell.update({ text: column.label, attributes: { scope: "col" } });
    header.append(cell);
    headerCells.push(cell);
  }

  head.append(header);
  table.append(head).append(body);

  const component = createComponent<TableProps, HTMLTableElement>(
    table,
    { label: options.label ?? "Table", density },
    (handle, props) => {
      const value = padding(props.density);
      handle.update({ attributes: { "aria-label": props.label.trim() || "Table" } });
      for (const row of Array.from(handle.element.rows)) {
        for (const cell of Array.from(row.cells)) cell.style.padding = value;
      }
    }
  );

  Object.defineProperty(component, "headerCells", { value: Object.freeze(headerCells) });
  Object.defineProperty(component, "addRow", {
    value(values: readonly TableCell[]): TableRowHandle {
      if (table.disposed) throw new Error("Table has been disposed");
      if (values.length !== schema.length) throw new RangeError("Row must match the column count");

      const children = values.filter((value): value is ElementHandle =>
        value !== null && typeof value === "object"
      );
      if (children.some(child => child.disposed || child.element.contains(table.element)) ||
        new Set(children).size !== children.length) {
        throw new TypeError("Invalid table cell content");
      }

      const row = createElement("tr", {}, document);
      const cells = schema.map(column => createCell("td", column, component.props.density));
      for (const cell of cells) row.append(cell);
      body.append(row);
      try {
        for (const [index, cell] of cells.entries()) {
          const value = values[index];
          if (typeof value === "string" || typeof value === "number") {
            cell.update({ text: String(value) });
          } else if (value) {
            cell.append(value);
          }
        }
      } catch (error) {
        row.dispose();
        throw error;
      }

      Object.defineProperty(row, "cells", { value: Object.freeze(cells) });
      return row as TableRowHandle;
    }
  });

  return component as TableHandle;
}
