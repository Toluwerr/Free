import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ScrollState {
  readonly left: number;
  readonly top: number;
  readonly scrollWidth: number;
  readonly scrollHeight: number;
  readonly clientWidth: number;
  readonly clientHeight: number;
}

export interface ScrollAreaProps {
  horizontal: boolean;
  vertical: boolean;
  label: string;
  scrollbar?: "thin" | "auto" | "none";
  gutter?: "auto" | "stable" | "both-edges";
  visibility?: "auto" | "always";
  chain?: "auto" | "contain" | "none";
  inset?: number;
  onScroll?: ((state: ScrollState) => void) | null;
}

export interface ScrollAreaHandle extends ComponentHandle<ScrollAreaProps, HTMLDivElement> {
  getScrollState(): ScrollState;
  scrollTo(options: ScrollToOptions): this;
}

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
      "scrollbar-color": `${color.borderStrong} transparent`
    }
  }, ownerDocument);

  const component = createComponent<ScrollAreaProps, HTMLDivElement>(
    area,
    {
      horizontal: options.horizontal ?? false,
      vertical: options.vertical ?? true,
      label: options.label ?? "Scrollable content",
      scrollbar: options.scrollbar ?? "thin",
      gutter: options.gutter ?? "auto",
      visibility: options.visibility ?? "auto",
      chain: options.chain ?? "auto",
      inset: options.inset ?? 0,
      onScroll: options.onScroll ?? null
    },
    (handle, props) => {
      const scrollbar = props.scrollbar ?? "thin";
      const gutter = props.gutter ?? "auto";
      const visibility = props.visibility ?? "auto";
      const chain = props.chain ?? "auto";
      const inset = props.inset ?? 0;
      if (!["thin", "auto", "none"].includes(scrollbar) ||
        !["auto", "stable", "both-edges"].includes(gutter) ||
        !["auto", "always"].includes(visibility) ||
        !["auto", "contain", "none"].includes(chain)) {
        throw new TypeError("Invalid scroll area options");
      }
      if (!Number.isFinite(inset) || inset < 0) throw new RangeError("Scroll inset must be finite and non-negative");

      const enabled = props.horizontal || props.vertical;
      const overflow = visibility === "always" ? "scroll" : "auto";
      handle.update({
        attributes: {
          role: enabled ? "region" : null,
          "aria-label": enabled ? props.label.trim() || "Scrollable content" : null,
          tabindex: enabled ? 0 : null
        },
        styles: {
          "overflow-x": props.horizontal ? overflow : "hidden",
          "overflow-y": props.vertical ? overflow : "hidden",
          "scrollbar-width": scrollbar,
          "scrollbar-gutter": enabled && scrollbar !== "none" ? gutter === "both-edges" ? "stable both-edges" : gutter : "auto",
          "overscroll-behavior-x": props.horizontal ? chain : "auto",
          "overscroll-behavior-y": props.vertical ? chain : "auto",
          "padding-inline-end": props.vertical && inset > 0 ? inset + "px" : null,
          "padding-block-end": props.horizontal && inset > 0 ? inset + "px" : null
        }
      });
    }
  );

  function getScrollState(): ScrollState {
    if (area.disposed) throw new Error("Element has been disposed");
    const { scrollLeft, scrollTop, scrollWidth, scrollHeight, clientWidth, clientHeight } = area.element;
    return { left: scrollLeft, top: scrollTop, scrollWidth, scrollHeight, clientWidth, clientHeight };
  }

  const result = component as ScrollAreaHandle;
  Object.defineProperties(result, {
    getScrollState: { value: getScrollState },
    scrollTo: {
      value(options: ScrollToOptions) {
        if (area.disposed) throw new Error("Element has been disposed");
        area.element.scrollTo(options);
        return result;
      }
    }
  });
  area.on("scroll", () => {
    result.props.onScroll?.(getScrollState());
  });
  return result;
}
