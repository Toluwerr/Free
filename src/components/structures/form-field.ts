import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "../content/text.js";

export interface FormFieldProps {
  label: string;
  description: string;
  error: string;
  required: boolean;
}
export type FormFieldHandle = ComponentHandle<FormFieldProps, HTMLDivElement> & { readonly control: ElementHandle<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>; };
let nextId = 0;

export function createFormField(control: ElementHandle<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>, options: Pick<FormFieldProps, "label"> & Partial<FormFieldProps>): FormFieldHandle {
  if (control.disposed || !["INPUT", "SELECT", "TEXTAREA"].includes(control.element.tagName)) throw new TypeError("Expected an active native form control");
  const document = control.element.ownerDocument;
  const { space, typography, color } = defaultTokens;
  const container = createElement("div", { styles: { display: "grid", gap: space.xs, "min-width": "0" } }, document);
  const id = "ui-field-" + ++nextId;
  const targetId = control.element.id || id;
  const label = createElement("label", { attributes: { for: targetId }, styles: { color: color.text, font: `${typography.weightMedium} ${typography.sizeSm}/${typography.lineHeightNormal} ${typography.fontFamily}` } }, document);
  const description = createText({ variant: "caption", tone: "secondary" }, document);
  const error = createText({ variant: "caption", tone: "danger" }, document);
  description.update({ attributes: { id: id + "-description" } });
  error.update({ attributes: { id: id + "-error", role: "status" } });
  const previousDescriptions = (control.element.getAttribute("aria-describedby") ?? "").split(/\s+/u).filter(Boolean);
  container.append(label).append(control).append(description).append(error);
  const component = createComponent<FormFieldProps, HTMLDivElement>(container, {
    label: options.label, description: options.description ?? "", error: options.error ?? "", required: options.required ?? control.element.required
  }, (_, props) => {
    if (!props.label.trim()) throw new TypeError("Form field requires a label");
    label.update({ text: props.label + (props.required ? " *" : "") });
    description.setProps({ text: props.description });
    error.setProps({ text: props.error });
    description.update({ styles: { display: props.description ? null : "none" } });
    error.update({ styles: { display: props.error ? null : "none" } });
    const ids = [...previousDescriptions, ...(props.description ? [id + "-description"] : []), ...(props.error ? [id + "-error"] : [])];
    control.update({ attributes: { id: targetId, "aria-label": props.label, "aria-describedby": ids.join(" ") || null, "aria-invalid": props.error ? "true" : null, required: props.required } });
  }) as FormFieldHandle;
  Object.defineProperty(component, "control", { value: control });
  return component;
}
