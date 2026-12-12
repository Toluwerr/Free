import type { ElementHandle, RootHandle } from "../../core/index.js";
import { createActionMenu } from "./context-menu.js";
import type { ContextMenuHandle, ContextMenuItem, ContextMenuProps } from "./context-menu.js";

export type DropdownMenuItem = ContextMenuItem;
export type DropdownMenuProps = ContextMenuProps;
export type DropdownMenuHandle = ContextMenuHandle;

export function createDropdownMenu(
  root: RootHandle,
  trigger: ElementHandle<HTMLButtonElement>,
  items: readonly DropdownMenuItem[],
  options: Pick<DropdownMenuProps, "label"> & Partial<Omit<DropdownMenuProps, "label">>
): DropdownMenuHandle {
  return createActionMenu(root, trigger, items, options, "button");
}
