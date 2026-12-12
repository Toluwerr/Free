import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ButtonGroupProps {
  label: string;
  orientation: "horizontal" | "vertical";
  connected: boolean;
}

export type ButtonGroupHandle = ComponentHandle<ButtonGroupProps, HTMLDivElement>;

const { space } = defaultTokens;
const style = `
[data-ui-button-group] { display: inline-flex; align-items: stretch; min-width: 0; gap: ${space.xs}; }
[data-ui-button-group][data-orientation="vertical"] { flex-direction: column; }
[data-ui-button-group][data-connected] { gap: 1px; }
[data-ui-button-group][data-connected][data-orientation="horizontal"] > button[data-ui-button]:not(:first-child) { border-start-start-radius: 0; border-end-start-radius: 0; }
[data-ui-button-group][data-connected][data-orientation="horizontal"] > button[data-ui-button]:not(:last-child) { border-start-end-radius: 0; border-end-end-radius: 0; }
[data-ui-button-group][data-connected][data-orientation="vertical"] > button[data-ui-button]:not(:first-child) { border-start-start-radius: 0; border-start-end-radius: 0; }
[data-ui-button-group][data-connected][data-orientation="vertical"] > button[data-ui-button]:not(:last-child) { border-end-start-radius: 0; border-end-end-radius: 0; }
[data-ui-button-group] > button:focus-visible { position: relative; z-index: 1; }
`;

export function createButtonGroup(options: Pick<ButtonGroupProps, "label"> & Partial<Omit<ButtonGroupProps, "label">>, ownerDocument?: Document): ButtonGroupHandle {
  const group = createElement("div", { attributes: { "data-ui-button-group": true, role: "group" } }, ownerDocument);
  const component = createComponent<ButtonGroupProps, HTMLDivElement>(group, {
    label: options.label, orientation: options.orientation ?? "horizontal", connected: options.connected ?? true
  }, (handle, props) => {
    if (!props.label.trim() || !["horizontal", "vertical"].includes(props.orientation)) throw new TypeError("Invalid button group");
    handle.update({ attributes: { "aria-label": props.label, "data-orientation": props.orientation, "data-connected": props.connected } });
  });
  registerElementStyle(group, style);
  return component;
}
