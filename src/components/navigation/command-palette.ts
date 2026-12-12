import { createElement, registerElementStyle } from "../../core/index.js";
import type { RootHandle, ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createDialog } from "../overlays/dialog.js";
import { createInput } from "../controls/input.js";
import { createIcon, iconNames } from "../content/icon.js";
import type { IconName } from "../content/icon.js";

export interface CommandItem {
  id: string;
  label: string;
  keywords?: readonly string[];
  icon?: IconName;
  disabled?: boolean;
}

export interface CommandPaletteProps {
  title: string;
  placeholder: string;
  items: readonly CommandItem[];
  query: string;
  onSelect: ((id: string) => void) | null;
}

export interface CommandPaletteHandle extends ComponentHandle<CommandPaletteProps, HTMLDivElement> {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
}

const { state, color, space, radius } = defaultTokens;
const names = new Set<string>(iconNames);
let nextPalette = 0;

const style = `
[data-ui-command-palette] {
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  min-width: 0;
}
[data-ui-command-results] {
  max-height: min(300px, 45dvh);
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: ${color.borderStrong} transparent;
}
[data-ui-command-results] [role="option"] {
  display: flex;
  align-items: center;
  gap: ${space.sm};
  padding: ${space.sm};
  border-radius: ${radius.sm};
  cursor: pointer;
  overflow-wrap: anywhere;
}
[data-ui-command-results] [role="option"][aria-selected="true"] {
  background: ${state.selectedSurface};
  color: ${state.selectedText};
}
@media (hover: hover) {
  [data-ui-command-results] [role="option"]:not([aria-disabled="true"]):hover { background: ${state.hoverSurface}; }
}
[data-ui-command-results] [role="option"][aria-disabled="true"] { color: ${state.disabledText}; cursor: default; }
[data-ui-command-results] [role="option"][hidden] { display: none; }
[data-ui-command-empty] { color: ${color.textSecondary}; padding: ${space.sm}; }
`;

function validate(props: Readonly<CommandPaletteProps>): void {
  const ids = new Set<string>();
  if (!props.title.trim()) throw new TypeError("Command palette requires a title");
  for (const item of props.items) {
    if (!item.id.trim() || !item.label.trim() || ids.has(item.id) ||
      (item.icon !== undefined && !names.has(item.icon))) throw new TypeError("Invalid command item");
    ids.add(item.id);
  }
}

export function createCommandPalette(
  root: RootHandle,
  items: readonly CommandItem[],
  options: Partial<Omit<CommandPaletteProps, "items">> = {}
): CommandPaletteHandle {
  const initial: CommandPaletteProps = {
    title: options.title ?? "Commands",
    placeholder: options.placeholder ?? "Search commands",
    items,
    query: options.query ?? "",
    onSelect: options.onSelect ?? null
  };
  validate(initial);
  const dialog = createDialog(root, { title: initial.title, dismissOnOutside: true });
  const document = root.container.ownerDocument;
  const id = "ui-command-palette-" + ++nextPalette;
  const panel = createElement("div", { attributes: { "data-ui-command-palette": true } }, document);
  const list = createElement("div", { attributes: { id, role: "listbox", "data-ui-command-results": true, "aria-label": "Commands" } }, document);
  const empty = createElement("div", { attributes: { role: "status", "data-ui-command-empty": true, hidden: true }, text: "No matching commands" }, document);
  const input = createInput({ label: "Search commands", placeholder: initial.placeholder,
    onInput: query => component.setProps({ query }) }, document);
  input.update({ attributes: { role: "combobox", "aria-autocomplete": "list", "aria-expanded": "true", "aria-controls": id, autocomplete: "off" } });
  panel.append(input).append(list).append(empty);
  dialog.content.append(panel);
  registerElementStyle(panel, style);

  let entries: { item: CommandItem; option: ElementHandle<HTMLDivElement> }[] = [];
  let active: string | null = null;

  function available() {
    return entries.filter(entry => !entry.item.disabled && !entry.option.element.hidden);
  }

  function highlight(next: string | null, scroll = false): void {
    active = next;
    for (const entry of entries) entry.option.update({ attributes: { "aria-selected": String(entry.item.id === active) } });
    const target = entries.find(entry => entry.item.id === active)?.option.element;
    input.update({ attributes: { "aria-activedescendant": target?.id ?? null } });
    if (scroll) target?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function choose(command: string): void {
    if (!dialog.isOpen || !available().some(entry => entry.item.id === command)) return;
    const callback = component.props.onSelect;
    dialog.close();
    callback?.(command);
  }

  const component = createComponent<CommandPaletteProps, HTMLDivElement>(panel, initial, (_, props, previous) => {
    validate(props);
    dialog.setProps({ title: props.title });
    input.setProps({ placeholder: props.placeholder, value: props.query });
    if (previous?.items !== props.items) {
      for (const entry of entries) entry.option.dispose();
      entries = props.items.map((item, index) => {
        const option = createElement("div", {
          attributes: { id: id + "-" + index, role: "option", "aria-disabled": item.disabled ? "true" : null }
        }, document);
        if (item.icon) option.append(createIcon({ name: item.icon, tone: "inherit" }, document));
        option.append(createElement("span", { text: item.label }, document));
        option.on("mousedown", event => event.preventDefault());
        option.on("click", () => choose(item.id));
        list.append(option);
        return { item, option };
      });
    }
    const terms = props.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { item, option } of entries) {
      const text = [item.label, ...(item.keywords ?? [])].join(" ").toLowerCase();
      const matches = terms.every(term => text.includes(term));
      option.update({ attributes: { hidden: !matches } });
      if (matches) visible++;
    }
    empty.update({ attributes: { hidden: visible > 0 } });
    const enabled = available();
    highlight(enabled.some(entry => entry.item.id === active) ? active : enabled[0]?.item.id ?? null);
  });

  input.on("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      if (active !== null) choose(active);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const enabled = available();
      if (!enabled.length) return;
      const offset = enabled.findIndex(entry => entry.item.id === active);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      highlight(enabled[(offset + delta + enabled.length) % enabled.length]!.item.id, true);
    }
  });

  panel.addCleanup(() => { if (!dialog.disposed) dialog.dispose(); });
  Object.defineProperties(component, {
    isOpen: { get: () => dialog.isOpen },
    open: { value() {
      if (panel.disposed) throw new Error("Command palette has been disposed");
      if (dialog.isOpen) return;
      component.setProps({ query: "" });
      highlight(available()[0]?.item.id ?? null);
      dialog.open();
      input.element.focus({ preventScroll: true });
    } },
    close: { value: () => dialog.close() }
  });
  return component as CommandPaletteHandle;
}
