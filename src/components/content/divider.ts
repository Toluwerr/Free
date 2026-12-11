import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface DividerProps {
  orientation: "horizontal" | "vertical";
  decorative: boolean;
}

export function createDivider(
  options: Partial<DividerProps> = {},
  ownerDocument?: Document
): ComponentHandle<DividerProps, HTMLHRElement> {
  const divider = createElement("hr", {
    styles: {
      display: "block",
      "box-sizing": "border-box",
      "align-self": "stretch",
      "flex-shrink": "0",
      margin: "0",
      padding: "0",
      border: "none",
      background: defaultTokens.color.border
    }
  }, ownerDocument);

  return createComponent<DividerProps, HTMLHRElement>(
    divider,
    {
      orientation: options.orientation ?? "horizontal",
      decorative: options.decorative ?? false
    },
    (handle, props) => {
      if (props.orientation !== "horizontal" && props.orientation !== "vertical") {
        throw new TypeError("Invalid divider orientation");
      }

      const vertical = props.orientation === "vertical";
      handle.update({
        attributes: {
          role: props.decorative ? "presentation" : "separator",
          "aria-hidden": props.decorative ? "true" : null,
          "aria-orientation": props.decorative ? null : props.orientation
        },
        styles: {
          width: vertical ? "1px" : "auto",
          height: vertical ? "auto" : "1px",
          "min-height": vertical ? "1px" : null,
          "min-width": vertical ? null : "1px"
        }
      });
    }
  );
}
