import { createElement } from "../core/index.js";
import type { ElementHandle, LayoutProperties, LayoutValue } from "../core/index.js";

export type BoxOptions = LayoutProperties;
export type ContentContainerOptions = LayoutProperties;
export interface SpacerOptions {
  size?: LayoutValue;
  grow?: number;
}

export function createBox(
  options: BoxOptions = {},
  ownerDocument?: Document
): ElementHandle<HTMLDivElement> {
  return createElement("div", {
    styles: {
      "box-sizing": "border-box",
      "min-width": "0px",
      "min-height": "0px"
    },
    layout: options
  }, ownerDocument);
}

export function createContainer(
  options: ContentContainerOptions = {},
  ownerDocument?: Document
): ElementHandle<HTMLDivElement> {
  return createElement("div", {
    styles: {
      "box-sizing": "border-box",
      "min-width": "0px",
      "min-height": "0px",
      width: "100%",
      "margin-left": "auto",
      "margin-right": "auto"
    },
    layout: options
  }, ownerDocument);
}

export function createSpacer(
  options: SpacerOptions = {},
  ownerDocument?: Document
): ElementHandle<HTMLDivElement> {
  const fixed = options.size !== undefined;
  return createElement("div", {
    attributes: { "aria-hidden": "true" },
    styles: {
      "box-sizing": "border-box",
      "min-width": "0px",
      "min-height": "0px",
      "pointer-events": "none"
    },
    layout: {
      basis: options.size ?? 0,
      grow: options.grow ?? (fixed ? 0 : 1),
      shrink: fixed ? 0 : 1
    }
  }, ownerDocument);
}
