import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { applySurface } from "../surfaces/surface.js";
import type { SurfaceVariant } from "../surfaces/surface.js";

export interface SidebarProps {
  label: string;
  variant: SurfaceVariant;
}

export interface SidebarHandle extends ComponentHandle<SidebarProps, HTMLDivElement> {
  readonly header: ElementHandle<HTMLDivElement>;
  readonly navigation: ElementHandle<HTMLElement>;
  readonly footer: ElementHandle<HTMLDivElement>;
}

const { space } = defaultTokens;

export function createSidebar(
  options: Partial<SidebarProps> = {},
  ownerDocument?: Document
): SidebarHandle {
  const sidebar = createElement("div", {
    styles: {
      display: "flex",
      "flex-direction": "column",
      overflow: "hidden"
    }
  }, ownerDocument);

  const document = sidebar.element.ownerDocument;
  const region = () => createElement("div", {
    styles: {
      display: "flex",
      "flex-direction": "column",
      gap: space.sm,
      padding: space.md,
      "flex-shrink": "0",
      "min-width": "0px"
    }
  }, document);

  const header = region();
  const footer = region();
  const navigation = createElement("nav", {
    styles: {
      display: "flex",
      "flex-direction": "column",
      gap: space.xs,
      padding: space.sm,
      flex: "1 1 auto",
      overflow: "auto",
      "min-width": "0px",
      "min-height": "0px",
      "box-sizing": "border-box"
    }
  }, document);

  sidebar.append(header).append(navigation).append(footer);

  function syncRegions(): void {
    for (const handle of [header, footer]) {
      handle.element.style.display = handle.element.hasChildNodes() ? "flex" : "none";
    }
  }

  const component = createComponent<SidebarProps, HTMLDivElement>(
    sidebar,
    { label: options.label ?? "Navigation", variant: options.variant ?? "standard" },
    (handle, props) => {
      applySurface(handle, { variant: props.variant, density: "flush" });
      navigation.update({ attributes: { "aria-label": props.label.trim() || "Navigation" } });
    }
  );

  const Observer = document.defaultView?.MutationObserver ?? MutationObserver;
  const observer = new Observer(syncRegions);
  observer.observe(header.element, { childList: true });
  observer.observe(footer.element, { childList: true });
  sidebar.addCleanup(() => observer.disconnect());
  syncRegions();

  Object.defineProperties(component, {
    header: { value: header },
    navigation: { value: navigation },
    footer: { value: footer }
  });

  return component as SidebarHandle;
}
