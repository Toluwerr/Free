import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createInput } from "./input.js";

export interface ColorPickerProps {
  label: string;
  value: string;
  disabled: boolean;
  onChange: ((value: string) => void) | null;
}
export type ColorPickerHandle = ComponentHandle<ColorPickerProps, HTMLDivElement>;

const { color, radius, state, size, space } = defaultTokens;
const style = `
input[data-ui-color-picker] { box-sizing: border-box; appearance: none; width: ${size.controlMd}; height: ${size.controlMd}; flex-shrink: 0; padding: 4px; border: 1px solid ${color.borderStrong}; border-radius: ${radius.md}; background: ${color.surface}; cursor: pointer; }
input[data-ui-color-picker]::-webkit-color-swatch-wrapper { padding: 0; }
input[data-ui-color-picker]::-webkit-color-swatch { border: 0; border-radius: ${radius.sm}; }
input[data-ui-color-picker]::-moz-color-swatch { border: 0; border-radius: ${radius.sm}; }
input[data-ui-color-picker]:focus-visible { outline: ${state.focusWidth} solid ${state.focusRing}; outline-offset: ${state.focusOffset}; }
input[data-ui-color-picker]:disabled { opacity: .55; cursor: default; }
`;
function valid(value: string) { return /^#[\da-f]{6}$/iu.test(value); }

export function createColorPicker(options: Pick<ColorPickerProps, "label"> & Partial<ColorPickerProps>, ownerDocument?: Document): ColorPickerHandle {
  const box = createElement("div", { attributes: { role: "group" }, styles: { display: "inline-flex", "align-items": "center", gap: space.xs } }, ownerDocument);
  const document = box.element.ownerDocument;
  const native = createElement("input", { attributes: { type: "color", "data-ui-color-picker": true } }, document);
  const hex = createInput({ label: options.label + " hex", onChange: value => {
    if (valid(value)) commit(value);
    else hex.setProps({ value: component.props.value });
  } }, document);
  hex.update({ styles: { width: "105px", "font-variant-numeric": "tabular-nums" } });
  box.append(native).append(hex);
  const component = createComponent<ColorPickerProps, HTMLDivElement>(box, {
    label: options.label, value: options.value ?? "#A84F20", disabled: options.disabled ?? false, onChange: options.onChange ?? null
  }, (handle, props) => {
    if (!props.label.trim() || !valid(props.value)) throw new TypeError("Color picker requires a six-digit hexadecimal color");
    handle.update({ attributes: { "aria-label": props.label } });
    native.update({ attributes: { "aria-label": props.label, disabled: props.disabled } });
    native.element.value = props.value.toLowerCase();
    hex.setProps({ label: props.label + " hex", value: props.value, disabled: props.disabled });
  });
  function commit(value: string) {
    if (component.props.disabled) return;
    const normalized = value.toUpperCase();
    if (normalized !== component.props.value) {
      component.setProps({ value: normalized });
      component.props.onChange?.(normalized);
    } else hex.setProps({ value: normalized });
  }
  native.on("change", () => commit(native.element.value));
  registerElementStyle(native, style);
  return component;
}
