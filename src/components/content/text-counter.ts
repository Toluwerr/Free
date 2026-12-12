import { createElement } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface TextCounterProps { text: string; mode: "characters" | "words"; max: number | null; }
export type TextCounterHandle = ComponentHandle<TextCounterProps, HTMLOutputElement> & { readonly count: number; readonly exceeded: boolean };

export function createTextCounter(options: Partial<TextCounterProps> = {}, ownerDocument?: Document): TextCounterHandle {
  const { color, typography } = defaultTokens;
  const output = createElement("output", { attributes: { "aria-live": "off" }, styles: { font: `${typography.sizeXs}/${typography.lineHeightNormal} ${typography.fontFamily}`, "font-variant-numeric": "tabular-nums" } }, ownerDocument);
  let count = 0;
  let exceeded = false;
  const component = createComponent<TextCounterProps, HTMLOutputElement>(output, { text: options.text ?? "", mode: options.mode ?? "characters", max: options.max ?? null }, (handle, props) => {
    if (!["characters", "words"].includes(props.mode) || (props.max !== null && (!Number.isSafeInteger(props.max) || props.max < 0))) throw new RangeError("Invalid text counter properties");
    count = props.mode === "characters" ? Array.from(props.text).length : (props.text.trim() ? props.text.trim().split(/\s+/u).length : 0);
    exceeded = props.max !== null && count > props.max;
    handle.update({ text: props.max === null ? `${count} ${props.mode}` : `${count} / ${props.max} ${props.mode}`, styles: { color: exceeded ? color.danger : color.textSecondary } });
  }) as TextCounterHandle;
  Object.defineProperties(component, { count: { get: () => count }, exceeded: { get: () => exceeded } });
  return component;
}
