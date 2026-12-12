import { createElement } from "../../core/index.js";
import { createComponent } from "../contract.js";
import { createButton } from "../controls/button.js";
import type { ButtonProps } from "../controls/button.js";
import type { ComponentHandle } from "../contract.js";

export interface ScrollToControlProps extends Omit<ButtonProps, "type" | "onClick"> {
  target: Element;
  block: ScrollLogicalPosition;
  inline: ScrollLogicalPosition;
  behavior: "auto" | "smooth";
}

export type ScrollToControlHandle = ComponentHandle<ScrollToControlProps, HTMLDivElement>;

export function createScrollToControl(options: Pick<ScrollToControlProps, "target" | "label"> & Partial<ScrollToControlProps>, ownerDocument?: Document): ScrollToControlHandle {
  const container = createElement("div", { styles: { display: "inline-flex" } }, ownerDocument ?? options.target.ownerDocument);
  const document = container.element.ownerDocument;
  const button = createButton({ label: options.label, onClick: () => {
    const { target, block, inline, behavior } = component.props;
    if (!target.isConnected) return;
    const reduce = document.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block, inline, behavior: reduce ? "instant" : behavior });
  } }, document);
  container.append(button);
  const component = createComponent<ScrollToControlProps, HTMLDivElement>(container, {
    target: options.target, label: options.label, block: options.block ?? "start", inline: options.inline ?? "nearest", behavior: options.behavior ?? "auto",
    variant: options.variant ?? "secondary", size: options.size ?? "medium", icon: options.icon ?? null, disabled: options.disabled ?? false
  }, (_, props) => {
    const positions = ["start", "center", "end", "nearest"];
    if (props.target.ownerDocument !== document || !positions.includes(props.block) || !positions.includes(props.inline) || !["auto", "smooth"].includes(props.behavior)) throw new TypeError("Invalid scroll target or alignment");
    button.setProps({ label: props.label, variant: props.variant, size: props.size, icon: props.icon, disabled: props.disabled });
  });
  return component;
}
