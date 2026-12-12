import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createText } from "./text.js";
import { createButton } from "../controls/button.js";
import { createButtonGroup } from "../controls/button-group.js";

export interface CountdownProps {
  label: string;
  duration: number;
  disabled: boolean;
  onFinish: (() => void) | null;
}
export type CountdownHandle = ComponentHandle<CountdownProps, HTMLDivElement> & {
  readonly running: boolean; readonly remaining: number; start(): void; pause(): void; reset(): void;
};

export function createCountdown(options: Partial<CountdownProps> = {}, ownerDocument?: Document): CountdownHandle {
  const box = createElement("div", { attributes: { role: "group" }, styles: { display: "inline-grid", gap: defaultTokens.space.sm, "justify-items": "start" } }, ownerDocument);
  const document = box.element.ownerDocument;
  const view = document.defaultView;
  if (!view) throw new Error("Countdown requires a document with a clock");
  const display = createText({ variant: "title" }, document);
  display.update({ attributes: { role: "timer", "aria-live": "off" }, styles: { "font-variant-numeric": "tabular-nums" } });
  const status = createText({ variant: "caption" }, document);
  status.update({ attributes: { role: "status" } });
  const actions = createButtonGroup({ label: "Countdown controls" }, document);
  const toggle = createButton({ label: "Start", onClick: () => { if (deadline === null) start(); else pause(); } }, document);
  const resetButton = createButton({ label: "Reset", variant: "secondary", onClick: () => reset() }, document);
  actions.append(toggle).append(resetButton);
  box.append(display).append(actions).append(status);
  let stored = 0, deadline: number | null = null, timer: number | null = null;
  function remaining() { return deadline === null ? stored : Math.max(0, deadline - view!.performance.now()); }
  function stop() { if (timer !== null) view!.clearInterval(timer); timer = null; deadline = null; }
  function render(props: Readonly<CountdownProps>) {
    const seconds = Math.ceil(remaining() / 1000);
    display.setProps({ text: String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0") });
    toggle.setProps({ label: deadline !== null ? "Pause" : stored < props.duration && stored > 0 ? "Resume" : "Start", disabled: props.disabled || (deadline === null && stored === 0) });
    resetButton.setProps({ disabled: props.disabled || (deadline === null && stored === props.duration) });
  }
  const component = createComponent<CountdownProps, HTMLDivElement>(box, {
    label: options.label ?? "Countdown", duration: options.duration ?? 60000, disabled: options.disabled ?? false, onFinish: options.onFinish ?? null
  }, (handle, props, previous) => {
    if (!props.label.trim() || !Number.isSafeInteger(props.duration) || props.duration < 1) throw new RangeError("Invalid countdown duration");
    handle.update({ attributes: { "aria-label": props.label } });
    if (previous?.duration !== props.duration) { stop(); stored = props.duration; status.setProps({ text: "" }); }
    render(props);
  }) as CountdownHandle;
  function tick() {
    if (deadline === null || component.disposed) return;
    if (remaining() <= 0) {
      stored = 0; stop(); render(component.props);
      status.setProps({ text: "Time is up" });
      component.props.onFinish?.();
    } else render(component.props);
  }
  function start() {
    if (component.disposed || component.props.disabled || deadline !== null || stored <= 0) return;
    deadline = view!.performance.now() + stored;
    timer = view!.setInterval(tick, 100);
    render(component.props);
  }
  function pause() {
    if (component.disposed || deadline === null) return;
    if (remaining() <= 0) { tick(); return; }
    stored = remaining(); stop(); render(component.props);
  }
  function reset() {
    if (component.disposed) return;
    stop(); stored = component.props.duration; status.setProps({ text: "" }); render(component.props);
  }
  Object.defineProperties(component, {
    running: { get: () => deadline !== null }, remaining: { get: remaining }, start: { value: start }, pause: { value: pause }, reset: { value: reset }
  });
  box.addCleanup(() => { stored = remaining(); stop(); });
  return component;
}
