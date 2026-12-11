import type { ElementHandle } from "../core/index.js";

export interface ComponentHandle<P extends object, E extends HTMLElement = HTMLElement> extends ElementHandle<E> {
  readonly props: Readonly<P>;
  setProps(patch: Partial<P>): this;
}

export type ComponentRenderer<P extends object, E extends HTMLElement> = (
  handle: ElementHandle<E>,
  props: Readonly<P>,
  previous: Readonly<P> | undefined
) => void;

export function createComponent<P extends object, E extends HTMLElement>(
  handle: ElementHandle<E>,
  initial: P,
  render: ComponentRenderer<P, E>
): ComponentHandle<P, E> {
  if (handle.disposed) throw new Error("Element has been disposed");
  if ("setProps" in handle || "props" in handle) {
    throw new Error("Element already has a component contract");
  }

  let props: Readonly<P> = Object.freeze({ ...initial });
  let rendering = false;
  render(handle, props, undefined);

  const component = handle as ComponentHandle<P, E>;

  Object.defineProperties(component, {
    props: {
      get: () => props
    },
    setProps: {
      value(patch: Partial<P>) {
        if (handle.disposed) throw new Error("Component has been disposed");
        if (rendering) throw new Error("Component updates cannot be nested");

        const next = Object.freeze({ ...props, ...patch });
        rendering = true;
        try {
          render(handle, next, props);
          props = next;
        } finally {
          rendering = false;
        }

        return component;
      }
    }
  });

  return component;
}
