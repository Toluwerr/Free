import type { RootHandle } from "../core/index.js";
import { defaultTokens } from "./tokens.js";

export function applyTheme(root: RootHandle): void {
  if (root.disposed) throw new Error("Root has been disposed");

  const { color, typography } = defaultTokens;
  const style = root.container.style;

  style.color = color.text;
  style.fontFamily = typography.fontFamily;
  style.fontSize = typography.sizeMd;
  style.fontWeight = typography.weightRegular;
  style.lineHeight = typography.lineHeightNormal;
}
