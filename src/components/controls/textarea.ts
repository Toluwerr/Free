import { createElement } from "../../core/index.js";
import type { ComponentHandle } from "../contract.js";
import { createField, fieldDefaults } from "./field.js";
import type { FieldProps } from "./field.js";

export type TextareaResize = "none" | "vertical" | "horizontal" | "both";

export interface TextareaProps extends FieldProps {
  rows: number;
  resize: TextareaResize;
}

export type TextareaOptions = Pick<TextareaProps, "label"> & Partial<Omit<TextareaProps, "label">>;
export type TextareaHandle = ComponentHandle<TextareaProps, HTMLTextAreaElement>;

export function createTextarea(
  options: TextareaOptions,
  ownerDocument?: Document
): TextareaHandle {
  const field = createElement("textarea", {
    attributes: { "data-ui-field": true }
  }, ownerDocument);

  return createField<TextareaProps, HTMLTextAreaElement>(field, {
    ...fieldDefaults(options),
    rows: options.rows ?? 4,
    resize: options.resize ?? "vertical"
  }, value => {
    if (value.includes("\r")) throw new RangeError("Textarea values must use LF line endings");
  }, (handle, props) => {
    if (!Number.isSafeInteger(props.rows) || props.rows < 1 ||
      props.rows > 2147483647 || !["none", "vertical", "horizontal", "both"].includes(props.resize)) {
      throw new TypeError("Invalid textarea properties");
    }

    handle.update({
      attributes: { rows: props.rows },
      styles: { resize: props.resize }
    });
  });
}
