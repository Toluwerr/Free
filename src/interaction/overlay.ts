import { createElement } from "../core/index.js";
import type { ElementHandle, RootHandle } from "../core/index.js";
import { getFocusedElement } from "./focus.js";
import { registerOverlay } from "./overlay-stack.js";

export type OverlayPlacement = "bottom" | "top" | "left" | "right";
export type OverlayDismissReason = "outside" | "escape";

export interface OverlayOptions {
  placement?: OverlayPlacement;
  getAnchorRect?: () => DOMRectReadOnly;
  onDismiss?: (reason: OverlayDismissReason) => void;
}

export interface OverlayHandle {
  readonly content: ElementHandle<HTMLDivElement>;
  readonly isOpen: boolean;
  readonly disposed: boolean;
  open(): void;
  close(): void;
  reposition(): void;
  dispose(): void;
}

const modalOverlays = new WeakMap<HTMLDialogElement, Set<() => void>>();

export function dismissModalOverlays(modal: HTMLDialogElement): void {
  const entries = modalOverlays.get(modal);
  if (!entries) return;
  for (const dismiss of [...entries].reverse()) dismiss();
}

const gap = 6;
const edge = 8;

export function createOverlay(
  root: RootHandle,
  anchor: HTMLElement,
  options: OverlayOptions = {}
): OverlayHandle {
  if (root.disposed) throw new Error("Root has been disposed");

  const document = root.container.ownerDocument;
  const view = document.defaultView;

  if (!view || anchor.ownerDocument !== document) {
    throw new Error("Overlay and anchor must belong to the same active document");
  }

  if (typeof view.ResizeObserver !== "function") throw new Error("Overlay requires ResizeObserver");
  const content = createElement("div", {
    attributes: { popover: "manual" },
    styles: {
      position: "fixed",
      inset: "0 auto auto 0",
      width: "max-content",
      height: "max-content",
      "min-width": "0px",
      "min-height": "0px",
      margin: "0",
      padding: "0",
      border: "0",
      "box-sizing": "border-box",
      background: "transparent",
      color: "inherit",
      "font": "inherit",
      overflow: "auto"
    }
  }, document);

  const panel = content.element;

  if (typeof panel.showPopover !== "function") {
    content.dispose();
    throw new Error("This browser does not support native popovers");
  }

  root.append(content);

  let releaseOpen: (() => void) | null = null;
  let frame = 0;
  let previousFocus: Element | null = null;
  const placement = options.placement ?? "bottom";

  function reposition(): void {
    if (!releaseOpen) return;
    if (!anchor.isConnected || !panel.isConnected) {
      close();
      return;
    }

    const viewport = document.compatMode === "BackCompat" ? document.body : document.documentElement;
    const viewportWidth = viewport?.clientWidth || view!.innerWidth;
    const viewportHeight = viewport?.clientHeight || view!.innerHeight;
    panel.style.maxWidth = `${Math.max(0, viewportWidth - edge * 2)}px`;
    panel.style.maxHeight = `${Math.max(0, viewportHeight - edge * 2)}px`;

    const target = options.getAnchorRect?.() ?? anchor.getBoundingClientRect();
    const size = panel.getBoundingClientRect();
    const opposite = { bottom: "top", top: "bottom", left: "right", right: "left" } as const;
    const available = {
      bottom: viewportHeight - target.bottom - gap - edge,
      top: target.top - gap - edge,
      left: target.left - gap - edge,
      right: viewportWidth - target.right - gap - edge
    };

    const alternate = opposite[placement];
    const required = placement === "top" || placement === "bottom" ? size.height : size.width;
    const side = available[placement] < required && available[alternate] > available[placement]
      ? alternate
      : placement;

    const x = side === "right" ? target.right + gap
      : side === "left" ? target.left - size.width - gap
      : target.left;
    const y = side === "bottom" ? target.bottom + gap
      : side === "top" ? target.top - size.height - gap
      : target.top;

    panel.style.left = `${Math.max(edge, Math.min(x, viewportWidth - size.width - edge))}px`;
    panel.style.top = `${Math.max(edge, Math.min(y, viewportHeight - size.height - edge))}px`;
  }

  function schedule(): void {
    if (!releaseOpen || frame) return;
    frame = view!.requestAnimationFrame(() => {
      frame = 0;
      reposition();
    });
  }

  function close(): void {
    const release = releaseOpen;
    if (!release) return;
    releaseOpen = null;
    release();
    if (panel.matches(":popover-open")) panel.hidePopover();
    previousFocus = null;
    if (!content.disposed && !root.disposed && panel.parentNode !== root.container) root.append(content);
  }

  function dismiss(reason: OverlayDismissReason): void {
    const focused = getFocusedElement(document);
    const restore = reason === "escape" && focused && panel.contains(focused) ? previousFocus : null;
    close();

    if (restore?.isConnected && "focus" in restore && typeof restore.focus === "function") {
      restore.focus({ preventScroll: true });
    }

    options.onDismiss?.(reason);
  }

  function open(): void {
    if (content.disposed) throw new Error("Overlay has been disposed");
    if (releaseOpen) return;
    if (!anchor.isConnected || !panel.isConnected) throw new Error("Overlay and anchor must be connected");

    const enclosingDialog = anchor.closest("dialog");
    if (enclosingDialog && !(enclosingDialog as HTMLDialogElement).open) {
      throw new Error("Overlay anchor is inside a closed dialog");
    }
    const modal = anchor.closest("dialog:modal") as HTMLDialogElement | null;
    if (modal && !modal.contains(panel)) {
      if (modal.getRootNode() !== panel.getRootNode()) throw new Error("Modal and overlay must share a DOM scope");
      modal.append(panel);
    } else if (!modal && panel.parentNode !== root.container) {
      root.append(content);
    }

    previousFocus = getFocusedElement(document);
    panel.showPopover();

    const modalDismiss = () => dismiss("outside");
    let modalEntries: Set<() => void> | undefined;
    if (modal) {
      modalEntries = modalOverlays.get(modal) ?? new Set();
      modalOverlays.set(modal, modalEntries);
      modalEntries.add(modalDismiss);
      modal.addEventListener("close", modalDismiss);
    }

    const unregister = registerOverlay(document, {
      contains: path => path.includes(panel) || path.includes(anchor),
      dismiss
    });

    const scrollTargets = new Set<EventTarget>([document, anchor.getRootNode(), panel.getRootNode()]);
    const observer = new view!.ResizeObserver(schedule);
    observer.observe(anchor);
    observer.observe(panel);

    for (const target of scrollTargets) target.addEventListener("scroll", schedule, true);
    view!.addEventListener("resize", schedule);

    releaseOpen = () => {
      unregister();
      if (modal && modalEntries) {
        modal.removeEventListener("close", modalDismiss);
        modalEntries.delete(modalDismiss);
        if (!modalEntries.size) modalOverlays.delete(modal);
      }
      observer.disconnect();
      for (const target of scrollTargets) target.removeEventListener("scroll", schedule, true);
      view!.removeEventListener("resize", schedule);
      if (frame) view!.cancelAnimationFrame(frame);
      frame = 0;
    };

    reposition();
  }

  content.addCleanup(close);

  return {
    content,
    get isOpen() { return releaseOpen !== null; },
    get disposed() { return content.disposed; },
    open,
    close,
    reposition,
    dispose() { content.dispose(); }
  };
}
