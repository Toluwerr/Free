import { createElement } from "../../core/index.js";
import type { ComponentHandle } from "../contract.js";
import { createField, fieldDefaults } from "./field.js";
import type { FieldProps } from "./field.js";

export type { FieldSize } from "./field.js";

export type InputType = "text" | "search" | "email" | "password" | "tel" | "url" | "number";
export type InputProps = FieldProps;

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

  return createField(input, fieldDefaults(options), value => {
    const probe = input.element.ownerDocument.createElement("input");
    probe.type = type;
    probe.value = value;
    if (probe.value !== value) throw new RangeError("Invalid value for input type");
  });
}
