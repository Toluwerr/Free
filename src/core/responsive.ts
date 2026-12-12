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
  const queries = prepared.map(rule => ({
    ...rule, query: view!.matchMedia("(min-width: " + rule.width + "px)")
  }));
  for (const { query } of queries) query.addEventListener("change", onChange);

  return {
    current() {
      const result = new Map<string, string | null>();
      for (const { query, declarations } of queries) {
        if (query.matches) for (const [name, value] of declarations) result.set(name, value);
      }
      return result;
    },
    release() {
      for (const { query } of queries) query.removeEventListener("change", onChange);
    }
  };
}
