import { describe, expect, it } from "vitest";
import { visibleRows } from "../../src/components/content/virtual-range.js";

describe("virtual row ranges", () => {
  it("bounds the rendered interval at both ends", () => {
    expect(visibleRows(1000, 20, 0, 100, 0, 2)).toEqual({ start: 0, end: 7 });
    expect(visibleRows(1000, 20, 0, 100, 10000, 2)).toEqual({ start: 498, end: 507 });
    expect(visibleRows(1000, 20, 0, 100, 20000, 2)).toEqual({ start: 993, end: 1000 });
    expect(visibleRows(0, 20, 0, 100, 0, 2)).toEqual({ start: 0, end: 0 });
  });
});
