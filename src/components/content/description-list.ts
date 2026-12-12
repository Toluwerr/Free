import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface DescriptionEntry { term: string; description: string; }
export interface DescriptionListProps { entries: readonly DescriptionEntry[]; orientation: "horizontal" | "vertical"; }
export type DescriptionListHandle = ComponentHandle<DescriptionListProps, HTMLDListElement>;

export function createDescriptionList(options: Pick<DescriptionListProps, "entries"> & Partial<Omit<DescriptionListProps, "entries">>, ownerDocument?: Document): DescriptionListHandle {
  const { color, space, typography } = defaultTokens;
  const list = createElement("dl", { styles: { display: "grid", margin: "0", gap: space.md, "min-width": "0", font: `${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily}` } }, ownerDocument);
  const document = list.element.ownerDocument;
  let rows: ElementHandle[] = [];
  return createComponent<DescriptionListProps, HTMLDListElement>(list, { entries: options.entries, orientation: options.orientation ?? "horizontal" }, (handle, props, previous) => {
    if (!["horizontal", "vertical"].includes(props.orientation) || props.entries.some(entry => !entry.term.trim() || typeof entry.description !== "string")) throw new TypeError("Invalid description list");
    if (previous?.entries !== props.entries) {
      for (const row of rows) row.dispose();
      rows = props.entries.map(entry => {
        const row = createElement("div", { styles: { display: "grid", gap: space.sm, "min-width": "0" } }, document);
        row.append(createElement("dt", { text: entry.term, styles: { color: color.textSecondary, "overflow-wrap": "anywhere" } }, document));
        row.append(createElement("dd", { text: entry.description, styles: { margin: "0", color: color.text, "overflow-wrap": "anywhere" } }, document));
        handle.append(row);
        return row;
      });
    }
    for (const row of rows) row.update({ styles: { "grid-template-columns": props.orientation === "horizontal" ? "minmax(0, 1fr) minmax(0, 2fr)" : "minmax(0, 1fr)" } });
  });
}
