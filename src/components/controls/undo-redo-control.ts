import { createElement } from "../../core/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createButton } from "./button.js";
import { createButtonGroup } from "./button-group.js";

export interface UndoRedoControlProps {
  label: string;
  canUndo: boolean;
  canRedo: boolean;
  disabled: boolean;
  onUndo: (() => void) | null;
  onRedo: (() => void) | null;
}

export type UndoRedoControlHandle = ComponentHandle<UndoRedoControlProps, HTMLDivElement>;

export function createUndoRedoControl(options: Partial<UndoRedoControlProps> = {}, ownerDocument?: Document): UndoRedoControlHandle {
  const container = createElement("div", {}, ownerDocument);
  const document = container.element.ownerDocument;
  const group = createButtonGroup({ label: options.label ?? "History" }, document);
  const undo = createButton({ label: "Undo", icon: "undo", variant: "secondary", onClick: () => component.props.onUndo?.() }, document);
  const redo = createButton({ label: "Redo", icon: "redo", variant: "secondary", onClick: () => component.props.onRedo?.() }, document);
  group.append(undo).append(redo);
  container.append(group);
  const component = createComponent<UndoRedoControlProps, HTMLDivElement>(container, {
    label: options.label ?? "History", canUndo: options.canUndo ?? false, canRedo: options.canRedo ?? false, disabled: options.disabled ?? false,
    onUndo: options.onUndo ?? null, onRedo: options.onRedo ?? null
  }, (_, props) => {
    group.setProps({ label: props.label });
    undo.setProps({ disabled: props.disabled || !props.canUndo || !props.onUndo });
    redo.setProps({ disabled: props.disabled || !props.canRedo || !props.onRedo });
  });
  return component;
}
