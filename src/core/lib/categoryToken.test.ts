import { describe, expect, it } from "vitest";
import { categoryToken, normalizeCategory } from "./categoryToken";

describe("categoryToken", () => {
  it("maps known categories to their token", () => {
    expect(categoryToken("Combat").varName).toBe("--category-combat");
    expect(categoryToken("  zenith ").varName).toBe("--category-zenith");
    expect(categoryToken("exploration").name).toBe("exploration");
  });

  it("falls back to the neutral token for unknown categories", () => {
    const token = categoryToken("Brand New Category");
    expect(token.name).toBe("neutral");
    expect(token.varName).toBe("--category-neutral");
    expect(token.label).toBe("Brand New Category");
    expect(categoryToken("").label).toBe("Other");
  });

  it("normalizes labels into slugs", () => {
    expect(normalizeCategory("  Parkour  ")).toBe("parkour");
    expect(normalizeCategory("Strike / Boss")).toBe("strike-boss");
  });
});
