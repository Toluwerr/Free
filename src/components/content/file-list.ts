import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIconButton } from "../controls/icon-button.js";
import { createText } from "./text.js";

export interface FileListItem { id: string; name: string; size: number; }
export interface FileListProps {
  label: string;
  files: readonly FileListItem[];
  disabled: boolean;
  onRemove: ((id: string) => void) | null;
}
export type FileListHandle = ComponentHandle<FileListProps, HTMLUListElement>;
function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  const units = ["KiB", "MiB", "GiB", "TiB", "PiB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)) - 1, units.length - 1);
  return Number((bytes / 1024 ** (index + 1)).toFixed(1)) + " " + units[index];
}
export function createFileList(options: Pick<FileListProps, "label"> & Partial<FileListProps>, ownerDocument?: Document): FileListHandle {
  const { color, space } = defaultTokens;
  const list = createElement("ul", { styles: { display: "grid", margin: "0", padding: "0", "list-style": "none" } }, ownerDocument);
  const document = list.element.ownerDocument;
  const rows = new Map<string, { row: ElementHandle<HTMLLIElement>; name: ReturnType<typeof createText>; size: ReturnType<typeof createText>; remove: ReturnType<typeof createIconButton> }>();
  const component = createComponent<FileListProps, HTMLUListElement>(list, { label: options.label, files: options.files ?? [], disabled: options.disabled ?? false, onRemove: options.onRemove ?? null }, (handle, props, previous) => {
    const ids = new Set(props.files.map(file => file.id));
    if (!props.label.trim() || ids.size !== props.files.length || props.files.some(file => !file.id.trim() || !file.name.trim() || !Number.isSafeInteger(file.size) || file.size < 0)) throw new TypeError("Invalid file list");
    handle.update({ attributes: { "aria-label": props.label } });
    for (const [id, entry] of rows) if (!ids.has(id)) { entry.row.dispose(); rows.delete(id); }
    for (const file of props.files) {
      let entry = rows.get(file.id);
      if (!entry) {
        const row = createElement("li", { styles: { display: "flex", gap: space.sm, "align-items": "center", padding: space.sm + " 0", "border-bottom": "1px solid " + color.border } }, document);
        const detail = createElement("div", { styles: { display: "grid", flex: "1", "min-width": "0" } }, document);
        const name = createText({}, document);
        const size = createText({ variant: "caption", tone: "secondary" }, document);
        const id = file.id;
        const remove = createIconButton({ label: "Remove " + file.name, icon: "x", variant: "ghost", size: "small", onClick: () => {
          if (!component.props.disabled) component.props.onRemove?.(id);
        } }, document);
        detail.append(name).append(size); row.append(detail).append(remove);
        entry = { row, name, size, remove };
        rows.set(id, entry);
      }
      entry.name.setProps({ text: file.name });
      entry.size.setProps({ text: formatSize(file.size) });
      entry.remove.setProps({ label: "Remove " + file.name, disabled: props.disabled });
      entry.remove.update({ attributes: { hidden: !props.onRemove }, styles: { display: props.onRemove ? null : "none" } });
      if (!previous || previous.files !== props.files) list.append(entry.row);
    }
  });
  return component;
}
