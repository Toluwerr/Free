import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ToggleProps {
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: ((checked: boolean, event: MouseEvent) => void) | null;
}

export type ToggleHandle = ComponentHandle<ToggleProps, HTMLButtonElement>;

const { color, state, radius, elevation } = defaultTokens;

const toggleStyle = `
button[data-ui-toggle] {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  width: 40px;
  height: 24px;
  min-width: 40px;
  flex-shrink: 0;
  margin: 0;
  padding: 3px;
  border: 1px solid ${color.borderStrong};
  border-radius: ${radius.full};
  background: ${color.surfaceInset};
  cursor: pointer;
}
button[data-ui-toggle][aria-checked="true"] {
  background: ${color.accent};
  border-color: ${color.accent};
}
button[data-ui-toggle] > span {
  display: block;
  position: absolute;
  inset-inline-start: 3px;
  width: 16px;
  height: 16px;
  border-radius: ${radius.full};
  background: ${color.surface};
  box-shadow: ${elevation.low};
  pointer-events: none;
}
button[data-ui-toggle][aria-checked="true"] > span {
  inset-inline-start: 19px;
}
@media (prefers-reduced-motion: no-preference) {
  button[data-ui-toggle] {
    transition: background-color 160ms ease, border-color 160ms ease;
  }
  button[data-ui-toggle] > span {
    transition: inset-inline-start 160ms cubic-bezier(.2,.7,.2,1);
  }
}
@media (hover: hover) {
  button[data-ui-toggle]:not(:disabled):hover {
    background: ${state.pressedSurface};
  }
  button[data-ui-toggle][aria-checked="true"]:not(:disabled):hover {
    background: ${state.hoverAccent};
    border-color: ${state.hoverAccent};
  }
}
button[data-ui-toggle]:not(:disabled):active {
  background: ${state.pressedSurface};
}
button[data-ui-toggle][aria-checked="true"]:not(:disabled):active {
  background: ${state.pressedAccent};
  border-color: ${state.pressedAccent};
}
button[data-ui-toggle]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
button[data-ui-toggle]:disabled {
  background: ${state.disabledSurface};
  border-color: ${color.border};
  cursor: default;
}
button[data-ui-toggle]:disabled > span {
  background: ${state.disabledText};
  box-shadow: none;
}
`;

export function createToggle(
  options: Pick<ToggleProps, "label"> & Partial<Omit<ToggleProps, "label">>,
  ownerDocument?: Document
): ToggleHandle {
  const toggle = createElement("button", {
    attributes: { "data-ui-toggle": true, type: "button", role: "switch" }
  }, ownerDocument);
  toggle.append(createElement("span", {
    attributes: { "aria-hidden": "true" }
  }, toggle.element.ownerDocument));

  const component = createComponent<ToggleProps, HTMLButtonElement>(
    toggle,
    {
      label: options.label,
      checked: options.checked ?? false,
      disabled: options.disabled ?? false,
      onChange: options.onChange ?? null
    },
    (handle, props) => {
      if (!props.label.trim() || typeof props.checked !== "boolean" || typeof props.disabled !== "boolean") {
        throw new TypeError("Invalid toggle properties");
      }

      handle.update({
        attributes: {
          "aria-label": props.label,
          "aria-checked": String(props.checked),
          disabled: props.disabled
        }
      });
    }
  );

  registerElementStyle(toggle, toggleStyle);
  toggle.on("click", event => {
    if (toggle.element.matches(":disabled")) return;
    const checked = !component.props.checked;
    component.setProps({ checked });
    component.props.onChange?.(checked, event);
  });

  return component;
}
