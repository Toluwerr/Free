import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { getFocusedElement } from "../../interaction/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon } from "./icon.js";
import type { IconName } from "./icon.js";

export interface TreeNode {
  id: string;
  label: string;
  icon?: IconName;
  children?: readonly TreeNode[];
}

export interface TreeViewProps {
  label: string;
  expanded: readonly string[];
  selected: string | null;
  onExpand: ((expanded: readonly string[]) => void) | null;
  onSelect: ((id: string) => void) | null;
}

export type TreeViewHandle = ComponentHandle<TreeViewProps, HTMLDivElement>;

interface Entry {
  id: string;
  parent: Entry | null;
  item: ElementHandle<HTMLDivElement>;
  row: ElementHandle<HTMLDivElement>;
  group: ElementHandle<HTMLDivElement> | null;
  indicator: ReturnType<typeof createIcon> | null;
}

const { color, state, typography, space, radius } = defaultTokens;

export function createTreeView(
  nodes: readonly TreeNode[],
  options: Partial<TreeViewProps> = {},
  ownerDocument?: Document
): TreeViewHandle {
  const ids = new Set<string>();
  const branches = new Set<string>();

  function inspect(items: readonly TreeNode[]): void {
    for (const node of items) {
      if (!node.id.trim() || !node.label.trim() || ids.has(node.id)) {
        throw new TypeError("Tree nodes require unique IDs and nonempty labels");
      }
      ids.add(node.id);
      if (node.children?.length) {
        branches.add(node.id);
        inspect(node.children);
      }
    }
  }

  inspect(nodes);

  function validate(props: Readonly<TreeViewProps>): void {
    if (new Set(props.expanded).size !== props.expanded.length ||
      props.expanded.some(id => !branches.has(id)) ||
      (props.selected !== null && !ids.has(props.selected))) {
      throw new RangeError("Invalid tree selection or expansion");
    }
  }

  const initial: TreeViewProps = {
    label: options.label ?? "Tree",
    expanded: Object.freeze([...(options.expanded ?? [])]),
    selected: options.selected ?? null,
    onExpand: options.onExpand ?? null,
    onSelect: options.onSelect ?? null
  };
  validate(initial);

  const tree = createElement("div", {
    attributes: { role: "tree" },
    styles: {
      "min-width": "0px",
      "font-family": typography.fontFamily,
      "font-size": typography.sizeMd,
      "line-height": typography.lineHeightNormal
    }
  }, ownerDocument);
  const document = tree.element.ownerDocument;
  const entries: Entry[] = [];
  let active: Entry | null = null;

  function build(items: readonly TreeNode[], container: ElementHandle, parent: Entry | null): void {
    for (const node of items) {
      const item = createElement("div", {
        attributes: { role: "treeitem", "aria-label": node.label, tabindex: -1 },
        styles: { "min-width": "0px", "border-radius": radius.sm }
      }, document);
      const row = createElement("div", {
        styles: {
          display: "flex",
          "align-items": "center",
          gap: space.sm,
          padding: `${space.xs} ${space.sm}`,
          "min-height": defaultTokens.size.controlSm,
          "box-sizing": "border-box",
          "border-radius": radius.sm,
          cursor: "pointer",
          "user-select": "none",
          "min-width": "0px"
        }
      }, document);
      const branch = Boolean(node.children?.length);
      const indicator = branch ? createIcon({ name: "chevron-right", size: "small", tone: "inherit" }, document) : null;
      const slot = createElement("span", {
        attributes: { "aria-hidden": "true" },
        styles: { display: "inline-flex", width: defaultTokens.size.iconSm, "flex-shrink": "0" }
      }, document);
      if (indicator) slot.append(indicator);
      row.append(slot);
      if (node.icon) row.append(createIcon({ name: node.icon, tone: "inherit" }, document));
      row.append(createElement("span", {
        text: node.label,
        styles: { "min-width": "0px", "overflow-wrap": "anywhere" }
      }, document));
      item.append(row);
      container.append(item);

      const group = branch ? createElement("div", {
        attributes: { role: "group" },
        styles: { "padding-inline-start": space.lg, "min-width": "0px" }
      }, document) : null;

      const entry: Entry = { id: node.id, parent, item, row, group, indicator };
      entries.push(entry);
      if (group && node.children) {
        item.append(group);
        build(node.children, group, entry);
      }
    }
  }

  build(nodes, tree, null);

  function visible(entry: Entry, expanded: readonly string[]): boolean {
    for (let parent = entry.parent; parent; parent = parent.parent) {
      if (!expanded.includes(parent.id)) return false;
    }
    return true;
  }

  function setActive(entry: Entry | null, focus = false): void {
    active = entry;
    for (const candidate of entries) {
      candidate.item.update({ attributes: { tabindex: candidate === entry ? 0 : -1 } });
    }
    if (focus) entry?.item.element.focus();
  }

  const component = createComponent<TreeViewProps, HTMLDivElement>(
    tree,
    initial,
    (handle, props) => {
      validate(props);
      const focused = getFocusedElement(document);
      const focusedEntry = entries.find(entry => entry.item.element === focused);
      handle.update({ attributes: { "aria-label": props.label.trim() || "Tree" } });
      for (const entry of entries) {
        const open = props.expanded.includes(entry.id);
        const selected = props.selected === entry.id;
        entry.item.update({ attributes: {
          "aria-expanded": entry.group ? String(open) : null,
          "aria-selected": String(selected)
        } });
        entry.row.update({ styles: {
          background: selected ? state.selectedSurface : color.transparent,
          color: selected ? state.selectedText : color.text,
          "font-weight": selected ? typography.weightMedium : typography.weightRegular
        } });
        if (entry.group) entry.group.element.hidden = !open;
        entry.indicator?.setProps({ name: open ? "chevron-down" : "chevron-right" });
      }

      let next = focusedEntry ?? active ?? entries.find(entry => entry.id === props.selected) ?? entries[0] ?? null;
      while (next && !visible(next, props.expanded)) next = next.parent;
      setActive(next, Boolean(focusedEntry && focusedEntry !== next));
    }
  );

  function toggle(entry: Entry, open: boolean): void {
    if (!entry.group) return;
    const current = component.props.expanded;
    if (current.includes(entry.id) === open) return;
    const next = Object.freeze(open ? [...current, entry.id] : current.filter(id => id !== entry.id));
    component.setProps({ expanded: next });
    component.props.onExpand?.(next);
  }

  function select(entry: Entry): void {
    if (component.props.selected === entry.id) return;
    component.setProps({ selected: entry.id });
    component.props.onSelect?.(entry.id);
  }

  for (const entry of entries) {
    entry.item.on("focus", () => setActive(entry));
    entry.row.on("click", () => {
      setActive(entry, true);
      select(entry);
      toggle(entry, !component.props.expanded.includes(entry.id));
    });

    entry.item.on("keydown", event => {
      if (event.target !== entry.item.element || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const expanded = component.props.expanded;
      const shown = entries.filter(candidate => visible(candidate, expanded));
      const index = shown.indexOf(entry);
      let next: Entry | undefined;
      const rtl = document.defaultView?.getComputedStyle(tree.element).direction === "rtl";
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const backward = rtl ? "ArrowRight" : "ArrowLeft";

      if (event.key === "ArrowDown") next = shown[index + 1];
      else if (event.key === "ArrowUp") next = shown[index - 1];
      else if (event.key === "Home") next = shown[0];
      else if (event.key === "End") next = shown[shown.length - 1];
      else if (event.key === forward) {
        if (entry.group && !expanded.includes(entry.id)) toggle(entry, true);
        else next = entries.find(candidate => candidate.parent === entry);
      } else if (event.key === backward) {
        if (entry.group && expanded.includes(entry.id)) toggle(entry, false);
        else next = entry.parent ?? undefined;
      } else if (event.key === "Enter") {
        select(entry);
        toggle(entry, !component.props.expanded.includes(entry.id));
      } else if (event.key === " ") select(entry);
      else return;

      event.preventDefault();
      if (next) setActive(next, true);
    });
  }

  return component;
}
