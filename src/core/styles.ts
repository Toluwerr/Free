type StyleScope = Document | ShadowRoot;

interface StyleEntry {
  node: HTMLStyleElement;
  users: number;
}

const sheets = new WeakMap<StyleScope, Map<string, StyleEntry>>();

export function getStyleScope(element: HTMLElement): StyleScope {
  const root = element.getRootNode();
  if (root.nodeType === 11 && "host" in root) return root as ShadowRoot;
  return element.ownerDocument;
}

export function retainStyle(scope: StyleScope, css: string): () => void {
  let registry = sheets.get(scope);
  if (!registry) {
    registry = new Map();
    sheets.set(scope, registry);
  }

  let entry = registry.get(css);
  if (!entry) {
    const document = scope.nodeType === 9 ? scope as Document : scope.ownerDocument!;
    const node = document.createElement("style");
    node.textContent = css;
    if (scope.nodeType === 9) (document.head ?? document.documentElement).append(node);
    else scope.append(node);
    entry = { node, users: 0 };
    registry.set(css, entry);
  }

  entry.users++;
  const retained = entry;
  const registered = registry;
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    if (--retained.users === 0) {
      retained.node.remove();
      registered.delete(css);
      if (!registered.size) sheets.delete(scope);
    }
  };
}
