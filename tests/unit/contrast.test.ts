import { describe, expect, it } from "vitest";
import { defaultTokens } from "../../src/theme/tokens.js";

const { color, state } = defaultTokens;

function luminance(hex: string): number {
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
}

function contrast(first: string, second: string): number {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("fixed palette contrast", () => {
  it("preserves normal text contrast on standard and interactive surfaces", () => {
    const surfaces = [color.background, color.surface, color.surfaceInset, state.hoverSurface, state.pressedSurface];
    for (const surface of surfaces) {
      for (const foreground of [color.text, color.textSecondary, color.accentText]) {
        expect(contrast(foreground, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
    for (const background of [color.accent, state.hoverAccent, state.pressedAccent]) {
      expect(contrast(color.onAccent, background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(state.selectedText, state.selectedSurface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(state.invalidText, state.invalidSurface)).toBeGreaterThanOrEqual(4.5);
  });

  it("preserves meaningful control boundary and focus contrast", () => {
    for (const surface of [color.background, color.surface, color.surfaceInset, state.hoverSurface, state.pressedSurface]) {
      expect(contrast(color.borderStrong, surface)).toBeGreaterThanOrEqual(3);
      expect(contrast(state.focusRing, surface)).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(state.invalidBorder, state.invalidSurface)).toBeGreaterThanOrEqual(3);
  });
});
