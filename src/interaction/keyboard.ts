import type { ElementHandle } from "../core/index.js";

export interface KeyAction {
  key: string;
  action: (event: KeyboardEvent) => void;
}

export function bindKeyActions(handle: ElementHandle, actions: readonly KeyAction[]): () => void {
  const bindings = new Map(actions.map(binding => [binding.key, binding.action]));

  return handle.on("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.composedPath()[0] !== handle.element) return;
    const action = bindings.get(event.key);
    if (!action) return;
    event.preventDefault();
    action(event);
  });
}
