import { createElement, registerElementStyle } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { fieldStyle } from "./field-style.js";

export type InputType = "text" | "search" | "email" | "password" | "tel" | "url" | "number";
export type FieldSize = "small" | "medium" | "large";

export interface InputProps {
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

export interface InputOptions extends Partial<Omit<InputProps, "label">> {
  label: string;
  type?: InputType;
}

export type InputHandle = ComponentHandle<InputProps, HTMLInputElement>;

const types: readonly InputType[] = ["text", "search", "email", "password", "tel", "url", "number"];

export function createInput(
  options: InputOptions,
  ownerDocument?: Document
): InputHandle {
  const type = options.type ?? "text";
  if (!types.includes(type)) throw new TypeError("Invalid input type");

  const input = createElement("input", {
    attributes: { "data-ui-field": true, type }
  }, ownerDocument);

  const component = createComponent<InputProps, HTMLInputElement>(
    input,
    {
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
    },
    (handle, props, previous) => {
      if (!props.label.trim() || !["small", "medium", "large"].includes(props.size)) {
        throw new TypeError("Invalid input properties");
      }

      const element = handle.element;
      if (element.value !== props.value) {
        const probe = element.ownerDocument.createElement("input");
        probe.type = type;
        probe.value = props.value;
        if (probe.value !== props.value) throw new RangeError("Invalid value for input type");
      }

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
    }
  );

  registerElementStyle(input, fieldStyle);

  function syncValue(): string {
    const value = input.element.value;
    if (component.props.value !== value) component.setProps({ value });
    return value;
  }

  input.on("input", event => {
    if (input.element.matches(":disabled") || input.element.readOnly) return;
    const value = syncValue();
    component.props.onInput?.(value, event);
  });

  input.on("change", event => {
    if (input.element.matches(":disabled") || input.element.readOnly) return;
    const value = syncValue();
    component.props.onChange?.(value, event);
  });

  return component;
}
