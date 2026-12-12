import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { getFocusedElement } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TabsProps {
  label: string;
  selected: string;
  onChange: ((id: string) => void) | null;
}

export interface TabsHandle extends ComponentHandle<TabsProps, HTMLDivElement> {
  getContent(id: string): ElementHandle<HTMLDivElement>;
}

const { color, state, typography, space, radius } = defaultTokens;
let nextTabs = 0;

const tabsStyle = `
[data-ui-tabs] {
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  min-width: 0;
  min-height: 0;
}
[data-ui-tablist] {
  display: flex;
  gap: ${space.xs};
  overflow-x: auto;
  min-width: 0;
  flex-shrink: 0;
  box-shadow: inset 0 -1px ${color.border};
  scrollbar-width: thin;
  padding: 3px 3px 0;
}
button[data-ui-tab] {
  appearance: none;
  position: relative;
  flex-shrink: 0;
  box-sizing: border-box;
  min-height: 36px;
  padding: ${space.sm} ${space.md};
  border: 0;
  border-radius: ${radius.sm} ${radius.sm} 0 0;
  background: transparent;
  color: ${color.textSecondary};
  font: ${typography.weightMedium} ${typography.sizeMd}/${typography.lineHeightTight} ${typography.fontFamily};
  cursor: pointer;
}
button[data-ui-tab][aria-selected="true"] {
  color: ${color.accentText};
}
button[data-ui-tab][aria-selected="true"]::after {
  content: "";
  position: absolute;
  inset-inline: ${space.sm};
  bottom: 0;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: ${color.accent};
}
@media (hover: hover) {
  button[data-ui-tab]:not(:disabled):hover {
    background: ${state.hoverSurface};
  }
}
button[data-ui-tab]:not(:disabled):active {
  background: ${state.pressedSurface};
}
button[data-ui-tab]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: -2px;
}
button[data-ui-tab]:disabled {
  color: ${state.disabledText};
  cursor: default;
}
[data-ui-tabpanel] {
  min-width: 0;
  min-height: 0;
}
[data-ui-tabpanel]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: -2px;
}
[data-ui-tabpanel][hidden] {
  display: none !important;
}
`;

export function createTabs(
  items: readonly TabItem[],
  options: Partial<TabsProps> = {},
  ownerDocument?: Document
): TabsHandle {
  const ids = new Set<string>();
  for (const item of items) {
    if (!item.id.trim() || !item.label.trim() || ids.has(item.id)) {
      throw new TypeError("Tabs require unique nonempty IDs and labels");
    }
    ids.add(item.id);
  }

  const enabled = new Set(items.filter(item => !item.disabled).map(item => item.id));
  const initial: TabsProps = {
    label: options.label ?? "Tabs",
    selected: options.selected ?? items.find(item => !item.disabled)?.id ?? "",
    onChange: options.onChange ?? null
  };

  function validate(props: Readonly<TabsProps>): void {
    if (!props.label.trim() || !enabled.has(props.selected)) {
      throw new RangeError("Tabs require an enabled selected item and a label");
    }
  }

  validate(initial);
  const tabs = createElement("div", { attributes: { "data-ui-tabs": true } }, ownerDocument);
  const document = tabs.element.ownerDocument;
  const list = createElement("div", {
    attributes: { role: "tablist", "data-ui-tablist": true, "aria-orientation": "horizontal" }
  }, document);
  tabs.append(list);

  const prefix = `ui-tabs-${++nextTabs}`;
  const entries = items.map((item, index) => {
    const id = `${prefix}-${index}`;
    const button = createElement("button", {
      text: item.label,
      attributes: {
        type: "button",
        role: "tab",
        "data-ui-tab": true,
        id: `${id}-tab`,
        "aria-controls": `${id}-panel`,
        disabled: item.disabled ?? false
      }
    }, document);
    const content = createElement("div", {
      attributes: {
        role: "tabpanel",
        "data-ui-tabpanel": true,
        id: `${id}-panel`,
        "aria-labelledby": `${id}-tab`,
        tabindex: 0
      }
    }, document);
    list.append(button);
    tabs.append(content);
    return { id: item.id, button, content };
  });

  const component = createComponent<TabsProps, HTMLDivElement>(tabs, initial, (_, props, previous) => {
    validate(props);
    list.update({ attributes: { "aria-label": props.label } });
    const selected = entries.find(entry => entry.id === props.selected)!;
    const focused = getFocusedElement(document);
    const old = entries.find(entry => entry.id === previous?.selected);
    if (previous?.selected !== props.selected && focused &&
      (old?.content.element.contains(focused) || old?.button.element === focused)) {
      selected.button.element.focus({ preventScroll: true });
    }
    for (const entry of entries) {
      const active = entry === selected;
      entry.button.update({ attributes: { "aria-selected": String(active), tabindex: active ? 0 : -1 } });
      entry.content.update({ attributes: { hidden: !active } });
    }
  });

  registerElementStyle(tabs, tabsStyle);

  function select(id: string): void {
    if (!enabled.has(id) || component.props.selected === id) return;
    component.setProps({ selected: id });
    component.props.onChange?.(id);
  }

  const available = entries.filter(entry => enabled.has(entry.id));
  for (const entry of available) {
    entry.button.on("click", () => select(entry.id));
    entry.button.on("keydown", event => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const index = available.indexOf(entry);
      const rtl = document.defaultView?.getComputedStyle(list.element).direction === "rtl";
      let target: typeof entry | undefined;
      if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) target = available[(index + 1) % available.length];
      else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) target = available[(index - 1 + available.length) % available.length];
      else if (event.key === "Home") target = available[0];
      else if (event.key === "End") target = available.at(-1);
      if (!target) return;
      event.preventDefault();
      select(target.id);
      target.button.element.focus();
    });
  }

  Object.defineProperty(component, "getContent", {
    value(id: string) {
      if (tabs.disposed) throw new Error("Tabs have been disposed");
      const entry = entries.find(entry => entry.id === id);
      if (!entry) throw new RangeError("Unknown tab");
      return entry.content;
    }
  });

  return component as TabsHandle;
}
