import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface CircularProgressProps {
  label: string;
  value: number;
  max: number;
  size: "small" | "medium" | "large";
  showValue: boolean;
}
export type CircularProgressHandle = ComponentHandle<CircularProgressProps, HTMLDivElement>;

const { color, typography } = defaultTokens;
const sizes = { small: "40px", medium: "64px", large: "96px" } as const;
export function createCircularProgress(options: Pick<CircularProgressProps, "label"> & Partial<CircularProgressProps>, ownerDocument?: Document): CircularProgressHandle {
  const box = createElement("div", { attributes: { role: "progressbar" }, styles: { position: "relative", display: "inline-grid", "place-items": "center", "flex-shrink": "0" } }, ownerDocument);
  const document = box.element.ownerDocument;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "width:100%;height:100%;grid-area:1/1";
  const track = document.createElementNS(ns, "circle");
  const fill = document.createElementNS(ns, "circle");
  for (const circle of [track, fill]) {
    circle.setAttribute("cx", "24"); circle.setAttribute("cy", "24"); circle.setAttribute("r", "20");
    circle.setAttribute("fill", "none"); circle.setAttribute("stroke-width", "4");
    svg.append(circle);
  }
  track.setAttribute("stroke", color.border);
  fill.setAttribute("stroke", color.accent);
  fill.setAttribute("pathLength", "100");
  fill.setAttribute("transform", "rotate(-90 24 24)");
  box.element.append(svg);
  const value = createElement("span", { attributes: { "aria-hidden": "true" }, styles: { "grid-area": "1/1", color: color.text, font: `${typography.weightMedium} ${typography.sizeXs} ${typography.fontFamily}`, "font-variant-numeric": "tabular-nums" } }, document);
  box.append(value);
  return createComponent<CircularProgressProps, HTMLDivElement>(box, {
    label: options.label, value: options.value ?? 0, max: options.max ?? 100, size: options.size ?? "medium", showValue: options.showValue ?? true
  }, (handle, props) => {
    if (!props.label.trim() || !Number.isFinite(props.value) || !Number.isFinite(props.max) || props.max <= 0 || props.value < 0 || props.value > props.max || !Object.hasOwn(sizes, props.size)) throw new RangeError("Invalid circular progress");
    const percentage = props.value / props.max * 100;
    handle.update({ attributes: { "aria-label": props.label, "aria-valuemin": 0, "aria-valuemax": props.max, "aria-valuenow": props.value }, styles: { width: sizes[props.size], height: sizes[props.size] } });
    fill.setAttribute("stroke-dasharray", percentage + " " + (100 - percentage));
    value.update({ text: Math.round(percentage) + "%", styles: { display: props.showValue ? null : "none", "font-size": props.size === "small" ? "10px" : typography.sizeXs } });
  });
}
