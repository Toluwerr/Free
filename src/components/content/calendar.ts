import { createElement, registerElementStyle } from "../../core/index.js";
import { getFocusedElement } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIconButton } from "../controls/icon-button.js";
import { addDays, dateFormatter, dayKey, monthStart, parseDay, shiftMonth, todayKey } from "./calendar-date.js";

export interface CalendarProps {
  label: string;
  month: string;
  selected: string | null;
  min: string | null;
  max: string | null;
  weekStartsOn: number;
  locale: string | undefined;
  markedDates: readonly string[];
  onChange: ((date: string) => void) | null;
  onMonthChange: ((month: string) => void) | null;
}
export type CalendarHandle = ComponentHandle<CalendarProps, HTMLDivElement>;
const { color, state, space, radius, typography } = defaultTokens;
const style = `
[data-ui-calendar] { display: flex; flex-direction: column; gap: ${space.sm}; min-width: 0; }
[data-ui-calendar-header] { display: flex; align-items: center; justify-content: space-between; gap: ${space.xs}; }
[data-ui-calendar-month] { font-weight: ${typography.weightSemibold}; text-align: center; }
[data-ui-calendar-grid] { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
[data-ui-calendar-row] { display: contents; }
[data-ui-calendar-weekday] { color: ${color.textSecondary}; font-size: ${typography.sizeXs}; text-align: center; padding-block: ${space.xs}; }
[data-ui-calendar-day] {
  appearance: none; box-sizing: border-box; width: 100%; min-height: 34px; min-width: 0;
  padding: 2px; border: 0; border-radius: ${radius.sm}; background: transparent;
  color: ${color.text}; font: inherit; cursor: pointer;
}
[data-ui-calendar-day][data-outside] { color: ${color.textSecondary}; }
[data-ui-calendar-day][data-marked] { font-weight: ${typography.weightSemibold}; }
[data-ui-calendar-day][aria-current="date"] { color: ${color.accentText}; font-weight: ${typography.weightSemibold}; }
[data-ui-calendar-day][data-selected] { background: ${state.selectedSurface}; color: ${state.selectedText}; }
[data-ui-calendar-day]:disabled { color: ${state.disabledText}; cursor: default; }
@media (hover: hover) {
  [data-ui-calendar-day]:not(:disabled):not([data-selected]):hover { background: ${state.hoverSurface}; }
}
[data-ui-calendar-day]:focus-visible { outline: ${state.focusWidth} solid ${state.focusRing}; outline-offset: -2px; }
`;

function allowed(key: string, props: Readonly<CalendarProps>): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && key >= (props.min ?? "0001-01-01") && key <= (props.max ?? "9999-12-31");
}

function validate(props: Readonly<CalendarProps>): void {
  monthStart(props.month);
  if (!props.label.trim() || !Number.isInteger(props.weekStartsOn) || props.weekStartsOn < 0 || props.weekStartsOn > 6) throw new TypeError("Invalid calendar options");
  for (const value of [props.selected, props.min, props.max, ...props.markedDates]) if (value !== null) parseDay(value);
  if (props.min && props.max && props.min > props.max) throw new RangeError("Calendar minimum exceeds maximum");
  if (props.selected && !allowed(props.selected, props)) throw new RangeError("Selection is outside the allowed dates");
  dateFormatter(props.locale, { month: "long" });
}

export function createCalendar(options: Partial<CalendarProps> = {}, ownerDocument?: Document): CalendarHandle {
  const initial: CalendarProps = {
    label: options.label ?? "Calendar",
    month: options.month ?? options.selected?.slice(0, 7) ?? todayKey().slice(0, 7),
    selected: options.selected ?? null,
    min: options.min ?? null, max: options.max ?? null,
    weekStartsOn: options.weekStartsOn ?? 0, locale: options.locale,
    markedDates: options.markedDates ?? [], onChange: options.onChange ?? null,
    onMonthChange: options.onMonthChange ?? null
  };
  validate(initial);
  const calendar = createElement("div", { attributes: { "data-ui-calendar": true }, styles: { font: typography.sizeMd + "/" + typography.lineHeightNormal + " " + typography.fontFamily } }, ownerDocument);
  const doc = calendar.element.ownerDocument;
  const header = createElement("div", { attributes: { "data-ui-calendar-header": true } }, doc);
  const previous = createIconButton({ label: "Previous month", icon: "chevron-left", onClick: () => changeMonth(-1) }, doc);
  const next = createIconButton({ label: "Next month", icon: "chevron-right", onClick: () => changeMonth(1) }, doc);
  const heading = createElement("div", { attributes: { "data-ui-calendar-month": true, "aria-live": "polite" } }, doc);
  header.append(previous).append(heading).append(next);
  const grid = createElement("div", { attributes: { role: "grid", "data-ui-calendar-grid": true } }, doc);
  calendar.append(header).append(grid);
  const weekdays = createElement("div", { attributes: { role: "row", "data-ui-calendar-row": true } }, doc);
  grid.append(weekdays);
  const labels = Array.from({ length: 7 }, () => {
    const cell = createElement("div", { attributes: { role: "columnheader", "data-ui-calendar-weekday": true } }, doc);
    weekdays.append(cell);
    return cell;
  });
  let focusedDay: string | null = null;
  const days = Array.from({ length: 6 }, () => {
    const row = createElement("div", { attributes: { role: "row", "data-ui-calendar-row": true } }, doc);
    grid.append(row);
    return Array.from({ length: 7 }, () => {
      const cell = createElement("div", { attributes: { role: "gridcell" } }, doc);
      const button = createElement("button", { attributes: { type: "button", "data-ui-calendar-day": true } }, doc);
      cell.append(button); row.append(cell);
      button.on("click", () => {
        const key = button.element.dataset.date;
        if (!key || !allowed(key, component.props)) return;
        focusedDay = key;
        const old = component.props;
        const month = key.slice(0, 7);
        component.setProps({ selected: key, month });
        focusDay(key);
        if (old.month !== month) component.props.onMonthChange?.(month);
        if (!calendar.disposed && old.selected !== key) component.props.onChange?.(key);
      });
      button.on("keydown", event => {
        if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
        const key = button.element.dataset.date;
        if (!key) return;
        const date = parseDay(key);
        const rtl = doc.defaultView?.getComputedStyle(grid.element).direction === "rtl";
        let target: Date;
        const offset = (date.getUTCDay() - component.props.weekStartsOn + 7) % 7;
        switch (event.key) {
          case "ArrowLeft": target = addDays(date, rtl ? 1 : -1); break;
          case "ArrowRight": target = addDays(date, rtl ? -1 : 1); break;
          case "ArrowUp": target = addDays(date, -7); break;
          case "ArrowDown": target = addDays(date, 7); break;
          case "Home": target = addDays(date, -offset); break;
          case "End": target = addDays(date, 6 - offset); break;
          case "PageUp": target = shiftMonth(date, event.shiftKey ? -12 : -1); break;
          case "PageDown": target = shiftMonth(date, event.shiftKey ? 12 : 1); break;
          default: return;
        }
        event.preventDefault();
        const value = dayKey(target);
        if (!allowed(value, component.props)) return;
        const month = value.slice(0, 7);
        const changed = month !== component.props.month;
        focusedDay = value;
        component.setProps({ month });
        focusDay(value);
        if (changed) component.props.onMonthChange?.(month);
      });
      return { cell, button };
    });
  }).flat();

  function focusDay(key: string): void {
    days.find(entry => entry.button.element.dataset.date === key)?.button.element.focus({ preventScroll: true });
  }

  function changeMonth(delta: number): void {
    const month = dayKey(shiftMonth(monthStart(component.props.month), delta)).slice(0, 7);
    focusedDay = null;
    component.setProps({ month });
    component.props.onMonthChange?.(month);
  }

  const component = createComponent<CalendarProps, HTMLDivElement>(calendar, initial, (_, props) => {
    validate(props);
    const start = monthStart(props.month);
    const first = addDays(start, -((start.getUTCDay() - props.weekStartsOn + 7) % 7));
    const full = dateFormatter(props.locale, { dateStyle: "full" });
    const monthLabel = dateFormatter(props.locale, { month: "long", year: "numeric" }).format(start);
    heading.update({ text: monthLabel });
    grid.update({ attributes: { "aria-label": props.label + ": " + monthLabel } });
    const priorMonth = dayKey(shiftMonth(start, -1)).slice(0, 7);
    const followingMonth = dayKey(shiftMonth(start, 1)).slice(0, 7);
    previous.setProps({ disabled: props.month === "0001-01" || Boolean(props.min && priorMonth < props.min.slice(0, 7)) });
    next.setProps({ disabled: props.month === "9999-12" || Boolean(props.max && followingMonth > props.max.slice(0, 7)) });
    const short = dateFormatter(props.locale, { weekday: "short" });
    const long = dateFormatter(props.locale, { weekday: "long" });
    labels.forEach((cell, index) => {
      const date = addDays(first, index);
      cell.update({ text: short.format(date), attributes: { "aria-label": long.format(date) } });
    });
    const keys = days.map((_, index) => dayKey(addDays(first, index)));
    const permitted = keys.filter(key => allowed(key, props));
    const today = todayKey();
    const focus = [focusedDay, props.selected, today].find(key => key && key.startsWith(props.month) && permitted.includes(key)) ??
      permitted.find(key => key.startsWith(props.month)) ?? permitted[0] ?? null;
    const hadFocus = days.some(entry => entry.button.element === getFocusedElement(doc));
    const marks = new Set(props.markedDates);
    days.forEach(({ cell, button }, index) => {
      const date = addDays(first, index);
      const key = keys[index]!;
      const selected = props.selected === key;
      cell.update({ attributes: { "aria-selected": String(selected) } });
      button.update({ text: String(date.getUTCDate()), attributes: {
        "data-date": key, "aria-label": full.format(date) + (marks.has(key) ? ", marked" : ""),
        "aria-current": key === today ? "date" : null, "data-marked": marks.has(key),
        "data-outside": !key.startsWith(props.month), "data-selected": selected,
        disabled: !allowed(key, props), tabindex: focus === key ? 0 : -1
      } });
    });
    if (hadFocus && focus) focusDay(focus);
  });
  registerElementStyle(calendar, style);
  return component;
}
