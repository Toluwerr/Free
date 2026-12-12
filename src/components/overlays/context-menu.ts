import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle, RootHandle } from "../../core/index.js";
import { createOverlay, getFocusedElement } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon, iconNames } from "../content/icon.js";
import type { IconName } from "../content/icon.js";

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
}

export interface ContextMenuProps {
  label: string;
  onSelect: ((id: string, event: Event) => void) | null;
}

export interface ContextMenuHandle extends ComponentHandle<ContextMenuProps, HTMLDivElement> {
  readonly isOpen: boolean;
  open(point?: { x: number; y: number }): void;
  close(): void;
}

const { color, state, space, radius, typography, elevation } = defaultTokens;
const names = new Set<string>(iconNames);
let nextMenu = 0;

const menuStyle = `
[data-ui-context-menu] {
  box-sizing: border-box;
  width: max-content;
  min-width: min(160px, calc(100vw - 16px));
  padding: ${space.xs};
  border: 1px solid ${color.border};
  border-radius: ${radius.md};
  background: ${color.surface};
  color: ${color.text};
  box-shadow: ${elevation.medium};
  font: ${typography.weightRegular} ${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily};
}
[data-ui-context-menu] > button {
  appearance: none;
  display: flex;
  align-items: center;
  gap: ${space.sm};
  width: 100%;
  min-width: 0;
  min-height: 32px;
  box-sizing: border-box;
  padding: ${space.xs} ${space.sm};
  border: 0;
  border-radius: ${radius.sm};
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  overflow-wrap: anywhere;
  cursor: pointer;
}
@media (hover: hover) {
  [data-ui-context-menu] > button:not(:disabled):hover {
    background: ${state.hoverSurface};
  }
}
[data-ui-context-menu] > button:not(:disabled):active {
  background: ${state.pressedSurface};
}
[data-ui-context-menu] > button:focus {
  background: ${state.selectedSurface};
  outline: 1px solid ${color.accent};
  outline-offset: -1px;
}
[data-ui-context-menu] > button:disabled {
  color: ${state.disabledText};
  cursor: default;
}
`;

export function createActionMenu(
  root: RootHandle,
  target: ElementHandle,
  items: readonly ContextMenuItem[],
  options: Pick<ContextMenuProps, "label"> & Partial<Omit<ContextMenuProps, "label">>,
  activation: "context" | "button"
): ContextMenuHandle {
  if (root.disposed || target.disposed) throw new Error("Root and target must be active");
  if (!options.label.trim() || !items.length) throw new TypeError("Context menu requires a label and items");

  const ids = new Set<string>();
  for (const item of items) {
    if (!item.id.trim() || !item.label.trim() || ids.has(item.id) ||
      (item.icon !== undefined && !names.has(item.icon))) {
      throw new TypeError("Invalid context menu item");
    }
    ids.add(item.id);
  }

  const anchor = target.element;
  const document = anchor.ownerDocument;
  const view = document.defaultView;
  if (!view) throw new Error("Context menu requires an active document");
  const id = `ui-context-menu-${++nextMenu}`;
  const attributes = ["tabindex", "aria-haspopup", "aria-controls", "aria-expanded"] as const;
  const saved = new Map(attributes.map(name => [name, anchor.getAttribute(name)]));
  let point: { x: number; y: number } | undefined;

  function syncTarget(): void {
    if (!target.disposed) target.update({ attributes: { "aria-expanded": String(overlay.isOpen) } });
  }

  function restoreFocus(): void {
    if (!target.disposed && anchor.isConnected && !anchor.matches(":disabled")) {
      anchor.focus({ preventScroll: true });
    }
  }

  const overlay = createOverlay(root, anchor, {
    getAnchorRect: () => point
      ? new view.DOMRect(point.x, point.y, 0, 0)
      : anchor.getBoundingClientRect(),
    onDismiss: reason => {
      syncTarget();
      if (reason === "escape") restoreFocus();
    }
  });

  const menu = createElement("div", {
    attributes: {
      id,
      role: "menu",
      tabindex: -1,
      "data-ui-context-menu": true
    }
  }, document);
  overlay.content.append(menu);

  const entries = items.map(item => {
    const button = createElement("button", {
      attributes: {
        type: "button",
        role: "menuitem",
        tabindex: -1,
        disabled: item.disabled ?? false
      }
    }, document);
    if (item.icon) button.append(createIcon({ name: item.icon, size: "medium", tone: "inherit" }, document));
    button.append(createElement("span", { text: item.label }, document));
    menu.append(button);
    return { id: item.id, button, disabled: item.disabled ?? false };
  });

  const component = createComponent<ContextMenuProps, HTMLDivElement>(
    menu, { label: options.label, onSelect: options.onSelect ?? null }, (handle, props) => {
      if (!props.label.trim()) throw new TypeError("Context menu requires a label");
      handle.update({ attributes: { "aria-label": props.label } });
    }
  );
  registerElementStyle(menu, menuStyle);

  target.update({ attributes: {
    tabindex: anchor.tabIndex < 0 && !anchor.hasAttribute("tabindex") ? 0 : saved.get("tabindex") ?? null,
    "aria-haspopup": "menu",
    "aria-controls": id,
    "aria-expanded": "false"
  } });

  const enabled = entries.filter(entry => !entry.disabled);

  function open(position?: { x: number; y: number }): void {
    if (component.disposed) throw new Error("Context menu has been disposed");
    if (anchor.matches(":disabled")) return;
    if (!root.container.contains(anchor)) throw new Error("Context menu target must be inside its root");
    if (position && ![position.x, position.y].every(Number.isFinite)) {
      throw new TypeError("Invalid context menu position");
    }
    point = position ? { x: position.x, y: position.y } : undefined;
    if (!overlay.isOpen) overlay.open();
    else overlay.reposition();
    syncTarget();
    (enabled[0]?.button.element ?? menu.element).focus({ preventScroll: true });
  }

  function close(): void {
    if (!overlay.isOpen) return;
    const focused = getFocusedElement(document);
    const restore = focused !== null && menu.element.contains(focused);
    overlay.close();
    syncTarget();
    if (restore) restoreFocus();
  }

  for (const entry of enabled) {
    entry.button.on("click", event => {
      if (!overlay.isOpen || entry.button.element.matches(":disabled")) return;
      close();
      component.props.onSelect?.(entry.id, event);
    });
  }

  menu.on("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Tab") {
      close();
      return;
    }
    const index = enabled.findIndex(entry => entry.button.element === getFocusedElement(document));
    let next: typeof enabled[number] | undefined;
    if (event.key === "ArrowDown") next = enabled[(index + 1) % enabled.length];
    else if (event.key === "ArrowUp") next = enabled[(index < 0 ? enabled.length - 1 : index - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled.at(-1);
    else return;
    event.preventDefault();
    next?.button.element.focus();
  });

  const releaseContext = target.on("contextmenu", event => {
    if (activation !== "context" || event.defaultPrevented || anchor.matches(":disabled")) return;
    event.preventDefault();
    open(event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : undefined);
  });

  const releaseKey = target.on("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      event.composedPath()[0] !== anchor) return;
    if (activation === "button" && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      open();
      if (event.key === "ArrowUp") enabled.at(-1)?.button.element.focus();
    } else if (activation === "context" && (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) {
      event.preventDefault();
      open();
    }
  });

  const releasePointer = target.on("pointerdown", () => {
    if (activation === "context" && overlay.isOpen) close();
  });

  const releaseClick = target.on("click", event => {
    if (activation !== "button" || event.defaultPrevented || anchor.matches(":disabled")) return;
    if (overlay.isOpen) close();
    else open();
  });

  const releaseTarget = target.addCleanup(() => {
    if (!overlay.disposed) overlay.dispose();
  });

  menu.addCleanup(() => {
    releaseContext();
    releaseKey();
    releasePointer();
    releaseClick();
    releaseTarget();
    if (!target.disposed) {
      for (const [name, value] of saved) {
        if (value === null) anchor.removeAttribute(name);
        else anchor.setAttribute(name, value);
      }
    }
    if (!overlay.disposed) overlay.dispose();
  });

  Object.defineProperties(component, {
    isOpen: { get: () => overlay.isOpen },
    open: { value: open },
    close: { value: close }
  });
  return component as ContextMenuHandle;
}

export function createContextMenu(
  root: RootHandle,
  target: ElementHandle,
  items: readonly ContextMenuItem[],
  options: Pick<ContextMenuProps, "label"> & Partial<Omit<ContextMenuProps, "label">>
): ContextMenuHandle {
  return createActionMenu(root, target, items, options, "context");
}
