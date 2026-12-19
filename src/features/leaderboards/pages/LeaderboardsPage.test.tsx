import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { server } from "../../../test/msw/server";
import { LeaderboardsPage } from "./LeaderboardsPage";

class MockIntersectionObserver {
  private static callbacks = new Set<MockIntersectionObserver>();
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.callbacks.add(this);
  }

  observe() {}
  unobserve() {}
  disconnect() {
    MockIntersectionObserver.callbacks.delete(this);
  }
  takeRecords() {
    return [];
  }

  static reset() {
    MockIntersectionObserver.callbacks.clear();
  }

  static trigger() {
    for (const instance of Array.from(MockIntersectionObserver.callbacks)) {
      instance.callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        instance as unknown as IntersectionObserver,
      );
    }
  }
}

function stubIntersectionObserver() {
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

afterEach(() => {
  vi.unstubAllGlobals();
  MockIntersectionObserver.reset();
});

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
    const limit = Number(url.searchParams.get("limit") ?? "20");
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
  it("renders the first 20 Global weight entries by default", async () => {
    renderLeaderboards();

    expect(
      await screen.findByRole("heading", { name: "Global weight" }),
    ).toBeInTheDocument();
    const firstPlayer = await screen.findByRole("link", { name: "Player1" });
    expect(firstPlayer).toHaveAttribute("href", "/players/Player1");
    expect(screen.getByText("5,000.00")).toBeInTheDocument();
    expect(screen.getByText("#1")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Player20" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Player21" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Veda Weight" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("loads more Global weight entries when scrolled to the end", async () => {
    stubIntersectionObserver();
    renderLeaderboards();

    await screen.findByRole("link", { name: "Player20" });
    expect(
      screen.queryByRole("link", { name: "Player21" }),
    ).not.toBeInTheDocument();

    act(() => {
      MockIntersectionObserver.trigger();
    });

    expect(
      await screen.findByRole("link", { name: "Player21" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Player30" })).toBeInTheDocument();
    expect(screen.getByText(/End of board/)).toHaveTextContent("30 entries");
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

    expect(
      await screen.findByRole("link", { name: "Player1" }),
    ).toBeInTheDocument();
    expect(screen.getByText("60 ranked players")).toBeInTheDocument();
  });

  it("supports deep links to a specific objective", async () => {
    const requestedUrls: string[] = [];
    server.use(scoresHandler(requestedUrls));

    renderLeaderboards("/leaderboards?objective=Zenith");

    expect(
      await screen.findByRole("link", { name: "Player1" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Player20" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Player21" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Zenith" })).toBeInTheDocument();

    const scoreRequests = requestedUrls.filter((url) =>
      url.includes("/leaderboards/Zenith"),
    );
    expect(scoreRequests.length).toBeGreaterThan(0);
    expect(
      scoreRequests.some(
        (url) => new URL(url).searchParams.get("limit") === "20",
      ),
    ).toBe(true);
  });

  it("loads additional objective pages on scroll", async () => {
    stubIntersectionObserver();
    renderLeaderboards("/leaderboards?objective=Zenith");

    await screen.findByRole("link", { name: "Player20" });
    expect(
      screen.queryByRole("link", { name: "Player21" }),
    ).not.toBeInTheDocument();

    act(() => {
      MockIntersectionObserver.trigger();
    });
    expect(
      await screen.findByRole("link", { name: "Player21" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Player41" }),
    ).not.toBeInTheDocument();

    act(() => {
      MockIntersectionObserver.trigger();
    });
    expect(
      await screen.findByRole("link", { name: "Player41" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/End of board/)).toHaveTextContent("60 entries");
  });

  it("filters the available leaderboards by category without changing the URL", async () => {
    const user = userEvent.setup();
    renderLeaderboards();

    const allChip = screen.getByRole("button", { name: "All" });
    const combatChip = await screen.findByRole("button", { name: "Combat" });
    expect(allChip).toHaveAttribute("aria-pressed", "true");
    expect(combatChip).toHaveAttribute("aria-pressed", "false");

    await user.click(combatChip);
    expect(combatChip).toHaveAttribute("aria-pressed", "true");
    expect(allChip).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/leaderboards$/);

    const list = screen.getByRole("group", {
      name: "Available leaderboards",
    });
    expect(
      within(list).getByRole("button", { name: "Twisted Wins" }),
    ).toBeInTheDocument();
    expect(
      within(list).getByRole("button", { name: "Veda Weight" }),
    ).toBeInTheDocument();
    expect(
      within(list).queryByRole("button", { name: "Aurora" }),
    ).not.toBeInTheDocument();
    expect(
      within(list).queryByRole("button", { name: "Hexfall" }),
    ).not.toBeInTheDocument();

    await user.click(within(list).getByRole("button", { name: "Twisted Wins" }));

    expect(screen.getByTestId("location")).toHaveTextContent(
      "/leaderboards?objective=TwistedXWins",
    );
    expect(
      await screen.findByRole("heading", { name: "Twisted Wins" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: "Player1" }),
    ).toBeInTheDocument();

    await user.click(allChip);
    expect(
      within(list).getByRole("button", { name: "Aurora" }),
    ).toBeInTheDocument();
  });

  it("returns to the Global weight board from the Global button", async () => {
    const user = userEvent.setup();
    renderLeaderboards("/leaderboards?objective=Zenith");

    await screen.findByRole("heading", { name: "Zenith" });
    const globalButton = screen.getByRole("button", { name: "Veda Weight" });
    expect(globalButton).toHaveAttribute("aria-pressed", "false");

    await user.click(globalButton);

    expect(screen.getByTestId("location")).toHaveTextContent("/leaderboards");
    expect(
      await screen.findByRole("heading", { name: "Global weight" }),
    ).toBeInTheDocument();
    expect(globalButton).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByRole("link", { name: "Player1" })).toBeInTheDocument();
    expect(screen.getByText("5,000.00")).toBeInTheDocument();
  });

  it("keeps loaded rows when loading the next page fails and retries that page", async () => {
    stubIntersectionObserver();
    let pageTwoCalls = 0;
    server.use(
      http.get("*/api/v1/leaderboards/weight", ({ request }) => {
        const url = new URL(request.url);
        const page = Number(url.searchParams.get("page") ?? "1");
        const limit = Number(url.searchParams.get("limit") ?? "20");
        if (page === 2) {
          pageTwoCalls += 1;
          if (pageTwoCalls === 1) {
            return HttpResponse.json(
              {
                errorCode: "ERR_UPSTREAM_UNAVAILABLE",
                message: "The Monumenta API is temporarily unavailable.",
              },
              { status: 503 },
            );
          }
        }
        const start = (page - 1) * limit;
        const entries = Array.from({ length: 30 }, (_, index) => ({
          rank: index + 1,
          player: `Player${index + 1}`,
          weight: 5000 - index,
        })).slice(start, start + limit);
        return HttpResponse.json({
          generatedAt: "2026-12-18T12:00:00Z",
          page,
          limit,
          total: 30,
          entries,
        });
      }),
    );

    const user = userEvent.setup();
    renderLeaderboards();
    await screen.findByRole("link", { name: "Player20" });

    act(() => {
      MockIntersectionObserver.trigger();
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /couldn't load more entries/i,
    );
    expect(screen.getByRole("link", { name: "Player20" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Player21" }),
    ).not.toBeInTheDocument();
    expect(pageTwoCalls).toBe(1);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(
      await screen.findByRole("link", { name: "Player21" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Player30" })).toBeInTheDocument();
    expect(pageTwoCalls).toBe(2);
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
          page: 1,
          limit: 20,
          total: 1,
          entries: [{ rank: 1, player: "Recovered", weight: 1234.5 }],
        });
      }),
    );

    renderLeaderboards();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/could not load global weight/i);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(
      await screen.findByRole("link", { name: "Recovered" }),
    ).toBeInTheDocument();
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

    const list = await screen.findByRole("group", {
      name: "Available leaderboards",
    });
    expect(
      within(list).getByRole("button", { name: "Zenith" }),
    ).toBeInTheDocument();
    expect(objectiveCalls).toBe(2);
  });
});
