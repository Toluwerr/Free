import { createElement } from "../../core/index.js";
import type { ElementHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface ListProps {
  markers: boolean;
  density: "compact" | "regular";
}

export interface ListOptions extends Partial<ListProps> {
  ordered?: boolean;
}

export interface ListHandle extends ComponentHandle<ListProps, HTMLUListElement | HTMLOListElement> {
  addItem(content?: string | ElementHandle): ElementHandle<HTMLLIElement>;
}

const { space } = defaultTokens;

export function createList(
  options: ListOptions = {},
  ownerDocument?: Document
): ListHandle {
  const ordered = options.ordered ?? false;
  const list = createElement(ordered ? "ol" : "ul", {
    attributes: { role: "list" },
    styles: {
      display: "flex",
      "flex-direction": "column",
      margin: "0",
      padding: "0",
      "min-width": "0px",
      "box-sizing": "border-box"
    }
  }, ownerDocument);
  const component = createComponent<ListProps, HTMLUListElement | HTMLOListElement>(
    list,
    {
      markers: options.markers ?? false,
      density: options.density ?? "regular"
    },
    (handle, props) => {
      if (props.density !== "compact" && props.density !== "regular") {
        throw new TypeError("Invalid list density");
      }

      handle.update({
        styles: {
          gap: props.density === "compact" ? space.xs : space.sm,
          "list-style-type": props.markers ? ordered ? "decimal" : "disc" : "none",
          "padding-inline-start": props.markers ? space.xl : space.none
        }
      });
    }
  );

  Object.defineProperty(component, "addItem", {
    value(content?: string | ElementHandle): ElementHandle<HTMLLIElement> {
      if (list.disposed) throw new Error("List has been disposed");
      const item = createElement("li", {
        styles: { "min-width": "0px", "overflow-wrap": "anywhere" }
      }, list.element.ownerDocument);
      list.append(item);
      try {
        if (typeof content === "string") item.update({ text: content });
        else if (content) item.append(content);
      } catch (error) {
        item.dispose();
        throw error;
      }
      return item;
    }
  });

  return component as ListHandle;
}
