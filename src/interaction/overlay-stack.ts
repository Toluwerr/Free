interface OverlayEntry {
  contains(path: EventTarget[]): boolean;
  dismiss(reason: "outside" | "escape"): void;
}

interface OverlayStack {
  entries: OverlayEntry[];
  release(): void;
}

const stacks = new WeakMap<Document, OverlayStack>();
const consumedPointers = new WeakSet<Event>();

export function isOverlayDismissalPointer(event: Event): boolean {
  return consumedPointers.has(event);
}

export function registerOverlay(document: Document, entry: OverlayEntry): () => void {
  let stack = stacks.get(document);

  if (!stack) {
    const entries: OverlayEntry[] = [];
    const pointer = (event: PointerEvent) => {
      const top = entries.at(-1);
      if (top && !top.contains(event.composedPath())) {
        consumedPointers.add(event);
        top.dismiss("outside");
      }
    };
    const keyboard = (event: KeyboardEvent) => {
      const top = entries.at(-1);
      if (top && event.key === "Escape" && !event.defaultPrevented && !event.isComposing) {
        event.preventDefault();
        top.dismiss("escape");
      }
    };

    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", keyboard);
    stack = {
      entries,
      release() {
        document.removeEventListener("pointerdown", pointer, true);
        document.removeEventListener("keydown", keyboard);
        stacks.delete(document);
      }
    };
    stacks.set(document, stack);
  }

  const owner = stack;
  owner.entries.push(entry);

  return () => {
    const index = owner.entries.indexOf(entry);
    if (index < 0) return;
    owner.entries.splice(index, 1);
    if (!owner.entries.length) owner.release();
  };
}
