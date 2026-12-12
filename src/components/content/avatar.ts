import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createImage } from "./image.js";

export type AvatarSize = "small" | "medium" | "large";
export interface AvatarProps { name: string; src: string | null; initials: string | null; size: AvatarSize; }
export type AvatarHandle = ComponentHandle<AvatarProps, HTMLSpanElement>;
const sizes = { small: "28px", medium: "36px", large: "48px" } as const;

export function createAvatar(options: Pick<AvatarProps, "name"> & Partial<AvatarProps>, ownerDocument?: Document): AvatarHandle {
  const { color, state, typography, radius } = defaultTokens;
  const container = createElement("span", { attributes: { role: "img" }, styles: {
    display: "inline-grid", "place-items": "center", position: "relative", overflow: "hidden", "flex-shrink": "0", "box-sizing": "border-box",
    background: state.selectedSurface, color: state.selectedText, "border-radius": radius.full, border: "1px solid " + color.border,
    font: `${typography.weightSemibold} ${typography.sizeSm}/1 ${typography.fontFamily}`
  } }, ownerDocument);
  const document = container.element.ownerDocument;
  const fallback = createElement("span", { attributes: { "aria-hidden": "true" }, styles: { "grid-area": "1 / 1" } }, document);
  container.append(fallback);
  let image: ReturnType<typeof createImage> | null = null;
  return createComponent<AvatarProps, HTMLSpanElement>(container, {
    name: options.name, src: options.src ?? null, initials: options.initials ?? null, size: options.size ?? "medium"
  }, (handle, props, previous) => {
    if (!props.name.trim() || !Object.hasOwn(sizes, props.size)) throw new TypeError("Invalid avatar properties");
    const initials = props.initials ?? props.name.trim().split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0] ?? "").join("").toUpperCase();
    handle.update({ attributes: { "aria-label": props.name }, styles: { width: sizes[props.size], height: sizes[props.size] } });
    fallback.update({ text: initials });
    if (previous?.src !== props.src) {
      image?.dispose();
      image = null;
      if (props.src) {
        const next = createImage({ src: props.src, alt: "", loading: "eager", fit: "cover", onLoad: () => {
          if (!next.disposed && image === next) next.update({ styles: { visibility: "visible" } });
        }, onError: () => {
          if (!next.disposed && image === next) next.update({ styles: { visibility: "hidden" } });
        } }, document);
        next.update({ attributes: { "aria-hidden": "true" }, styles: { position: "absolute", inset: "0", width: "100%", height: "100%", visibility: "hidden", "border-radius": "0" } });
        image = next;
        handle.append(next);
        if (next.element.complete && next.element.naturalWidth > 0) next.update({ styles: { visibility: "visible" } });
      }
    }
  });
}
