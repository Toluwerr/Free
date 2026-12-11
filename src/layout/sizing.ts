import type { ElementHandle } from "../core/index.js";
import type { LayoutLength, LayoutSize } from "./types.js";

export function cssLength(value: LayoutLength): string {
  if (typeof value === "string") return value;
  if (!Number.isFinite(value) || value < 0) throw new RangeError("Layout lengths must be finite and non-negative");
  return `${value}px`;
}

const lengthProperties = {
  width: "width",
  height: "height",
  minWidth: "min-width",
  minHeight: "min-height",
  maxWidth: "max-width",
  maxHeight: "max-height",
  basis: "flex-basis"
} as const;

const factorProperties = {
  grow: "flex-grow",
  shrink: "flex-shrink"
} as const;

export function setLayoutSize<T extends ElementHandle>(handle: T, size: LayoutSize): T {
  const styles: Record<string, string | null> = {};

  for (const key of Object.keys(lengthProperties) as (keyof typeof lengthProperties)[]) {
    const value = size[key];
    if (value !== undefined) styles[lengthProperties[key]] = value === null ? null : cssLength(value);
  }

  for (const key of Object.keys(factorProperties) as (keyof typeof factorProperties)[]) {
    const value = size[key];
    if (value === undefined) continue;
    if (value !== null && (!Number.isFinite(value) || value < 0)) {
      throw new RangeError("Flex factors must be finite and non-negative");
    }
    styles[factorProperties[key]] = value === null ? null : String(value);
  }

  handle.update({ styles });
  return handle;
}
