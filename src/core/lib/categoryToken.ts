export type CategoryTokenName =
  | "arena"
  | "boss"
  | "challenge"
  | "combat"
  | "exploration"
  | "guild"
  | "misc"
  | "parkour"
  | "puzzle"
  | "shop"
  | "strike"
  | "zenith"
  | "neutral";

const CATEGORY_TOKENS: Record<string, CategoryTokenName> = {
  arena: "arena",
  boss: "boss",
  challenge: "challenge",
  combat: "combat",
  exploration: "exploration",
  guild: "guild",
  misc: "misc",
  parkour: "parkour",
  puzzle: "puzzle",
  shop: "shop",
  strike: "strike",
  zenith: "zenith",
};

export interface CategoryToken {
  /** Token name without the `--category-` prefix. */
  name: CategoryTokenName;
  /** CSS custom property holding the resolved category hue. */
  varName: string;
  /** Original category label, or a neutral fallback. */
  label: string;
}

export function normalizeCategory(category: string): string {
  return category
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Typed category -> token map with a neutral fallback. Components must never
 * invent an inline color for an unknown category.
 */
export function categoryToken(category: string | null | undefined): CategoryToken {
  const label = category?.trim() ? category.trim() : "Other";
  const slug = normalizeCategory(label);
  const name = CATEGORY_TOKENS[slug] ?? "neutral";
  return {
    name,
    varName: `--category-${name}`,
    label,
  };
}
