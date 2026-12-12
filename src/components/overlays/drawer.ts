import { registerElementStyle } from "../../core/index.js";
import type { RootHandle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createModalSurface } from "./dialog.js";
import type { DialogProps, DialogHandle } from "./dialog.js";

export type DrawerEdge = "left" | "right" | "top" | "bottom";
export type DrawerProps = DialogProps;
export type DrawerHandle = DialogHandle;

export interface DrawerOptions extends Partial<Omit<DrawerProps, "title">> {
  title: string;
  edge?: DrawerEdge;
}

const { radius } = defaultTokens;

const drawerStyle = `
dialog[data-ui-dialog][data-ui-drawer] {
  position: fixed;
  margin: 0;
  max-width: 100vw;
  max-height: 100dvh;
}
dialog[data-ui-dialog][data-ui-drawer="left"],
dialog[data-ui-dialog][data-ui-drawer="right"] {
  width: min(400px, 100vw);
  height: 100dvh;
  top: 0;
  bottom: 0;
}
dialog[data-ui-dialog][data-ui-drawer="left"] {
  left: 0;
  right: auto;
  border-radius: 0 ${radius.xl} ${radius.xl} 0;
}
dialog[data-ui-dialog][data-ui-drawer="right"] {
  left: auto;
  right: 0;
  border-radius: ${radius.xl} 0 0 ${radius.xl};
}
dialog[data-ui-dialog][data-ui-drawer="top"],
dialog[data-ui-dialog][data-ui-drawer="bottom"] {
  width: 100vw;
  max-height: 85dvh;
  left: 0;
  right: 0;
}
dialog[data-ui-dialog][data-ui-drawer="top"] {
  top: 0;
  bottom: auto;
  border-radius: 0 0 ${radius.xl} ${radius.xl};
}
dialog[data-ui-dialog][data-ui-drawer="bottom"] {
  top: auto;
  bottom: 0;
  border-radius: ${radius.xl} ${radius.xl} 0 0;
}
`;

export function createDrawer(root: RootHandle, options: DrawerOptions): DrawerHandle {
  const edge = options.edge ?? "right";
  if (!["left", "right", "top", "bottom"].includes(edge)) {
    throw new TypeError("Invalid drawer edge");
  }
  const drawer = createModalSurface(root, {
    title: options.title,
    description: options.description ?? "",
    dismissOnOutside: options.dismissOnOutside ?? true,
    onClose: options.onClose ?? null
  }, edge);
  registerElementStyle(drawer, drawerStyle);
  return drawer;
}
