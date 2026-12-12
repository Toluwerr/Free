import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createButton } from "../controls/button.js";
import { createPagination } from "../navigation/pagination.js";
import { createScrollArea } from "../structures/scroll-area.js";
import { createText } from "./text.js";
import { createTable } from "./table.js";
import type { TableColumn, TableHandle, TableRowHandle, TableProps } from "./table.js";

export type DataValue = string | number | null;
export interface DataRow {
  readonly id: string;
  readonly values: Readonly<Record<string, DataValue>>;
}
export interface DataColumn extends TableColumn {
  readonly key: string;
  readonly sortable?: boolean;
}
export interface DataSort {
  readonly key: string;
  readonly direction: "ascending" | "descending";
}
export interface DataTableProps {
  label: string;
  rows: readonly DataRow[];
  sort: DataSort | null;
  page: number;
  pageSize: number;
  density: TableProps["density"];
  emptyText: string;
  onSortChange: ((sort: DataSort | null) => void) | null;
  onPageChange: ((page: number) => void) | null;
}
export interface DataTableHandle extends ComponentHandle<DataTableProps, HTMLDivElement> {
  readonly table: TableHandle;
  setRows(rows: readonly DataRow[]): this;
}

function compare(a: DataValue, b: DataValue): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

export function createDataTable(
  columns: readonly DataColumn[],
  options: Pick<DataTableProps, "rows"> & Partial<DataTableProps>,
  ownerDocument?: Document
): DataTableHandle {
  const schema = columns.map(column => ({ ...column }));
  const keys = new Set(schema.map(column => column.key));
  if (!schema.length || keys.size !== schema.length || schema.some(column => !column.key.trim() || !column.label.trim() ||
    (column.align !== undefined && !["start", "center", "end"].includes(column.align)))) throw new TypeError("Invalid data table columns");

  function validate(props: Readonly<DataTableProps>): void {
    if (!props.label.trim() || !["compact", "regular"].includes(props.density) ||
      !Number.isSafeInteger(props.pageSize) || props.pageSize < 1 ||
      !Number.isSafeInteger(props.page) || props.page < 1 || props.page > Math.max(1, Math.ceil(props.rows.length / props.pageSize))) {
      throw new RangeError("Invalid data table properties");
    }
    if (props.sort && (!schema.some(column => column.key === props.sort!.key && column.sortable) ||
      !["ascending", "descending"].includes(props.sort.direction))) throw new TypeError("Invalid data table sort");
    const ids = new Set<string>();
    for (const row of props.rows) {
      if (!row.id.trim() || ids.has(row.id)) throw new TypeError("Rows require unique IDs");
      ids.add(row.id);
      for (const key of keys) {
        const value = row.values[key];
        if (value !== undefined && value !== null && typeof value !== "string" &&
          (typeof value !== "number" || !Number.isFinite(value))) throw new TypeError("Invalid data cell value");
      }
    }
  }

  const initial: DataTableProps = {
    label: options.label ?? "Data table", rows: options.rows, sort: options.sort ?? null,
    page: options.page ?? 1, pageSize: options.pageSize ?? 25, density: options.density ?? "regular",
    emptyText: options.emptyText ?? "No entries", onSortChange: options.onSortChange ?? null,
    onPageChange: options.onPageChange ?? null
  };
  validate(initial);
  const root = createElement("div", { styles: { display: "flex", "flex-direction": "column", gap: defaultTokens.space.sm, "min-width": "0" } }, ownerDocument);
  const doc = root.element.ownerDocument;
  const viewport = createScrollArea({ horizontal: true, vertical: false, label: initial.label }, doc);
  const table = createTable(schema, { density: initial.density, label: initial.label }, doc);
  const empty = createText({ tone: "secondary", text: initial.emptyText }, doc);
  const pagination = createPagination({ pageCount: 1, onChange: page => {
    component.setProps({ page });
    component.props.onPageChange?.(page);
  } }, doc);
  viewport.append(table);
  root.append(viewport).append(empty).append(pagination);
  const headers = schema.map((column, index) => {
    if (!column.sortable) return null;
    const cell = table.headerCells[index]!;
    const button = createButton({ label: column.label, variant: "ghost", size: "small", onClick: () => {
      const previous = component.props.sort;
      const sort: DataSort | null = previous?.key !== column.key ? { key: column.key, direction: "ascending" } :
        previous.direction === "ascending" ? { key: column.key, direction: "descending" } : null;
      const oldPage = component.props.page;
      component.setProps({ sort, page: 1 });
      component.props.onSortChange?.(sort);
      if (!root.disposed && oldPage !== 1) component.props.onPageChange?.(1);
    } }, doc);
    cell.update({ text: null });
    cell.append(button);
    return button;
  });
  let rendered: TableRowHandle[] = [];
  const component = createComponent<DataTableProps, HTMLDivElement>(root, initial, (_, props, previous) => {
    validate(props);
    table.setProps({ label: props.label, density: props.density });
    viewport.setProps({ label: props.label });
    schema.forEach((column, index) => {
      const direction = props.sort?.key === column.key ? props.sort.direction : null;
      table.headerCells[index]!.update({ attributes: { "aria-sort": direction } });
      headers[index]?.setProps({ icon: direction === "ascending" ? "chevron-up" : direction === "descending" ? "chevron-down" : null });
    });
    empty.setProps({ text: props.emptyText });
    empty.update({ attributes: { hidden: props.rows.length > 0 } });
    const pageCount = Math.max(1, Math.ceil(props.rows.length / props.pageSize));
    pagination.setProps({ page: props.page, pageCount });
    pagination.update({ attributes: { hidden: pageCount <= 1 } });
    if (previous?.rows === props.rows && previous.sort?.key === props.sort?.key &&
      previous.sort?.direction === props.sort?.direction && previous.page === props.page && previous.pageSize === props.pageSize) return;
    const rows = [...props.rows];
    const sort = props.sort;
    if (sort) rows.sort((a, b) => {
      const av = a.values[sort.key] ?? null;
      const bv = b.values[sort.key] ?? null;
      if (av === null || bv === null) return compare(av, bv);
      return compare(av, bv) * (sort.direction === "ascending" ? 1 : -1);
    });
    const offset = (props.page - 1) * props.pageSize;
    for (const row of rendered) row.dispose();
    rendered = rows.slice(offset, offset + props.pageSize).map(row =>
      table.addRow(schema.map(column => row.values[column.key] ?? null)));
  });
  Object.defineProperties(component, {
    table: { value: table },
    setRows: { value(rows: readonly DataRow[]) {
      const page = Math.min(component.props.page, Math.max(1, Math.ceil(rows.length / component.props.pageSize)));
      component.setProps({ rows, page });
      return component;
    } }
  });
  root.addCleanup(() => { rendered = []; });
  return component as DataTableHandle;
}
