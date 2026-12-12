import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface KeyboardShortcutProps {
  keys: readonly string[];
  label: string | null;
}
export type KeyboardShortcutHandle = ComponentHandle<KeyboardShortcutProps, HTMLSpanElement>;
export function createKeyboardShortcut(options: Pick<KeyboardShortcutProps, "keys"> & Partial<KeyboardShortcutProps>, ownerDocument?: Document): KeyboardShortcutHandle {
  const { color, space, radius, typography } = defaultTokens;
  const row = createElement("span", { styles: { display: "inline-flex", "align-items": "center", gap: space.xs, "flex-wrap": "wrap", color: color.textSecondary, "font-size": typography.sizeXs, "font-family": typography.fontFamily } }, ownerDocument);
  const document = row.element.ownerDocument;
  let children: ElementHandle[] = [];
  return createComponent<KeyboardShortcutProps, HTMLSpanElement>(row, { keys: options.keys, label: options.label ?? null }, (handle, props, previous) => {
    if (!props.keys.length || props.keys.some(key => !key.trim()) || (props.label !== null && !props.label.trim())) throw new TypeError("Invalid keyboard shortcut");
    handle.update({ attributes: { role: "img", "aria-label": props.label ?? props.keys.join(" + ") } });
    if (previous && previous.keys.length === props.keys.length && props.keys.every((key, i) => key === previous.keys[i])) return;
    for (const child of children) child.dispose();
    children = [];
    props.keys.forEach((key, index) => {
      if (index) {
        const plus = createElement("span", { text: "+", attributes: { "aria-hidden": "true" } }, document);
        row.append(plus); children.push(plus);
      }
      const cap = createElement("kbd", { text: key, attributes: { "aria-hidden": "true" }, styles: { padding: "1px " + space.xs, border: "1px solid " + color.borderStrong, "border-radius": radius.sm, background: color.surface, color: color.text, "font-family": "inherit", "line-height": typography.lineHeightNormal, "white-space": "nowrap" } }, document);
      row.append(cap); children.push(cap);
    });
  });
}
