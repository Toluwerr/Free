import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label: string;
  value: string | null;
  disabled: boolean;
  required: boolean;
  orientation: "horizontal" | "vertical";
  onChange: ((value: string, event: Event) => void) | null;
}

export interface RadioGroupOptions extends Partial<Omit<RadioGroupProps, "label">> {
  label: string;
  name?: string;
}

export type RadioGroupHandle = ComponentHandle<RadioGroupProps, HTMLFieldSetElement>;

const { color, state, radius, space, typography } = defaultTokens;
let nextGroup = 0;

const radioStyle = `
fieldset[data-ui-radio-group] {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: ${space.sm};
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
fieldset[data-ui-radio-group][data-orientation="vertical"] {
  flex-direction: column;
}
fieldset[data-ui-radio-group] > label {
  display: inline-flex;
  align-items: center;
  gap: ${space.sm};
  min-height: 28px;
  color: ${color.text};
  font: ${typography.weightRegular} ${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily};
  cursor: pointer;
}
fieldset[data-ui-radio-group] > label:has(input:disabled) {
  color: ${state.disabledText};
  cursor: default;
}
input[data-ui-radio] {
  appearance: none;
  box-sizing: border-box;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin: 0;
  border: 1px solid ${color.borderStrong};
  border-radius: ${radius.full};
  background: ${color.surface};
  cursor: inherit;
}
input[data-ui-radio]:checked {
  border: 2px solid ${color.accent};
  background: radial-gradient(circle, ${color.accent} 5px, ${color.surface} 5px);
}
@media (hover: hover) {
  input[data-ui-radio]:not(:disabled):not(:checked):hover {
    background: ${state.hoverSurface};
  }
}
input[data-ui-radio]:not(:disabled):not(:checked):active {
  background: ${state.pressedSurface};
}
input[data-ui-radio]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
input[data-ui-radio]:disabled {
  border-color: ${color.borderStrong};
  background: ${state.disabledSurface};
}
input[data-ui-radio]:disabled:checked {
  background: radial-gradient(circle, ${state.disabledText} 5px, ${state.disabledSurface} 5px);
}
@media (forced-colors: active) {
  input[data-ui-radio],
  input[data-ui-radio]:checked,
  input[data-ui-radio]:disabled:checked {
    appearance: auto;
    background: none;
  }
}
`;

export function createRadioGroup(
  items: readonly RadioOption[],
  options: RadioGroupOptions,
  ownerDocument?: Document
): RadioGroupHandle {
  return createRadioControl(items, options, radioStyle, false, ownerDocument);
}

export function createRadioControl(
  items: readonly RadioOption[],
  options: RadioGroupOptions,
  style: string,
  segmented: boolean,
  ownerDocument?: Document
): RadioGroupHandle {
  const values = new Set<string>();
  for (const item of items) {
    if (!item.value.trim() || !item.label.trim() || values.has(item.value)) {
      throw new TypeError("Radio options require unique nonempty values and labels");
    }
    values.add(item.value);
  }
  if (!items.length || (options.name !== undefined && !options.name.trim())) {
    throw new TypeError("Radio group requires options and a valid name");
  }

  function validate(props: Readonly<RadioGroupProps>): void {
    if (!props.label.trim() ||
      (props.value !== null && !values.has(props.value)) ||
      !["horizontal", "vertical"].includes(props.orientation) ||
      typeof props.disabled !== "boolean" || typeof props.required !== "boolean") {
      throw new TypeError("Invalid radio group properties");
    }
  }

  const initial: RadioGroupProps = {
    label: options.label,
    value: options.value ?? null,
    disabled: options.disabled ?? false,
    required: options.required ?? false,
    orientation: options.orientation ?? "vertical",
    onChange: options.onChange ?? null
  };
  validate(initial);

  const group = createElement("fieldset", {
    attributes: { "data-ui-radio-group": !segmented, "data-ui-segmented": segmented, role: "radiogroup" }
  }, ownerDocument);
  const document = group.element.ownerDocument;
  const name = options.name ?? `ui-radio-${++nextGroup}`;
  const entries = items.map(item => {
    const label = createElement("label", {}, document);
    const radio = createElement("input", {
      attributes: {
        type: "radio",
        "data-ui-radio": !segmented,
        "data-ui-segment": segmented,
        name,
        value: item.value,
        disabled: item.disabled ?? false
      }
    }, document);
    const text = createElement("span", { text: item.label }, document);
    label.append(radio).append(text);
    group.append(label);
    return { radio, value: item.value };
  });

  const component = createComponent<RadioGroupProps, HTMLFieldSetElement>(group, initial,
    (handle, props, previous) => {
      validate(props);
      handle.update({ attributes: {
        "aria-label": props.label,
        "aria-required": props.required ? "true" : null,
        "data-orientation": props.orientation,
        disabled: props.disabled
      } });
      for (const { radio, value } of entries) {
        const checked = value === props.value;
        radio.element.required = props.required;
        if (!previous) radio.element.defaultChecked = checked;
        if (radio.element.checked !== checked) radio.element.checked = checked;
      }
    }
  );

  registerElementStyle(group, style);
  for (const { radio, value } of entries) {
    radio.on("change", event => {
      if (radio.element.matches(":disabled") || !radio.element.checked || component.props.value === value) return;
      component.setProps({ value });
      component.props.onChange?.(value, event);
    });
  }
  return component;
}
