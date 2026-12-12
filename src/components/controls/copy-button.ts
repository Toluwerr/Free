import { createTaskControl } from "./task-control.js";
import type { TaskControlProps, TaskControlHandle } from "./task-control.js";

export interface CopyButtonProps extends TaskControlProps {
  text: string;
  writeText: ((text: string, signal: AbortSignal) => void | Promise<void>) | null;
}

export type CopyButtonHandle = TaskControlHandle<CopyButtonProps>;

export function createCopyButton(options: Pick<CopyButtonProps, "text"> & Partial<Omit<CopyButtonProps, "text">>, ownerDocument?: Document): CopyButtonHandle {
  return createTaskControl<CopyButtonProps>({
    text: options.text, writeText: options.writeText ?? null, label: options.label ?? "Copy",
    pendingLabel: options.pendingLabel ?? "Copying…", successMessage: options.successMessage ?? "Copied",
    errorMessage: options.errorMessage ?? "Could not copy", disabled: options.disabled ?? false,
    variant: options.variant ?? "secondary", size: options.size ?? "medium", icon: options.icon ?? "copy"
  }, (props, signal, document) => {
    if (props.writeText) return props.writeText(props.text, signal);
    const clipboard = document.defaultView?.navigator.clipboard;
    if (!clipboard) throw new Error("Clipboard unavailable");
    return clipboard.writeText(props.text);
  }, ownerDocument);
}
