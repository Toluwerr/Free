import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createInput } from "./input.js";
import { fieldDefaults } from "./field.js";
import type { FieldProps } from "./field.js";
import { createIconButton } from "./icon-button.js";

export interface SearchFieldProps extends FieldProps {
  onSearch: ((value: string) => void) | null;
}

export type SearchFieldHandle = ComponentHandle<SearchFieldProps, HTMLDivElement>;

export function createSearchField(options: Pick<SearchFieldProps, "label"> & Partial<SearchFieldProps>, ownerDocument?: Document): SearchFieldHandle {
  const container = createElement("div", { styles: { display: "flex", gap: defaultTokens.space.xs, "align-items": "center", "min-width": "0" } }, ownerDocument);
  const document = container.element.ownerDocument;
  const input = createInput({
    ...fieldDefaults(options), type: "search",
    onInput: (value, event) => {
      component.setProps({ value });
      component.props.onInput?.(value, event);
    },
    onChange: (value, event) => {
      component.setProps({ value });
      component.props.onChange?.(value, event);
    }
  }, document);
  input.update({ attributes: { "data-ui-search-field": true }, styles: { flex: "1", "min-width": "0" } });
  registerElementStyle(input, `input[data-ui-search-field]::-webkit-search-cancel-button { appearance: none; }`);
  const clear = createIconButton({ label: "Clear search", icon: "x", onClick: () => {
    if (component.props.disabled || component.props.readOnly || !component.props.value) return;
    input.element.value = "";
    const EventType = document.defaultView?.Event ?? Event;
    input.element.dispatchEvent(new EventType("input", { bubbles: true }));
    if (!component.disposed) input.element.focus();
  } }, document);
  const submit = createIconButton({ label: "Search", icon: "search", variant: "secondary", onClick: search }, document);
  container.append(input).append(clear).append(submit);
  const component = createComponent<SearchFieldProps, HTMLDivElement>(container, {
    ...fieldDefaults(options), onSearch: options.onSearch ?? null
  }, (_, props) => {
    const { onInput, onChange, onSearch, ...field } = props;
    input.setProps(field);
    clear.setProps({ size: props.size, disabled: props.disabled || props.readOnly || !props.value });
    submit.setProps({ size: props.size, disabled: props.disabled });
  });
  function search() {
    if (!component.disposed && !component.props.disabled) component.props.onSearch?.(input.element.value);
  }
  input.on("keydown", event => {
    if (event.key === "Enter" && !event.isComposing && !event.defaultPrevented && !component.props.disabled) {
      event.preventDefault();
      search();
    }
  });
  return component;
}
