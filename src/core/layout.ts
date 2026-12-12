export type LayoutValue = string | number;

export interface LayoutProperties {
  width?: LayoutValue | null;
  height?: LayoutValue | null;
  minWidth?: LayoutValue | null;
  minHeight?: LayoutValue | null;
  maxWidth?: LayoutValue | null;
  maxHeight?: LayoutValue | null;
  padding?: LayoutValue | null;
  paddingTop?: LayoutValue | null;
  paddingRight?: LayoutValue | null;
  paddingBottom?: LayoutValue | null;
  paddingLeft?: LayoutValue | null;
  margin?: LayoutValue | null;
  marginTop?: LayoutValue | null;
  marginRight?: LayoutValue | null;
  marginBottom?: LayoutValue | null;
  marginLeft?: LayoutValue | null;
  gap?: LayoutValue | null;
  rowGap?: LayoutValue | null;
  columnGap?: LayoutValue | null;
  grow?: number | null;
  shrink?: number | null;
  basis?: LayoutValue | null;
  alignSelf?: "auto" | "start" | "end" | "center" | "stretch" | "baseline" | null;
  justifySelf?: "auto" | "start" | "end" | "center" | "stretch" | null;
  alignItems?: "start" | "end" | "center" | "stretch" | "baseline" | null;
  justifyContent?: "start" | "end" | "center" | "space-between" | "space-around" | "space-evenly" | null;
  order?: number | null;
  gridColumn?: string | number | null;
  gridRow?: string | number | null;
  position?: "static" | "relative" | "absolute" | "fixed" | "sticky" | null;
  top?: LayoutValue | null;
  right?: LayoutValue | null;
  bottom?: LayoutValue | null;
  left?: LayoutValue | null;
  zIndex?: number | null;
  aspectRatio?: string | number | null;
  display?: "none" | "block" | "inline-block" | "flex" | "inline-flex" | "grid" | "inline-grid" | null;
  flexDirection?: "row" | "column" | "row-reverse" | "column-reverse" | null;
  flexWrap?: "nowrap" | "wrap" | "wrap-reverse" | null;
  columns?: number | null;
  overflow?: "visible" | "hidden" | "clip" | "auto" | "scroll" | null;
  overflowX?: "visible" | "hidden" | "clip" | "auto" | "scroll" | null;
  overflowY?: "visible" | "hidden" | "clip" | "auto" | "scroll" | null;
}

const names = {
  width: "width", height: "height",
  minWidth: "min-width", minHeight: "min-height",
  maxWidth: "max-width", maxHeight: "max-height",
  padding: "padding", paddingTop: "padding-top", paddingRight: "padding-right",
  paddingBottom: "padding-bottom", paddingLeft: "padding-left",
  margin: "margin", marginTop: "margin-top", marginRight: "margin-right",
  marginBottom: "margin-bottom", marginLeft: "margin-left",
  gap: "gap", rowGap: "row-gap", columnGap: "column-gap",
  grow: "flex-grow", shrink: "flex-shrink", basis: "flex-basis",
  alignSelf: "align-self", justifySelf: "justify-self",
  alignItems: "align-items", justifyContent: "justify-content",
  order: "order", gridColumn: "grid-column", gridRow: "grid-row",
  position: "position", top: "top", right: "right", bottom: "bottom", left: "left",
  zIndex: "z-index", aspectRatio: "aspect-ratio",
  display: "display", flexDirection: "flex-direction", flexWrap: "flex-wrap",
  columns: "grid-template-columns",
  overflow: "overflow", overflowX: "overflow-x", overflowY: "overflow-y"
} as const satisfies Record<keyof LayoutProperties, string>;

const lengths = new Set<string>([
  "width", "height", "min-width", "min-height", "max-width", "max-height",
  "padding", "padding-top", "padding-right", "padding-bottom", "padding-left",
  "margin", "margin-top", "margin-right", "margin-bottom", "margin-left",
  "gap", "row-gap", "column-gap", "flex-basis", "top", "right", "bottom", "left"
]);
const signedLengths = new Set(["margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "top", "right", "bottom", "left"]);
const shorthands: Readonly<Record<string, readonly string[]>> = {
  padding: ["padding-top", "padding-right", "padding-bottom", "padding-left"],
  margin: ["margin-top", "margin-right", "margin-bottom", "margin-left"],
  gap: ["row-gap", "column-gap"],
  overflow: ["overflow-x", "overflow-y"],
  "grid-column": ["grid-column-start", "grid-column-end"],
  "grid-row": ["grid-row-start", "grid-row-end"]
};

export function layoutDeclarations(document: Document, patch: LayoutProperties): Map<string, string | null> {
  const declarations = new Map<string, string | null>();
  const probe = document.createElement("div").style;
  for (const key of Object.keys(patch)) {
    if (!Object.hasOwn(names, key)) throw new TypeError("Unknown layout property: " + key);
  }
  for (const key of Object.keys(names) as (keyof LayoutProperties)[]) {
    const value = patch[key];
    if (value === undefined) continue;
    const name = names[key];
    const targets = shorthands[name] ?? [name];
    if (value === null) {
      for (const target of targets) declarations.set(target, null);
      continue;
    }
    if (typeof value === "number") {
      if (!Number.isFinite(value)) throw new RangeError("Layout values must be finite");
      if ((lengths.has(name) && !signedLengths.has(name) || name === "flex-grow" || name === "flex-shrink") && value < 0) {
        throw new RangeError("Layout value cannot be negative: " + key);
      }
      if (["order", "z-index", "grid-column", "grid-row"].includes(name) && !Number.isInteger(value)) {
        throw new RangeError("Layout value must be an integer: " + key);
      }
      if (name === "aspect-ratio" && value <= 0) throw new RangeError("Aspect ratio must be positive");
    }
    if (key === "columns" && (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1)) {
      throw new RangeError("Grid columns must be a positive integer");
    }
    const serialized = key === "columns" ? "repeat(" + value + ", minmax(0, 1fr))" :
      typeof value === "number" && lengths.has(name) ? value + "px" : String(value);
    probe.cssText = "";
    probe.setProperty(name, serialized);
    if (!probe.getPropertyValue(name)) throw new TypeError("Invalid layout value for " + key);
    for (const target of targets) {
      const normalized = probe.getPropertyValue(target);
      if (!normalized) throw new TypeError("Layout value cannot be expanded for " + key);
      declarations.set(target, normalized);
    }
  }
  return declarations;
}
