import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createButton } from "./button.js";

export interface ToggleGroupItem { id: string; label: string; disabled?: boolean; }
export interface ToggleGroupProps {
  label: string;
  selected: readonly string[];
  disabled: boolean;
  onChange: ((selected: readonly string[], id: string) => void) | null;
}
export type ToggleGroupHandle = ComponentHandle<ToggleGroupProps, HTMLDivElement>;
const { color, state, space } = defaultTokens;
export function createToggleGroup(items: readonly ToggleGroupItem[], options: Pick<ToggleGroupProps, "label"> & Partial<ToggleGroupProps>, ownerDocument?: Document): ToggleGroupHandle {
  const entries = items.map(item => ({ ...item }));
  const ids = new Set(entries.map(item => item.id));
  if (!entries.length || ids.size !== entries.length || entries.some(item => !item.id.trim() || !item.label.trim())) throw new TypeError("Invalid toggle group items");
  const box = createElement("div", { attributes: { role: "group", "data-ui-toggle-group": true }, styles: { display: "flex", "flex-wrap": "wrap", gap: space.xs } }, ownerDocument);
  const document = box.element.ownerDocument;
  const buttons = entries.map(item => {
    const button = createButton({ label: item.label, variant: "secondary", onClick: () => {
      if (component.props.disabled || item.disabled) return;
      const next = new Set(component.props.selected);
      if (next.has(item.id)) next.delete(item.id); else next.add(item.id);
      const selected = entries.filter(entry => next.has(entry.id)).map(entry => entry.id);
      component.setProps({ selected });
      component.props.onChange?.(selected, item.id);
    } }, document);
    box.append(button);
    return button;
  });
  const component = createComponent<ToggleGroupProps, HTMLDivElement>(box, { label: options.label, selected: options.selected ?? [], disabled: options.disabled ?? false, onChange: options.onChange ?? null }, (handle, props) => {
    const selected = new Set(props.selected);
    if (!props.label.trim() || selected.size !== props.selected.length || [...selected].some(id => !ids.has(id))) throw new TypeError("Invalid toggle group selection");
    handle.update({ attributes: { "aria-label": props.label } });
    entries.forEach((item, i) => {
      const button = buttons[i]!;
      button.setProps({ disabled: props.disabled || Boolean(item.disabled) });
      button.update({ attributes: { "aria-pressed": String(selected.has(item.id)) } });
    });
  });
  registerElementStyle(box, `[data-ui-toggle-group] button[data-ui-button][aria-pressed="true"]:not(:disabled) { background: ${state.selectedSurface}; color: ${state.selectedText}; border-color: ${color.accent}; } [data-ui-toggle-group] button[data-ui-button][aria-pressed="true"]:not(:disabled):hover { background: ${state.pressedSurface}; }`);
  return component;
}
