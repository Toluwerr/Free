import { describe, expect, it } from "vitest";
import { addDays, dayKey, parseDay, shiftMonth } from "../../src/components/content/calendar-date.js";

describe("civil calendar dates", () => {
  it("validates real Gregorian days and handles leap years", () => {
    expect(dayKey(addDays(parseDay("2028-02-28"), 1))).toBe("2028-02-29");
    expect(() => parseDay("2027-02-29")).toThrow();
    expect(() => parseDay("2028-02-30")).toThrow();
    expect(() => parseDay("2028-2-1")).toThrow();
    expect(dayKey(shiftMonth(parseDay("2028-01-31"), 1))).toBe("2028-02-29");
    expect(dayKey(shiftMonth(parseDay("2028-02-29"), 12))).toBe("2029-02-28");
  });
});
