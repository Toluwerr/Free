import { defaultTokens } from "../../theme/index.js";
import { createRadioControl } from "../controls/radio-group.js";
import type { RadioOption, RadioGroupOptions, RadioGroupProps, RadioGroupHandle } from "../controls/radio-group.js";

export type SegmentOption = RadioOption;
export type SegmentedControlProps = RadioGroupProps;
export type SegmentedControlOptions = RadioGroupOptions;
export type SegmentedControlHandle = RadioGroupHandle;

const { color, state, space, radius, typography } = defaultTokens;

const segmentedStyle = `
fieldset[data-ui-segmented] {
  box-sizing: border-box;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: stretch;
  width: fit-content;
  max-width: 100%;
  min-width: 0;
  gap: 3px;
  padding: 3px;
  margin: 0;
  border: 0;
  border-radius: ${radius.md};
  background: ${color.surfaceInset};
}
fieldset[data-ui-segmented][data-orientation="vertical"] {
  flex-direction: column;
  flex-wrap: nowrap;
}
fieldset[data-ui-segmented] > label {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  cursor: pointer;
}
input[data-ui-segment] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  margin: 0;
  cursor: inherit;
}
input[data-ui-segment] + span {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 30px;
  padding: ${space.xs} ${space.md};
  border: 1px solid transparent;
  border-radius: ${radius.sm};
  color: ${color.textSecondary};
  font: ${typography.weightMedium} ${typography.sizeSm}/${typography.lineHeightTight} ${typography.fontFamily};
  overflow-wrap: anywhere;
}
input[data-ui-segment]:checked + span {
  background: ${color.surface};
  color: ${color.accentText};
  border-color: ${color.borderStrong};
}
@media (hover: hover) {
  input[data-ui-segment]:not(:disabled):not(:checked):hover + span {
    background: ${state.hoverSurface};
  }
}
input[data-ui-segment]:not(:disabled):active + span {
  background: ${state.pressedSurface};
}
input[data-ui-segment]:focus-visible + span {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: -2px;
}
fieldset[data-ui-segmented] > label:has(input:disabled) {
  cursor: default;
}
input[data-ui-segment]:disabled + span {
  color: ${state.disabledText};
}
input[data-ui-segment]:disabled:checked + span {
  background: ${state.disabledSurface};
}
@media (forced-colors: active) {
  input[data-ui-segment]:checked + span {
    border-color: Highlight;
  }
  input[data-ui-segment]:focus-visible + span {
    outline-color: Highlight;
  }
}
`;

export function createSegmentedControl(
  items: readonly SegmentOption[],
  options: SegmentedControlOptions,
  ownerDocument?: Document
): SegmentedControlHandle {
  return createRadioControl(items, {
    ...options,
    orientation: options.orientation ?? "horizontal",
    value: options.value === undefined ? items.find(item => !item.disabled)?.value ?? null : options.value
  }, segmentedStyle, true, ownerDocument);
}
