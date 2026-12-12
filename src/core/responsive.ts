import { layoutDeclarations } from "./layout.js";
import type { LayoutProperties } from "./layout.js";

export interface LayoutBreakpoint {
  minWidth: number;
  layout: LayoutProperties;
}

export type ResponsiveLayout = readonly LayoutBreakpoint[];

interface ResponsiveBinding {
  release(): void;
  current(): Map<string, string | null>;
}

interface QueryEntry {
  query: MediaQueryList;
  listeners: Set<() => void>;
  notify: () => void;
}

const pools = new WeakMap<Window, Map<number, QueryEntry>>();

function subscribe(view: Window, width: number, onChange: () => void) {
  let pool = pools.get(view);
  if (!pool) {
    pool = new Map();
    pools.set(view, pool);
  }

  let entry = pool.get(width);
  if (!entry) {
    const query = view.matchMedia("(min-width: " + width + "px)");
    const listeners = new Set<() => void>();
    const notify = () => {
      for (const listener of [...listeners]) {
        if (!listeners.has(listener)) continue;
        try {
          listener();
        } catch (error) {
          queueMicrotask(() => { throw error; });
        }
      }
    };
    query.addEventListener("change", notify);
    entry = { query, listeners, notify };
    pool.set(width, entry);
  }

  const retained = entry;
  const registry = pool;
  const listener = () => onChange();
  retained.listeners.add(listener);
  let active = true;

  return {
    query: retained.query,
    release() {
      if (!active) return;
      active = false;
      retained.listeners.delete(listener);
      if (!retained.listeners.size) {
        retained.query.removeEventListener("change", retained.notify);
        registry.delete(width);
        if (!registry.size) pools.delete(view);
      }
    }
  };
}

export function bindResponsiveLayout(
  document: Document,
  rules: ResponsiveLayout,
  onChange: () => void
): ResponsiveBinding {
  const seen = new Set<number>();
  const prepared = rules.map(rule => {
    if (!Number.isFinite(rule.minWidth) || rule.minWidth < 0 || seen.has(rule.minWidth)) {
      throw new RangeError("Breakpoints require unique, non-negative finite widths");
    }
    seen.add(rule.minWidth);
    return { width: rule.minWidth, declarations: layoutDeclarations(document, rule.layout) };
  }).sort((a, b) => a.width - b.width);

  const view = document.defaultView;
  if (prepared.length && !view) throw new Error("Responsive layout requires a document with a viewport");
  const queries: (typeof prepared[number] & ReturnType<typeof subscribe>)[] = [];
  try {
    for (const rule of prepared) {
      queries.push({ ...rule, ...subscribe(view!, rule.width, onChange) });
    }
  } catch (error) {
    for (const subscription of queries) subscription.release();
    throw error;
  }

  return {
    current() {
      const result = new Map<string, string | null>();
      for (const { query, declarations } of queries) {
        if (query.matches) for (const [name, value] of declarations) result.set(name, value);
      }
      return result;
    },
    release() {
      for (const subscription of queries) subscription.release();
      queries.length = 0;
    }
  };
}
