import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("links to leaderboards and players", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Veda" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /leaderboards/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /players/i }).length).toBeGreaterThan(0);
  });
});
