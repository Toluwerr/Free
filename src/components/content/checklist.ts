import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createCheckbox } from "../controls/checkbox.js";
import { createText } from "./text.js";

export interface ChecklistItem { id: string; label: string; disabled?: boolean; }
export interface ChecklistProps {
  label: string;
  checked: readonly string[];
  disabled: boolean;
  onChange: ((checked: readonly string[], id: string) => void) | null;
}
export type ChecklistHandle = ComponentHandle<ChecklistProps, HTMLUListElement>;

export function createChecklist(items: readonly ChecklistItem[], options: Pick<ChecklistProps, "label"> & Partial<ChecklistProps>, ownerDocument?: Document): ChecklistHandle {
  const entries = items.map(item => ({ ...item }));
  const ids = new Set(entries.map(item => item.id));
  if (ids.size !== entries.length || entries.some(item => !item.id.trim() || !item.label.trim())) throw new TypeError("Checklist items require unique IDs and labels");
  const { space } = defaultTokens;
  const list = createElement("ul", { styles: { display: "grid", gap: space.sm, margin: "0", padding: "0", "list-style": "none" } }, ownerDocument);
  const document = list.element.ownerDocument;
  const rows = entries.map(item => {
    const row = createElement("li", {}, document);
    const label = createElement("label", { styles: { display: "flex", "align-items": "center", gap: space.sm, "min-height": "28px" } }, document);
    const checkbox = createCheckbox({ label: item.label, onChange: checked => {
      const next = new Set(component.props.checked);
      if (checked) next.add(item.id);
      else next.delete(item.id);
      const values = entries.filter(entry => next.has(entry.id)).map(entry => entry.id);
      component.setProps({ checked: values });
      component.props.onChange?.(values, item.id);
    } }, document);
    label.append(checkbox).append(createText({ text: item.label }, document));
    row.append(label);
    list.append(row);
    return { item, checkbox };
  });
  const component = createComponent<ChecklistProps, HTMLUListElement>(list, {
    label: options.label, checked: options.checked ?? [], disabled: options.disabled ?? false, onChange: options.onChange ?? null
  }, (handle, props) => {
    const checked = new Set(props.checked);
    if (!props.label.trim() || checked.size !== props.checked.length || [...checked].some(id => !ids.has(id))) throw new TypeError("Invalid checklist selection");
    handle.update({ attributes: { "aria-label": props.label } });
    for (const { item, checkbox } of rows) checkbox.setProps({ checked: checked.has(item.id), disabled: props.disabled || Boolean(item.disabled) });
  });
  return component;
}
