import type { RootHandle } from "../../core/index.js";
import { createToolbar } from "../structures/toolbar.js";
import type { ToolbarHandle } from "../structures/toolbar.js";
import { createButton } from "../controls/button.js";
import { createDropdownMenu } from "../overlays/dropdown-menu.js";
import type { DropdownMenuHandle, DropdownMenuItem } from "../overlays/dropdown-menu.js";

export interface MenuBarGroup {
  id: string;
  label: string;
  items: readonly DropdownMenuItem[];
  disabled?: boolean;
}

export interface MenuBarOptions {
  label?: string;
  onSelect?: (groupId: string, itemId: string, event: Event) => void;
}

export interface MenuBarHandle extends ToolbarHandle {
  getMenu(id: string): DropdownMenuHandle;
  closeMenus(): void;
}

export function createMenuBar(
  root: RootHandle,
  groups: readonly MenuBarGroup[],
  options: MenuBarOptions = {}
): MenuBarHandle {
  if (root.disposed) throw new Error("Root has been disposed");
  const ids = new Set<string>();
  for (const group of groups) {
    if (!group.id.trim() || !group.label.trim() || !group.items.length || ids.has(group.id)) {
      throw new TypeError("Menu groups require unique IDs, labels and items");
    }
    ids.add(group.id);
  }
  const toolbar = createToolbar({ label: options.label ?? "Application menus" }, root.container.ownerDocument);
  const menus = new Map<string, DropdownMenuHandle>();

  function closeMenus(except?: string): void {
    for (const [id, menu] of menus) if (id !== except && !menu.disposed) menu.close();
  }

  try {
    for (const group of groups) {
      const trigger = createButton({ label: group.label, variant: "ghost", disabled: group.disabled ?? false }, root.container.ownerDocument);
      toolbar.leading.append(trigger);
      trigger.on("click", () => closeMenus(group.id));
      trigger.on("keydown", event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") closeMenus(group.id);
      });
      const menu = createDropdownMenu(root, trigger, group.items, {
        label: group.label,
        onSelect: (id, event) => options.onSelect?.(group.id, id, event)
      });
      menus.set(group.id, menu);
    }
  } catch (error) {
    toolbar.dispose();
    throw error;
  }

  Object.defineProperties(toolbar, {
    getMenu: { value(id: string) {
      if (toolbar.disposed) throw new Error("Menu bar has been disposed");
      const menu = menus.get(id);
      if (!menu) throw new RangeError("Unknown menu");
      return menu;
    } },
    closeMenus: { value: () => closeMenus() }
  });
  toolbar.addCleanup(() => menus.clear());
  return toolbar as MenuBarHandle;
}
