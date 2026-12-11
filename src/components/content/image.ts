import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type ImageFit = "contain" | "cover" | "fill" | "scale-down";
export type ImageLoading = "eager" | "lazy";

export interface ImageProps {
  src: string;
  alt: string;
  fit: ImageFit;
  loading: ImageLoading;
  onLoad: ((event: Event) => void) | null;
  onError: ((event: Event) => void) | null;
}

export function createImage(
  options: Pick<ImageProps, "src" | "alt"> & Partial<Omit<ImageProps, "src" | "alt">>,
  ownerDocument?: Document
): ComponentHandle<ImageProps, HTMLImageElement> {
  const image = createElement("img", {
    attributes: { decoding: "async", draggable: "false" },
    styles: {
      display: "block",
      "box-sizing": "border-box",
      "max-width": "100%",
      "border-radius": defaultTokens.radius.md
    }
  }, ownerDocument);

  const component = createComponent<ImageProps, HTMLImageElement>(
    image,
    {
      src: options.src,
      alt: options.alt,
      fit: options.fit ?? "contain",
      loading: options.loading ?? "lazy",
      onLoad: options.onLoad ?? null,
      onError: options.onError ?? null
    },
    (handle, props, previous) => {
      if (!["contain", "cover", "fill", "scale-down"].includes(props.fit) ||
        !["eager", "lazy"].includes(props.loading)) {
        throw new TypeError("Invalid image fit or loading mode");
      }
      handle.update({
        attributes: { alt: props.alt, loading: props.loading },
        styles: { "object-fit": props.fit }
      });
      if (previous?.src !== props.src) {
        handle.update({ attributes: { src: props.src || null } });
      }
    }
  );

  image.on("load", event => component.props.onLoad?.(event));
  image.on("error", event => component.props.onError?.(event));
  return component;
}
