import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type TextVariant = "body" | "caption" | "label" | "heading" | "title";
export type TextTone = "default" | "secondary" | "accent" | "danger";
export type TextTag = "span" | "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "strong" | "em" | "small";

export interface TextProps {
  text: string;
  variant: TextVariant;
  tone: TextTone;
  truncate: boolean;
}

export interface TextOptions extends Partial<TextProps> {
  as?: TextTag;
}

const { color, typography } = defaultTokens;

const variants = {
  body: [typography.sizeMd, typography.weightRegular, typography.lineHeightNormal],
  caption: [typography.sizeXs, typography.weightRegular, typography.lineHeightNormal],
  label: [typography.sizeSm, typography.weightMedium, typography.lineHeightNormal],
  heading: [typography.sizeXl, typography.weightSemibold, typography.lineHeightTight],
  title: [typography.size2xl, typography.weightSemibold, typography.lineHeightTight]
} as const;

const tones = {
  default: color.text,
  secondary: color.textSecondary,
  accent: color.accentText,
  danger: color.danger
} as const;

const tags: readonly TextTag[] = ["span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "em", "small"];

export function createText(
  options: TextOptions = {},
  ownerDocument?: Document
): ComponentHandle<TextProps, HTMLElement> {
  const tag = options.as ?? "span";
  if (!tags.includes(tag)) throw new TypeError("Invalid text element");

  const element = createElement(tag, {}, ownerDocument);

  return createComponent<TextProps, HTMLElement>(
    element,
    {
      text: options.text ?? "",
      variant: options.variant ?? "body",
      tone: options.tone ?? "default",
      truncate: options.truncate ?? false
    },
    (handle, props) => {
      if (!Object.hasOwn(variants, props.variant) || !Object.hasOwn(tones, props.tone)) {
        throw new TypeError("Invalid text variant or tone");
      }

      const [size, weight, lineHeight] = variants[props.variant];
      handle.update({
        text: props.text,
        styles: {
          margin: "0",
          color: tones[props.tone],
          "font-family": typography.fontFamily,
          "font-size": size,
          "font-weight": tag === "strong" ? typography.weightSemibold : weight,
          "line-height": lineHeight,
          "min-width": "0px",
          display: props.truncate ? "block" : null,
          overflow: props.truncate ? "hidden" : null,
          "text-overflow": props.truncate ? "ellipsis" : null,
          "white-space": props.truncate ? "nowrap" : "normal",
          "overflow-wrap": props.truncate ? "normal" : "anywhere"
        }
      });
    }
  );
}
