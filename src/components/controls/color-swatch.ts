import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ColorSwatchProps {
  color: string;
  label: string;
  selected: boolean;
  disabled: boolean;
  onSelect: ((color: string) => void) | null;
}
export type ColorSwatchHandle = ComponentHandle<ColorSwatchProps, HTMLButtonElement>;

const { color, state, radius, size } = defaultTokens;
const style = `
button[data-ui-color-swatch] { display: inline-grid; place-items: center; box-sizing: border-box; width: ${size.controlMd}; height: ${size.controlMd}; padding: 4px; border: 1px solid ${color.borderStrong}; border-radius: ${radius.md}; background: ${color.surface}; cursor: pointer; }
button[data-ui-color-swatch][aria-pressed="true"] { border: 2px solid ${color.accent}; padding: 3px; }
button[data-ui-color-swatch]:focus-visible { outline: ${state.focusWidth} solid ${state.focusRing}; outline-offset: ${state.focusOffset}; }
button[data-ui-color-swatch]:disabled { opacity: .55; cursor: default; }
button[data-ui-color-swatch] > span { width: 100%; height: 100%; border-radius: ${radius.sm}; background: repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 0 0 / 8px 8px; overflow: hidden; }
button[data-ui-color-swatch] > span > span { display: block; width: 100%; height: 100%; }
@media (forced-colors: active) { button[data-ui-color-swatch] > span { forced-color-adjust: none; } }
`;

export function createColorSwatch(options: Pick<ColorSwatchProps, "color"> & Partial<ColorSwatchProps>, ownerDocument?: Document): ColorSwatchHandle {
  const button = createElement("button", { attributes: { type: "button", "data-ui-color-swatch": true } }, ownerDocument);
  const document = button.element.ownerDocument;
  const checker = createElement("span", { attributes: { "aria-hidden": "true" } }, document);
  const sample = createElement("span", {}, document);
  checker.append(sample);
  button.append(checker);
  const component = createComponent<ColorSwatchProps, HTMLButtonElement>(button, {
    color: options.color, label: options.label ?? "", selected: options.selected ?? false, disabled: options.disabled ?? false, onSelect: options.onSelect ?? null
  }, (handle, props) => {
    if (!/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/iu.test(props.color)) throw new TypeError("Swatch requires a hexadecimal color");
    handle.update({ attributes: { "aria-label": props.label || props.color, title: props.label || props.color, "aria-pressed": String(props.selected), disabled: props.disabled } });
    sample.update({ styles: { "background-color": props.color } });
  });
  registerElementStyle(button, style);
  button.on("click", () => {
    if (!button.element.matches(":disabled")) component.props.onSelect?.(component.props.color);
  });
  return component;
}
