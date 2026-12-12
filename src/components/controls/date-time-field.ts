import { createElement } from "../../core/index.js";
import type { ComponentHandle } from "../contract.js";
import { createField, fieldDefaults } from "./field.js";
import type { FieldProps } from "./field.js";

export type DateTimeKind = "date" | "time" | "datetime-local" | "month" | "week";
export interface DateTimeFieldProps extends FieldProps {
  min: string;
  max: string;
  step: number | "any" | null;
}
export interface DateTimeFieldOptions extends Partial<DateTimeFieldProps> {
  label: string;
  kind?: DateTimeKind;
}
export type DateTimeFieldHandle = ComponentHandle<DateTimeFieldProps, HTMLInputElement>;

export function createDateTimeField(options: DateTimeFieldOptions, ownerDocument?: Document): DateTimeFieldHandle {
  const kind = options.kind ?? "date";
  if (!["date", "time", "datetime-local", "month", "week"].includes(kind)) throw new TypeError("Invalid date/time kind");
  const input = createElement("input", { attributes: { type: kind, "data-ui-field": true } }, ownerDocument);
  const probe = input.element.ownerDocument.createElement("input");
  probe.type = kind;
  function parse(value: string): number {
    probe.value = value;
    if (value && !probe.value) throw new RangeError("Invalid date/time value");
    return probe.valueAsNumber;
  }
  return createField(input, { ...fieldDefaults(options), min: options.min ?? "", max: options.max ?? "", step: options.step ?? null }, value => {
    parse(value);
    if (probe.value !== value) throw new RangeError("Use the normalized native date/time format");
  }, (handle, props) => {
    const min = parse(props.min);
    const max = parse(props.max);
    if (props.min && props.max && min > max) throw new RangeError("Minimum exceeds maximum");
    if (props.step !== null && props.step !== "any" && (!Number.isFinite(props.step) || props.step <= 0)) throw new RangeError("Invalid date/time step");
    handle.update({ attributes: { min: props.min || null, max: props.max || null, step: props.step } });
  });
}
