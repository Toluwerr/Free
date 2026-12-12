import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "../content/text.js";
import { createIconButton } from "../controls/icon-button.js";

export interface AlertProps {
  title: string;
  description: string;
  tone: "info" | "error";
  dismissible: boolean;
  onDismiss: (() => void) | null;
}

export type AlertHandle = ComponentHandle<AlertProps, HTMLDivElement>;

export function createAlert(options: Pick<AlertProps, "title"> & Partial<Omit<AlertProps, "title">>, ownerDocument?: Document): AlertHandle {
  const { color, state, space, radius } = defaultTokens;
  const container = createElement("div", { styles: { display: "flex", gap: space.sm, padding: space.md, "border-radius": radius.md, "align-items": "flex-start", "box-sizing": "border-box" } }, ownerDocument);
  const document = container.element.ownerDocument;
  const message = createElement("div", { styles: { display: "flex", "flex-direction": "column", gap: space.xs, flex: "1", "min-width": "0" } }, document);
  const title = createText({ variant: "label" }, document);
  const description = createText({ variant: "body", tone: "secondary" }, document);
  const dismiss = createIconButton({ label: "Dismiss alert", icon: "x", size: "small", onClick: () => {
    const callback = component.props.onDismiss;
    component.dispose();
    callback?.();
  } }, document);
  message.append(title).append(description);
  container.append(message).append(dismiss);
  const component = createComponent<AlertProps, HTMLDivElement>(container, {
    title: options.title, description: options.description ?? "", tone: options.tone ?? "info", dismissible: options.dismissible ?? false, onDismiss: options.onDismiss ?? null
  }, (handle, props) => {
    if (!props.title.trim() || !["info", "error"].includes(props.tone)) throw new TypeError("Invalid alert properties");
    const error = props.tone === "error";
    handle.update({ styles: { background: error ? state.invalidSurface : color.surfaceInset, border: "1px solid " + (error ? state.invalidBorder : color.border) } });
    message.update({ attributes: { role: error ? "alert" : "status" } });
    title.setProps({ text: props.title, tone: error ? "danger" : "default" });
    description.setProps({ text: props.description });
    description.update({ attributes: { hidden: !props.description } });
    dismiss.update({ styles: { display: props.dismissible ? null : "none" } });
  });
  return component;
}
