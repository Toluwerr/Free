import type { LayoutProperties } from "./layout.js";

export type AttributeValue = string | number | boolean | null;

export interface ElementProperties {
  text?: string | null;
  className?: string;
  attributes?: Readonly<Record<string, AttributeValue>>;
  styles?: Readonly<Record<string, string | null>>;
  layout?: LayoutProperties;
}

export interface ElementHandle<E extends HTMLElement = HTMLElement> {
  readonly element: E;
  readonly disposed: boolean;
  update(properties: ElementProperties): this;
  setLayout(patch: LayoutProperties): this;
  append(child: ElementHandle): this;
  detach(): this;
  on<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): () => void;
  addCleanup(cleanup: () => void): () => void;
  dispose(): void;
}

export interface RootOptions {
  isolate?: boolean;
}

export interface RootHandle {
  readonly host: HTMLDivElement;
  readonly container: HTMLDivElement;
  readonly shadowRoot: ShadowRoot | null;
  readonly disposed: boolean;
  append(child: ElementHandle): this;
  addCleanup(cleanup: () => void): () => void;
  dispose(): void;
}
