import { createElement, registerElementStyle } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIconButton } from "./icon-button.js";
import { fieldStyle } from "./field-style.js";
import { defaultTokens } from "../../theme/index.js";

export interface NumberStepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  name: string;
  onChange: ((value: number) => void) | null;
}

export type NumberStepperHandle = ComponentHandle<NumberStepperProps, HTMLDivElement>;

export function createNumberStepper(options: Pick<NumberStepperProps, "label"> & Partial<Omit<NumberStepperProps, "label">>, ownerDocument?: Document): NumberStepperHandle {
  const container = createElement("div", { attributes: { role: "group", "data-ui-number-stepper": true }, styles: { display: "inline-flex", gap: defaultTokens.space.xs, "align-items": "center", "min-width": "0" } }, ownerDocument);
  const document = container.element.ownerDocument;
  const input = createElement("input", { attributes: { type: "number", "data-ui-field": true, "data-size": "medium", required: true }, styles: { width: "88px", "text-align": "center", "font-variant-numeric": "tabular-nums", appearance: "textfield" } }, document);
  const minus = createIconButton({ label: "Decrease " + options.label, icon: "minus", variant: "secondary", onClick: () => step(-1) }, document);
  const plus = createIconButton({ label: "Increase " + options.label, icon: "plus", variant: "secondary", onClick: () => step(1) }, document);
  container.append(minus).append(input).append(plus);
  registerElementStyle(input, fieldStyle + `[data-ui-number-stepper] input::-webkit-inner-spin-button, [data-ui-number-stepper] input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }`);
  function configure(element: HTMLInputElement, props: Readonly<NumberStepperProps>) {
    element.min = String(props.min);
    element.max = String(props.max);
    element.step = String(props.step);
    element.valueAsNumber = props.value;
  }
  const component = createComponent<NumberStepperProps, HTMLDivElement>(container, {
    label: options.label, value: options.value ?? options.min ?? 0, min: options.min ?? 0, max: options.max ?? 100, step: options.step ?? 1,
    disabled: options.disabled ?? false, name: options.name ?? "", onChange: options.onChange ?? null
  }, (handle, props) => {
    if (!props.label.trim() || ![props.value, props.min, props.max, props.step].every(Number.isFinite) || props.min > props.max || props.step <= 0) throw new RangeError("Invalid number stepper range");
    const probe = document.createElement("input");
    probe.type = "number";
    configure(probe, props);
    if (!probe.validity.valid || probe.valueAsNumber !== props.value) throw new RangeError("Value must be in range and aligned to the step");
    probe.stepDown();
    const lower = probe.valueAsNumber;
    probe.valueAsNumber = props.value;
    probe.stepUp();
    const upper = probe.valueAsNumber;
    configure(input.element, props);
    input.update({ attributes: { "aria-label": props.label, disabled: props.disabled, name: props.name || null } });
    handle.update({ attributes: { "aria-label": props.label } });
    minus.setProps({ label: "Decrease " + props.label, disabled: props.disabled || lower >= props.value });
    plus.setProps({ label: "Increase " + props.label, disabled: props.disabled || upper <= props.value });
  });
  function commit(value: number) {
    if (value === component.props.value) return;
    component.setProps({ value });
    component.props.onChange?.(value);
  }
  function step(direction: number) {
    if (component.props.disabled) return;
    input.element.valueAsNumber = component.props.value;
    if (direction < 0) input.element.stepDown();
    else input.element.stepUp();
    if (input.element.validity.valid) commit(input.element.valueAsNumber);
    else input.element.valueAsNumber = component.props.value;
  }
  input.on("change", () => {
    if (component.props.disabled) return;
    if (input.element.validity.valid && Number.isFinite(input.element.valueAsNumber)) commit(input.element.valueAsNumber);
    else input.element.valueAsNumber = component.props.value;
  });
  return component;
}
