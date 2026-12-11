import { createElement, registerElementStyle } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import type { FieldSize } from "./field.js";
import { fieldStyle } from "./field-style.js";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  value: string | null;
  placeholder: string;
  size: FieldSize;
  name: string;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  onChange: ((value: string | null, event: Event) => void) | null;
}

export type SelectHandle = ComponentHandle<SelectProps, HTMLSelectElement>;

export function createSelect(
  items: readonly SelectOption[],
  options: Pick<SelectProps, "label"> & Partial<Omit<SelectProps, "label">>,
  ownerDocument?: Document
): SelectHandle {
  const values = new Set<string>();
  for (const item of items) {
    if (!item.value.trim() || !item.label.trim() || values.has(item.value)) {
      throw new TypeError("Select options require unique nonempty values and labels");
    }
    values.add(item.value);
  }

  function validate(props: Readonly<SelectProps>): void {
    if (!props.label.trim() || !props.placeholder.trim() ||
      !["small", "medium", "large"].includes(props.size) ||
      (props.value !== null && !values.has(props.value)) ||
      [props.disabled, props.required, props.invalid].some(value => typeof value !== "boolean")) {
      throw new TypeError("Invalid select properties");
    }
  }

  const initial: SelectProps = {
    label: options.label,
    value: options.value ?? null,
    placeholder: options.placeholder ?? "Select an option",
    size: options.size ?? "medium",
    name: options.name ?? "",
    disabled: options.disabled ?? false,
    required: options.required ?? false,
    invalid: options.invalid ?? false,
    onChange: options.onChange ?? null
  };
  validate(initial);

  const select = createElement("select", {
    attributes: { "data-ui-field": true }
  }, ownerDocument);
  const document = select.element.ownerDocument;
  const placeholder = createElement("option", {
    attributes: { value: "", disabled: true, hidden: true },
    text: initial.placeholder
  }, document);
  select.append(placeholder);

  for (const item of items) {
    select.append(createElement("option", {
      attributes: { value: item.value, disabled: item.disabled ?? false },
      text: item.label
    }, document));
  }

  const component = createComponent<SelectProps, HTMLSelectElement>(
    select, initial, (handle, props, previous) => {
      validate(props);
      handle.update({ attributes: {
        "aria-label": props.label,
        "data-size": props.size,
        name: props.name || null,
        disabled: props.disabled,
        required: props.required,
        "aria-invalid": props.invalid ? "true" : null
      } });
      placeholder.update({ text: props.placeholder });

      const value = props.value ?? "";
      const element = handle.element;
      if (!previous) {
        for (const option of element.options) option.defaultSelected = option.value === value;
      }
      if (element.value !== value) element.value = value;
    }
  );

  registerElementStyle(select, fieldStyle);
  select.on("change", event => {
    if (select.element.matches(":disabled")) return;
    const value = select.element.value || null;
    if (component.props.value === value) return;
    component.setProps({ value });
    component.props.onChange?.(value, event);
  });

  return component;
}
