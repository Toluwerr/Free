import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { bindPointerDrag } from "../../interaction/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface SplitViewProps {
  orientation: "horizontal" | "vertical";
  position: number;
  minimum: number;
  maximum: number;
  label: string;
  onChange: ((position: number) => void) | null;
}

export interface SplitViewHandle extends ComponentHandle<SplitViewProps, HTMLDivElement> {
  readonly first: ElementHandle<HTMLDivElement>;
  readonly second: ElementHandle<HTMLDivElement>;
}

const { color, space, radius } = defaultTokens;

export function createSplitView(
  options: Partial<SplitViewProps> = {},
  ownerDocument?: Document
): SplitViewHandle {
  const split = createElement("div", {
    styles: { display: "grid", "min-width": "0px", "min-height": "0px", "box-sizing": "border-box" }
  }, ownerDocument);
  const document = split.element.ownerDocument;
  const region = () => createElement("div", {
    styles: { "min-width": "0px", "min-height": "0px", overflow: "auto" }
  }, document);

  const first = region();
  const second = region();
  const divider = createElement("div", {
    attributes: { role: "separator", tabindex: 0 },
    styles: {
      display: "grid",
      "place-items": "center",
      "touch-action": "none",
      "user-select": "none",
      "min-width": "0px",
      "min-height": "0px"
    }
  }, document);
  const grip = createElement("span", {
    attributes: { "aria-hidden": "true" },
    styles: {
      background: color.borderStrong,
      "border-radius": radius.full,
      "pointer-events": "none"
    }
  }, document);

  divider.append(grip);
  split.append(first).append(divider).append(second);

  const component = createComponent<SplitViewProps, HTMLDivElement>(
    split,
    {
      orientation: options.orientation ?? "horizontal",
      position: options.position ?? 50,
      minimum: options.minimum ?? 10,
      maximum: options.maximum ?? 90,
      label: options.label ?? "Resize panes",
      onChange: options.onChange ?? null
    },
    (handle, props) => {
      if (props.orientation !== "horizontal" && props.orientation !== "vertical") {
        throw new TypeError("Invalid split view orientation");
      }
      if (![props.minimum, props.maximum, props.position].every(Number.isFinite) ||
        props.minimum < 0 || props.maximum > 100 || props.minimum > props.maximum ||
        props.position < props.minimum || props.position > props.maximum) {
        throw new RangeError("Split position must be within its percentage bounds");
      }

      const horizontal = props.orientation === "horizontal";
      const tracks = `minmax(0, ${props.position}fr) min(${space.md}, 100%) minmax(0, ${100 - props.position}fr)`;
      handle.update({ styles: {
        "grid-template-columns": horizontal ? tracks : "minmax(0, 1fr)",
        "grid-template-rows": horizontal ? "minmax(0, 1fr)" : tracks
      } });
      divider.update({
        attributes: {
          "aria-label": props.label.trim() || "Resize panes",
          "aria-orientation": horizontal ? "vertical" : "horizontal",
          "aria-valuemin": props.minimum,
          "aria-valuemax": props.maximum,
          "aria-valuenow": props.position
        },
        styles: { cursor: horizontal ? "col-resize" : "row-resize" }
      });
      grip.update({ styles: {
        width: horizontal ? "2px" : "24px",
        height: horizontal ? "24px" : "2px",
        "max-width": "100%",
        "max-height": "100%"
      } });
    }
  );

  function change(value: number): void {
    const { minimum, maximum, position, onChange } = component.props;
    const next = Math.max(minimum, Math.min(maximum, Math.round(value * 10) / 10));
    if (next === position) return;
    component.setProps({ position: next });
    onChange?.(next);
  }

  function isRtl(): boolean {
    return document.defaultView?.getComputedStyle(split.element).direction === "rtl";
  }

  let startPosition = 0;
  let startCoordinate = 0;
  let dragOrientation: SplitViewProps["orientation"] | null = null;
  let direction = 1;

  bindPointerDrag(divider, {
    start(event) {
      dragOrientation = component.props.orientation;
      startPosition = component.props.position;
      startCoordinate = dragOrientation === "horizontal" ? event.clientX : event.clientY;
      direction = dragOrientation === "horizontal" && isRtl() ? -1 : 1;
      divider.element.focus({ preventScroll: true });
      event.preventDefault();
    },
    move(event) {
      if (dragOrientation !== component.props.orientation) return;
      const horizontal = dragOrientation === "horizontal";
      const available = horizontal
        ? split.element.clientWidth - divider.element.offsetWidth
        : split.element.clientHeight - divider.element.offsetHeight;
      if (available <= 0) return;
      const coordinate = horizontal ? event.clientX : event.clientY;
      change(startPosition + direction * (coordinate - startCoordinate) * 100 / available);
    },
    end() { dragOrientation = null; },
    cancel() { dragOrientation = null; }
  });

  divider.on("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const { orientation, position, minimum, maximum } = component.props;
    const horizontal = orientation === "horizontal";
    const increase = horizontal ? isRtl() ? "ArrowLeft" : "ArrowRight" : "ArrowDown";
    const decrease = horizontal ? isRtl() ? "ArrowRight" : "ArrowLeft" : "ArrowUp";
    let next: number;
    if (event.key === increase) next = position + 5;
    else if (event.key === decrease) next = position - 5;
    else if (event.key === "Home") next = minimum;
    else if (event.key === "End") next = maximum;
    else return;
    event.preventDefault();
    change(next);
  });

  Object.defineProperties(component, {
    first: { value: first },
    second: { value: second }
  });

  return component as SplitViewHandle;
}
