import { createTaskControl } from "./task-control.js";
import type { TaskControlProps, TaskControlHandle } from "./task-control.js";

export interface AsyncButtonProps extends TaskControlProps {
  action: (signal: AbortSignal) => void | Promise<void>;
}

export type AsyncButtonHandle = TaskControlHandle<AsyncButtonProps>;

export function createAsyncButton(options: Pick<AsyncButtonProps, "label" | "action"> & Partial<Omit<AsyncButtonProps, "label" | "action">>, ownerDocument?: Document): AsyncButtonHandle {
  if (typeof options.action !== "function") throw new TypeError("An action is required");
  return createTaskControl<AsyncButtonProps>({
    label: options.label, action: options.action, pendingLabel: options.pendingLabel ?? "Working…",
    successMessage: options.successMessage ?? "Completed", errorMessage: options.errorMessage ?? "Action failed",
    disabled: options.disabled ?? false, variant: options.variant ?? "primary", size: options.size ?? "medium", icon: options.icon ?? null
  }, (props, signal) => props.action(signal), ownerDocument);
}
