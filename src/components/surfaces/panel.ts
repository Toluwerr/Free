import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { applySurface } from "./surface.js";
import type { SurfaceVariant } from "./surface.js";

export interface PanelProps {
  title: string;
  variant: SurfaceVariant;
}

export interface PanelHandle extends ComponentHandle<PanelProps, HTMLElement> {
  readonly content: ElementHandle<HTMLDivElement>;
  readonly actions: ElementHandle<HTMLDivElement>;
}

const { color, typography, space } = defaultTokens;

export function createPanel(
  options: Partial<PanelProps> = {},
  ownerDocument?: Document
): PanelHandle {
  const panel = createElement("section", {
    styles: {
      display: "flex",
      "flex-direction": "column",
      overflow: "hidden"
    }
  }, ownerDocument);
  const document = panel.element.ownerDocument;
  const header = createElement("header", {
    styles: {
      display: "flex",
      "align-items": "center",
      "justify-content": "space-between",
      "flex-shrink": "0",
      gap: space.sm,
      padding: space.md
    }
  }, document);
  const title = createElement("span", {
    styles: {
      color: color.text,
      "font-size": typography.sizeMd,
      "font-weight": typography.weightSemibold,
      "line-height": typography.lineHeightTight,
      "min-width": "0px",
      "overflow-wrap": "anywhere"
    }
  }, document);
  const actions = createElement("div", {
    styles: {
      display: "flex",
      "align-items": "center",
      "justify-content": "flex-end",
      "flex-wrap": "wrap",
      gap: space.xs,
      "margin-inline-start": "auto",
      "min-width": "0px"
    }
  }, document);
  const content = createElement("div", {
    styles: {
      flex: "1 1 auto",
      "min-height": "0px",
      "min-width": "0px",
      overflow: "auto",
      padding: space.md,
      "box-sizing": "border-box"
    }
  }, document);

  function syncHeader(): void {
    const hasTitle = Boolean(title.element.textContent?.trim());
    const hasActions = actions.element.hasChildNodes();
    header.element.style.display = hasTitle || hasActions ? "flex" : "none";
    title.element.style.display = hasTitle ? "" : "none";
    actions.element.style.display = hasActions ? "flex" : "none";
  }

  header.append(title).append(actions);
  panel.append(header).append(content);

  const component = createComponent<PanelProps, HTMLElement>(panel, {
    title: options.title ?? "",
    variant: options.variant ?? "standard"
  }, (element, props) => {
    applySurface(element, { variant: props.variant, density: "flush" });
    title.update({ text: props.title });
    element.update({ attributes: { "aria-label": props.title.trim() ? props.title : null } });
    syncHeader();
  });

  const Observer = document.defaultView?.MutationObserver ?? MutationObserver;
  const observer = new Observer(syncHeader);
  observer.observe(actions.element, { childList: true });
  panel.addCleanup(() => observer.disconnect());

  Object.defineProperties(component, {
    content: { value: content },
    actions: { value: actions }
  });

  return component as PanelHandle;
}
