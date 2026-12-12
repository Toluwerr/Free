import { createElement, registerElementStyle } from "../../core/index.js";
import { defaultTokens } from "../../theme/index.js";
import { createComponent } from "../contract.js";
import type { ComponentHandle } from "../contract.js";

export interface MeterProps {
  label: string;
  value: number;
  min: number;
  max: number;
  low: number | null;
  high: number | null;
  optimum: number | null;
}
export type MeterHandle = ComponentHandle<MeterProps, HTMLMeterElement>;
const { color, radius } = defaultTokens;
const style = `
meter[data-ui-meter] { appearance: none; display: block; width: 100%; height: 10px; background: ${color.surfaceInset}; border: 0; border-radius: ${radius.sm}; }
meter[data-ui-meter]::-webkit-meter-bar { background: ${color.surfaceInset}; border: 0; border-radius: ${radius.sm}; }
meter[data-ui-meter]::-webkit-meter-optimum-value { background: ${color.accent}; border-radius: ${radius.sm}; }
meter[data-ui-meter]::-webkit-meter-suboptimum-value { background: ${color.textSecondary}; border-radius: ${radius.sm}; }
meter[data-ui-meter]::-webkit-meter-even-less-good-value { background: ${color.danger}; border-radius: ${radius.sm}; }
meter[data-ui-meter]:-moz-meter-optimum::-moz-meter-bar { background: ${color.accent}; border-radius: ${radius.sm}; }
meter[data-ui-meter]:-moz-meter-sub-optimum::-moz-meter-bar { background: ${color.textSecondary}; border-radius: ${radius.sm}; }
meter[data-ui-meter]:-moz-meter-sub-sub-optimum::-moz-meter-bar { background: ${color.danger}; border-radius: ${radius.sm}; }
@media (forced-colors: active) { meter[data-ui-meter] { appearance: auto; } }
`;
export function createMeter(options: Pick<MeterProps, "label"> & Partial<MeterProps>, ownerDocument?: Document): MeterHandle {
  const meter = createElement("meter", { attributes: { "data-ui-meter": true } }, ownerDocument);
  const component = createComponent<MeterProps, HTMLMeterElement>(meter, {
    label: options.label, value: options.value ?? options.min ?? 0, min: options.min ?? 0, max: options.max ?? 100,
    low: options.low ?? null, high: options.high ?? null, optimum: options.optimum ?? null
  }, (handle, props) => {
    const { label, min, max, value, low, high, optimum } = props;
    if (!label.trim() || !Number.isFinite(min) || !Number.isFinite(max) || max <= min ||
      [value, low, high, optimum].some(n => n !== null && (!Number.isFinite(n) || n < min || n > max)) ||
      (low !== null && high !== null && low > high)) throw new RangeError("Invalid meter range");
    handle.update({ attributes: { "aria-label": label, min, max, value, low, high, optimum } });
  });
  registerElementStyle(meter, style);
  return component;
}
