import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "./text.js";
import { parseDay, dateFormatter } from "./calendar-date.js";

export interface AgendaItem {
  readonly id: string;
  readonly date: string;
  readonly title: string;
  readonly time?: string;
  readonly description?: string;
  readonly disabled?: boolean;
}
export interface AgendaProps {
  label: string;
  items: readonly AgendaItem[];
  from: string | null;
  to: string | null;
  locale: string | undefined;
  emptyText: string;
  onSelect: ((id: string) => void) | null;
}
export type AgendaHandle = ComponentHandle<AgendaProps, HTMLDivElement>;
const { space, radius, state } = defaultTokens;
const style = `
[data-ui-agenda-item] { display: flex; flex-direction: column; gap: ${space.xs}; min-width: 0; padding: ${space.sm}; }
button[data-ui-agenda-item] { appearance: none; width: 100%; box-sizing: border-box; border: 0; border-radius: ${radius.md}; background: transparent; text-align: start; cursor: pointer; }
@media (hover: hover) {
  button[data-ui-agenda-item]:not(:disabled):hover { background: ${state.hoverSurface}; }
}
button[data-ui-agenda-item]:focus-visible { outline: ${state.focusWidth} solid ${state.focusRing}; outline-offset: -2px; }
button[data-ui-agenda-item]:disabled { opacity: 0.65; cursor: default; }
`;

export function createAgenda(options: Pick<AgendaProps, "items"> & Partial<AgendaProps>, ownerDocument?: Document): AgendaHandle {
  const agenda = createElement("div", { styles: { display: "flex", "flex-direction": "column", gap: space.lg, "min-width": "0" } }, ownerDocument);
  const doc = agenda.element.ownerDocument;
  let groups: ElementHandle[] = [];
  const component = createComponent<AgendaProps, HTMLDivElement>(agenda, {
    label: options.label ?? "Agenda", items: options.items, from: options.from ?? null,
    to: options.to ?? null, locale: options.locale, emptyText: options.emptyText ?? "No scheduled entries",
    onSelect: options.onSelect ?? null
  }, (handle, props, previous) => {
    const formatter = dateFormatter(props.locale, { dateStyle: "full" });
    if (props.from !== null) parseDay(props.from);
    if (props.to !== null) parseDay(props.to);
    if (!props.label.trim() || (props.from && props.to && props.from > props.to)) throw new RangeError("Invalid agenda range or label");
    const ids = new Set<string>();
    for (const item of props.items) {
      parseDay(item.date);
      if (!item.id.trim() || !item.title.trim() || ids.has(item.id)) throw new TypeError("Invalid agenda item");
      ids.add(item.id);
    }
    handle.update({ attributes: { role: "region", "aria-label": props.label } });
    if (previous?.items === props.items && previous.from === props.from && previous.to === props.to &&
      previous.locale === props.locale && previous.emptyText === props.emptyText && Boolean(previous.onSelect) === Boolean(props.onSelect)) return;
    for (const group of groups) group.dispose();
    groups = [];
    const dates = new Map<string, AgendaItem[]>();
    const ordered = [...props.items].sort((a, b) => a.date.localeCompare(b.date));
    for (const item of ordered) {
      if ((props.from && item.date < props.from) || (props.to && item.date > props.to)) continue;
      const values = dates.get(item.date) ?? [];
      values.push(item);
      dates.set(item.date, values);
    }
    for (const [date, items] of dates) {
      const label = formatter.format(parseDay(date));
      const group = createElement("section", { attributes: { "aria-label": label }, styles: { display: "flex", "flex-direction": "column", gap: space.xs, "min-width": "0" } }, doc);
      group.append(createText({ text: label, as: "h3", variant: "label", tone: "secondary" }, doc));
      for (const item of items) {
        const row = createElement(props.onSelect ? "button" : "div", { attributes: {
          "data-ui-agenda-item": true, type: props.onSelect ? "button" : null,
          disabled: props.onSelect ? Boolean(item.disabled) : null
        } }, doc);
        row.append(createText({ text: item.title, variant: "label" }, doc));
        if (item.time) row.append(createText({ text: item.time, variant: "caption", tone: "secondary" }, doc));
        if (item.description) row.append(createText({ text: item.description }, doc));
        if (props.onSelect) row.on("click", () => { if (!item.disabled) component.props.onSelect?.(item.id); });
        group.append(row);
      }
      handle.append(group);
      groups.push(group);
    }
    if (!groups.length) {
      const empty = createText({ text: props.emptyText, tone: "secondary" }, doc);
      handle.append(empty);
      groups.push(empty);
    }
  });
  registerElementStyle(agenda, style);
  return component;
}
