import { createElement } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createButton } from "./button.js";

export interface ExpandControlProps {
  expanded: boolean;
  expandLabel: string;
  collapseLabel: string;
  controls: string | null;
  disabled: boolean;
  onChange: ((expanded: boolean) => void) | null;
}

export type ExpandControlHandle = ComponentHandle<ExpandControlProps, HTMLDivElement>;

export function createExpandControl(options: Partial<ExpandControlProps> = {}, ownerDocument?: Document): ExpandControlHandle {
  const container = createElement("div", { styles: { display: "inline-flex" } }, ownerDocument);
  const button = createButton({ label: "Expand", variant: "ghost", onClick: () => {
    const expanded = !component.props.expanded;
    component.setProps({ expanded });
    component.props.onChange?.(expanded);
  } }, container.element.ownerDocument);
  container.append(button);
  const component = createComponent<ExpandControlProps, HTMLDivElement>(container, {
    expanded: options.expanded ?? false, expandLabel: options.expandLabel ?? "Expand", collapseLabel: options.collapseLabel ?? "Collapse",
    controls: options.controls ?? null, disabled: options.disabled ?? false, onChange: options.onChange ?? null
  }, (_, props) => {
    button.setProps({ label: props.expanded ? props.collapseLabel : props.expandLabel, icon: props.expanded ? "chevron-up" : "chevron-down", disabled: props.disabled });
    button.update({ attributes: { "aria-expanded": String(props.expanded), "aria-controls": props.controls } });
  });
  return component;
}
