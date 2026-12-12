import { createElement } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createButton } from "./button.js";
import type { ButtonVariant, ButtonSize } from "./button.js";
import { createText } from "../content/text.js";
import type { IconName } from "../content/icon.js";

export interface TaskControlProps {
  label: string;
  pendingLabel: string;
  successMessage: string;
  errorMessage: string;
  disabled: boolean;
  variant: ButtonVariant;
  size: ButtonSize;
  icon: IconName | null;
}

export type TaskState = "idle" | "pending" | "success" | "error";
export type TaskControlHandle<P extends TaskControlProps> = ComponentHandle<P, HTMLDivElement> & { readonly state: TaskState };

export function createTaskControl<P extends TaskControlProps>(initial: P, execute: (props: Readonly<P>, signal: AbortSignal, document: Document) => void | Promise<void>, ownerDocument?: Document): TaskControlHandle<P> {
  const container = createElement("div", { styles: { display: "inline-flex", "flex-direction": "column", "align-items": "flex-start", gap: "4px", "min-width": "0" } }, ownerDocument);
  const document = container.element.ownerDocument;
  const button = createButton({ label: initial.label, onClick: () => { void run(); } }, document);
  const status = createText({ variant: "caption" }, document);
  status.update({ attributes: { role: "status", "aria-live": "polite" } });
  container.append(button).append(status);
  let state: TaskState = "idle";
  let controller: AbortController | null = null;
  function render(props: Readonly<P>) {
    button.setProps({ label: state === "pending" ? props.pendingLabel : props.label, disabled: props.disabled || state === "pending", variant: props.variant, size: props.size, icon: props.icon });
    button.update({ attributes: { "aria-busy": String(state === "pending") } });
    status.setProps({ text: state === "success" ? props.successMessage : state === "error" ? props.errorMessage : "", tone: state === "error" ? "danger" : "secondary" });
  }
  const component = createComponent<P, HTMLDivElement>(container, initial, (_, props) => {
    if (!props.label.trim() || !props.pendingLabel.trim() || !props.errorMessage.trim()) throw new TypeError("Invalid task control labels");
    render(props);
  }) as TaskControlHandle<P>;
  Object.defineProperty(component, "state", { get: () => state });
  async function run() {
    if (component.disposed || component.props.disabled || state === "pending") return;
    const current = new AbortController();
    controller = current;
    state = "pending";
    render(component.props);
    try {
      await execute(component.props, current.signal, document);
      if (!current.signal.aborted && !component.disposed) state = "success";
    } catch {
      if (!current.signal.aborted && !component.disposed) state = "error";
    } finally {
      if (controller === current) controller = null;
      if (!component.disposed && !current.signal.aborted) render(component.props);
    }
  }
  container.addCleanup(() => controller?.abort());
  return component;
}
