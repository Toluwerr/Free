import type { ElementHandle } from "../core/index.js";

export interface PointerDragHandlers {
  start?: (event: PointerEvent) => boolean | void;
  move: (event: PointerEvent) => void;
  end?: (event: PointerEvent) => void;
  cancel?: () => void;
}

export function bindPointerDrag(handle: ElementHandle, handlers: PointerDragHandlers): () => void {
  if (handle.disposed) throw new Error("Element has been disposed");

  const element = handle.element;
  if (typeof element.setPointerCapture !== "function" || typeof element.releasePointerCapture !== "function" ||
    typeof element.hasPointerCapture !== "function") throw new Error("Pointer dragging requires pointer capture");
  let active: number | null = null;
  const releases: (() => void)[] = [];

  function clear(): boolean {
    const id = active;
    if (id === null) return false;
    active = null;
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    return true;
  }

  function cancel(): void {
    if (clear()) handlers.cancel?.();
  }

  releases.push(handle.on("pointerdown", event => {
    if (active !== null || !event.isPrimary || event.button !== 0) return;
    element.setPointerCapture(event.pointerId);
    active = event.pointerId;
    try {
      if (handlers.start?.(event) === false) clear();
    } catch (error) {
      clear();
      throw error;
    }
  }));

  releases.push(handle.on("pointermove", event => {
    if (event.pointerId === active) handlers.move(event);
  }));

  releases.push(handle.on("pointerup", event => {
    if (event.pointerId === active && clear()) handlers.end?.(event);
  }));

  releases.push(handle.on("pointercancel", event => {
    if (event.pointerId === active) cancel();
  }));

  releases.push(handle.on("lostpointercapture", event => {
    if (event.pointerId === active) cancel();
  }));

  return handle.addCleanup(() => {
    for (const release of releases) release();
    cancel();
  });
}
