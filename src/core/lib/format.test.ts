import { describe, expect, it } from "vitest";
import {
  clampPercent,
  formatDateTime,
  formatDecimal,
  formatNumber,
  formatPercent,
  formatRank,
  formatWeight,
} from "./format";

describe("format helpers", () => {
  it("formats numbers and ranks", () => {
    expect(formatNumber(12345)).toBe("12,345");
    expect(formatRank(3)).toBe("#3");
    expect(formatDecimal(12.345)).toBe("12.35");
    expect(formatWeight(42.5)).toBe("42.50");
    expect(formatPercent(61.234)).toBe("61.2%");
  });

  it("clamps percentages and handles invalid dates", () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(Number.NaN)).toBe(0);
    expect(formatDateTime("not-a-date")).toBe("Unknown date");
    expect(formatDateTime("2026-12-18T12:00:00Z")).toContain("2026");
  });
});
