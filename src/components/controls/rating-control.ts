import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createSlider } from "./slider.js";
import { createText } from "../content/text.js";

export interface RatingControlProps {
  label: string;
  value: number;
  max: number;
  step: 0.5 | 1;
  disabled: boolean;
  onChange: ((value: number) => void) | null;
}
export type RatingControlHandle = ComponentHandle<RatingControlProps, HTMLDivElement>;

export function createRatingControl(options: Pick<RatingControlProps, "label"> & Partial<RatingControlProps>, ownerDocument?: Document): RatingControlHandle {
  const { color, space } = defaultTokens;
  const box = createElement("div", { styles: { display: "inline-grid", gap: space.xs, "min-width": "100px" } }, ownerDocument);
  const document = box.element.ownerDocument;
  const visual = createElement("div", { attributes: { "aria-hidden": "true" }, styles: { display: "inline-flex", gap: "3px", "justify-content": "center" } }, document);
  const slider = createSlider({ label: options.label, onInput: value => {
    component.setProps({ value });
    component.props.onChange?.(value);
  } }, document);
  const amount = createText({ variant: "caption", tone: "secondary" }, document);
  amount.update({ attributes: { "aria-hidden": "true" } });
  box.append(visual).append(slider).append(amount);
  const component = createComponent<RatingControlProps, HTMLDivElement>(box, {
    label: options.label, value: options.value ?? 0, max: options.max ?? 5, step: options.step ?? 0.5, disabled: options.disabled ?? false, onChange: options.onChange ?? null
  }, (_, props, previous) => {
    if (!props.label.trim() || !Number.isInteger(props.max) || props.max < 1 || props.max > 10 || ![0.5, 1].includes(props.step) || !Number.isFinite(props.value) || props.value < 0 || props.value > props.max || props.value % props.step !== 0) throw new RangeError("Invalid rating");
    if (previous?.max !== props.max) {
      visual.element.replaceChildren();
      for (let i = 0; i < props.max; i++) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "20"); svg.setAttribute("height", "20");
        const path = document.createElementNS(svg.namespaceURI, "path");
        path.setAttribute("d", "M12 2.8 14.9 9l6.8.9-5 4.8 1.2 6.8-5.9-3.3-5.9 3.3 1.2-6.8-5-4.8 6.8-.9z");
        path.setAttribute("stroke", color.borderStrong);
        path.setAttribute("stroke-linejoin", "round");
        svg.append(path);
        visual.element.append(svg);
      }
    }
    const stars = visual.element.querySelectorAll("svg");
    stars.forEach((svg, i) => {
      const fraction = Math.min(1, Math.max(0, props.value - i));
      const path = svg.querySelector("path")!;
      path.setAttribute("fill", fraction === 0 ? color.surfaceInset : color.accent);
      if (fraction === 0.5) {
        path.setAttribute("fill", color.surfaceInset);
        const existing = svg.querySelector("[data-half]");
        if (!existing) {
          const half = document.createElementNS(svg.namespaceURI, "path");
          half.setAttribute("data-half", "");
          half.setAttribute("d", "M12 2.8 12 18.2 6.1 21.5 7.3 14.7 2.3 9.9 9.1 9z");
          half.setAttribute("fill", color.accent);
          svg.append(half);
        }
      } else svg.querySelector("[data-half]")?.remove();
    });
    slider.setProps({ label: props.label, value: props.value, min: 0, max: props.max, step: props.step, disabled: props.disabled });
    slider.update({ attributes: { "aria-valuetext": props.value + " of " + props.max + " stars" } });
    amount.setProps({ text: props.value + " / " + props.max });
  });
  return component;
}
