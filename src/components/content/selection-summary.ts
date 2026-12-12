import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "./text.js";
import { createButton } from "../controls/button.js";

export interface SelectionSummaryProps {
  count: number;
  total: number | null;
  label: string;
  onClear: (() => void) | null;
}
export type SelectionSummaryHandle = ComponentHandle<SelectionSummaryProps, HTMLDivElement>;

export function createSelectionSummary(options: Partial<SelectionSummaryProps> = {}, ownerDocument?: Document): SelectionSummaryHandle {
  const box = createElement("div", { styles: { display: "flex", "align-items": "center", gap: defaultTokens.space.sm, "flex-wrap": "wrap" } }, ownerDocument);
  const document = box.element.ownerDocument;
  const text = createText({ variant: "label" }, document);
  text.update({ attributes: { role: "status" } });
  const clear = createButton({ label: "Clear selection", variant: "ghost", size: "small", onClick: () => component.props.onClear?.() }, document);
  box.append(text).append(clear);
  const component = createComponent<SelectionSummaryProps, HTMLDivElement>(box, {
    count: options.count ?? 0, total: options.total ?? null, label: options.label ?? "selected", onClear: options.onClear ?? null
  }, (_, props) => {
    if (!Number.isSafeInteger(props.count) || props.count < 0 || !props.label.trim() || (props.total !== null && (!Number.isSafeInteger(props.total) || props.total < props.count))) throw new RangeError("Invalid selection summary");
    text.setProps({ text: props.count + (props.total === null ? "" : " of " + props.total) + " " + props.label });
    clear.setProps({ disabled: props.count === 0 });
    clear.update({ styles: { display: props.onClear ? null : "none" } });
  });
  return component;
}
