import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "../content/text.js";
import { createIcon } from "../content/icon.js";
import type { IconName } from "../content/icon.js";
import { createButton } from "../controls/button.js";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon: IconName | null;
  tone: "neutral" | "error";
  actionLabel: string | null;
  onAction: (() => void) | null;
}

export type EmptyStateHandle = ComponentHandle<EmptyStateProps, HTMLDivElement>;

export function createEmptyState(options: Pick<EmptyStateProps, "title"> & Partial<EmptyStateProps>, ownerDocument?: Document): EmptyStateHandle {
  const { space } = defaultTokens;
  const container = createElement("div", { styles: { display: "flex", "flex-direction": "column", "align-items": "center", gap: space.sm, padding: space.xl, "text-align": "center", "min-width": "0", "box-sizing": "border-box" } }, ownerDocument);
  const document = container.element.ownerDocument;
  const icon = createIcon({ name: options.icon ?? "inbox", size: "large", tone: "secondary" }, document);
  const title = createText({ variant: "heading" }, document);
  const description = createText({ tone: "secondary" }, document);
  const action = createButton({ label: "Continue", onClick: () => component.props.onAction?.() }, document);
  container.append(icon).append(title).append(description).append(action);
  const component = createComponent<EmptyStateProps, HTMLDivElement>(container, {
    title: options.title, description: options.description ?? "", icon: options.icon === undefined ? "inbox" : options.icon,
    tone: options.tone ?? "neutral", actionLabel: options.actionLabel ?? null, onAction: options.onAction ?? null
  }, (_, props) => {
    if (!props.title.trim() || !["neutral", "error"].includes(props.tone) || (props.actionLabel !== null && !props.actionLabel.trim())) throw new TypeError("Invalid empty state");
    if (props.icon !== null) icon.setProps({ name: props.icon, tone: props.tone === "error" ? "danger" : "secondary" });
    icon.update({ styles: { display: props.icon === null ? "none" : null } });
    title.setProps({ text: props.title, tone: props.tone === "error" ? "danger" : "default" });
    description.setProps({ text: props.description });
    description.update({ styles: { display: props.description ? null : "none" } });
    action.setProps({ label: props.actionLabel ?? "Continue", disabled: !props.onAction });
    action.update({ styles: { display: props.actionLabel === null ? "none" : null } });
  });
  return component;
}
