import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createInput } from "./input.js";
import { createButton } from "./button.js";
import { createIconButton } from "./icon-button.js";

export interface TagInputProps {
  label: string;
  tags: readonly string[];
  placeholder: string;
  maxTags: number | null;
  disabled: boolean;
  onChange: ((tags: readonly string[]) => void) | null;
}
export type TagInputHandle = ComponentHandle<TagInputProps, HTMLDivElement>;
export function createTagInput(options: Pick<TagInputProps, "label"> & Partial<TagInputProps>, ownerDocument?: Document): TagInputHandle {
  const { space } = defaultTokens;
  const box = createElement("div", { attributes: { role: "group" }, styles: { display: "grid", gap: space.sm } }, ownerDocument);
  const document = box.element.ownerDocument;
  const tags = createElement("div", { styles: { display: "flex", "flex-wrap": "wrap", gap: space.xs } }, document);
  const entry = createElement("div", { styles: { display: "flex", "align-items": "center", gap: space.xs } }, document);
  const input = createInput({ label: options.label }, document);
  input.update({ styles: { flex: "1", "min-width": "0" } });
  const add = createButton({ label: "Add", variant: "secondary", onClick: () => commit() }, document);
  entry.append(input).append(add);
  box.append(tags).append(entry);
  const buttons = new Map<string, ReturnType<typeof createIconButton>>();
  const component = createComponent<TagInputProps, HTMLDivElement>(box, { label: options.label, tags: options.tags ?? [], placeholder: options.placeholder ?? "", maxTags: options.maxTags ?? null, disabled: options.disabled ?? false, onChange: options.onChange ?? null }, (handle, props, previous) => {
    const unique = new Set(props.tags);
    if (!props.label.trim() || unique.size !== props.tags.length || props.tags.some(tag => !tag.trim() || tag !== tag.trim()) ||
      (props.maxTags !== null && (!Number.isSafeInteger(props.maxTags) || props.maxTags < props.tags.length || props.maxTags < 0))) throw new TypeError("Invalid tags");
    handle.update({ attributes: { "aria-label": props.label } });
    const full = props.maxTags !== null && props.tags.length >= props.maxTags;
    input.setProps({ label: props.label + " new tag", placeholder: props.placeholder, disabled: props.disabled || full });
    add.setProps({ disabled: props.disabled || full });
    for (const [tag, button] of buttons) if (!unique.has(tag)) { button.dispose(); buttons.delete(tag); }
    for (const tag of props.tags) {
      let button = buttons.get(tag);
      if (!button) {
        button = createIconButton({ label: "Remove " + tag, icon: "x", variant: "secondary", size: "small", onClick: () => remove(tag) }, document);
        button.update({ attributes: { "data-ui-tag-remove": tag } });
        const caption = createElement("span", { text: tag, attributes: { "aria-hidden": "true" }, styles: { "overflow-wrap": "anywhere" } }, document);
        button.append(caption);
        button.update({ styles: { width: "auto", "max-width": "100%", "white-space": "normal", "justify-content": "flex-start", "padding-inline": space.sm } });
        buttons.set(tag, button);
      }
      button.setProps({ disabled: props.disabled });
      if (!previous || previous.tags !== props.tags) tags.append(button);
    }
  });
  function publish(next: readonly string[]) {
    component.setProps({ tags: next });
    component.props.onChange?.(next);
  }
  function commit() {
    const props = component.props;
    if (props.disabled || (props.maxTags !== null && props.tags.length >= props.maxTags)) return;
    const value = input.element.value.trim();
    if (!value || props.tags.includes(value)) return;
    input.setProps({ value: "" });
    publish([...props.tags, value]);
    if (!input.element.disabled) input.element.focus();
  }
  function remove(tag: string) {
    if (component.props.disabled) return;
    publish(component.props.tags.filter(value => value !== tag));
    input.element.focus();
  }
  input.on("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Enter") { event.preventDefault(); commit(); }
    else if (event.key === "Backspace" && !input.element.value && component.props.tags.length) {
      event.preventDefault();
      remove(component.props.tags[component.props.tags.length - 1]!);
    }
  });
  return component;
}
