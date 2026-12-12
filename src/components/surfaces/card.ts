import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { applySurface } from "./surface.js";
import type { SurfaceVariant } from "./surface.js";

export interface CardProps {
  title: string;
  description: string;
  variant: SurfaceVariant;
}

export interface CardHandle extends ComponentHandle<CardProps, HTMLElement> {
  readonly content: ElementHandle<HTMLDivElement>;
  readonly footer: ElementHandle<HTMLElement>;
}

const { color, typography, space } = defaultTokens;

export function createCard(
  options: Partial<CardProps> = {},
  ownerDocument?: Document
): CardHandle {
  const article = createElement("article", {
    styles: { display: "flex", "flex-direction": "column", gap: space.md }
  }, ownerDocument);
  const document = article.element.ownerDocument;
  const header = createElement("header", {
    styles: { display: "grid", gap: space.xs }
  }, document);
  const title = createElement("h3", {
    styles: {
      margin: "0",
      color: color.text,
      "font-size": typography.sizeLg,
      "font-weight": typography.weightSemibold,
      "line-height": typography.lineHeightTight,
      "overflow-wrap": "anywhere"
    }
  }, document);
  const description = createElement("p", {
    styles: {
      margin: "0",
      color: color.textSecondary,
      "font-size": typography.sizeSm,
      "line-height": typography.lineHeightNormal,
      "overflow-wrap": "anywhere"
    }
  }, document);
  const content = createElement("div", { styles: { "min-width": "0px" } }, document);
  const footer = createElement("footer", {
    styles: { display: "flex", "align-items": "center", "flex-wrap": "wrap", gap: space.sm }
  }, document);

  const syncRegions = () => {
    for (const region of [content, footer]) {
      region.element.hidden = !region.element.hasChildNodes();
      region.element.style.display = region.element.hidden ? "none" : region === footer ? "flex" : "";
    }
  };
  const Observer = document.defaultView?.MutationObserver ?? MutationObserver;
  const observer = new Observer(syncRegions);
  observer.observe(content.element, { childList: true });
  observer.observe(footer.element, { childList: true });
  article.addCleanup(() => observer.disconnect());
  syncRegions();
  header.append(title).append(description);
  article.append(header).append(content).append(footer);

  const component = createComponent<CardProps, HTMLElement>(article, {
    title: options.title ?? "",
    description: options.description ?? "",
    variant: options.variant ?? "standard"
  }, (element, props) => {
    applySurface(element, { variant: props.variant, density: "regular" });
    header.update({ styles: { display: props.title || props.description ? "grid" : "none" } });
    title.update({ text: props.title, styles: { display: props.title ? null : "none" } });
    description.update({ text: props.description, styles: { display: props.description ? null : "none" } });
  });

  Object.defineProperties(component, {
    content: { value: content },
    footer: { value: footer }
  });

  return component as CardHandle;
}
