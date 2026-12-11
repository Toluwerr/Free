import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface CheckboxProps {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  required: boolean;
  name: string;
  value: string;
  onChange: ((checked: boolean, event: Event) => void) | null;
}

export type CheckboxHandle = ComponentHandle<CheckboxProps, HTMLInputElement>;

const { color, state, radius } = defaultTokens;

function mark(path: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><path d="${path}" fill="none" stroke="${color.onAccent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const checkboxStyle = `
input[data-ui-checkbox] {
  appearance: none;
  display: inline-block;
  box-sizing: border-box;
  vertical-align: middle;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin: 0;
  border: 1px solid ${color.borderStrong};
  border-radius: ${radius.sm};
  background: ${color.surface};
  background-position: center;
  background-size: 18px 18px;
  background-repeat: no-repeat;
  cursor: pointer;
}
input[data-ui-checkbox]:checked,
input[data-ui-checkbox]:indeterminate {
  background-color: ${color.accent};
  border-color: ${color.accent};
}
input[data-ui-checkbox]:checked {
  background-image: ${mark("M4 9l3 3 7-7")};
}
input[data-ui-checkbox]:indeterminate {
  background-image: ${mark("M4 9h10")};
}
@media (hover: hover) {
  input[data-ui-checkbox]:not(:disabled):hover {
    background-color: ${state.hoverSurface};
  }
  input[data-ui-checkbox]:not(:disabled):is(:checked,:indeterminate):hover {
    background-color: ${state.hoverAccent};
    border-color: ${state.hoverAccent};
  }
}
input[data-ui-checkbox]:not(:disabled):active {
  background-color: ${state.pressedSurface};
}
input[data-ui-checkbox]:not(:disabled):is(:checked,:indeterminate):active {
  background-color: ${state.pressedAccent};
  border-color: ${state.pressedAccent};
}
input[data-ui-checkbox]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
input[data-ui-checkbox]:disabled {
  background-color: ${state.disabledSurface};
  border-color: ${color.border};
  cursor: default;
}
input[data-ui-checkbox]:disabled:is(:checked,:indeterminate) {
  background-color: ${state.disabledText};
}
@media (forced-colors: active) {
  input[data-ui-checkbox],
  input[data-ui-checkbox]:is(:checked,:indeterminate) {
    appearance: auto;
    background-image: none;
  }
}
`;

export function createCheckbox(
  options: Pick<CheckboxProps, "label"> & Partial<Omit<CheckboxProps, "label">>,
  ownerDocument?: Document
): CheckboxHandle {
  const checkbox = createElement("input", {
    attributes: { type: "checkbox", "data-ui-checkbox": true }
  }, ownerDocument);

  const component = createComponent<CheckboxProps, HTMLInputElement>(
    checkbox,
    {
      label: options.label,
      checked: options.checked ?? false,
      indeterminate: options.indeterminate ?? false,
      disabled: options.disabled ?? false,
      required: options.required ?? false,
      name: options.name ?? "",
      value: options.value ?? "on",
      onChange: options.onChange ?? null
    },
    (handle, props, previous) => {
      if (!props.label.trim() ||
        [props.checked, props.indeterminate, props.disabled, props.required].some(value => typeof value !== "boolean")) {
        throw new TypeError("Invalid checkbox properties");
      }

      handle.update({ attributes: {
        "aria-label": props.label,
        disabled: props.disabled,
        required: props.required,
        name: props.name || null,
        value: props.value
      } });

      const element = handle.element;
      if (!previous) element.defaultChecked = props.checked;
      if (element.checked !== props.checked) element.checked = props.checked;
      if (element.indeterminate !== props.indeterminate) element.indeterminate = props.indeterminate;
    }
  );

  registerElementStyle(checkbox, checkboxStyle);
  checkbox.on("change", event => {
    if (checkbox.element.matches(":disabled")) return;
    const { checked, indeterminate } = checkbox.element;
    component.setProps({ checked, indeterminate });
    component.props.onChange?.(checked, event);
  });

  return component;
}
