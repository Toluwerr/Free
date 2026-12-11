import { createElement, registerElementStyle } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon, iconNames } from "../content/icon.js";
import type { IconName } from "../content/icon.js";
import { buttonStyle } from "./button-style.js";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "small" | "medium" | "large";
export type ButtonType = "button" | "submit" | "reset";

export interface ButtonProps {
  label: string;
  variant: ButtonVariant;
  size: ButtonSize;
  icon: IconName | null;
  disabled: boolean;
  type: ButtonType;
  onClick: ((event: MouseEvent) => void) | null;
}

export type ButtonHandle = ComponentHandle<ButtonProps, HTMLButtonElement>;

const names = new Set<string>(iconNames);

export function createButton(
  options: Pick<ButtonProps, "label"> & Partial<Omit<ButtonProps, "label">>,
  ownerDocument?: Document
): ButtonHandle {
  return createButtonControl({
    label: options.label,
    variant: options.variant ?? "primary",
    size: options.size ?? "medium",
    icon: options.icon ?? null,
    disabled: options.disabled ?? false,
    type: options.type ?? "button",
    onClick: options.onClick ?? null
  }, false, ownerDocument);
}

export function createButtonControl<P extends ButtonProps>(
  initial: P,
  iconOnly: boolean,
  ownerDocument?: Document
): ComponentHandle<P, HTMLButtonElement> {
  const button = createElement("button", {
    attributes: { "data-ui-button": true, "data-ui-icon-button": iconOnly }
  }, ownerDocument);
  const document = button.element.ownerDocument;
  const slot = createElement("span", {
    attributes: { "aria-hidden": "true", hidden: true }
  }, document);
  const label = createElement("span", {
    styles: { "min-width": "0px", "overflow-wrap": "anywhere" }
  }, document);
  button.append(slot).append(label);

  let icon: ReturnType<typeof createIcon> | null = null;

  const component = createComponent<P, HTMLButtonElement>(
    button,
    initial,
    (handle, props) => {
      if (!props.label.trim() ||
        !["primary", "secondary", "ghost", "danger"].includes(props.variant) ||
        !["small", "medium", "large"].includes(props.size) ||
        !["button", "submit", "reset"].includes(props.type) ||
        (props.icon !== null && !names.has(props.icon)) ||
        (iconOnly && props.icon === null)) {
        throw new TypeError("Invalid button properties");
      }

      handle.update({ attributes: {
        type: props.type,
        disabled: props.disabled,
        "data-variant": props.variant,
        "data-size": props.size,
        "aria-label": iconOnly ? props.label : null
      } });
      label.update({ text: iconOnly ? "" : props.label, styles: { display: iconOnly ? "none" : null } });

      if (props.icon === null) {
        icon?.dispose();
        icon = null;
      } else if (icon) {
        icon.setProps({ name: props.icon, size: props.size });
      } else {
        icon = createIcon({ name: props.icon, size: props.size, tone: "inherit" }, document);
        slot.append(icon);
      }
      slot.update({
        attributes: { hidden: icon === null },
        styles: { display: icon === null ? "none" : "inline-flex", "flex-shrink": "0" }
      });
    }
  );

  registerElementStyle(button, buttonStyle);
  button.on("click", event => {
    if (!button.element.matches(":disabled")) component.props.onClick?.(event);
  });

  return component;
}
