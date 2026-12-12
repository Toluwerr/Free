import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIcon } from "../content/icon.js";

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export interface BreadcrumbProps {
  label: string;
  items: readonly BreadcrumbItem[];
}

export type BreadcrumbHandle = ComponentHandle<BreadcrumbProps, HTMLElement>;

const { color, state, typography, space, radius } = defaultTokens;

const breadcrumbStyle = `
[data-ui-breadcrumb] > ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.xs} ${space.sm};
  margin: 0;
  padding: 0;
  list-style: none;
  color: ${color.textSecondary};
  font: ${typography.weightRegular} ${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily};
}
[data-ui-breadcrumb] > ol > li {
  display: inline-flex;
  align-items: center;
  gap: ${space.sm};
  min-width: 0;
}
[data-ui-breadcrumb] a,
[data-ui-breadcrumb] [data-ui-crumb-label] {
  overflow-wrap: anywhere;
  min-width: 0;
}
[data-ui-breadcrumb] a {
  color: inherit;
  text-decoration: none;
  border-radius: ${radius.sm};
}
@media (hover: hover) {
  [data-ui-breadcrumb] a:hover {
    color: ${color.accentText};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}
[data-ui-breadcrumb] a:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
[data-ui-breadcrumb] [aria-current="page"] {
  color: ${color.text};
  font-weight: ${typography.weightMedium};
}
[data-ui-breadcrumb]:dir(rtl) [data-ui-crumb-separator] {
  transform: rotate(180deg);
}
`;

export function createBreadcrumb(
  items: readonly BreadcrumbItem[],
  options: Partial<Omit<BreadcrumbProps, "items">> = {},
  ownerDocument?: Document
): BreadcrumbHandle {
  const nav = createElement("nav", {
    attributes: { "data-ui-breadcrumb": true }
  }, ownerDocument);
  const document = nav.element.ownerDocument;
  const list = createElement("ol", { attributes: { role: "list" } }, document);
  nav.append(list);
  let rows: ElementHandle<HTMLLIElement>[] = [];

  const component = createComponent<BreadcrumbProps, HTMLElement>(
    nav, { items, label: options.label ?? "Breadcrumb" }, (handle, props, previous) => {
      if (!props.label.trim() || props.items.some(item =>
        !item.label.trim() || (item.href !== undefined && !item.href.trim()))) {
        throw new TypeError("Invalid breadcrumb properties");
      }

      handle.update({ attributes: { "aria-label": props.label } });
      if (previous?.items === props.items) return;

      const next = props.items.map((item, index) => {
        const row = createElement("li", {}, document);
        if (index > 0) {
          const separator = createIcon({ name: "chevron-right", size: "small", tone: "secondary" }, document);
          separator.update({ attributes: { "data-ui-crumb-separator": true } });
          row.append(separator);
        }
        const current = index === props.items.length - 1;
        const text = current || item.href === undefined
          ? createElement("span", {
            text: item.label,
            attributes: { "data-ui-crumb-label": true, "aria-current": current ? "page" : null }
          }, document)
          : createElement("a", { text: item.label, attributes: { href: item.href } }, document);
        row.append(text);
        return row;
      });
      for (const row of rows) row.dispose();
      for (const row of next) list.append(row);
      rows = next;
    }
  );

  registerElementStyle(nav, breadcrumbStyle);
  return component;
}
