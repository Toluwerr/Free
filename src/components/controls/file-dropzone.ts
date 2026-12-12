import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createFilePicker } from "./file-picker.js";
import { createText } from "../content/text.js";

export interface FileDropzoneProps {
  label: string;
  description: string;
  accept: string;
  multiple: boolean;
  disabled: boolean;
  onFiles: ((files: readonly File[]) => void) | null;
  onReject: ((files: readonly File[]) => void) | null;
}
export type FileDropzoneHandle = ComponentHandle<FileDropzoneProps, HTMLDivElement>;

const { color, state, space, radius } = defaultTokens;
const style = `
[data-ui-file-dropzone] { display: grid; gap: ${space.sm}; padding: ${space.lg}; border: 1px dashed ${color.borderStrong}; border-radius: ${radius.lg}; background: ${color.surface}; min-width: 0; box-sizing: border-box; }
[data-ui-file-dropzone][data-dragging] { border-color: ${color.accent}; background: ${state.selectedSurface}; }
[data-ui-file-dropzone][aria-disabled="true"] { background: ${state.disabledSurface}; }
`;

function accepts(file: File, accept: string): boolean {
  const rules = accept.toLowerCase().split(",").map(rule => rule.trim()).filter(Boolean);
  if (!rules.length) return true;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return rules.some(rule => rule.startsWith(".") ? name.endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule);
}

export function createFileDropzone(options: Pick<FileDropzoneProps, "label"> & Partial<FileDropzoneProps>, ownerDocument?: Document): FileDropzoneHandle {
  const box = createElement("div", { attributes: { "data-ui-file-dropzone": true, role: "group" } }, ownerDocument);
  const document = box.element.ownerDocument;
  const title = createText({ variant: "label" }, document);
  const description = createText({ tone: "secondary" }, document);
  const status = createText({ variant: "caption", tone: "danger" }, document);
  status.update({ attributes: { role: "status" } });
  const picker = createFilePicker({ label: options.label, onChange: files => receive(files) }, document);
  box.append(title).append(description).append(picker).append(status);
  let depth = 0;
  const component = createComponent<FileDropzoneProps, HTMLDivElement>(box, {
    label: options.label, description: options.description ?? "Drop files here or choose from your device.", accept: options.accept ?? "", multiple: options.multiple ?? false,
    disabled: options.disabled ?? false, onFiles: options.onFiles ?? null, onReject: options.onReject ?? null
  }, (handle, props) => {
    if (!props.label.trim()) throw new TypeError("Dropzone requires a label");
    handle.update({ attributes: { "aria-label": props.label, "aria-disabled": String(props.disabled) } });
    if (props.disabled) { depth = 0; handle.update({ attributes: { "data-dragging": false } }); }
    title.setProps({ text: props.label });
    description.setProps({ text: props.description });
    picker.setProps({ label: props.label, accept: props.accept, multiple: props.multiple, disabled: props.disabled });
  });
  function receive(files: readonly File[]) {
    if (component.disposed || component.props.disabled) return;
    const allowed: File[] = [], rejected: File[] = [];
    const props = component.props;
    for (const file of files) {
      if (!accepts(file, props.accept) || (!props.multiple && allowed.length > 0)) rejected.push(file);
      else allowed.push(file);
    }
    picker.clear();
    status.setProps({ text: rejected.length ? rejected.length + " file(s) not accepted" : "" });
    if (rejected.length) props.onReject?.(Object.freeze(rejected));
    if (!component.disposed && allowed.length) props.onFiles?.(Object.freeze(allowed));
  }
  function fileDrag(event: DragEvent) { return Array.from(event.dataTransfer?.types ?? []).includes("Files"); }
  box.on("dragenter", event => {
    if (!fileDrag(event)) return;
    event.preventDefault();
    if (component.props.disabled) return;
    depth++;
    box.update({ attributes: { "data-dragging": true } });
  });
  box.on("dragover", event => {
    if (!fileDrag(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = component.props.disabled ? "none" : "copy";
  });
  box.on("dragleave", () => {
    depth = Math.max(0, depth - 1);
    if (!depth) box.update({ attributes: { "data-dragging": false } });
  });
  box.on("drop", event => {
    if (!fileDrag(event) && !event.dataTransfer?.files.length) return;
    event.preventDefault();
    depth = 0;
    box.update({ attributes: { "data-dragging": false } });
    receive(Array.from(event.dataTransfer?.files ?? []));
  });
  registerElementStyle(box, style);
  return component;
}
