import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { getFocusedElement } from "../../interaction/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon, iconNames } from "../content/icon.js";
import type { IconName } from "../content/icon.js";

export type NavigationMode = "bar" | "vertical" | "rail" | "bottom";

export interface NavigationItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: IconName;
  readonly href?: string;
  readonly disabled?: boolean;
}

export interface NavigationGroup {
  readonly id: string;
  readonly label?: string;
  readonly items: readonly NavigationItem[];
}

export interface NavigationBarProps {
  label: string;
  groups: readonly NavigationGroup[];
  selected: string | null;
  mode: NavigationMode;
  onChange: ((id: string) => void) | null;
}

export type NavigationBarHandle = ComponentHandle<NavigationBarProps, HTMLElement>;

const { color, state, typography, space, radius, size } = defaultTokens;
const icons = new Set<string>(iconNames);
const style = `
[data-ui-navigation] {
  display: flex;
  min-width: 0;
  min-height: 0;
  gap: ${space.md};
}
[data-ui-navigation][data-mode="bar"] { flex-wrap: wrap; align-items: flex-start; }
[data-ui-navigation][data-mode="vertical"],
[data-ui-navigation][data-mode="rail"] { flex-direction: column; align-items: stretch; }
[data-ui-navigation] [data-ui-navigation-group] {
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
  min-width: 0;
}
[data-ui-navigation] [data-ui-navigation-heading] {
  color: ${color.textSecondary};
  padding-inline: ${space.sm};
  font: ${typography.weightMedium} ${typography.sizeXs}/${typography.lineHeightNormal} ${typography.fontFamily};
}
[data-ui-navigation] [data-ui-navigation-heading][hidden] { display: none; }
[data-ui-navigation][data-mode="rail"] [data-ui-navigation-heading],
[data-ui-navigation][data-mode="bottom"] [data-ui-navigation-heading] { display: none; }
[data-ui-navigation] [data-ui-navigation-list] {
  display: flex;
  flex-wrap: wrap;
  gap: ${space.xs};
  list-style: none;
  margin: 0;
  padding: 0;
  min-width: 0;
}
[data-ui-navigation][data-mode="vertical"] [data-ui-navigation-list],
[data-ui-navigation][data-mode="rail"] [data-ui-navigation-list] { flex-direction: column; flex-wrap: nowrap; }
[data-ui-navigation] [data-ui-navigation-list] > li { min-width: 0; }
[data-ui-navigation] [data-ui-navigation-item] {
  appearance: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: ${space.sm};
  justify-content: flex-start;
  min-height: ${size.controlMd};
  min-width: 0;
  max-width: 100%;
  width: 100%;
  border: 0;
  margin: 0;
  padding: ${space.sm} ${space.md};
  border-radius: ${radius.md};
  background: transparent;
  color: ${color.textSecondary};
  font: ${typography.weightMedium} ${typography.sizeMd}/${typography.lineHeightTight} ${typography.fontFamily};
  text-decoration: none;
  text-align: start;
  cursor: pointer;
}
[data-ui-navigation] [data-ui-navigation-item][aria-current="page"] {
  color: ${state.selectedText};
  background: ${state.selectedSurface};
}
@media (hover: hover) {
  [data-ui-navigation] [data-ui-navigation-item]:not([aria-disabled="true"]):not([aria-current="page"]):hover { background: ${state.hoverSurface}; }
}
[data-ui-navigation] [data-ui-navigation-item]:not([aria-disabled="true"]):active { background: ${state.pressedSurface}; }
[data-ui-navigation] [data-ui-navigation-item]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: -2px;
}
[data-ui-navigation] [data-ui-navigation-item][aria-disabled="true"] { color: ${state.disabledText}; cursor: default; }
[data-ui-navigation] [data-ui-navigation-label] { overflow-wrap: anywhere; }
[data-ui-navigation][data-mode="rail"] [data-ui-navigation-item] { justify-content: center; padding: ${space.sm}; min-width: ${size.controlLg}; min-height: ${size.controlLg}; }
[data-ui-navigation][data-mode="rail"] [data-ui-navigation-label] { display: none; }
[data-ui-navigation][data-mode="bottom"] { gap: ${space.xs}; align-items: stretch; overflow-x: auto; }
[data-ui-navigation][data-mode="bottom"] [data-ui-navigation-group],
[data-ui-navigation][data-mode="bottom"] [data-ui-navigation-list] > li { flex: 1 0 auto; }
[data-ui-navigation][data-mode="bottom"] [data-ui-navigation-list] { flex-wrap: nowrap; }
[data-ui-navigation][data-mode="bottom"] [data-ui-navigation-item] {
  flex-direction: column;
  justify-content: center;
  text-align: center;
  gap: ${space.xs};
  min-height: ${size.controlLg};
  font-size: ${typography.sizeSm};
}
`;

function validate(props: Readonly<NavigationBarProps>, document: Document): void {
  if (!props.label.trim() || !["bar", "vertical", "rail", "bottom"].includes(props.mode)) {
    throw new TypeError("Invalid navigation label or mode");
  }
  const groups = new Set<string>();
  const items = new Map<string, NavigationItem>();
  for (const group of props.groups) {
    if (!group.id.trim() || groups.has(group.id) || (group.label !== undefined && !group.label.trim())) {
      throw new TypeError("Navigation groups require unique IDs and nonempty labels when supplied");
    }
    groups.add(group.id);
    for (const item of group.items) {
      if (!item.id.trim() || !item.label.trim() || items.has(item.id) ||
        (item.icon !== undefined && !icons.has(item.icon)) ||
        ((props.mode === "rail" || props.mode === "bottom") && !item.icon)) {
        throw new TypeError("Invalid navigation item or missing icon");
      }
      if (item.href !== undefined) {
        const base = /^https?:/i.test(document.baseURI) ? document.baseURI : "https://example.invalid/";
        if (!item.href.trim() || !["http:", "https:"].includes(new URL(item.href, base).protocol)) {
          throw new TypeError("Navigation links must use HTTP, HTTPS or relative URLs");
        }
      }
      items.set(item.id, item);
    }
  }
  if (props.selected !== null && (!items.has(props.selected) || items.get(props.selected)!.disabled)) {
    throw new RangeError("Select an enabled navigation item or null");
  }
}

type GroupEntry = {
  root: ElementHandle<HTMLDivElement>;
  heading: ElementHandle<HTMLDivElement>;
  list: ElementHandle<HTMLUListElement>;
};

type ItemEntry = {
  row: ElementHandle<HTMLLIElement>;
  control: ElementHandle<HTMLButtonElement | HTMLAnchorElement>;
  label: ElementHandle<HTMLSpanElement>;
  icon: ReturnType<typeof createIcon> | null;
};

export function createNavigationBar(
  groups: readonly NavigationGroup[],
  options: Partial<Omit<NavigationBarProps, "groups">> = {},
  ownerDocument?: Document
): NavigationBarHandle {
  const nav = createElement("nav", { attributes: { "data-ui-navigation": true } }, ownerDocument);
  const document = nav.element.ownerDocument;
  const initial: NavigationBarProps = {
    groups,
    label: options.label ?? "Navigation",
    selected: options.selected ?? null,
    mode: options.mode ?? "bar",
    onChange: options.onChange ?? null
  };
  validate(initial, document);
  const groupEntries = new Map<string, GroupEntry>();
  const itemEntries = new Map<string, ItemEntry>();

  function makeItem(item: NavigationItem): ItemEntry {
    const row = createElement("li", {}, document);
    const control = createElement(item.href === undefined ? "button" : "a", {
      attributes: { "data-ui-navigation-item": true, type: item.href === undefined ? "button" : null }
    }, document);
    const label = createElement("span", { attributes: { "data-ui-navigation-label": true } }, document);
    control.append(label);
    row.append(control);
    control.on("click", event => {
      const current = component.props.groups.flatMap(group => group.items).find(candidate => candidate.id === item.id);
      if (!current || current.disabled) { event.preventDefault(); return; }
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (component.props.selected === current.id) return;
      if (current.href === undefined) component.setProps({ selected: current.id });
      component.props.onChange?.(current.id);
    });
    return { row, control, label, icon: null };
  }

  const component = createComponent<NavigationBarProps, HTMLElement>(nav, initial, (handle, props) => {
    validate(props, document);
    const focused = getFocusedElement(document);
    const focusedId = [...itemEntries].find(([, entry]) => entry.control.element === focused)?.[0];
    handle.update({ attributes: { "aria-label": props.label, "data-mode": props.mode } });
    const retainedGroups = new Set<string>();
    const retainedItems = new Set<string>();

    for (const [groupIndex, group] of props.groups.entries()) {
      retainedGroups.add(group.id);
      let entry = groupEntries.get(group.id);
      if (!entry) {
        const root = createElement("div", { attributes: { "data-ui-navigation-group": true } }, document);
        const heading = createElement("div", { attributes: { "data-ui-navigation-heading": true, "aria-hidden": "true" } }, document);
        const list = createElement("ul", { attributes: { "data-ui-navigation-list": true, role: "list" } }, document);
        root.append(heading).append(list);
        entry = { root, heading, list };
        groupEntries.set(group.id, entry);
      }
      entry.root.update({ attributes: { role: group.label ? "group" : null, "aria-label": group.label ?? null } });
      entry.heading.update({ text: group.label ?? "", attributes: { hidden: group.label === undefined } });
      if (nav.element.children[groupIndex] !== entry.root.element) {
        nav.append(entry.root);
        nav.element.insertBefore(entry.root.element, nav.element.children[groupIndex] ?? null);
      }

      for (const [itemIndex, item] of group.items.entries()) {
        retainedItems.add(item.id);
        let row = itemEntries.get(item.id);
        if (row && (row.control.element.tagName === "A") !== (item.href !== undefined)) {
          row.row.dispose();
          itemEntries.delete(item.id);
          row = undefined;
        }
        if (!row) {
          row = makeItem(item);
          itemEntries.set(item.id, row);
        }
        const disabled = Boolean(item.disabled);
        const link = item.href !== undefined;
        row.control.update({ attributes: {
          "aria-label": item.label,
          title: props.mode === "rail" ? item.label : null,
          href: link && !disabled ? item.href! : null,
          role: link && disabled ? "link" : null,
          disabled: !link && disabled,
          tabindex: link && disabled ? -1 : null,
          "aria-disabled": disabled ? "true" : null,
          "aria-current": props.selected === item.id ? "page" : null
        } });
        row.label.update({ text: item.label });
        if (item.icon !== undefined) {
          if (!row.icon) {
            row.icon = createIcon({ name: item.icon, tone: "inherit" }, document);
            row.control.append(row.icon);
            row.control.element.prepend(row.icon.element);
          } else row.icon.setProps({ name: item.icon });
        } else if (row.icon) {
          row.icon.dispose();
          row.icon = null;
        }
        if (entry.list.element.children[itemIndex] !== row.row.element) {
          entry.list.append(row.row);
          entry.list.element.insertBefore(row.row.element, entry.list.element.children[itemIndex] ?? null);
        }
      }
    }

    for (const [id, entry] of itemEntries) {
      if (!retainedItems.has(id)) { entry.row.dispose(); itemEntries.delete(id); }
    }
    for (const [id, entry] of groupEntries) {
      if (!retainedGroups.has(id)) { entry.root.dispose(); groupEntries.delete(id); }
    }

    if (focusedId !== undefined && getFocusedElement(document) !== itemEntries.get(focusedId)?.control.element) {
      const next = itemEntries.get(focusedId)?.control.element;
      if (next && next.getAttribute("aria-disabled") !== "true") next.focus({ preventScroll: true });
    }
  });

  registerElementStyle(nav, style);
  return component;
}
