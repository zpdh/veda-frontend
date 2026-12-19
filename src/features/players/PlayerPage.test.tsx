import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, delay, http } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { server } from "../../test/msw/server";
import type { PlayerProfile } from "./api/types";
import { PlayerPage } from "./pages/PlayerPage";

const profileFixture: PlayerProfile = {
  player: "wucatgoty",
  weight: 4321.5,
  weightRank: 1,
  totalEntries: 2,
  entries: [
    {
      objective: "Zenith",
      displayName: "Zenith",
      category: "Zenith",
      score: 1000,
      rank: 1,
      total: 500,
      weighted: true,
    },
    {
      objective: "Aurora",
      displayName: "Aurora",
      category: "Exploration",
      score: 900,
      rank: 12,
      total: 400,
      weighted: true,
    },
  ],
};

function renderPlayerPage(route = "/players/wucatgoty") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/players/:playerName" element={<PlayerPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("PlayerPage", () => {
  it("renders the player profile, badge, achievements and sorted rankings", async () => {
    renderPlayerPage();

    expect(
      await screen.findByRole("heading", { level: 1, name: "wucatgoty" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Player")).toBeInTheDocument();
    expect(screen.getByText("Global #1")).toBeInTheDocument();

    const stats = screen.getByText("Veda weight").closest("dl");
    expect(stats).not.toBeNull();
    expect(within(stats as HTMLElement).getByText("4,321.50")).toBeInTheDocument();
    expect(within(stats as HTMLElement).getByText("#1")).toBeInTheDocument();
    expect(within(stats as HTMLElement).getByText("2")).toBeInTheDocument();

    const badgeLink = screen.getByRole("link", { name: "#1 on Zenith" });
    expect(badgeLink).toHaveAttribute("href", "/leaderboards?objective=Zenith");

    expect((await screen.findAllByText(/924/)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/1,378/).length).toBeGreaterThan(0);
    expect(screen.getByText("67.1%")).toBeInTheDocument();
    const progressbar = screen.getByRole("progressbar", {
      name: /achievement completion for wucatgoty/i,
    });
    expect(progressbar).toHaveAttribute("aria-valuemin", "0");
    expect(progressbar).toHaveAttribute("aria-valuemax", "100");
    expect(progressbar).toHaveAttribute("aria-valuenow", "67");

    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent("#1");
    expect(rows[1]).toHaveTextContent("Zenith");
    expect(rows[2]).toHaveTextContent("#12");
    expect(rows[2]).toHaveTextContent("Aurora");

    expect(screen.queryByText(/playtime/i)).toBeNull();
  });

  it("sorts ranking entries by rank ascending", async () => {
    server.use(
      http.get("*/api/v1/players/:player", () =>
        HttpResponse.json({
          ...profileFixture,
          entries: [
            {
              objective: "Aurora",
              displayName: "Aurora",
              category: "Exploration",
              score: 900,
              rank: 12,
              total: 400,
              weighted: true,
            },
            {
              objective: "Hexfall",
              displayName: "Hexfall",
              category: "Puzzle",
              score: 850,
              rank: 3,
              total: 300,
              weighted: false,
            },
            {
              objective: "Zenith",
              displayName: "Zenith",
              category: "Zenith",
              score: 1000,
              rank: 1,
              total: 500,
              weighted: true,
            },
          ],
        }),
      ),
    );

    renderPlayerPage();
    await screen.findByRole("heading", { level: 1, name: "wucatgoty" });

    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows[1]).toHaveTextContent("Zenith");
    expect(rows[2]).toHaveTextContent("Hexfall");
    expect(rows[3]).toHaveTextContent("Aurora");
  });

  it("shows a loading skeleton while the profile is pending", async () => {
    server.use(
      http.get("*/api/v1/players/:player", async () => {
        await delay(200);
        return HttpResponse.json(profileFixture);
      }),
    );

    renderPlayerPage();

    const skeleton = screen.getByRole("status", { name: "Loading player profile" });
    expect(skeleton).toHaveAttribute("aria-busy", "true");

    expect(
      await screen.findByRole("heading", { level: 1, name: "wucatgoty" }, { timeout: 2000 }),
    ).toBeInTheDocument();
  });

  it("shows a not-found state for unknown players while keeping search available", async () => {
    renderPlayerPage("/players/nobody");

    expect(await screen.findByText("Player not found")).toBeInTheDocument();
    expect(screen.getByText(/nobody/)).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Search players" }),
    ).toBeInTheDocument();
  });

  it("shows an error state on 503 and retries on demand", async () => {
    let calls = 0;
    server.use(
      http.get("*/api/v1/players/:player", () => {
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
        return HttpResponse.json(profileFixture);
      }),
    );

    const user = userEvent.setup();
    renderPlayerPage();

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(calls).toBe(1);

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "wucatgoty" }),
    ).toBeInTheDocument();
    expect(calls).toBe(2);
  });

  it("waits for achievements before rendering the page", async () => {
    server.use(
      http.get("*/api/v1/players/:player/achievements", async () => {
        await delay(200);
        return HttpResponse.json({ player: "wucatgoty", completed: 924, total: 1378 });
      }),
    );

    renderPlayerPage();

    expect(screen.getByRole("status", { name: "Loading player profile" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 1, name: "wucatgoty" }),
    ).not.toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { level: 1, name: "wucatgoty" }, { timeout: 2000 }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/924/).length).toBeGreaterThan(0);
  });

  it("keeps the profile visible when achievements fail and retries achievements", async () => {
    let calls = 0;
    server.use(
      http.get("*/api/v1/players/:player/achievements", () => {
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
        return HttpResponse.json({ player: "wucatgoty", completed: 924, total: 1378 });
      }),
    );

    const user = userEvent.setup();
    renderPlayerPage();

    expect(
      await screen.findByRole("heading", { level: 1, name: "wucatgoty" }),
    ).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(calls).toBe(1);

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("67.1%")).toBeInTheDocument();
    expect(screen.getAllByText(/924/).length).toBeGreaterThan(0);
    expect(calls).toBe(2);
  });

  it("keeps the profile visible when achievements are missing upstream", async () => {
    server.use(
      http.get("*/api/v1/players/:player/achievements", () =>
        HttpResponse.json(
          {
            errorCode: "ERR_PLAYER_NOT_FOUND",
            message: "Player not found.",
            details: { player: "wucatgoty" },
          },
          { status: 404 },
        ),
      ),
    );

    renderPlayerPage();

    expect(
      await screen.findByRole("heading", { level: 1, name: "wucatgoty" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Player not found")).not.toBeInTheDocument();
    expect(
      screen.getByText("No achievement data is available for this player."),
    ).toBeInTheDocument();
  });
});
