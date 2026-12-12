import { registerElementStyle } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { fieldStyle } from "./field-style.js";

export type FieldSize = "small" | "medium" | "large";

export interface FieldProps {
  label: string;
  value: string;
  placeholder: string;
  size: FieldSize;
  name: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  onInput: ((value: string, event: Event) => void) | null;
  onChange: ((value: string, event: Event) => void) | null;
}

export function fieldDefaults(options: Pick<FieldProps, "label"> & Partial<FieldProps>): FieldProps {
  return {
    label: options.label,
    value: options.value ?? "",
    placeholder: options.placeholder ?? "",
    size: options.size ?? "medium",
    name: options.name ?? "",
    disabled: options.disabled ?? false,
    readOnly: options.readOnly ?? false,
    required: options.required ?? false,
    invalid: options.invalid ?? false,
    onInput: options.onInput ?? null,
    onChange: options.onChange ?? null
  };
}

export function createField<P extends FieldProps, E extends HTMLInputElement | HTMLTextAreaElement>(
  field: ElementHandle<E>,
  initial: P,
  validateValue: (value: string) => void,
  renderExtra?: (handle: ElementHandle<E>, props: Readonly<P>) => void
): ComponentHandle<P, E> {
  const component = createComponent<P, E>(field, initial, (handle, props, previous) => {
    if (!props.label.trim() || !["small", "medium", "large"].includes(props.size)) {
      throw new TypeError("Invalid field properties");
    }

    const element = handle.element;
    if (element.value !== props.value) validateValue(props.value);
    renderExtra?.(handle, props);

    handle.update({ attributes: {
      "aria-label": props.label,
      "data-size": props.size,
      placeholder: props.placeholder,
      name: props.name || null,
      disabled: props.disabled,
      readonly: props.readOnly,
      required: props.required,
      "aria-invalid": props.invalid ? "true" : null
    } });

    if (!previous) element.defaultValue = props.value;
    if (element.value !== props.value) element.value = props.value;
  });

  registerElementStyle(field, fieldStyle);

  function syncValue(): string {
    const value = field.element.value;
    if (component.props.value !== value) component.setProps({ value } as Partial<P>);
    return value;
  }

  field.on("input", event => {
    if (field.element.matches(":disabled") || field.element.readOnly) return;
    const value = syncValue();
    component.props.onInput?.(value, event);
  });

  field.on("change", event => {
    if (field.element.matches(":disabled") || field.element.readOnly) return;
    const value = syncValue();
    component.props.onChange?.(value, event);
  });

  return component;
}
