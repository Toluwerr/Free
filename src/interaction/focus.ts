export function getFocusedElement(scope: Document | ShadowRoot = document): Element | null {
  let element = scope.activeElement;

  while (element?.shadowRoot?.activeElement) {
    element = element.shadowRoot.activeElement;
  }

  return element;
}

export function captureFocus(scope: Document | ShadowRoot = document): () => boolean {
  const previous = getFocusedElement(scope);

  return () => {
    if (!previous?.isConnected || !("focus" in previous) || typeof previous.focus !== "function") {
      return false;
    }

    previous.focus({ preventScroll: true });
    return getFocusedElement(scope) === previous;
  };
}
