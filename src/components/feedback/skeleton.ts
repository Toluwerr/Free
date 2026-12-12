import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export type SkeletonShape = "text" | "rectangle" | "circle";

export interface SkeletonProps {
  shape: SkeletonShape;
  animated: boolean;
}

export type SkeletonHandle = ComponentHandle<SkeletonProps, HTMLDivElement>;

const { color, radius } = defaultTokens;

const skeletonStyle = `
[data-ui-skeleton] {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 12px;
  border-radius: ${radius.sm};
  background: ${color.surfaceInset};
  pointer-events: none;
}
[data-ui-skeleton][data-shape="rectangle"] {
  height: 72px;
  border-radius: ${radius.md};
}
[data-ui-skeleton][data-shape="circle"] {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: ${radius.full};
}
@media (prefers-reduced-motion: no-preference) {
  [data-ui-skeleton][data-animated] {
    animation: ui-skeleton-pulse 1.6s ease-in-out infinite;
  }
}
@keyframes ui-skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
@media (forced-colors: active) {
  [data-ui-skeleton] {
    background: Canvas;
    border: 1px solid GrayText;
    animation: none;
  }
}
`;

export function createSkeleton(
  options: Partial<SkeletonProps> = {},
  ownerDocument?: Document
): SkeletonHandle {
  const skeleton = createElement("div", {
    attributes: { "data-ui-skeleton": true, "aria-hidden": "true" }
  }, ownerDocument);

  const component = createComponent<SkeletonProps, HTMLDivElement>(
    skeleton, {
      shape: options.shape ?? "text",
      animated: options.animated ?? true
    }, (handle, props) => {
      if (!["text", "rectangle", "circle"].includes(props.shape) ||
        typeof props.animated !== "boolean") {
        throw new TypeError("Invalid skeleton properties");
      }
      handle.update({ attributes: {
        "data-shape": props.shape,
        "data-animated": props.animated
      } });
    }
  );

  registerElementStyle(skeleton, skeletonStyle);
  return component;
}
