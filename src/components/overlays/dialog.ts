import { createElement, registerElementStyle } from "../../core/index.js";
import type { ElementHandle, RootHandle } from "../../core/index.js";
import { captureFocus, dismissModalOverlays, isOverlayDismissalPointer, registerOverlay } from "../../interaction/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";
import { createIconButton } from "../controls/icon-button.js";

export type DialogDismissReason = "escape" | "outside" | "button";

export interface DialogProps {
  title: string;
  description: string;
  dismissOnOutside: boolean;
  onClose: ((reason: DialogDismissReason) => void) | null;
}

export interface DialogHandle extends ComponentHandle<DialogProps, HTMLDialogElement> {
  readonly content: ElementHandle<HTMLDivElement>;
  readonly actions: ElementHandle<HTMLDivElement>;
  readonly isOpen: boolean;
  open(): void;
  close(): void;
}

const { color, space, radius, typography, elevation } = defaultTokens;
let nextDialog = 0;

const dialogStyle = `
dialog[data-ui-dialog] {
  box-sizing: border-box;
  width: 420px;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: ${radius.xl};
  background: ${color.surface};
  color: ${color.text};
  box-shadow: ${elevation.high};
  font: ${typography.weightRegular} ${typography.sizeMd}/${typography.lineHeightNormal} ${typography.fontFamily};
  overflow: hidden;
}
dialog[data-ui-dialog][open] {
  display: flex;
  flex-direction: column;
}
dialog[data-ui-dialog]::backdrop {
  background: rgb(54 45 36 / 0.36);
}
[data-ui-dialog] > header {
  display: flex;
  gap: ${space.md};
  align-items: flex-start;
  padding: ${space.lg};
  flex-shrink: 0;
}
[data-ui-dialog-heading] {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
[data-ui-dialog-heading] > h2 {
  margin: 0;
  font-size: ${typography.sizeXl};
  font-weight: ${typography.weightSemibold};
  line-height: ${typography.lineHeightTight};
}
[data-ui-dialog-heading] > p {
  margin: ${space.xs} 0 0;
  color: ${color.textSecondary};
}
[data-ui-dialog-content] {
  min-height: 0;
  min-width: 0;
  flex: 1 1 auto;
  overflow: auto;
  padding: 0 ${space.lg} ${space.lg};
}
[data-ui-dialog-actions] {
  display: flex;
  flex-wrap: wrap;
  flex-shrink: 0;
  gap: ${space.sm};
  justify-content: flex-end;
  padding: 0 ${space.lg} ${space.lg};
}
[data-ui-dialog-actions]:empty {
  display: none;
}
`;

export function createDialog(
  root: RootHandle,
  options: Pick<DialogProps, "title"> & Partial<Omit<DialogProps, "title">>
): DialogHandle {
  return createModalSurface(root, options);
}

export function createModalSurface(
  root: RootHandle,
  options: Pick<DialogProps, "title"> & Partial<Omit<DialogProps, "title">>,
  edge?: "left" | "right" | "top" | "bottom"
): DialogHandle {
  if (root.disposed) throw new Error("Root has been disposed");

  const initial: DialogProps = {
    title: options.title,
    description: options.description ?? "",
    dismissOnOutside: options.dismissOnOutside ?? false,
    onClose: options.onClose ?? null
  };

  function validate(props: Readonly<DialogProps>): void {
    if (!props.title.trim() || typeof props.description !== "string" ||
      typeof props.dismissOnOutside !== "boolean") {
      throw new TypeError("Invalid dialog properties");
    }
  }

  validate(initial);
  const document = root.container.ownerDocument;
  const id = `ui-dialog-${++nextDialog}`;
  const dialog = createElement("dialog", {
    attributes: { "data-ui-dialog": true, "data-ui-drawer": edge ?? null, "aria-labelledby": `${id}-title` }
  }, document);

  if (typeof dialog.element.showModal !== "function") {
    dialog.dispose();
    throw new Error("This browser does not support modal dialogs");
  }

  const header = createElement("header", {}, document);
  const heading = createElement("div", { attributes: { "data-ui-dialog-heading": true } }, document);
  const title = createElement("h2", { attributes: { id: `${id}-title` } }, document);
  const description = createElement("p", { attributes: { id: `${id}-description` } }, document);
  const closeButton = createIconButton({
    label: edge ? "Close drawer" : "Close dialog",
    icon: "x",
    size: "small",
    onClick: () => dismiss("button")
  }, document);
  const content = createElement("div", { attributes: { "data-ui-dialog-content": true } }, document);
  const actions = createElement("div", { attributes: { "data-ui-dialog-actions": true } }, document);

  heading.append(title).append(description);
  header.append(heading).append(closeButton);
  dialog.append(header).append(content).append(actions);

  const component = createComponent<DialogProps, HTMLDialogElement>(
    dialog, initial, (handle, props) => {
      validate(props);
      title.update({ text: props.title });
      description.update({ text: props.description, attributes: { hidden: !props.description.trim() } });
      handle.update({ attributes: {
        "aria-describedby": props.description.trim() ? `${id}-description` : null
      } });
    }
  );

  registerElementStyle(dialog, dialogStyle);
  root.append(dialog);

  let releaseStack: (() => void) | undefined;
  let restore: (() => boolean) | undefined;

  function finish(restorePrevious: boolean): void {
    releaseStack?.();
    releaseStack = undefined;
    const focus = restore;
    restore = undefined;
    if (restorePrevious) focus?.();
  }

  function open(): void {
    if (dialog.disposed) throw new Error("Dialog has been disposed");
    if (dialog.element.open) return;
    if (!dialog.element.isConnected) throw new Error("Dialog must be connected");
    finish(false);
    restore = captureFocus(document);
    dialog.element.showModal();
    releaseStack = registerOverlay(document, {
      contains: () => true,
      dismiss: reason => {
        if (reason === "escape") dismiss("escape");
      }
    });
  }

  function close(): void {
    if (dialog.element.open) {
      dismissModalOverlays(dialog.element);
      dialog.element.close();
    }
    finish(true);
  }

  function dismiss(reason: DialogDismissReason): void {
    if (!dialog.element.open) return;
    close();
    component.props.onClose?.(reason);
  }

  dialog.on("cancel", event => {
    event.preventDefault();
    dismiss("escape");
  });

  dialog.on("close", () => {
    if (!dialog.element.open) finish(true);
  });

  function isBackdrop(event: MouseEvent): boolean {
    if (event.target !== dialog.element) return false;
    const bounds = dialog.element.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX >= bounds.right ||
      event.clientY < bounds.top || event.clientY >= bounds.bottom;
  }

  let backdropPress = false;
  dialog.on("pointerdown", event => {
    backdropPress = !isOverlayDismissalPointer(event) && isBackdrop(event);
  });
  dialog.on("click", event => {
    const outside = backdropPress && isBackdrop(event);
    backdropPress = false;
    if (outside && component.props.dismissOnOutside) dismiss("outside");
  });

  dialog.addCleanup(close);
  Object.defineProperties(component, {
    content: { value: content },
    actions: { value: actions },
    isOpen: { get: () => dialog.element.open },
    open: { value: open },
    close: { value: close }
  });

  return component as DialogHandle;
}
