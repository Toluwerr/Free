import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { getFocusedElement } from "../../interaction/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface AccordionItem {
  id: string;
  title: string;
}

export interface AccordionProps {
  multiple: boolean;
  expanded: readonly string[];
  onChange: ((expanded: readonly string[]) => void) | null;
}

export interface AccordionHandle extends ComponentHandle<AccordionProps, HTMLDivElement> {
  getContent(id: string): ElementHandle<HTMLDivElement>;
}

const { color, space, radius, typography } = defaultTokens;
let nextId = 0;

export function createAccordion(
  items: readonly AccordionItem[],
  options: Partial<AccordionProps> = {},
  ownerDocument?: Document
): AccordionHandle {
  const ids = new Set<string>();
  for (const item of items) {
    if (!item.id.trim() || !item.title.trim() || ids.has(item.id)) {
      throw new TypeError("Accordion items require unique IDs and nonempty titles");
    }
    ids.add(item.id);
  }

  function validate(props: Readonly<AccordionProps>): void {
    if ((!props.multiple && props.expanded.length > 1) ||
      new Set(props.expanded).size !== props.expanded.length ||
      props.expanded.some(id => !ids.has(id))) {
      throw new RangeError("Invalid expanded accordion items");
    }
  }

  const initial: AccordionProps = {
    multiple: options.multiple ?? false,
    expanded: Object.freeze([...(options.expanded ?? [])]),
    onChange: options.onChange ?? null
  };
  validate(initial);

  const accordion = createElement("div", {
    styles: { display: "flex", "flex-direction": "column", gap: space.xs, "min-width": "0px" }
  }, ownerDocument);
  const document = accordion.element.ownerDocument;

  const sections = items.map(item => {
    const id = `ui-accordion-${++nextId}`;
    const section = createElement("div", {
      styles: {
        background: color.surface,
        "border-radius": radius.md,
        "min-width": "0px"
      }
    }, document);
    const header = createElement("div", {
      attributes: { role: "heading", "aria-level": 3 }
    }, document);
    const button = createElement("button", {
      text: item.title,
      attributes: {
        type: "button",
        id: `${id}-heading`,
        "aria-controls": `${id}-content`
      },
      styles: {
        display: "flex",
        "align-items": "center",
        "justify-content": "space-between",
        gap: space.md,
        width: "100%",
        "min-height": defaultTokens.size.controlLg,
        "box-sizing": "border-box",
        padding: `${space.sm} ${space.md}`,
        background: "transparent",
        border: "none",
        "border-radius": radius.md,
        color: color.text,
        "font-family": "inherit",
        "font-size": typography.sizeMd,
        "font-weight": typography.weightMedium,
        "line-height": typography.lineHeightNormal,
        "text-align": "start",
        "overflow-wrap": "anywhere",
        cursor: "pointer"
      }
    }, document);
    const indicator = createElement("span", {
      attributes: { "aria-hidden": "true" },
      styles: {
        width: "7px",
        height: "7px",
        "flex-shrink": "0",
        "border-right": `1.5px solid ${color.textSecondary}`,
        "border-bottom": `1.5px solid ${color.textSecondary}`,
        "margin-inline-end": space.xs
      }
    }, document);
    const content = createElement("div", {
      attributes: { id: `${id}-content` },
      styles: { padding: `0 ${space.md} ${space.md}`, "min-width": "0px" }
    }, document);

    button.append(indicator);
    header.append(button);
    section.append(header).append(content);
    accordion.append(section);
    return { id: item.id, button, indicator, content };
  });

  const component = createComponent<AccordionProps, HTMLDivElement>(
    accordion,
    initial,
    (_, props) => {
      validate(props);
      for (const section of sections) {
        const expanded = props.expanded.includes(section.id);
        const focused = getFocusedElement(document);
        if (!expanded && focused && section.content.element.contains(focused)) {
          section.button.element.focus({ preventScroll: true });
        }
        section.button.update({ attributes: { "aria-expanded": String(expanded) } });
        section.content.element.hidden = !expanded;
        section.content.update({ styles: { display: expanded ? "block" : "none" } });
        section.indicator.update({ styles: { transform: expanded ? "rotate(225deg)" : "rotate(45deg)" } });
      }
    }
  );

  for (const [index, section] of sections.entries()) {
    section.button.on("click", () => {
      const { expanded, multiple, onChange } = component.props;
      const next = Object.freeze(expanded.includes(section.id)
        ? expanded.filter(id => id !== section.id)
        : multiple ? [...expanded, section.id] : [section.id]);
      component.setProps({ expanded: next });
      onChange?.(next);
    });

    section.button.on("keydown", event => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      let target: number;
      if (event.key === "ArrowDown") target = (index + 1) % sections.length;
      else if (event.key === "ArrowUp") target = (index - 1 + sections.length) % sections.length;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = sections.length - 1;
      else return;
      event.preventDefault();
      sections[target]?.button.element.focus();
    });
  }

  Object.defineProperty(component, "getContent", {
    value(id: string) {
      if (accordion.disposed) throw new Error("Accordion has been disposed");
      const section = sections.find(section => section.id === id);
      if (!section) throw new RangeError("Unknown accordion item");
      return section.content;
    }
  });

  return component as AccordionHandle;
}
