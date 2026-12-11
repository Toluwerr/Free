import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type SectionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface SectionProps {
  title: string;
}

export interface SectionOptions extends Partial<SectionProps> {
  headingLevel?: SectionHeadingLevel;
}

const { color, typography, space } = defaultTokens;

export function createSection(
  options: SectionOptions = {},
  ownerDocument?: Document
): ComponentHandle<SectionProps, HTMLElement> {
  const level = options.headingLevel ?? 2;

  if (!Number.isInteger(level) || level < 1 || level > 6) {
    throw new RangeError("Heading level must be between 1 and 6");
  }

  const section = createElement("section", {
    styles: {
      display: "flex",
      "flex-direction": "column",
      gap: space.md,
      "min-width": "0px",
      "min-height": "0px"
    }
  }, ownerDocument);

  const heading = createElement(`h${level}`, {
    styles: {
      margin: "0",
      color: color.text,
      "font-size": typography.sizeLg,
      "font-weight": typography.weightSemibold,
      "line-height": typography.lineHeightTight,
      "overflow-wrap": "anywhere"
    }
  }, section.element.ownerDocument);

  section.append(heading);

  return createComponent<SectionProps, HTMLElement>(
    section,
    { title: options.title ?? "" },
    (handle, props) => {
      const named = props.title.trim().length > 0;

      heading.update({
        text: props.title,
        styles: { display: named ? null : "none" }
      });

      handle.update({
        attributes: { "aria-label": named ? props.title : null }
      });
    }
  );
}
