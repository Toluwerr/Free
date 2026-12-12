import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle, RootHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon } from "../content/icon.js";
import { createIconButton } from "../controls/icon-button.js";
import { captureFocus, getFocusedElement } from "../../interaction/index.js";

export type NotificationTone = "info" | "success" | "error";
export type NotificationDismissReason = "button" | "timeout";

export interface NotificationProps {
  title: string;
  description: string;
  tone: NotificationTone;
  duration: number | null;
  onDismiss: ((reason: NotificationDismissReason) => void) | null;
}

export interface NotificationHandle extends ComponentHandle<NotificationProps, HTMLDivElement> {
  dismiss(): void;
}

const { color, space, radius, typography, elevation } = defaultTokens;
const icons = { info: "info", success: "check-circle", error: "circle-alert" } as const;

const notificationStyle = `
[data-ui-notification] {
  display: flex;
  align-items: flex-start;
  gap: ${space.md};
  box-sizing: border-box;
  min-width: 0;
  width: 100%;
  max-width: 400px;
  padding: ${space.md};
  border-radius: ${radius.lg};
  background: ${color.surface};
  color: ${color.text};
  box-shadow: ${elevation.medium};
  font: ${typography.weightRegular} ${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily};
}
[data-ui-notification-message] {
  display: flex;
  align-items: flex-start;
  gap: ${space.sm};
  flex: 1 1 auto;
  min-width: 0;
}
[data-ui-notification-message] > div {
  min-width: 0;
  overflow-wrap: anywhere;
}
[data-ui-notification-title] {
  font-weight: ${typography.weightSemibold};
}
[data-ui-notification-description] {
  margin-top: ${space.xs};
  color: ${color.textSecondary};
  font-size: ${typography.sizeSm};
}
`;

export function createNotification(
  parent: RootHandle | ElementHandle,
  options: Pick<NotificationProps, "title"> & Partial<Omit<NotificationProps, "title">>
): NotificationHandle {
  if (parent.disposed) throw new Error("Notification parent has been disposed");
  const initial: NotificationProps = {
    title: options.title,
    description: options.description ?? "",
    tone: options.tone ?? "info",
    duration: options.duration ?? null,
    onDismiss: options.onDismiss ?? null
  };

  function validate(props: Readonly<NotificationProps>): void {
    if (!props.title.trim() || typeof props.description !== "string" ||
      !Object.hasOwn(icons, props.tone) ||
      (props.duration !== null && (!Number.isFinite(props.duration) ||
        props.duration <= 0 || props.duration > 2147483647))) {
      throw new TypeError("Invalid notification properties");
    }
  }

  validate(initial);
  const host = "container" in parent ? parent.container : parent.element;
  const document = host.ownerDocument;
  const view = document.defaultView;
  if (!view || !host.isConnected) throw new Error("Notification requires a connected parent");

  const restoreFocus = captureFocus(document);
  const notification = createElement("div", {
    attributes: { "data-ui-notification": true }
  }, document);
  const message = createElement("div", {
    attributes: { "data-ui-notification-message": true, "aria-atomic": "true" }
  }, document);
  const icon = createIcon({ name: icons[initial.tone], tone: initial.tone === "error" ? "danger" : "accent" }, document);
  const copy = createElement("div", {}, document);
  const title = createElement("div", { attributes: { "data-ui-notification-title": true } }, document);
  const description = createElement("div", { attributes: { "data-ui-notification-description": true } }, document);
  const close = createIconButton({ label: "Dismiss notification", icon: "x", size: "small", onClick: () => dismiss("button") }, document);
  copy.append(title).append(description);
  message.append(icon).append(copy);
  notification.append(message).append(close);

  let timer: number | undefined;
  let started = 0;
  let remaining: number | null = initial.duration;
  let hovered = false;
  let focused = false;

  function stop(): void {
    if (timer === undefined) return;
    view!.clearTimeout(timer);
    timer = undefined;
    if (remaining !== null) remaining = Math.max(0, remaining - (view!.performance.now() - started));
  }

  function resume(): void {
    if (notification.disposed || hovered || focused || remaining === null || timer !== undefined) return;
    started = view!.performance.now();
    timer = view!.setTimeout(() => {
      timer = undefined;
      dismiss("timeout");
    }, remaining);
  }

  function dismiss(reason?: NotificationDismissReason): void {
    if (notification.disposed) return;
    const callback = component.props.onDismiss;
    const active = getFocusedElement(document);
    const restore = active !== null && notification.element.contains(active);
    notification.dispose();
    if (restore) restoreFocus();
    if (reason) callback?.(reason);
  }

  const component = createComponent<NotificationProps, HTMLDivElement>(
    notification, initial, (_, props, previous) => {
      validate(props);
      message.update({ attributes: { role: props.tone === "error" ? "alert" : "status" } });
      icon.setProps({ name: icons[props.tone], tone: props.tone === "error" ? "danger" : "accent" });
      title.update({ text: props.title });
      description.update({ text: props.description, attributes: { hidden: !props.description.trim() } });
      if (previous && previous.duration !== props.duration) {
        stop();
        remaining = props.duration;
        resume();
      }
    }
  );

  registerElementStyle(notification, notificationStyle);
  notification.on("pointerenter", event => {
    if (event.pointerType === "touch") return;
    hovered = true;
    stop();
  });
  notification.on("pointerleave", () => {
    hovered = false;
    resume();
  });
  notification.on("focusin", () => {
    focused = true;
    stop();
  });
  notification.on("focusout", event => {
    focused = event.relatedTarget instanceof view.Node && notification.element.contains(event.relatedTarget);
    resume();
  });
  notification.addCleanup(stop);
  Object.defineProperty(component, "dismiss", { value: () => dismiss() });
  parent.append(notification);
  resume();
  return component as NotificationHandle;
}
