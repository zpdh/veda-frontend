import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { server } from "../../../test/msw/server";
import { LeaderboardsPage } from "./LeaderboardsPage";

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

function renderLeaderboards(initialEntry = "/leaderboards") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route
            path="/leaderboards"
            element={
              <>
                <LeaderboardsPage />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function scoresHandler(
  requestedUrls: string[],
  objective = "Zenith",
  total = 60,
) {
  return http.get("*/api/v1/leaderboards/:objective", ({ params, request }) => {
    requestedUrls.push(request.url);
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const limit = Number(url.searchParams.get("limit") ?? "25");
    const start = (page - 1) * limit;
    const scores = Array.from({ length: total }, (_, index) => ({
      name: `Player${index + 1}`,
      score: 1000 - index * 7,
      rank: index + 1,
    })).slice(start, start + limit);
    return HttpResponse.json({
      objective: String(params.objective),
      displayName: objective,
      category: "Zenith",
      page,
      limit,
      total,
      scores,
    });
  });
}

describe("LeaderboardsPage", () => {
  it("renders the Global weight board by default", async () => {
    renderLeaderboards();

    expect(
      await screen.findByRole("heading", { name: "Global weight" }),
    ).toBeInTheDocument();
    const firstPlayer = await screen.findByRole("link", { name: "Player1" });
    expect(firstPlayer).toHaveAttribute("href", "/players/Player1");
    expect(screen.getByText("5,000.00")).toBeInTheDocument();
    expect(screen.getByText("#1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("selects an objective via the picker and updates the URL", async () => {
    const user = userEvent.setup();
    renderLeaderboards();
    await screen.findByRole("button", { name: "Combat" });

    const input = screen.getByRole("combobox", { name: "Leaderboard" });
    await user.click(input);
    await user.click(await screen.findByRole("option", { name: /Zenith/ }));

    const location = screen.getByTestId("location");
    expect(location).toHaveTextContent("/leaderboards?objective=Zenith");
    expect(location).not.toHaveTextContent("page=");

    expect(await screen.findByRole("link", { name: "Player1" })).toBeInTheDocument();
    expect(screen.getByText("1–25")).toBeInTheDocument();
    expect(screen.getByText("60")).toBeInTheDocument();
  });

  it("supports deep links to a specific objective page", async () => {
    const requestedUrls: string[] = [];
    server.use(scoresHandler(requestedUrls));

    renderLeaderboards("/leaderboards?objective=Zenith&page=2");

    expect(await screen.findByRole("link", { name: "Player26" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Player1" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Zenith" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const scoreRequests = requestedUrls.filter((url) =>
      url.includes("/leaderboards/Zenith"),
    );
    expect(scoreRequests.length).toBeGreaterThan(0);
    expect(
      scoreRequests.some(
        (url) => new URL(url).searchParams.get("page") === "2",
      ),
    ).toBe(true);
  });

  it("filters picker options with category chips and aria-pressed", async () => {
    const user = userEvent.setup();
    renderLeaderboards();

    const allChip = screen.getByRole("button", { name: "All" });
    const combatChip = await screen.findByRole("button", { name: "Combat" });
    expect(allChip).toHaveAttribute("aria-pressed", "true");
    expect(combatChip).toHaveAttribute("aria-pressed", "false");

    await user.click(combatChip);
    expect(combatChip).toHaveAttribute("aria-pressed", "true");
    expect(allChip).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("location")).toHaveTextContent(
      "/leaderboards?category=Combat",
    );

    const input = screen.getByRole("combobox", { name: "Leaderboard" });
    await user.click(input);
    expect(
      await screen.findByRole("option", { name: /Twisted Wins/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Global weight/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Aurora/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Hexfall/ })).not.toBeInTheDocument();
  });

  it("updates the URL and requests page 2 from pagination", async () => {
    const user = userEvent.setup();
    const requestedUrls: string[] = [];
    server.use(scoresHandler(requestedUrls));

    renderLeaderboards("/leaderboards?objective=Zenith");
    await screen.findByRole("link", { name: "Player1" });

    await user.click(screen.getByRole("button", { name: "Next page" }));

    expect(screen.getByTestId("location")).toHaveTextContent(
      "/leaderboards?objective=Zenith&page=2",
    );
    expect(await screen.findByRole("link", { name: "Player26" })).toBeInTheDocument();
    expect(
      requestedUrls.some((url) => new URL(url).searchParams.get("page") === "2"),
    ).toBe(true);
  });

  it("shows a weight error state and retries on demand", async () => {
    const user = userEvent.setup();
    let weightCalls = 0;
    server.use(
      http.get("*/api/v1/leaderboards/weight", () => {
        weightCalls += 1;
        if (weightCalls === 1) {
          return HttpResponse.json(
            {
              errorCode: "ERR_UPSTREAM_UNAVAILABLE",
              message: "The Monumenta API is temporarily unavailable.",
            },
            { status: 503 },
          );
        }
        return HttpResponse.json({
          generatedAt: "2026-12-18T12:00:00Z",
          entries: [{ rank: 1, player: "Recovered", weight: 1234.5 }],
        });
      }),
    );

    renderLeaderboards();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/could not load global weight/i);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(await screen.findByRole("link", { name: "Recovered" })).toBeInTheDocument();
    expect(weightCalls).toBe(2);
  });

  it("shows an objectives error state and retries on demand", async () => {
    const user = userEvent.setup();
    let objectiveCalls = 0;
    server.use(
      http.get("*/api/v1/leaderboards", () => {
        objectiveCalls += 1;
        if (objectiveCalls === 1) {
          return HttpResponse.json(
            {
              errorCode: "ERR_UPSTREAM_UNAVAILABLE",
              message: "The Monumenta API is temporarily unavailable.",
            },
            { status: 503 },
          );
        }
        return HttpResponse.json({
          objectives: [
            {
              objective: "Zenith",
              displayName: "Zenith",
              category: "Zenith",
              weighted: true,
            },
          ],
        });
      }),
    );

    renderLeaderboards();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/could not load leaderboards/i);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(
      await screen.findByRole("button", { name: "Zenith" }),
    ).toBeInTheDocument();
    expect(objectiveCalls).toBe(2);
  });
});
