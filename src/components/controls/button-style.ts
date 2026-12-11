import { defaultTokens } from "../../theme/index.js";

const { color, state, typography, size, radius, space } = defaultTokens;

export const buttonStyle = `
button[data-ui-button] {
  appearance: none;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space.sm};
  min-width: 0;
  border: 0;
  margin: 0;
  font-family: ${typography.fontFamily};
  font-weight: ${typography.weightMedium};
  font-size: ${typography.sizeMd};
  line-height: ${typography.lineHeightTight};
  color: ${color.text};
  background: ${color.surfaceInset};
  cursor: pointer;
}
button[data-ui-button][data-size="small"] {
  min-height: ${size.controlSm};
  padding: ${space.xs} ${space.sm};
  border-radius: ${radius.sm};
  font-size: ${typography.sizeSm};
}
button[data-ui-button][data-size="medium"] {
  min-height: ${size.controlMd};
  padding: ${space.sm} ${space.md};
  border-radius: ${radius.md};
}
button[data-ui-button][data-size="large"] {
  min-height: ${size.controlLg};
  padding: ${space.sm} ${space.lg};
  border-radius: ${radius.lg};
  font-size: ${typography.sizeLg};
}
button[data-ui-button][data-ui-icon-button] {
  padding: 0;
  flex-shrink: 0;
}
button[data-ui-button][data-ui-icon-button][data-size="small"] {
  width: ${size.controlSm};
  height: ${size.controlSm};
}
button[data-ui-button][data-ui-icon-button][data-size="medium"] {
  width: ${size.controlMd};
  height: ${size.controlMd};
}
button[data-ui-button][data-ui-icon-button][data-size="large"] {
  width: ${size.controlLg};
  height: ${size.controlLg};
}
button[data-ui-button][data-variant="primary"] {
  background: ${color.accent};
  color: ${color.onAccent};
}
button[data-ui-button][data-variant="ghost"] {
  background: transparent;
}
button[data-ui-button][data-variant="danger"] {
  background: ${state.invalidSurface};
  color: ${color.danger};
}
@media (hover: hover) {
  button[data-ui-button]:not(:disabled):hover {
    background: ${state.hoverSurface};
  }
  button[data-ui-button][data-variant="secondary"]:not(:disabled):hover {
    background: ${state.pressedSurface};
  }
  button[data-ui-button][data-variant="primary"]:not(:disabled):hover {
    background: ${state.hoverAccent};
  }
  button[data-ui-button][data-variant="danger"]:not(:disabled):hover {
    background: ${state.invalidSurface};
    filter: brightness(0.96);
  }
}
button[data-ui-button]:not(:disabled):active {
  background: ${state.pressedSurface};
}
button[data-ui-button][data-variant="secondary"]:not(:disabled):active {
  background: ${state.pressedSurface};
  filter: brightness(0.96);
}
button[data-ui-button][data-variant="primary"]:not(:disabled):active {
  background: ${state.pressedAccent};
}
button[data-ui-button][data-variant="danger"]:not(:disabled):active {
  background: ${state.invalidSurface};
  filter: brightness(0.91);
}
button[data-ui-button]:focus-visible {
  outline: ${state.focusWidth} solid ${state.focusRing};
  outline-offset: ${state.focusOffset};
}
button[data-ui-button]:disabled {
  background: ${state.disabledSurface};
  color: ${state.disabledText};
  cursor: default;
}
`;
