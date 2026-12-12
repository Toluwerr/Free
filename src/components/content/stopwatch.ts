import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "./text.js";
import { createButton } from "../controls/button.js";
import { createButtonGroup } from "../controls/button-group.js";

export interface StopwatchProps {
  label: string;
  disabled: boolean;
  onRunningChange: ((running: boolean) => void) | null;
}
export type StopwatchHandle = ComponentHandle<StopwatchProps, HTMLDivElement> & {
  readonly running: boolean;
  readonly elapsed: number;
  start(): void;
  pause(): void;
  reset(): void;
};

export function createStopwatch(options: Partial<StopwatchProps> = {}, ownerDocument?: Document): StopwatchHandle {
  const container = createElement("div", { attributes: { role: "group" }, styles: { display: "inline-flex", "flex-direction": "column", "align-items": "flex-start", gap: defaultTokens.space.sm } }, ownerDocument);
  const document = container.element.ownerDocument;
  const view = document.defaultView;
  if (!view) throw new Error("Stopwatch requires a document with a clock");
  const display = createText({ variant: "title", text: "00:00.0" }, document);
  display.update({ attributes: { role: "timer", "aria-live": "off" }, styles: { "font-variant-numeric": "tabular-nums" } });
  const actions = createButtonGroup({ label: "Stopwatch controls" }, document);
  const toggle = createButton({ label: "Start", onClick: () => {
    if (started === null) start();
    else pause();
    if (!component.disposed) component.props.onRunningChange?.(started !== null);
  } }, document);
  const resetButton = createButton({ label: "Reset", variant: "secondary", onClick: () => {
    const wasRunning = started !== null;
    reset();
    if (wasRunning && !component.disposed) component.props.onRunningChange?.(false);
  } }, document);
  actions.append(toggle).append(resetButton);
  container.append(display).append(actions);
  let accumulated = 0;
  let started: number | null = null;
  let interval: number | null = null;
  function elapsed(): number { return accumulated + (started === null ? 0 : view!.performance.now() - started); }
  function clearTimer() {
    if (interval !== null) view!.clearInterval(interval);
    interval = null;
  }
  function renderTime() {
    const tenths = Math.floor(elapsed() / 100);
    const minutes = Math.floor(tenths / 600);
    const seconds = Math.floor(tenths / 10) % 60;
    display.setProps({ text: String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0") + "." + tenths % 10 });
  }
  function renderControls(props: Readonly<StopwatchProps>) {
    toggle.setProps({ label: started === null ? accumulated ? "Resume" : "Start" : "Pause", disabled: props.disabled });
    resetButton.setProps({ disabled: props.disabled || (started === null && accumulated === 0) });
  }
  const component = createComponent<StopwatchProps, HTMLDivElement>(container, {
    label: options.label ?? "Stopwatch", disabled: options.disabled ?? false, onRunningChange: options.onRunningChange ?? null
  }, (handle, props) => {
    if (!props.label.trim()) throw new TypeError("Stopwatch requires a label");
    handle.update({ attributes: { "aria-label": props.label } });
    renderControls(props);
  }) as StopwatchHandle;
  function start() {
    if (component.disposed || component.props.disabled || started !== null) return;
    started = view!.performance.now();
    interval = view!.setInterval(renderTime, 100);
    renderControls(component.props);
    renderTime();
  }
  function pause() {
    if (component.disposed || started === null) return;
    accumulated = elapsed();
    started = null;
    clearTimer();
    renderTime();
    renderControls(component.props);
  }
  function reset() {
    if (component.disposed) return;
    accumulated = 0;
    started = null;
    clearTimer();
    renderTime();
    renderControls(component.props);
  }
  Object.defineProperties(component, {
    running: { get: () => started !== null }, elapsed: { get: elapsed },
    start: { value: start }, pause: { value: pause }, reset: { value: reset }
  });
  container.addCleanup(() => {
    accumulated = elapsed();
    started = null;
    clearTimer();
  });
  return component;
}
