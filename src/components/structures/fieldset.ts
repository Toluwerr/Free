import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface FieldsetProps { label: string; disabled: boolean; }
export type FieldsetHandle = ComponentHandle<FieldsetProps, HTMLFieldSetElement> & { readonly content: ElementHandle<HTMLDivElement>; };

export function createFieldset(options: Pick<FieldsetProps, "label"> & Partial<FieldsetProps>, ownerDocument?: Document): FieldsetHandle {
  const { color, radius, space, typography } = defaultTokens;
  const fieldset = createElement("fieldset", { styles: { margin: "0", padding: space.md, border: "1px solid " + color.border, "border-radius": radius.md, "min-width": "0", "box-sizing": "border-box" } }, ownerDocument);
  const document = fieldset.element.ownerDocument;
  const legend = createElement("legend", { styles: { padding: "0 " + space.xs, font: `${typography.weightMedium} ${typography.sizeSm}/${typography.lineHeightNormal} ${typography.fontFamily}`, color: color.text } }, document);
  const content = createElement("div", { styles: { display: "grid", gap: space.sm, "min-width": "0" } }, document);
  fieldset.append(legend).append(content);
  const component = createComponent<FieldsetProps, HTMLFieldSetElement>(fieldset, {
    label: options.label, disabled: options.disabled ?? false
  }, (handle, props) => {
    if (!props.label.trim()) throw new TypeError("Fieldset requires a label");
    legend.update({ text: props.label });
    handle.update({ attributes: { disabled: props.disabled } });
  }) as FieldsetHandle;
  Object.defineProperty(component, "content", { value: content });
  return component;
}
