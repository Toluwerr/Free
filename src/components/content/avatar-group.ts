import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createAvatar } from "./avatar.js";
import type { AvatarProps, AvatarSize } from "./avatar.js";

export interface AvatarGroupProps {
  label: string;
  items: readonly (Pick<AvatarProps, "name"> & Partial<Omit<AvatarProps, "name" | "size">>)[];
  maxVisible: number;
  size: AvatarSize;
}
export type AvatarGroupHandle = ComponentHandle<AvatarGroupProps, HTMLDivElement>;

export function createAvatarGroup(options: Pick<AvatarGroupProps, "items"> & Partial<AvatarGroupProps>, ownerDocument?: Document): AvatarGroupHandle {
  const { color, typography } = defaultTokens;
  const container = createElement("div", { attributes: { role: "group" }, styles: { display: "inline-flex", "align-items": "center", "flex-wrap": "wrap", gap: "2px" } }, ownerDocument);
  const document = container.element.ownerDocument;
  let children: ElementHandle[] = [];
  return createComponent<AvatarGroupProps, HTMLDivElement>(container, {
    items: options.items, label: options.label ?? "People", maxVisible: options.maxVisible ?? 5, size: options.size ?? "medium"
  }, (handle, props, previous) => {
    if (!props.label.trim() || !Number.isSafeInteger(props.maxVisible) || props.maxVisible < 1 || !["small", "medium", "large"].includes(props.size) || props.items.some(item => !item.name.trim())) throw new TypeError("Invalid avatar group");
    handle.update({ attributes: { "aria-label": props.label } });
    if (previous && props.items === previous.items && props.maxVisible === previous.maxVisible && props.size === previous.size) return;
    for (const child of children) child.dispose();
    children = [];
    for (const item of props.items.slice(0, props.maxVisible)) {
      const avatar = createAvatar({ ...item, size: props.size }, document);
      children.push(avatar);
      handle.append(avatar);
    }
    const remaining = props.items.slice(props.maxVisible);
    if (remaining.length) {
      const overflow = createElement("span", { text: "+" + remaining.length, attributes: { role: "img", "aria-label": remaining.length + " more: " + remaining.map(item => item.name).join(", ") }, styles: {
        display: "inline-flex", "align-items": "center", "justify-content": "center", "min-width": props.size === "small" ? "28px" : props.size === "large" ? "48px" : "36px",
        height: props.size === "small" ? "28px" : props.size === "large" ? "48px" : "36px", "box-sizing": "border-box", padding: "0 6px",
        background: color.surfaceInset, color: color.text, "border-radius": "9999px", font: `${typography.weightMedium} ${typography.sizeXs}/1 ${typography.fontFamily}`
      } }, document);
      children.push(overflow);
      handle.append(overflow);
    }
  });
}
