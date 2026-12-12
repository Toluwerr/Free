import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { getFocusedElement } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon } from "../content/icon.js";

export interface PaginationProps {
  label: string;
  page: number;
  pageCount: number;
  disabled: boolean;
  onChange: ((page: number) => void) | null;
}

export type PaginationHandle = ComponentHandle<PaginationProps, HTMLElement>;

const { color, state, space, radius, typography } = defaultTokens;

const paginationStyle = `
[data-ui-pagination] > div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.xs};
}
[data-ui-pagination] button,
[data-ui-pagination] [data-ui-page-gap] {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 32px;
  padding: ${space.xs} ${space.sm};
  font: ${typography.weightMedium} ${typography.sizeSm}/${typography.lineHeightTight} ${typography.fontFamily};
  font-variant-numeric: tabular-nums;
  color: ${color.textSecondary};
}
[data-ui-pagination] button {
  appearance: none;
  border: 1px solid transparent;
  border-radius: ${radius.sm};
  background: transparent;
  cursor: pointer;
}
[data-ui-pagination] button[aria-current="page"] {
  background: ${state.selectedSurface};
  border-color: ${color.accent};
  color: ${state.selectedText};
}
@media (hover: hover) {
  [data-ui-pagination] button:not(:disabled):not([aria-current]):hover {
    background: ${state.hoverSurface};
  }
}
[data-ui-pagination] button:not(:disabled):active {
  background: ${state.pressedSurface};
}
[data-ui-pagination] button:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
[data-ui-pagination] button:disabled {
  color: ${state.disabledText};
  cursor: default;
}
[data-ui-pagination]:dir(rtl) [data-ui-page-arrow] {
  transform: rotate(180deg);
}
`;

function visiblePages(page: number, count: number): (number | string)[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "end-gap", count];
  if (page >= count - 3) return [1, "start-gap", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "start-gap", page - 1, page, page + 1, "end-gap", count];
}

export function createPagination(
  options: Pick<PaginationProps, "pageCount"> & Partial<Omit<PaginationProps, "pageCount">>,
  ownerDocument?: Document
): PaginationHandle {
  const initial: PaginationProps = {
    label: options.label ?? "Pagination",
    page: options.page ?? 1,
    pageCount: options.pageCount,
    disabled: options.disabled ?? false,
    onChange: options.onChange ?? null
  };

  function validate(props: Readonly<PaginationProps>): void {
    if (!props.label.trim() || !Number.isSafeInteger(props.pageCount) ||
      props.pageCount < 1 || !Number.isSafeInteger(props.page) ||
      props.page < 1 || props.page > props.pageCount ||
      typeof props.disabled !== "boolean") {
      throw new RangeError("Invalid pagination properties");
    }
  }

  validate(initial);
  const nav = createElement("nav", { attributes: { "data-ui-pagination": true } }, ownerDocument);
  const document = nav.element.ownerDocument;
  const controls = createElement("div", {}, document);
  nav.append(controls);

  const previousButton = createElement("button", {
    attributes: { type: "button", "aria-label": "Previous page" }
  }, document);
  const nextButton = createElement("button", {
    attributes: { type: "button", "aria-label": "Next page" }
  }, document);

  for (const [button, name] of [[previousButton, "chevron-left"], [nextButton, "chevron-right"]] as const) {
    const icon = createIcon({ name, size: "small", tone: "inherit" }, document);
    icon.update({ attributes: { "data-ui-page-arrow": true } });
    button.append(icon);
  }

  let pages: ElementHandle[] = [];
  let selectedButton: ElementHandle<HTMLButtonElement> | undefined;
  controls.append(previousButton).append(nextButton);

  const component = createComponent<PaginationProps, HTMLElement>(
    nav, initial, (handle, props, previous) => {
      validate(props);
      handle.update({ attributes: { "aria-label": props.label } });
      previousButton.update({ attributes: { disabled: props.disabled || props.page === 1 } });
      nextButton.update({ attributes: { disabled: props.disabled || props.page === props.pageCount } });

      if (previous?.page === props.page && previous.pageCount === props.pageCount &&
        previous.disabled === props.disabled) return;

      const focused = getFocusedElement(document);
      const restoreFocus = focused !== null && controls.element.contains(focused);
      const focusedArrow = focused === previousButton.element ? previousButton :
        focused === nextButton.element ? nextButton : null;

      for (const item of pages) item.dispose();
      pages = [];
      selectedButton = undefined;
      for (const page of visiblePages(props.page, props.pageCount)) {
        if (typeof page === "string") {
          const gap = createElement("span", {
            text: "…",
            attributes: { "data-ui-page-gap": true, "aria-hidden": "true" }
          }, document);
          pages.push(gap);
        } else {
          const button = createElement("button", {
            text: String(page),
            attributes: {
              type: "button",
              "aria-label": `Page ${page}`,
              "aria-current": page === props.page ? "page" : null,
              disabled: props.disabled
            }
          }, document);
          if (page === props.page) selectedButton = button;
          button.on("click", () => select(page));
          pages.push(button);
        }
      }
      for (const item of pages) controls.append(item);
      controls.append(nextButton);
      if (restoreFocus && !props.disabled) {
        const target = focusedArrow && !focusedArrow.element.disabled ? focusedArrow : selectedButton;
        target?.element.focus({ preventScroll: true });
      }
    }
  );

  function select(page: number): void {
    const props = component.props;
    if (props.disabled || page < 1 || page > props.pageCount || page === props.page) return;
    component.setProps({ page });
    component.props.onChange?.(page);
  }

  previousButton.on("click", () => select(component.props.page - 1));
  nextButton.on("click", () => select(component.props.page + 1));
  registerElementStyle(nav, paginationStyle);
  return component;
}
