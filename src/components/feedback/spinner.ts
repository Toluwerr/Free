import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type SpinnerSize = "small" | "medium" | "large";
export type SpinnerTone = "accent" | "default" | "inherit";

export interface SpinnerProps {
  label: string;
  size: SpinnerSize;
  tone: SpinnerTone;
}

export type SpinnerHandle = ComponentHandle<SpinnerProps, HTMLSpanElement>;

const { color } = defaultTokens;
const colors = { accent: color.accent, default: color.text, inherit: "inherit" } as const;

const spinnerStyle = `
[data-ui-spinner] {
  display: inline-flex;
  flex-shrink: 0;
  vertical-align: middle;
  width: 20px;
  height: 20px;
  box-sizing: border-box;
}
[data-ui-spinner][data-size="small"] {
  width: 14px;
  height: 14px;
}
[data-ui-spinner][data-size="large"] {
  width: 28px;
  height: 28px;
}
[data-ui-spinner]::before {
  content: "";
  display: block;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-bottom-color: transparent;
  border-radius: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  [data-ui-spinner]::before {
    animation: ui-spinner-rotate 0.8s linear infinite;
  }
}
@keyframes ui-spinner-rotate {
  to { transform: rotate(360deg); }
}
@media (forced-colors: active) {
  [data-ui-spinner]::before {
    forced-color-adjust: none;
    border-color: CanvasText;
    border-right-color: transparent;
    border-bottom-color: transparent;
  }
}
`;

export function createSpinner(
  options: Partial<SpinnerProps> = {},
  ownerDocument?: Document
): SpinnerHandle {
  const spinner = createElement("span", {
    attributes: { "data-ui-spinner": true }
  }, ownerDocument);

  const component = createComponent<SpinnerProps, HTMLSpanElement>(spinner, {
    label: options.label ?? "Loading",
    size: options.size ?? "medium",
    tone: options.tone ?? "accent"
  }, (handle, props) => {
    if (typeof props.label !== "string" ||
      !["small", "medium", "large"].includes(props.size) ||
      !Object.hasOwn(colors, props.tone)) {
      throw new TypeError("Invalid spinner properties");
    }
    const named = Boolean(props.label.trim());
    handle.update({
      attributes: {
        "data-size": props.size,
        role: named ? "progressbar" : null,
        "aria-label": named ? props.label : null,
        "aria-hidden": named ? null : "true"
      },
      styles: { color: colors[props.tone] }
    });
  });

  registerElementStyle(spinner, spinnerStyle);
  return component;
}
