import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "./text.js";

export interface TimelineItem {
  readonly id: string;
  readonly title: string;
  readonly time?: string;
  readonly description?: string;
}
export interface TimelineProps {
  label: string;
  items: readonly TimelineItem[];
  emptyText: string;
}
export type TimelineHandle = ComponentHandle<TimelineProps, HTMLDivElement>;

export function createTimeline(options: Pick<TimelineProps, "items"> & Partial<TimelineProps>, ownerDocument?: Document): TimelineHandle {
  const { space } = defaultTokens;
  const root = createElement("div", {}, ownerDocument);
  const doc = root.element.ownerDocument;
  const list = createElement("ol", { attributes: { role: "list" }, styles: { display: "flex", "flex-direction": "column", gap: space.lg, padding: "0", margin: "0", "list-style": "none" } }, doc);
  const empty = createText({ tone: "secondary" }, doc);
  root.append(list).append(empty);
  let rows: ElementHandle[] = [];
  return createComponent<TimelineProps, HTMLDivElement>(root, { label: options.label ?? "Timeline", items: options.items, emptyText: options.emptyText ?? "No entries" }, (_, props, previous) => {
    const ids = new Set<string>();
    if (!props.label.trim()) throw new TypeError("Timeline requires a label");
    for (const item of props.items) {
      if (!item.id.trim() || !item.title.trim() || ids.has(item.id)) throw new TypeError("Invalid timeline entry");
      ids.add(item.id);
    }
    list.update({ attributes: { "aria-label": props.label, hidden: !props.items.length }, styles: { display: props.items.length ? "flex" : "none" } });
    empty.setProps({ text: props.emptyText });
    empty.update({ attributes: { hidden: props.items.length > 0 } });
    if (previous?.items === props.items) return;
    for (const row of rows) row.dispose();
    rows = props.items.map(item => {
      const row = createElement("li", { styles: { display: "flex", "flex-direction": "column", gap: space.xs, "min-width": "0" } }, doc);
      if (item.time) row.append(createText({ text: item.time, variant: "caption", tone: "secondary" }, doc));
      row.append(createText({ text: item.title, variant: "label" }, doc));
      if (item.description) row.append(createText({ text: item.description }, doc));
      list.append(row);
      return row;
    });
  });
}
