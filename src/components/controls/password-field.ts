import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createInput } from "./input.js";
import { fieldDefaults } from "./field.js";
import type { FieldProps } from "./field.js";
import { createIconButton } from "./icon-button.js";

export interface PasswordFieldProps extends FieldProps {
  revealed: boolean;
  autocomplete: "current-password" | "new-password" | "off";
  onRevealChange: ((revealed: boolean) => void) | null;
}

export type PasswordFieldHandle = ComponentHandle<PasswordFieldProps, HTMLDivElement>;

export function createPasswordField(options: Pick<PasswordFieldProps, "label"> & Partial<PasswordFieldProps>, ownerDocument?: Document): PasswordFieldHandle {
  const container = createElement("div", { styles: { display: "flex", "align-items": "center", gap: defaultTokens.space.xs, "min-width": "0" } }, ownerDocument);
  const document = container.element.ownerDocument;
  const input = createInput({
    ...fieldDefaults(options), type: "password",
    onInput: (value, event) => {
      component.setProps({ value });
      component.props.onInput?.(value, event);
    },
    onChange: (value, event) => {
      component.setProps({ value });
      component.props.onChange?.(value, event);
    }
  }, document);
  input.update({ styles: { flex: "1", "min-width": "0" } });
  const reveal = createIconButton({ label: "Show password", icon: "eye", onClick: () => {
    if (component.props.disabled) return;
    const revealed = !component.props.revealed;
    component.setProps({ revealed });
    component.props.onRevealChange?.(revealed);
  } }, document);
  container.append(input).append(reveal);
  const component = createComponent<PasswordFieldProps, HTMLDivElement>(container, {
    ...fieldDefaults(options), revealed: options.revealed ?? false, autocomplete: options.autocomplete ?? "current-password", onRevealChange: options.onRevealChange ?? null
  }, (_, props) => {
    if (!["current-password", "new-password", "off"].includes(props.autocomplete)) throw new TypeError("Invalid password autocomplete");
    const { revealed, autocomplete, onRevealChange, onInput, onChange, ...field } = props;
    input.setProps(field);
    input.update({ attributes: { type: revealed ? "text" : "password", autocomplete, spellcheck: "false", autocapitalize: "none" } });
    reveal.setProps({ size: props.size, icon: revealed ? "eye-off" : "eye", disabled: props.disabled });
    reveal.update({ attributes: { "aria-pressed": String(revealed) } });
  });
  return component;
}
