import { createElement } from "./element.js";
import type { ElementHandle, RootHandle, RootOptions } from "./types.js";

class ManagedRoot implements RootHandle {
  readonly host: HTMLDivElement;
  readonly shadowRoot: ShadowRoot | null;
  #root: ElementHandle<HTMLDivElement>;

  constructor(target: Element | ShadowRoot, options: RootOptions) {
    const ownerDocument = target.ownerDocument;
    this.#root = createElement("div", {}, ownerDocument);
    this.host = options.isolate
      ? ownerDocument.createElement("div")
      : this.#root.element;
    this.shadowRoot = options.isolate
      ? this.host.attachShadow({ mode: "open" })
      : null;

    if (this.shadowRoot) {
      this.shadowRoot.append(this.#root.element);
      this.#root.addCleanup(() => this.host.remove());
    }

    target.append(this.host);
  }

  get container(): HTMLDivElement {
    return this.#root.element;
  }

  get disposed(): boolean {
    return this.#root.disposed;
  }

  append(child: ElementHandle): this {
    this.#root.append(child);
    return this;
  }

  addCleanup(cleanup: () => void): () => void {
    return this.#root.addCleanup(cleanup);
  }

  dispose(): void {
    this.#root.dispose();
  }
}

export function createRoot(
  target: Element | ShadowRoot,
  options: RootOptions = {}
): RootHandle {
  return new ManagedRoot(target, options);
}
