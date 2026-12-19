import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { server } from "../../test/msw/server";
import { PlayerPage } from "./pages/PlayerPage";
import { PlayersPage } from "./pages/PlayersPage";

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

function renderPlayersPage(route = "/players") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/players" element={<PlayersPage />} />
          <Route path="/players/:playerName" element={<PlayerPage />} />
        </Routes>
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("PlayersPage", () => {
  it("debounces the search and navigates to the selected player with the keyboard", async () => {
    const user = userEvent.setup();
    renderPlayersPage();

    expect(screen.getByRole("heading", { level: 1, name: "Players" })).toBeInTheDocument();
    expect(screen.getByText("Search for a player")).toBeInTheDocument();

    const input = screen.getByRole("combobox", { name: "Search players" });
    await user.type(input, "wuc");

    const option = await screen.findByRole("option", { name: "wucatgoty" }, { timeout: 3000 });
    expect(option).toBeInTheDocument();

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(screen.getByTestId("location")).toHaveTextContent("/players/wucatgoty");
  });

  it("navigates when a suggestion is clicked", async () => {
    const user = userEvent.setup();
    renderPlayersPage();

    const input = screen.getByRole("combobox", { name: "Search players" });
    await user.type(input, "wuc");

    const option = await screen.findByRole("option", { name: "wucatgoty" }, { timeout: 3000 });
    await user.click(option);

    expect(screen.getByTestId("location")).toHaveTextContent("/players/wucatgoty");
  });

  it("URL-encodes submitted player names with spaces", async () => {
    const user = userEvent.setup();
    renderPlayersPage();

    const input = screen.getByRole("combobox", { name: "Search players" });
    await user.type(input, "Player 1{Enter}");

    expect(screen.getByTestId("location")).toHaveTextContent("/players/Player%201");
  });

  it("round-trips q through the URL and lists matching players", async () => {
    const user = userEvent.setup();
    renderPlayersPage("/players?q=wuc");

    const input = screen.getByRole("combobox", { name: "Search players" });
    expect(input).toHaveValue("wuc");

    const link = await screen.findByRole("link", { name: "wucatgoty" }, { timeout: 3000 });
    expect(link).toHaveAttribute("href", "/players/wucatgoty");

    await user.type(input, "a");
    expect(screen.getByTestId("location")).toHaveTextContent("/players?q=wuca");
  });

  it("shows only the page empty state when no players match", async () => {
    const user = userEvent.setup();
    renderPlayersPage();

    const input = screen.getByRole("combobox", { name: "Search players" });
    await user.type(input, "zzz");

    expect(
      await screen.findByRole("heading", { name: "No players found" }, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("shows an error with retry when player search fails", async () => {
    let calls = 0;
    server.use(
      http.get("*/api/v1/players", () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            {
              errorCode: "ERR_UPSTREAM_UNAVAILABLE",
              message: "Upstream unavailable",
              details: null,
            },
            { status: 503 },
          );
        }
        return HttpResponse.json({ players: ["wucatgoty"] });
      }),
    );

    const user = userEvent.setup();
    renderPlayersPage("/players?q=wuc");

    expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(calls).toBe(1);

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("link", { name: "wucatgoty" }, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(calls).toBe(2);
  });
});
