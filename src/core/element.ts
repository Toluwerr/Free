import type { ElementHandle, ElementProperties } from "./types.js";
import { getStyleScope, retainStyle } from "./styles.js";
import { layoutDeclarations } from "./layout.js";
import type { LayoutProperties } from "./layout.js";
import { bindResponsiveLayout } from "./responsive.js";
import type { ResponsiveLayout } from "./responsive.js";

const managedElements = new WeakSet<HTMLElement>();

class ManagedElement<E extends HTMLElement> implements ElementHandle<E> {
  readonly element: E;
  #disposed = false;
  #parent: ManagedElement<HTMLElement> | null = null;
  #children = new Set<ManagedElement<HTMLElement>>();
  #cleanups = new Set<() => void>();
  #text: Text | null = null;
  #layout = new Map<string, string>();
  #responsive: ReturnType<typeof bindResponsiveLayout> | null = null;
  #layoutBase = new Map<string, { value: string; priority: string }>();
  #styles = new Set<{ css: string; scope: Document | ShadowRoot; release: () => void }>();

  constructor(element: E) {
    if (managedElements.has(element)) throw new Error("Element already has a managed handle");
    this.element = element;
    managedElements.add(element);
  }

  get disposed(): boolean {
    return this.#disposed;
  }

  #assertActive(): void {
    if (this.#disposed) throw new Error("Element has been disposed");
  }

  registerStyle(css: string): () => void {
    this.#assertActive();
    const scope = getStyleScope(this.element);
    const binding = { css, scope, release: retainStyle(scope, css) };
    this.#styles.add(binding);
    return this.addCleanup(() => {
      this.#styles.delete(binding);
      binding.release();
    });
  }

  #syncStyles(): void {
    const scope = getStyleScope(this.element);
    for (const binding of this.#styles) {
      if (binding.scope === scope) continue;
      const release = retainStyle(scope, binding.css);
      binding.release();
      binding.scope = scope;
      binding.release = release;
    }
    for (const child of this.#children) child.#syncStyles();
  }

  #restoreLayout(): void {
    const style = this.element.style;
    for (const [name, base] of this.#layoutBase) {
      if (base.value) style.setProperty(name, base.value, base.priority);
      else style.removeProperty(name);
    }
    this.#layoutBase.clear();
  }

  #applyLayout(): void {
    const style = this.element.style;
    const active = new Map(this.#layout);
    for (const [name, value] of this.#responsive?.current() ?? []) {
      if (value === null) active.delete(name);
      else active.set(name, value);
    }
    for (const name of active.keys()) {
      this.#layoutBase.set(name, {
        value: style.getPropertyValue(name),
        priority: style.getPropertyPriority(name)
      });
    }
    for (const [name, value] of active) style.setProperty(name, value);
  }

  setLayout(patch: LayoutProperties): this {
    this.#assertActive();
    const declarations = layoutDeclarations(this.element.ownerDocument, patch);
    if (!declarations.size) return this;
    this.#restoreLayout();
    for (const [name, value] of declarations) {
      if (value === null) this.#layout.delete(name);
      else this.#layout.set(name, value);
    }
    this.#applyLayout();
    return this;
  }

  setResponsive(rules: ResponsiveLayout): this {
    this.#assertActive();
    const next = bindResponsiveLayout(this.element.ownerDocument, rules, () => {
      if (this.#disposed) return;
      this.#restoreLayout();
      this.#applyLayout();
    });
    this.#restoreLayout();
    this.#responsive?.release();
    this.#responsive = next;
    this.#applyLayout();
    return this;
  }

  update(properties: ElementProperties): this {
    this.#assertActive();

    if (properties.className !== undefined) {
      this.element.className = properties.className;
    }

    for (const [name, value] of Object.entries(properties.attributes ?? {})) {
      if (value === null || value === false) {
        this.element.removeAttribute(name);
      } else {
        this.element.setAttribute(name, value === true ? "" : String(value));
      }
    }

    if (properties.styles !== undefined) {
      this.#restoreLayout();
      try {
        for (const [name, value] of Object.entries(properties.styles)) {
          if (value === null) this.element.style.removeProperty(name);
          else this.element.style.setProperty(name, value);
        }
      } finally {
        this.#applyLayout();
      }
    }

    if (properties.layout !== undefined) this.setLayout(properties.layout);
    if (properties.responsive !== undefined) this.setResponsive(properties.responsive);

    if (properties.text !== undefined) {
      if (properties.text === null) {
        this.#text?.remove();
        this.#text = null;
      } else {
        if (!this.#text) {
          this.#text = this.element.ownerDocument.createTextNode("");
        }
        this.#text.data = properties.text;
        if (this.#text.parentNode !== this.element) {
          this.element.prepend(this.#text);
        }
      }
    }

    return this;
  }

  append(child: ElementHandle): this {
    this.#assertActive();
    if (!(child instanceof ManagedElement)) {
      throw new TypeError("Expected a managed element from this library");
    }
    child.#assertActive();
    if (child.element.ownerDocument !== this.element.ownerDocument) {
      throw new Error("Managed elements must belong to the same document");
    }

    for (let ancestor: ManagedElement<HTMLElement> | null = this; ancestor; ancestor = ancestor.#parent) {
      if (ancestor === child) throw new Error("Element composition cannot contain cycles");
    }

    this.element.append(child.element);
    if (child.#parent) child.#parent.#children.delete(child);
    child.#parent = this;
    this.#children.add(child);
    child.#syncStyles();
    return this;
  }

  detach(): this {
    this.#assertActive();
    this.element.remove();
    if (this.#parent) this.#parent.#children.delete(this);
    this.#parent = null;
    this.#syncStyles();
    return this;
  }

  on<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): () => void {
    this.#assertActive();
    const callback: EventListener = event => listener(event as HTMLElementEventMap[K]);
    const capture = typeof options === "boolean" ? options : options?.capture ?? false;
    this.element.addEventListener(type, callback, options);
    return this.addCleanup(() => this.element.removeEventListener(type, callback, capture));
  }

  addCleanup(cleanup: () => void): () => void {
    this.#assertActive();
    const release = () => {
      if (this.#cleanups.delete(release)) cleanup();
    };
    this.#cleanups.add(release);
    return release;
  }

  dispose(): void {
    if (this.#disposed) return;
    this.#disposed = true;
    if (this.#parent) this.#parent.#children.delete(this);
    this.#parent = null;

    const errors: unknown[] = [];
    const attempt = (action: () => void) => {
      try {
        action();
      } catch (error) {
        errors.push(error);
      }
    };

    for (const child of [...this.#children].reverse()) {
      attempt(() => child.dispose());
    }
    this.#children.clear();

    for (const release of [...this.#cleanups].reverse()) {
      attempt(release);
    }
    this.#cleanups.clear();
    attempt(() => this.#responsive?.release());
    this.#responsive = null;
    attempt(() => this.element.remove());
    this.#text = null;
    this.#layout.clear();
    this.#layoutBase.clear();
    managedElements.delete(this.element);

    if (errors.length) throw new AggregateError(errors, "Element disposal failed");
  }
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  properties?: ElementProperties,
  ownerDocument?: Document
): ElementHandle<HTMLElementTagNameMap[K]>;

export function createElement(
  tag: string,
  properties?: ElementProperties,
  ownerDocument?: Document
): ElementHandle;

export function createElement(
  tag: string,
  properties: ElementProperties = {},
  ownerDocument: Document = globalThis.document
): ElementHandle {
  if (!ownerDocument) throw new Error("A DOM document is required");
  return new ManagedElement(ownerDocument.createElement(tag)).update(properties);
}

export function adoptElement<E extends HTMLElement>(element: E): ElementHandle<E> {
  if (!element || element.nodeType !== 1 || element.namespaceURI !== "http://www.w3.org/1999/xhtml" || !("style" in element)) {
    throw new TypeError("Expected an HTML element");
  }
  const document = element.ownerDocument;
  if (element === document.documentElement || element === document.head || element === document.body) {
    throw new Error("Document structural elements cannot be adopted");
  }

  const pending: Element[] = [element];
  while (pending.length) {
    const node = pending.pop()!;
    if (managedElements.has(node as HTMLElement)) {
      throw new Error("Cannot adopt a subtree containing managed elements");
    }
    for (const child of node.children) pending.push(child);
    if (node.shadowRoot) {
      for (const child of node.shadowRoot.children) pending.push(child);
    }
  }

  return new ManagedElement(element);
}

export function registerElementStyle(handle: ElementHandle, css: string): () => void {
  if (!(handle instanceof ManagedElement)) throw new TypeError("Expected a managed element");
  return handle.registerStyle(css);
}
