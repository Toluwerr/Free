import { registerElementStyle } from "../../core/index.js";
import type { ElementHandle, RootHandle } from "../../core/index.js";
import { createOverlay } from "../../interaction/index.js";
import type { OverlayPlacement } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface TooltipProps {
  text: string;
  delay: number;
}

export interface TooltipOptions extends Partial<Omit<TooltipProps, "text">> {
  text: string;
  placement?: OverlayPlacement;
}

export interface TooltipHandle extends ComponentHandle<TooltipProps, HTMLDivElement> {
  readonly isOpen: boolean;
}

const { color, typography, radius, space, elevation } = defaultTokens;
let nextTooltip = 0;

const tooltipStyle = `
[data-ui-tooltip] {
  width: max-content;
  overflow-wrap: anywhere;
}
`;

export function createTooltip(
  root: RootHandle,
  target: ElementHandle,
  options: TooltipOptions
): TooltipHandle {
  if (root.disposed || target.disposed) throw new Error("Root and target must be active");
  const initial: TooltipProps = {
    text: options.text,
    delay: options.delay ?? 400
  };

  function validate(props: Readonly<TooltipProps>): void {
    if (!props.text.trim() || !Number.isFinite(props.delay) || props.delay < 0 || props.delay > 2147483647) {
      throw new TypeError("Invalid tooltip properties");
    }
  }

  validate(initial);
  const placement = options.placement ?? "top";
  if (!["top", "bottom", "left", "right"].includes(placement)) {
    throw new TypeError("Invalid tooltip placement");
  }
  const anchor = target.element;
  const document = anchor.ownerDocument;
  const view = document.defaultView;
  if (!view) throw new Error("Tooltip requires an active document");
  const id = `ui-tooltip-${++nextTooltip}`;
  let anchorHovered = false;
  let tooltipHovered = false;
  let focused = false;
  let suppressed = false;
  let showTimer: number | undefined;
  let hideTimer: number | undefined;

  function cancelShow(): void {
    if (showTimer !== undefined) view!.clearTimeout(showTimer);
    showTimer = undefined;
  }

  function cancelHide(): void {
    if (hideTimer !== undefined) view!.clearTimeout(hideTimer);
    hideTimer = undefined;
  }

  function dismiss(): void {
    cancelShow();
    cancelHide();
    suppressed = true;
    tooltipHovered = false;
    if (overlay.isOpen) overlay.close();
  }

  const overlay = createOverlay(root, anchor, {
    placement,
    onDismiss: dismiss
  });

  const panel = overlay.content;
  const component = createComponent<TooltipProps, HTMLDivElement>(
    panel, initial, (handle, props) => {
      validate(props);
      handle.update({
        text: props.text,
        attributes: { id, role: "tooltip", "data-ui-tooltip": true }
      });
    }
  );

  panel.update({ styles: {
    background: color.text,
    color: color.onAccent,
    font: `${typography.weightMedium} ${typography.sizeXs}/${typography.lineHeightNormal} ${typography.fontFamily}`,
    padding: `${space.xs} ${space.sm}`,
    "border-radius": radius.sm,
    "box-shadow": elevation.low
  } });
  registerElementStyle(panel, tooltipStyle);

  const descriptions = () => (anchor.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  anchor.setAttribute("aria-describedby", [...new Set([...descriptions(), id])].join(" "));

  function show(): void {
    showTimer = undefined;
    if (panel.disposed || suppressed || (!anchorHovered && !focused) ||
      !root.container.contains(anchor) || anchor.closest("dialog:not([open])") || anchor.matches(":disabled")) return;
    if (!overlay.isOpen) overlay.open();
  }

  function requestShow(): void {
    cancelHide();
    if (suppressed || overlay.isOpen || showTimer !== undefined) return;
    if (component.props.delay === 0) show();
    else showTimer = view!.setTimeout(show, component.props.delay);
  }

  function requestHide(): void {
    if (anchorHovered || tooltipHovered || focused) return;
    cancelShow();
    cancelHide();
    suppressed = false;
    hideTimer = view!.setTimeout(() => {
      hideTimer = undefined;
      if (!anchorHovered && !tooltipHovered && !focused && overlay.isOpen) overlay.close();
    }, 150);
  }

  const releases = [
    target.on("pointerenter", event => {
      if (event.pointerType === "touch") return;
      anchorHovered = true;
      requestShow();
    }),
    target.on("pointerleave", () => {
      anchorHovered = false;
      requestHide();
    }),
    target.on("focusin", () => {
      focused = true;
      requestShow();
    }),
    target.on("focusout", event => {
      focused = event.relatedTarget instanceof view.Node && anchor.contains(event.relatedTarget);
      requestHide();
    }),
    target.on("pointerdown", dismiss),
    target.on("keydown", event => {
      if (event.key === "Escape" && (overlay.isOpen || showTimer !== undefined)) {
        event.preventDefault();
        dismiss();
      }
    })
  ];

  panel.on("pointerenter", event => {
    if (event.pointerType === "touch") return;
    tooltipHovered = true;
    cancelHide();
  });
  panel.on("pointerleave", () => {
    tooltipHovered = false;
    requestHide();
  });

  const releaseTarget = target.addCleanup(() => {
    if (!panel.disposed) panel.dispose();
  });

  panel.addCleanup(() => {
    cancelShow();
    cancelHide();
    for (const release of releases) release();
    releaseTarget();
    if (!target.disposed) {
      const remaining = descriptions().filter(value => value !== id);
      if (remaining.length) anchor.setAttribute("aria-describedby", remaining.join(" "));
      else anchor.removeAttribute("aria-describedby");
    }
  });

  Object.defineProperty(component, "isOpen", { get: () => overlay.isOpen });
  return component as TooltipHandle;
}
