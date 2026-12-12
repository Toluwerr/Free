import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ToolbarProps {
  label: string;
  orientation: "horizontal" | "vertical";
}

export interface ToolbarHandle extends ComponentHandle<ToolbarProps, HTMLDivElement> {
  readonly leading: ElementHandle<HTMLDivElement>;
  readonly trailing: ElementHandle<HTMLDivElement>;
}

const { space } = defaultTokens;
const selector = "button, a[href]";
const keyboardScope = '[role="toolbar"], [role="tablist"], [role="tabpanel"], [role="tree"], [role="menu"], [role="radiogroup"], [role="dialog"], dialog, nav';

export function createToolbar(
  options: Partial<ToolbarProps> = {},
  ownerDocument?: Document
): ToolbarHandle {
  const toolbar = createElement("div", {
    attributes: { role: "toolbar" },
    styles: { display: "flex", gap: space.md, "min-width": "0px" }
  }, ownerDocument);
  const document = toolbar.element.ownerDocument;
  const group = () => createElement("div", {
    styles: { display: "flex", gap: space.xs, "align-items": "center", "min-width": "0px" }
  }, document);
  const leading = group();
  const trailing = group();
  toolbar.append(leading).append(trailing);

  const saved = new Map<HTMLElement, string | null>();
  let current: HTMLElement | undefined;

  function restore(element: HTMLElement, value: string | null): void {
    if (value === null) element.removeAttribute("tabindex");
    else element.setAttribute("tabindex", value);
  }

  function refresh(): HTMLElement[] {
    const candidates = Array.from(toolbar.element.querySelectorAll<HTMLElement>(selector))
      .filter(element => element.closest(keyboardScope) === toolbar.element);

    for (const [element, value] of saved) {
      if (!candidates.includes(element)) {
        restore(element, value);
        saved.delete(element);
      }
    }

    for (const element of candidates) {
      if (!saved.has(element)) saved.set(element, element.getAttribute("tabindex"));
    }

    const enabled = candidates.filter(element =>
      !element.matches(":disabled") &&
      !element.closest('[hidden], [inert], [aria-disabled="true"]') &&
      (!element.isConnected || element.getClientRects().length > 0)
    );

    if (!current || !enabled.includes(current)) current = enabled[0];

    for (const element of candidates) {
      element.tabIndex = element === current ? 0 : -1;
    }

    return enabled;
  }

  const component = createComponent<ToolbarProps, HTMLDivElement>(toolbar, {
    label: options.label ?? "Actions",
    orientation: options.orientation ?? "horizontal"
  }, (handle, props) => {
    if (props.orientation !== "horizontal" && props.orientation !== "vertical") {
      throw new TypeError("Invalid toolbar orientation");
    }

    const vertical = props.orientation === "vertical";
    handle.update({
      attributes: {
        "aria-label": props.label.trim() || "Actions",
        "aria-orientation": props.orientation
      },
      styles: {
        "flex-direction": vertical ? "column" : "row",
        "align-items": vertical ? "stretch" : "center",
        "flex-wrap": vertical ? "nowrap" : "wrap"
      }
    });

    for (const region of [leading, trailing]) {
      region.update({
        styles: {
          "flex-direction": vertical ? "column" : "row",
          "align-items": vertical ? "stretch" : "center",
          "flex-wrap": vertical ? "nowrap" : "wrap"
        }
      });
    }

    trailing.update({ styles: {
      "margin-inline-start": vertical ? "0" : "auto",
      "margin-block-start": vertical ? "auto" : "0"
    } });
  });

  toolbar.on("focusin", event => {
    const enabled = refresh();
    const target = event.composedPath()[0];
    const focused = enabled.find(element => element === target);
    if (!focused) return;
    current = focused;
    refresh();
  });

  toolbar.on("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const enabled = refresh();
    const index = enabled.findIndex(element => element === event.composedPath()[0]);
    if (index < 0) return;

    const vertical = component.props.orientation === "vertical";
    const rtl = document.defaultView?.getComputedStyle(toolbar.element).direction === "rtl";
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";

    let target: HTMLElement | undefined;
    if (event.key === next) target = enabled[(index + 1) % enabled.length];
    else if (event.key === previous) target = enabled[(index - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") target = enabled[0];
    else if (event.key === "End") target = enabled.at(-1);
    if (!target) return;

    event.preventDefault();
    current = target;
    refresh();
    target.focus();
  });

  const Observer = document.defaultView?.MutationObserver ?? MutationObserver;
  const observer = new Observer(refresh);
  observer.observe(toolbar.element, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["disabled", "hidden", "inert", "aria-disabled", "href", "style", "class", "role"]
  });

  toolbar.addCleanup(() => {
    observer.disconnect();
    for (const [element, value] of saved) restore(element, value);
    saved.clear();
  });

  Object.defineProperties(component, {
    leading: { value: leading },
    trailing: { value: trailing }
  });

  return component as ToolbarHandle;
}
