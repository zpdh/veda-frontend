import type { Page, Route } from "@playwright/test";

const objectives = [
  { objective: "Zenith", displayName: "Zenith", category: "Zenith", weighted: true },
  {
    objective: "TwistedXWins",
    displayName: "Twisted Wins",
    category: "Combat",
    weighted: true,
  },
  { objective: "Aurora", displayName: "Aurora", category: "Exploration", weighted: true },
  { objective: "Hexfall", displayName: "Hexfall", category: "Puzzle", weighted: false },
];

const weightEntries = Array.from({ length: 30 }, (_, index) => ({
  rank: index + 1,
  player: `Player${index + 1}`,
  weight: Math.round((5000 - index * 113.5) * 100) / 100,
}));

const players = ["wucatgoty", "Player1", "Player 1", "Alice"];

function profileFor(player: string) {
  if (player.toLowerCase() === "wucatgoty") {
    return {
      player,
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
  }
  return {
    player,
    weight: 1234.5,
    weightRank: 42,
    totalEntries: 1,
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
    ],
  };
}

function notFound(route: Route, errorCode: string, message: string) {
  return route.fulfill({
    status: 404,
    contentType: "application/json",
    body: JSON.stringify({ errorCode, message, details: null }),
  });
}

export interface MockApiOptions {
  shouldFailWeight?: () => boolean;
  shouldFailObjectives?: () => boolean;
}

export async function mockVedaApi(page: Page, options: MockApiOptions = {}) {
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;

    if (path === "/api/v1/leaderboards") {
      if (options.shouldFailObjectives?.()) {
        return route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            errorCode: "ERR_UPSTREAM_UNAVAILABLE",
            message: "The Monumenta API is temporarily unavailable.",
            details: null,
          }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ objectives }),
      });
    }

    if (path === "/api/v1/leaderboards/weight") {
      if (options.shouldFailWeight?.()) {
        return route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            errorCode: "ERR_UPSTREAM_UNAVAILABLE",
            message: "The Monumenta API is temporarily unavailable.",
            details: null,
          }),
        });
      }
      const pageNumber = Number(url.searchParams.get("page") ?? "1");
      const limit = Number(url.searchParams.get("limit") ?? "20");
      const start = (pageNumber - 1) * limit;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          generatedAt: "2026-12-18T12:00:00Z",
          page: pageNumber,
          limit,
          total: weightEntries.length,
          entries: weightEntries.slice(start, start + limit),
        }),
      });
    }

    if (path.startsWith("/api/v1/leaderboards/")) {
      const objective = decodeURIComponent(path.slice("/api/v1/leaderboards/".length));
      const meta = objectives.find((item) => item.objective === objective);
      if (!meta) {
        return notFound(route, "ERR_NOT_FOUND", `Unknown objective: ${objective}`);
      }
      const pageNumber = Number(url.searchParams.get("page") ?? "1");
      const limit = Number(url.searchParams.get("limit") ?? "25");
      const total = 60;
      const start = (pageNumber - 1) * limit;
      const scores = Array.from({ length: total }, (_, index) => ({
        name: `Player${index + 1}`,
        score: 1000 - index * 7,
        rank: index + 1,
      })).slice(start, start + limit);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          objective: meta.objective,
          displayName: meta.displayName,
          category: meta.category,
          page: pageNumber,
          limit,
          total,
          scores,
        }),
      });
    }

    if (path === "/api/v1/players") {
      const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      const limit = Number(url.searchParams.get("limit") ?? "12");
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          players: players
            .filter((name) => name.toLowerCase().startsWith(q))
            .slice(0, limit),
        }),
      });
    }

    const achievementsMatch = path.match(/^\/api\/v1\/players\/([^/]+)\/achievements$/);
    if (achievementsMatch) {
      const player = decodeURIComponent(achievementsMatch[1]);
      if (player.toLowerCase() === "nobody") {
        return notFound(route, "ERR_PLAYER_NOT_FOUND", `Player not found: ${player}`);
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ player, completed: 924, total: 1378 }),
      });
    }

    const headMatch = path.match(/^\/api\/v1\/players\/([^/]+)\/head$/);
    if (headMatch) {
      return route.fulfill({
        status: 200,
        contentType: "image/png",
        body: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
          "base64",
        ),
      });
    }

    const playerMatch = path.match(/^\/api\/v1\/players\/([^/]+)$/);
    if (playerMatch) {
      const player = decodeURIComponent(playerMatch[1]);
      if (player.toLowerCase() === "nobody") {
        return notFound(route, "ERR_PLAYER_NOT_FOUND", `Player not found: ${player}`);
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(profileFor(player)),
      });
    }

    return route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({
        errorCode: "ERR_NOT_FOUND",
        message: `Unmocked route: ${path}`,
        details: null,
      }),
    });
  });
}
