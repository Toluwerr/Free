import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { fieldStyle } from "./field-style.js";

export interface FilePickerProps {
  label: string;
  accept: string;
  multiple: boolean;
  disabled: boolean;
  required: boolean;
  name: string;
  onChange: ((files: readonly File[]) => void) | null;
}
export type FilePickerHandle = ComponentHandle<FilePickerProps, HTMLInputElement> & {
  readonly files: readonly File[];
  clear(): void;
};

const { color, space, radius, typography } = defaultTokens;
const style = fieldStyle + `
input[data-ui-file-picker] { width: 100%; cursor: pointer; }
input[data-ui-file-picker]::file-selector-button { border: 0; border-radius: ${radius.sm}; padding: ${space.xs} ${space.sm}; margin-inline-end: ${space.sm}; background: ${color.surfaceInset}; color: ${color.text}; font: ${typography.weightMedium} ${typography.sizeSm} ${typography.fontFamily}; cursor: inherit; }
input[data-ui-file-picker]:disabled { cursor: default; }
`;

export function createFilePicker(options: Pick<FilePickerProps, "label"> & Partial<FilePickerProps>, ownerDocument?: Document): FilePickerHandle {
  const input = createElement("input", { attributes: { type: "file", "data-ui-field": true, "data-ui-file-picker": true, "data-size": "medium" } }, ownerDocument);
  const component = createComponent<FilePickerProps, HTMLInputElement>(input, {
    label: options.label, accept: options.accept ?? "", multiple: options.multiple ?? false, disabled: options.disabled ?? false,
    required: options.required ?? false, name: options.name ?? "", onChange: options.onChange ?? null
  }, (handle, props, previous) => {
    if (!props.label.trim()) throw new TypeError("File picker requires a label");
    if (previous && previous.multiple && !props.multiple && (handle.element.files?.length ?? 0) > 1) handle.element.value = "";
    handle.update({ attributes: { "aria-label": props.label, accept: props.accept || null, multiple: props.multiple, disabled: props.disabled, required: props.required, name: props.name || null } });
  }) as FilePickerHandle;
  Object.defineProperties(component, {
    files: { get: () => Object.freeze(Array.from(input.element.files ?? [])) },
    clear: { value: () => { if (!component.disposed) input.element.value = ""; } }
  });
  registerElementStyle(input, style);
  input.on("change", () => {
    if (!input.element.matches(":disabled")) component.props.onChange?.(component.files);
  });
  return component;
}
