import { createElement, registerElementStyle } from "../../core/index.js";
import type { RootHandle } from "../../core/index.js";
import { createOverlay } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import type { FieldSize } from "./field.js";
import type { SelectOption } from "./select.js";
import { fieldStyle } from "./field-style.js";

export interface ComboboxProps {
  label: string;
  value: string | null;
  placeholder: string;
  size: FieldSize;
  disabled: boolean;
  invalid: boolean;
  onChange: ((value: string | null, event: Event) => void) | null;
}

export type ComboboxHandle = ComponentHandle<ComboboxProps, HTMLInputElement>;

const { color, state, radius, space, typography, elevation } = defaultTokens;
let nextCombobox = 0;

const listStyle = `
[data-ui-combobox-results] {
  box-sizing: border-box;
  padding: ${space.xs};
  border: 1px solid ${color.border};
  border-radius: ${radius.md};
  background: ${color.surface};
  box-shadow: ${elevation.medium};
  color: ${color.text};
  font: ${typography.weightRegular} ${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily};
}
[data-ui-combobox-results] [role="listbox"] {
  max-height: 240px;
  overflow: auto;
}
[data-ui-combobox-results] [role="option"] {
  padding: ${space.sm};
  border-radius: ${radius.sm};
  overflow-wrap: anywhere;
  cursor: pointer;
}
[data-ui-combobox-results] [role="option"][aria-selected="true"] {
  color: ${state.selectedText};
  font-weight: ${typography.weightMedium};
}
[data-ui-combobox-results] [role="option"][data-active] {
  background: ${state.selectedSurface};
  outline: 1px solid ${color.accent};
  outline-offset: -1px;
}
@media (hover: hover) {
  [data-ui-combobox-results] [role="option"]:not([aria-disabled="true"]):hover {
    background: ${state.hoverSurface};
  }
}
[data-ui-combobox-results] [role="option"][aria-disabled="true"] {
  color: ${state.disabledText};
  cursor: default;
}
[data-ui-combobox-results] [role="status"] {
  padding: ${space.sm};
  color: ${color.textSecondary};
}
`;

export function createCombobox(
  root: RootHandle,
  items: readonly SelectOption[],
  options: Pick<ComboboxProps, "label"> & Partial<Omit<ComboboxProps, "label">>
): ComboboxHandle {
  if (root.disposed) throw new Error("Root has been disposed");
  const values = new Map<string, string>();
  for (const item of items) {
    if (!item.value.trim() || !item.label.trim() || values.has(item.value)) {
      throw new TypeError("Combobox options require unique nonempty values and labels");
    }
    values.set(item.value, item.label);
  }

  const initial: ComboboxProps = {
    label: options.label,
    value: options.value ?? null,
    placeholder: options.placeholder ?? "Search options",
    size: options.size ?? "medium",
    disabled: options.disabled ?? false,
    invalid: options.invalid ?? false,
    onChange: options.onChange ?? null
  };

  function validate(props: Readonly<ComboboxProps>): void {
    if (!props.label.trim() || !["small", "medium", "large"].includes(props.size) ||
      (props.value !== null && !values.has(props.value)) ||
      typeof props.disabled !== "boolean" || typeof props.invalid !== "boolean") {
      throw new TypeError("Invalid combobox properties");
    }
  }

  validate(initial);

  const document = root.container.ownerDocument;
  const id = `ui-combobox-${++nextCombobox}`;
  const input = createElement("input", {
    attributes: {
      type: "text",
      role: "combobox",
      autocomplete: "off",
      "aria-autocomplete": "list",
      "aria-expanded": "false",
      "aria-controls": id,
      "data-ui-field": true
    }
  }, document);

  const overlay = createOverlay(root, input.element, {
    onDismiss: () => reset(component.props)
  });

  const panel = createElement("div", { attributes: { "data-ui-combobox-results": true } }, document);
  const list = createElement("div", { attributes: { id, role: "listbox" } }, document);
  const empty = createElement("div", {
    attributes: { role: "status", hidden: true },
    text: "No matching options"
  }, document);

  panel.append(list).append(empty);
  overlay.content.append(panel);
  registerElementStyle(panel, listStyle);

  const entries = items.map((item, index) => {
    const option = createElement("div", {
      attributes: {
        id: `${id}-${index}`,
        role: "option",
        "aria-selected": "false",
        "aria-disabled": item.disabled ? "true" : null
      },
      text: item.label
    }, document);
    list.append(option);
    return { option, value: item.value, label: item.label, disabled: item.disabled ?? false };
  });

  let active = -1;

  function setActive(index: number, scroll = false): void {
    active = index;
    entries.forEach(({ option }, i) => option.update({ attributes: { "data-active": i === active } }));
    const target = entries[active]?.option.element;
    input.update({ attributes: { "aria-activedescendant": target?.id ?? null } });
    if (scroll && target) target.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function reset(props: Readonly<ComboboxProps>): void {
    if (overlay.isOpen) overlay.close();
    if (input.disposed) return;
    input.element.value = props.value === null ? "" : values.get(props.value)!;
    input.update({ attributes: { "aria-expanded": "false" } });
    if (!overlay.disposed) setActive(-1);
  }

  function show(query: string): void {
    if (input.element.matches(":disabled") || !input.element.isConnected) return;
    const search = query.trim().toLowerCase();
    let matches = 0;
    entries.forEach(({ option, label }) => {
      const visible = label.toLowerCase().includes(search);
      option.update({ attributes: { hidden: !visible } });
      if (visible) matches++;
    });
    empty.update({ attributes: { hidden: matches > 0 } });
    setActive(-1);
    overlay.content.element.style.width = `${input.element.getBoundingClientRect().width}px`;
    if (!overlay.isOpen) overlay.open();
    input.update({ attributes: { "aria-expanded": "true" } });
    overlay.reposition();
  }

  const component = createComponent<ComboboxProps, HTMLInputElement>(
    input, initial, (handle, props, previous) => {
      validate(props);
      handle.update({ attributes: {
        "aria-label": props.label,
        "data-size": props.size,
        placeholder: props.placeholder,
        disabled: props.disabled,
        "aria-invalid": props.invalid ? "true" : null
      } });
      if (!overlay.disposed) {
        list.update({ attributes: { "aria-label": props.label } });
        for (const { option, value } of entries) {
          option.update({ attributes: { "aria-selected": String(value === props.value) } });
        }
      }
      if (!previous || previous.value !== props.value || props.disabled) reset(props);
    }
  );

  registerElementStyle(input, fieldStyle);
  input.addCleanup(() => overlay.dispose());

  function choose(index: number, event: Event): void {
    const entry = entries[index];
    if (!entry || entry.disabled || entry.option.element.hidden || input.element.matches(":disabled")) return;
    const changed = component.props.value !== entry.value;
    if (changed) component.setProps({ value: entry.value });
    else reset(component.props);
    if (changed) component.props.onChange?.(entry.value, event);
  }

  for (const [index, { option }] of entries.entries()) {
    option.on("mousedown", event => event.preventDefault());
    option.on("click", event => choose(index, event));
  }

  input.on("click", () => {
    if (!overlay.isOpen) show("");
  });
  input.on("input", () => show(input.element.value));
  input.on("blur", () => reset(component.props));

  input.on("keydown", event => {
    if (event.isComposing || event.defaultPrevented || input.element.matches(":disabled")) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!overlay.isOpen) show("");
      const available = entries.flatMap((entry, index) =>
        !entry.disabled && !entry.option.element.hidden ? [index] : []);
      if (!available.length) return;
      const offset = available.indexOf(active);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const next = offset < 0 ? (delta === 1 ? 0 : available.length - 1) :
        Math.max(0, Math.min(available.length - 1, offset + delta));
      setActive(available[next]!, true);
    } else if (event.key === "Enter" && overlay.isOpen) {
      event.preventDefault();
      if (active >= 0) choose(active, event);
    } else if (event.key === "Escape" && overlay.isOpen) {
      event.preventDefault();
      reset(component.props);
    } else if (event.key === "Tab" && overlay.isOpen) {
      reset(component.props);
    }
  });

  return component;
}
