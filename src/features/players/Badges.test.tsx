import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Badges } from "./components/Badges";
import type { PlayerEntry } from "./api/types";

function makeEntry(overrides: Partial<PlayerEntry> & { objective: string }): PlayerEntry {
  return {
    displayName: overrides.objective,
    category: "Misc",
    score: 100,
    rank: 1,
    total: 100,
    weighted: false,
    ...overrides,
  };
}

describe("Badges", () => {
  it("includes rank 1-10 entries, excludes rank 11 and links to objectives", () => {
    const entries: PlayerEntry[] = [
      makeEntry({ objective: "Zenith", displayName: "Zenith", rank: 1 }),
      makeEntry({ objective: "Tenth", displayName: "Tenth Board", rank: 10 }),
      makeEntry({ objective: "Second", displayName: "Second Board", rank: 2 }),
      makeEntry({ objective: "Secret", displayName: "Secret Board", rank: 11 }),
    ];

    render(
      <MemoryRouter>
        <Badges entries={entries} />
      </MemoryRouter>,
    );

    const first = screen.getByRole("link", { name: "#1 on Zenith" });
    expect(first).toHaveAttribute("href", "/leaderboards?objective=Zenith");
    expect(screen.getByRole("link", { name: "#10 on Tenth Board" })).toHaveAttribute(
      "href",
      "/leaderboards?objective=Tenth",
    );
    expect(screen.getByRole("link", { name: "#2 on Second Board" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /#11/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Secret Board")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("sorts badges by rank ascending and shows a muted fallback when empty", () => {
    const entries: PlayerEntry[] = [
      makeEntry({ objective: "Five", displayName: "Five", rank: 5 }),
      makeEntry({ objective: "One", displayName: "One", rank: 1 }),
    ];

    const { unmount } = render(
      <MemoryRouter>
        <Badges entries={entries} />
      </MemoryRouter>,
    );

    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAccessibleName("#1 on One");
    expect(links[1]).toHaveAccessibleName("#5 on Five");
    unmount();

    render(
      <MemoryRouter>
        <Badges entries={[makeEntry({ objective: "Low", rank: 11 })]} />
      </MemoryRouter>,
    );
    expect(screen.getByText("No top-10 placements yet")).toBeInTheDocument();
  });
});
