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
  closable?: boolean;
}

export interface TabsProps {
  label: string;
  selected: string;
  onChange: ((id: string) => void) | null;
  items?: readonly TabItem[];
  reorderable?: boolean;
  onClose?: ((id: string) => void) | null;
  onReorder?: ((ids: readonly string[]) => void) | null;
}

export interface TabsHandle extends ComponentHandle<TabsProps, HTMLDivElement> {
  getContent(id: string): ElementHandle<HTMLDivElement>;
  getItems(): readonly TabItem[];
  setItems(items: readonly TabItem[]): this;
  addTab(item: TabItem, index?: number): this;
  removeTab(id: string): this;
  moveTab(id: string, index: number): this;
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
  scrollbar-width: thin;
  padding: 3px;
}
button[data-ui-tab] {
  appearance: none;
  position: relative;
  flex-shrink: 0;
  box-sizing: border-box;
  min-height: 36px;
  padding: ${space.sm} ${space.md};
  border: 0;
  border-radius: ${radius.sm};
  background: transparent;
  color: ${color.textSecondary};
  font: ${typography.weightMedium} ${typography.sizeMd}/${typography.lineHeightTight} ${typography.fontFamily};
  cursor: pointer;
}
button[data-ui-tab][aria-selected="true"] {
  color: ${color.accentText};
  font-weight: ${typography.weightSemibold};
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
[data-ui-tab-entry] {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
}
button[data-ui-tab-close] {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font: ${typography.weightRegular} 18px/1 ${typography.fontFamily};
  padding: 0;
  border: 0;
  border-radius: ${radius.sm};
  color: ${color.textSecondary};
  background: transparent;
  cursor: pointer;
}
button[data-ui-tab-close][hidden] { display: none; }
@media (hover: hover) {
  button[data-ui-tab-close]:hover { background: ${state.hoverSurface}; }
}
button[data-ui-tab-close]:active { background: ${state.pressedSurface}; }
button[data-ui-tab-close]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: -2px;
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

type Entry = {
  row: ElementHandle<HTMLDivElement>;
  button: ElementHandle<HTMLButtonElement>;
  close: ElementHandle<HTMLButtonElement>;
  content: ElementHandle<HTMLDivElement>;
};

export function createTabs(
  items: readonly TabItem[],
  options: Partial<TabsProps> = {},
  ownerDocument?: Document
): TabsHandle {
  function snapshot(values: readonly TabItem[]): readonly TabItem[] {
    const ids = new Set<string>();
    return Object.freeze(values.map(item => {
      if (!item.id.trim() || !item.label.trim() || ids.has(item.id)) {
        throw new TypeError("Tabs require unique nonempty IDs and labels");
      }
      ids.add(item.id);
      return Object.freeze({ ...item });
    }));
  }

  const initialItems = snapshot(items);
  const initial: TabsProps = {
    label: options.label ?? "Tabs",
    items: initialItems,
    selected: options.selected ?? initialItems.find(item => !item.disabled)?.id ?? "",
    onChange: options.onChange ?? null,
    reorderable: options.reorderable ?? false,
    onClose: options.onClose ?? null,
    onReorder: options.onReorder ?? null
  };

  function validate(props: Readonly<TabsProps>): void {
    const values = snapshot(props.items ?? []);
    const enabled = values.filter(item => !item.disabled);
    if (!props.label.trim() || (enabled.length ? !enabled.some(item => item.id === props.selected) : props.selected !== "")) {
      throw new RangeError("Tabs require a label and an enabled selection when available");
    }
  }

  validate(initial);
  const tabs = createElement("div", { attributes: { "data-ui-tabs": true } }, ownerDocument);
  const document = tabs.element.ownerDocument;
  const list = createElement("div", {
    attributes: { role: "tablist", "data-ui-tablist": true, "aria-orientation": "horizontal" }
  }, document);
  tabs.append(list);
  const prefix = "ui-tabs-" + ++nextTabs;
  let sequence = 0;
  let dragId: string | null = null;
  const entries = new Map<string, Entry>();

  function currentItems(): readonly TabItem[] {
    return component.props.items ?? [];
  }

  function select(id: string): void {
    if (!currentItems().some(item => item.id === id && !item.disabled) || component.props.selected === id) return;
    component.setProps({ selected: id });
    component.props.onChange?.(id);
  }

  function selectionFor(next: readonly TabItem[]): string {
    const selected = component.props.selected;
    if (next.some(item => item.id === selected && !item.disabled)) return selected;
    const index = Math.max(0, currentItems().findIndex(item => item.id === selected));
    return next.slice(index).find(item => !item.disabled)?.id ??
      next.slice(0, index).reverse().find(item => !item.disabled)?.id ?? "";
  }

  function setItems(next: readonly TabItem[]): void {
    const values = snapshot(next);
    component.setProps({ items: values, selected: selectionFor(values) });
  }

  function remove(id: string): void {
    if (!currentItems().some(item => item.id === id)) throw new RangeError("Unknown tab");
    setItems(currentItems().filter(item => item.id !== id));
  }

  function close(id: string): void {
    if (!currentItems().some(item => item.id === id && item.closable)) return;
    const previous = component.props.selected;
    remove(id);
    const selected = component.props.selected;
    const onClose = component.props.onClose;
    const onChange = component.props.onChange;
    onClose?.(id);
    if (!tabs.disposed && previous !== selected && component.props.selected === selected) onChange?.(selected);
  }

  function move(id: string, index: number): boolean {
    const next = [...currentItems()];
    const from = next.findIndex(item => item.id === id);
    if (from < 0 || !Number.isInteger(index) || index < 0 || index >= next.length) {
      throw new RangeError("Invalid tab or destination index");
    }
    if (from === index) return false;
    const [item] = next.splice(from, 1);
    next.splice(index, 0, item!);
    setItems(next);
    return true;
  }

  function userMove(id: string, index: number): void {
    if (component.props.reorderable && move(id, index)) {
      component.props.onReorder?.(currentItems().map(item => item.id));
    }
  }

  function createEntry(item: TabItem): Entry {
    const id = prefix + "-" + ++sequence;
    const row = createElement("div", { attributes: { role: "presentation", "data-ui-tab-entry": true } }, document);
    const button = createElement("button", {
      attributes: { type: "button", role: "tab", "data-ui-tab": true, id: id + "-tab", "aria-controls": id + "-panel" }
    }, document);
    const closeButton = createElement("button", {
      attributes: { type: "button", "data-ui-tab-close": true, tabindex: -1, hidden: true }
    }, document);
    closeButton.update({ text: "×" });
    const content = createElement("div", {
      attributes: { role: "tabpanel", "data-ui-tabpanel": true, id: id + "-panel", "aria-labelledby": id + "-tab", tabindex: 0 }
    }, document);
    row.append(button).append(closeButton);
    tabs.append(content);
    button.on("click", () => select(item.id));
    closeButton.on("click", () => close(item.id));

    button.on("keydown", event => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const values = currentItems();
      const available = values.filter(value => !value.disabled);
      const index = available.findIndex(value => value.id === item.id);
      if (index < 0) return;
      const rtl = document.defaultView?.getComputedStyle(list.element).direction === "rtl";
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const backward = rtl ? "ArrowRight" : "ArrowLeft";
      if (event.shiftKey) {
        if (!component.props.reorderable || ![forward, backward].includes(event.key)) return;
        event.preventDefault();
        const from = values.findIndex(value => value.id === item.id);
        const to = from + (event.key === forward ? 1 : -1);
        if (to >= 0 && to < values.length) userMove(item.id, to);
        return;
      }
      if (event.key === "Delete" && values.find(value => value.id === item.id)?.closable) {
        event.preventDefault();
        close(item.id);
        return;
      }
      let target: TabItem | undefined;
      if (event.key === forward) target = available[(index + 1) % available.length];
      else if (event.key === backward) target = available[(index - 1 + available.length) % available.length];
      else if (event.key === "Home") target = available[0];
      else if (event.key === "End") target = available.at(-1);
      if (!target) return;
      event.preventDefault();
      select(target.id);
      entries.get(target.id)?.button.element.focus();
    });

    button.on("dragstart", event => {
      if (!component.props.reorderable || !event.dataTransfer || button.element.disabled) {
        event.preventDefault();
        return;
      }
      dragId = item.id;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", item.id);
    });
    button.on("dragend", () => { dragId = null; });
    row.on("dragover", event => {
      if (dragId === null || !component.props.reorderable) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    });
    row.on("drop", event => {
      const source = dragId;
      if (source === null || !component.props.reorderable) return;
      event.preventDefault();
      dragId = null;
      const values = currentItems();
      const index = values.findIndex(value => value.id === item.id);
      if (index >= 0 && values.some(value => value.id === source)) userMove(source, index);
    });
    return { row, button, close: closeButton, content };
  }

  const component = createComponent<TabsProps, HTMLDivElement>(tabs, initial, (_, props, previous) => {
    validate(props);
    const values = props.items ?? [];
    const focused = getFocusedElement(document);
    const focusedEntry = focused && [...entries.values()].find(entry => entry.row.element.contains(focused) || entry.content.element.contains(focused));
    const oldSelection = entries.get(previous?.selected ?? "");
    list.update({ attributes: { "aria-label": props.label, tabindex: props.selected === "" ? 0 : null } });
    const ids = new Set(values.map(item => item.id));

    for (const [index, item] of values.entries()) {
      let entry = entries.get(item.id);
      if (!entry) {
        entry = createEntry(item);
        entries.set(item.id, entry);
      }
      const active = props.selected === item.id;
      entry.button.update({ text: item.label, attributes: {
        disabled: Boolean(item.disabled),
        "aria-selected": String(active),
        tabindex: active ? 0 : -1,
        draggable: props.reorderable && !item.disabled ? "true" : null
      } });
      entry.close.update({ attributes: { hidden: !item.closable, "aria-label": "Close " + item.label, title: "Close " + item.label } });
      if (list.element.children[index] !== entry.row.element) {
        list.append(entry.row);
        list.element.insertBefore(entry.row.element, list.element.children[index] ?? null);
      }
    }

    const selected = entries.get(props.selected);
    const selectionChanged = previous !== undefined && previous.selected !== props.selected;
    const focusedId = focusedEntry && [...entries].find(([, entry]) => entry === focusedEntry)?.[0];
    const lostFocus = focusedEntry && focused && (
      !focusedId || !ids.has(focusedId) ||
      (selectionChanged && focusedEntry === oldSelection) ||
      (focused === focusedEntry.button.element && focusedEntry.button.element.disabled) ||
      (focused === focusedEntry.close.element && focusedEntry.close.element.hidden)
    );
    if (lostFocus) (selected?.button.element ?? list.element).focus({ preventScroll: true });
    else if (focusedEntry && focused && getFocusedElement(document) !== focused && "focus" in focused && typeof focused.focus === "function") {
      focused.focus({ preventScroll: true });
    }

    for (const [id, entry] of entries) {
      if (!ids.has(id)) {
        entry.row.dispose();
        entry.content.dispose();
        entries.delete(id);
        if (dragId === id) dragId = null;
      } else {
        entry.content.update({ attributes: { hidden: id !== props.selected } });
      }
    }
  });

  registerElementStyle(tabs, tabsStyle);
  const result = component as TabsHandle;
  function assertActive(): void {
    if (tabs.disposed) throw new Error("Tabs have been disposed");
  }
  Object.defineProperties(result, {
    getContent: { value(id: string) {
      assertActive();
      const entry = entries.get(id);
      if (!entry) throw new RangeError("Unknown tab");
      return entry.content;
    } },
    getItems: { value() { assertActive(); return snapshot(currentItems()); } },
    setItems: { value(next: readonly TabItem[]) { assertActive(); setItems(next); return result; } },
    addTab: { value(item: TabItem, index = currentItems().length) {
      assertActive();
      const next = [...currentItems()];
      if (!Number.isInteger(index) || index < 0 || index > next.length) throw new RangeError("Invalid insertion index");
      next.splice(index, 0, item);
      setItems(next);
      return result;
    } },
    removeTab: { value(id: string) { assertActive(); remove(id); return result; } },
    moveTab: { value(id: string, index: number) { assertActive(); move(id, index); return result; } }
  });
  tabs.addCleanup(() => { entries.clear(); dragId = null; });
  return result;
}
