import { createElement } from "../core/index.js";
import type { ElementHandle } from "../core/index.js";
import { cssLength, setLayoutSize } from "./sizing.js";
import type { ContainerOptions, GridOptions, StackOptions } from "./types.js";

function createContainer(
  options: ContainerOptions,
  styles: Record<string, string>,
  ownerDocument?: Document
): ElementHandle<HTMLDivElement> {
  const handle = createElement("div", {
    styles: {
      "box-sizing": "border-box",
      "min-width": "0px",
      "min-height": "0px",
      gap: cssLength(options.gap ?? 0),
      padding: cssLength(options.padding ?? 0),
      "align-items": options.align ?? "stretch",
      ...styles
    }
  }, ownerDocument);

  setLayoutSize(handle, options);
  if (options.layout !== undefined) handle.setLayout(options.layout);
  if (options.responsive !== undefined) handle.setResponsive(options.responsive);
  return handle;
}

export function createStack(
  options: StackOptions = {},
  ownerDocument?: Document
): ElementHandle<HTMLDivElement> {
  return createContainer(options, {
    display: "flex",
    "flex-direction": options.direction === "horizontal" ? "row" : "column",
    "justify-content": options.justify ?? "start",
    "flex-wrap": options.wrap ? "wrap" : "nowrap"
  }, ownerDocument);
}

export function createGrid(
  options: GridOptions = {},
  ownerDocument?: Document
): ElementHandle<HTMLDivElement> {
  if (options.columns !== undefined && options.minColumnWidth !== undefined) {
    throw new TypeError("Choose fixed columns or a minimum column width");
  }

  const columns = options.columns ?? 1;

  if (!Number.isSafeInteger(columns) || columns < 1) {
    throw new RangeError("Grid columns must be a positive integer");
  }

  const tracks = options.minColumnWidth === undefined
    ? `repeat(${columns}, minmax(0, 1fr))`
    : `repeat(auto-fit, minmax(min(100%, ${cssLength(options.minColumnWidth)}), 1fr))`;

  return createContainer(options, {
    display: "grid",
    "grid-template-columns": tracks,
    "justify-items": options.justify ?? "stretch"
  }, ownerDocument);
}
