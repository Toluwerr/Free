import { createTaskControl } from "./task-control.js";
import type { TaskControlProps, TaskControlHandle } from "./task-control.js";

export interface DownloadButtonProps extends TaskControlProps {
  filename: string;
  data: Blob | (() => Blob | Promise<Blob>);
}

export type DownloadButtonHandle = TaskControlHandle<DownloadButtonProps>;

export function createDownloadButton(options: Pick<DownloadButtonProps, "filename" | "data"> & Partial<DownloadButtonProps>, ownerDocument?: Document): DownloadButtonHandle {
  return createTaskControl<DownloadButtonProps>({
    filename: options.filename, data: options.data, label: options.label ?? "Download",
    pendingLabel: options.pendingLabel ?? "Preparing…", successMessage: options.successMessage ?? "Download requested",
    errorMessage: options.errorMessage ?? "Could not prepare download", disabled: options.disabled ?? false,
    variant: options.variant ?? "secondary", size: options.size ?? "medium", icon: options.icon ?? "download"
  }, async (props, signal, document) => {
    if (!props.filename.trim() || /[\\/]/u.test(props.filename)) throw new TypeError("Provide a file name without a path");
    const data = typeof props.data === "function" ? await props.data() : props.data;
    if (signal.aborted) return;
    const view = document.defaultView;
    if (!view || !document.body) throw new Error("Download unavailable");
    const url = view.URL.createObjectURL(data);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = props.filename;
    anchor.hidden = true;
    try {
      document.body.append(anchor);
      anchor.click();
    } finally {
      anchor.remove();
      view.setTimeout(() => view.URL.revokeObjectURL(url), 60000);
    }
  }, ownerDocument);
}
