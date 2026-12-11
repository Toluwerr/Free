import { defaultTokens } from "../../theme/index.js";

const { color, state, typography, space, radius, size } = defaultTokens;

export const fieldStyle = `
[data-ui-field] {
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  margin: 0;
  border: 1px solid ${color.borderStrong};
  color: ${color.text};
  background: ${color.surface};
  font-family: ${typography.fontFamily};
  font-weight: ${typography.weightRegular};
  font-size: ${typography.sizeMd};
  line-height: ${typography.lineHeightNormal};
}
[data-ui-field][data-size="small"] {
  min-height: ${size.controlSm};
  padding: ${space.xs} ${space.sm};
  border-radius: ${radius.sm};
  font-size: ${typography.sizeSm};
}
[data-ui-field][data-size="medium"] {
  min-height: ${size.controlMd};
  padding: ${space.xs} ${space.md};
  border-radius: ${radius.md};
}
[data-ui-field][data-size="large"] {
  min-height: ${size.controlLg};
  padding: ${space.sm} ${space.md};
  border-radius: ${radius.lg};
  font-size: ${typography.sizeLg};
}
[data-ui-field]::placeholder {
  color: ${color.textSecondary};
  opacity: 1;
}
@media (hover: hover) {
  [data-ui-field]:not(:disabled):not([readonly]):hover {
    background: ${color.background};
  }
}
[data-ui-field][readonly] {
  background: ${color.surfaceInset};
}
[data-ui-field][aria-invalid="true"]:not(:disabled) {
  border-color: ${state.invalidBorder};
  background: ${state.invalidSurface};
}
[data-ui-field]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
[data-ui-field]:disabled {
  color: ${state.disabledText};
  background: ${state.disabledSurface};
  border-color: ${color.border};
}
`;
