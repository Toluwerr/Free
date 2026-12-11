import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ScrollAreaProps {
  horizontal: boolean;
  vertical: boolean;
  label: string;
}

export type ScrollAreaHandle = ComponentHandle<ScrollAreaProps, HTMLDivElement>;

const { color } = defaultTokens;

export function createScrollArea(
  options: Partial<ScrollAreaProps> = {},
  ownerDocument?: Document
): ScrollAreaHandle {
  const area = createElement("div", {
    styles: {
      "box-sizing": "border-box",
      "min-width": "0px",
      "min-height": "0px",
      "scrollbar-width": "thin",
      "scrollbar-color": `${color.borderStrong} transparent`
    }
  }, ownerDocument);

  return createComponent<ScrollAreaProps, HTMLDivElement>(
    area,
    {
      horizontal: options.horizontal ?? false,
      vertical: options.vertical ?? true,
      label: options.label ?? "Scrollable content"
    },
    (handle, props) => {
      const enabled = props.horizontal || props.vertical;
      handle.update({
        attributes: {
          role: enabled ? "region" : null,
          "aria-label": enabled ? props.label.trim() || "Scrollable content" : null,
          tabindex: enabled ? 0 : null
        },
        styles: {
          "overflow-x": props.horizontal ? "auto" : "hidden",
          "overflow-y": props.vertical ? "auto" : "hidden"
        }
      });
    }
  );
}
