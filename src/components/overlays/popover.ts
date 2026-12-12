import type { ElementHandle, RootHandle } from "../../core/index.js";
import { createOverlay, getFocusedElement } from "../../interaction/index.js";
import type { OverlayPlacement } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { applySurface } from "../surfaces/surface.js";

export interface PopoverProps {
  label: string;
  onOpenChange: ((open: boolean) => void) | null;
}

export interface PopoverOptions extends Partial<Omit<PopoverProps, "label">> {
  label: string;
  placement?: OverlayPlacement;
}

export interface PopoverHandle extends ComponentHandle<PopoverProps, HTMLDivElement> {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
  toggle(): void;
  reposition(): void;
}

let nextPopover = 0;

export function createPopover(
  root: RootHandle,
  trigger: ElementHandle<HTMLButtonElement>,
  options: PopoverOptions
): PopoverHandle {
  if (root.disposed || trigger.disposed) throw new Error("Root and trigger must be active");
  if (!options.label.trim()) throw new TypeError("Popover requires a label");
  const placement = options.placement ?? "bottom";
  if (!["top", "bottom", "left", "right"].includes(placement)) {
    throw new TypeError("Invalid popover placement");
  }

  const button = trigger.element;
  const document = button.ownerDocument;
  const attributes = ["aria-controls", "aria-expanded", "aria-haspopup"] as const;
  const saved = new Map(attributes.map(name => [name, button.getAttribute(name)]));
  const id = `ui-popover-${++nextPopover}`;

  function syncTrigger(): void {
    if (!trigger.disposed) trigger.update({
      attributes: { "aria-expanded": String(overlay.isOpen) }
    });
  }

  function focusTrigger(): void {
    if (!trigger.disposed && button.isConnected && !button.matches(":disabled")) {
      button.focus({ preventScroll: true });
    }
  }

  const overlay = createOverlay(root, button, {
    placement,
    onDismiss: reason => {
      syncTrigger();
      if (reason === "escape") focusTrigger();
      component.props.onOpenChange?.(false);
    }
  });

  const panel = overlay.content;
  const component = createComponent<PopoverProps, HTMLDivElement>(panel, {
    label: options.label,
    onOpenChange: options.onOpenChange ?? null
  }, (handle, props) => {
    if (!props.label.trim()) throw new TypeError("Popover requires a label");
    handle.update({ attributes: {
      id,
      role: "dialog",
      "aria-label": props.label,
      tabindex: -1
    } });
  });

  applySurface(panel, { variant: "raised", density: "regular" });
  panel.update({ styles: {
    "box-shadow": defaultTokens.elevation.medium,
    outline: "none"
  } });

  trigger.update({ attributes: {
    "aria-controls": id,
    "aria-haspopup": "dialog",
    "aria-expanded": "false"
  } });

  function open(): void {
    if (component.disposed) throw new Error("Popover has been disposed");
    if (overlay.isOpen || button.matches(":disabled")) return;
    if (!root.container.contains(button)) throw new Error("Popover trigger must be inside its root");
    overlay.open();
    syncTrigger();
    panel.element.focus({ preventScroll: true });
  }

  function close(): void {
    if (!overlay.isOpen) return;
    const focused = getFocusedElement(document);
    const restore = focused !== null && panel.element.contains(focused);
    overlay.close();
    syncTrigger();
    if (restore) focusTrigger();
  }

  function toggle(): void {
    if (overlay.isOpen) close();
    else open();
  }

  const releaseClick = trigger.on("click", () => {
    if (button.matches(":disabled")) return;
    const previous = overlay.isOpen;
    toggle();
    if (overlay.isOpen !== previous) component.props.onOpenChange?.(overlay.isOpen);
  });

  const releaseTrigger = trigger.addCleanup(() => {
    if (!component.disposed) component.dispose();
  });

  panel.addCleanup(() => {
    releaseClick();
    releaseTrigger();
    if (!trigger.disposed) {
      for (const [name, value] of saved) {
        if (value === null) button.removeAttribute(name);
        else button.setAttribute(name, value);
      }
    }
  });

  Object.defineProperties(component, {
    isOpen: { get: () => overlay.isOpen },
    open: { value: open },
    close: { value: close },
    toggle: { value: toggle },
    reposition: { value: () => overlay.reposition() }
  });

  return component as PopoverHandle;
}
