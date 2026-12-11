import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type SurfaceVariant = "standard" | "inset" | "raised" | "transparent";
export type SurfaceDensity = "flush" | "compact" | "regular" | "spacious";

export interface SurfaceProps {
  variant: SurfaceVariant;
  density: SurfaceDensity;
}

const { color, space, radius, elevation } = defaultTokens;

const appearances = {
  standard: { background: color.surface, shadow: elevation.none },
  inset: { background: color.surfaceInset, shadow: elevation.none },
  raised: { background: color.surface, shadow: elevation.low },
  transparent: { background: color.transparent, shadow: elevation.none }
} as const;

const geometry = {
  flush: { padding: space.none, radius: radius.lg },
  compact: { padding: space.sm, radius: radius.md },
  regular: { padding: space.lg, radius: radius.lg },
  spacious: { padding: space.xl, radius: radius.xl }
} as const;

export function createSurface(
  options: Partial<SurfaceProps> = {},
  ownerDocument?: Document
): ComponentHandle<SurfaceProps, HTMLDivElement> {
  const handle = createElement("div", {}, ownerDocument);

  return createComponent<SurfaceProps, HTMLDivElement>(
    handle,
    {
      variant: options.variant ?? "standard",
      density: options.density ?? "regular"
    },
    (element, props) => {
      const appearance = appearances[props.variant];
      const dimensions = geometry[props.density];

      if (!appearance || !dimensions) throw new TypeError("Invalid surface properties");

      element.update({
        styles: {
          "box-sizing": "border-box",
          "min-width": "0px",
          "min-height": "0px",
          background: appearance.background,
          "box-shadow": appearance.shadow,
          "border-radius": dimensions.radius,
          padding: dimensions.padding
        }
      });
    }
  );
}
