import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { getIconBody } from "./generated-icons.js";
import type { IconName } from "./generated-icons.js";

export { iconNames } from "./generated-icons.js";
export type { IconName } from "./generated-icons.js";

export type IconSize = "small" | "medium" | "large";
export type IconTone = "default" | "secondary" | "accent" | "danger" | "inherit";

export interface IconProps {
  name: IconName;
  size: IconSize;
  tone: IconTone;
  label: string;
}

const { color, size } = defaultTokens;
const sizes = { small: size.iconSm, medium: size.iconMd, large: size.iconLg } as const;
const tones = {
  default: color.text,
  secondary: color.textSecondary,
  accent: color.accentText,
  danger: color.danger,
  inherit: "inherit"
} as const;
const namespace = "http://www.w3.org/2000/svg";

export function createIcon(
  options: Pick<IconProps, "name"> & Partial<Omit<IconProps, "name">>,
  ownerDocument?: Document
): ComponentHandle<IconProps, HTMLSpanElement> {
  const handle = createElement("span", {
    styles: { display: "inline-flex", "align-items": "center", "justify-content": "center", "flex-shrink": "0", "vertical-align": "middle", "line-height": "0" }
  }, ownerDocument);
  const document = handle.element.ownerDocument;
  const svg = document.createElementNS(namespace, "svg");
  for (const [name, value] of Object.entries({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
    focusable: "false"
  })) svg.setAttribute(name, value);
  svg.style.display = "block";
  handle.element.append(svg);

  return createComponent<IconProps, HTMLSpanElement>(handle, {
    name: options.name,
    size: options.size ?? "medium",
    tone: options.tone ?? "default",
    label: options.label ?? ""
  }, (element, props, previous) => {
    if (!Object.hasOwn(sizes, props.size) || !Object.hasOwn(tones, props.tone)) {
      throw new TypeError("Invalid icon size or tone");
    }
    const body = getIconBody(props.name);
    if (previous?.name !== props.name) {
      const Parser = document.defaultView?.DOMParser ?? DOMParser;
      const parsed = new Parser().parseFromString(
        `<svg xmlns="${namespace}">${body}</svg>`,
        "image/svg+xml"
      );
      if (parsed.documentElement.localName !== "svg") throw new Error("Invalid icon geometry");
      svg.replaceChildren(...Array.from(parsed.documentElement.children, child => document.importNode(child, true)));
    }
    svg.setAttribute("width", sizes[props.size]);
    svg.setAttribute("height", sizes[props.size]);
    const named = props.label.trim().length > 0;
    element.update({
      attributes: { role: named ? "img" : null, "aria-label": named ? props.label : null, "aria-hidden": named ? null : "true" },
      styles: { color: tones[props.tone], width: sizes[props.size], height: sizes[props.size] }
    });
  });
}
