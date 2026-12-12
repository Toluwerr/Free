import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createButton } from "../controls/button.js";

export interface NavigationStep { id: string; label: string; disabled?: boolean; }
export interface StepNavigationProps {
  label: string;
  current: string;
  completed: readonly string[];
  disabled: boolean;
  onChange: ((id: string) => void) | null;
}
export type StepNavigationHandle = ComponentHandle<StepNavigationProps, HTMLElement>;

export function createStepNavigation(steps: readonly NavigationStep[], options: Pick<StepNavigationProps, "label" | "current"> & Partial<StepNavigationProps>, ownerDocument?: Document): StepNavigationHandle {
  const entries = steps.map(step => ({ ...step }));
  const ids = new Set(entries.map(step => step.id));
  if (!entries.length || ids.size !== entries.length || entries.some(step => !step.id.trim() || !step.label.trim())) throw new TypeError("Invalid navigation steps");
  const { space } = defaultTokens;
  const nav = createElement("nav", {}, ownerDocument);
  const document = nav.element.ownerDocument;
  const list = createElement("ol", { styles: { display: "flex", "flex-wrap": "wrap", gap: space.sm, margin: "0", padding: "0", "list-style": "none" } }, document);
  nav.append(list);
  const buttons = entries.map((step, i) => {
    const row = createElement("li", {}, document);
    const button = createButton({ label: (i + 1) + ". " + step.label, variant: "ghost", onClick: () => {
      if (component.props.disabled || step.disabled || !component.props.onChange || component.props.current === step.id) return;
      component.setProps({ current: step.id });
      component.props.onChange?.(step.id);
    } }, document);
    row.append(button); list.append(row);
    return button;
  });
  const component = createComponent<StepNavigationProps, HTMLElement>(nav, { label: options.label, current: options.current, completed: options.completed ?? [], disabled: options.disabled ?? false, onChange: options.onChange ?? null }, (handle, props) => {
    const completed = new Set(props.completed);
    if (!props.label.trim() || !ids.has(props.current) || completed.size !== props.completed.length || [...completed].some(id => !ids.has(id))) throw new TypeError("Invalid step navigation state");
    handle.update({ attributes: { "aria-label": props.label } });
    entries.forEach((step, i) => {
      const button = buttons[i]!;
      const current = step.id === props.current;
      const done = completed.has(step.id);
      button.setProps({ label: (i + 1) + ". " + step.label, variant: current ? "primary" : "ghost", disabled: props.disabled || Boolean(step.disabled) || !props.onChange, icon: done && !current ? "check" : null });
      button.update({ attributes: { "aria-current": current ? "step" : null, "aria-label": (i + 1) + ". " + step.label + (done ? ", completed" : "") } });
    });
  });
  return component;
}
