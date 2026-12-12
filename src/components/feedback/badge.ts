import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type BadgeTone = "neutral" | "accent" | "danger";
export interface BadgeProps { text: string; tone: BadgeTone; }
export type BadgeHandle = ComponentHandle<BadgeProps, HTMLSpanElement>;

const { color, state, radius, space, typography } = defaultTokens;
const tones = { neutral: [color.surfaceInset, color.text], accent: [state.selectedSurface, state.selectedText], danger: [state.invalidSurface, color.danger] } as const;

export function createBadge(options: Pick<BadgeProps, "text"> & Partial<Omit<BadgeProps, "text">>, ownerDocument?: Document): BadgeHandle {
  const element = createElement("span", { styles: { display: "inline-flex", "align-items": "center", "align-self": "flex-start", padding: `2px ${space.sm}`, "border-radius": radius.sm, font: `${typography.weightMedium} ${typography.sizeXs}/${typography.lineHeightNormal} ${typography.fontFamily}`, "overflow-wrap": "anywhere" } }, ownerDocument);
  return createComponent<BadgeProps, HTMLSpanElement>(element, { text: options.text, tone: options.tone ?? "neutral" }, (handle, props) => {
    if (!props.text.trim() || !Object.hasOwn(tones, props.tone)) throw new TypeError("Invalid badge properties");
    const [background, foreground] = tones[props.tone];
    handle.update({ text: props.text, styles: { background, color: foreground } });
  });
}
