import { createButtonControl } from "./button.js";
import type { ButtonProps } from "./button.js";
import type { IconName } from "../content/icon.js";
import type { ComponentHandle } from "../contract.js";

export interface IconButtonProps extends Omit<ButtonProps, "icon"> {
  icon: IconName;
}

export type IconButtonHandle = ComponentHandle<IconButtonProps, HTMLButtonElement>;

export function createIconButton(
  options: Pick<IconButtonProps, "label" | "icon"> & Partial<Omit<IconButtonProps, "label" | "icon">>,
  ownerDocument?: Document
): IconButtonHandle {
  return createButtonControl<IconButtonProps>({
    label: options.label,
    icon: options.icon,
    variant: options.variant ?? "ghost",
    size: options.size ?? "medium",
    disabled: options.disabled ?? false,
    type: options.type ?? "button",
    onClick: options.onClick ?? null
  }, true, ownerDocument);
}
