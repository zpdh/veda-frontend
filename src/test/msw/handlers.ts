import { http, HttpResponse } from "msw";

const objectives = [
  { objective: "Zenith", displayName: "Zenith", category: "Zenith", weighted: true },
  { objective: "TwistedXWins", displayName: "Twisted Wins", category: "Combat", weighted: true },
  { objective: "Aurora", displayName: "Aurora", category: "Exploration", weighted: true },
  { objective: "Hexfall", displayName: "Hexfall", category: "Puzzle", weighted: false },
];

const weightEntries = Array.from({ length: 30 }, (_, index) => ({
  rank: index + 1,
  player: `Player${index + 1}`,
  weight: Math.round((5000 - index * 113.5) * 100) / 100,
}));

const scoreEntries = Array.from({ length: 60 }, (_, index) => ({
  name: `Player${index + 1}`,
  score: 1000 - index * 7,
  rank: index + 1,
}));

const players = ["wucatgoty", "Player1", "Player2", "Alice", "Bob"];

const playerProfile = {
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

export const handlers = [
  http.get("*/api/v1/leaderboards", () => HttpResponse.json({ objectives })),

  http.get("*/api/v1/leaderboards/weight", ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const limit = Number(url.searchParams.get("limit") ?? "20");
    const start = (page - 1) * limit;
    return HttpResponse.json({
      generatedAt: "2026-12-18T12:00:00Z",
      page,
      limit,
      total: weightEntries.length,
      entries: weightEntries.slice(start, start + limit),
    });
  }),

  http.get("*/api/v1/leaderboards/:objective", ({ params, request }) => {
    const objective = String(params.objective);
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const limit = Number(url.searchParams.get("limit") ?? "25");
    const meta = objectives.find((item) => item.objective === objective);
    if (!meta) {
      return HttpResponse.json(
        {
          errorCode: "ERR_NOT_FOUND",
          message: `Unknown objective: ${objective}`,
          details: null,
        },
        { status: 404 },
      );
    }
    const start = (page - 1) * limit;
    return HttpResponse.json({
      objective: meta.objective,
      displayName: meta.displayName,
      category: meta.category,
      page,
      limit,
      total: scoreEntries.length,
      scores: scoreEntries.slice(start, start + limit),
    });
  }),

  http.get("*/api/v1/players", ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const limit = Number(url.searchParams.get("limit") ?? "12");
    return HttpResponse.json({
      players: players
        .filter((name) => name.toLowerCase().startsWith(q))
        .slice(0, limit),
    });
  }),

  http.get("*/api/v1/players/:player/achievements", ({ params }) => {
    const player = String(params.player);
    if (player.toLowerCase() !== "wucatgoty") {
      return HttpResponse.json(
        {
          errorCode: "ERR_PLAYER_NOT_FOUND",
          message: `Player not found: ${player}`,
          details: null,
        },
        { status: 404 },
      );
    }
    return HttpResponse.json({ player, completed: 924, total: 1378 });
  }),

  http.get("*/api/v1/players/:player", ({ params }) => {
    const player = String(params.player);
    if (player.toLowerCase() !== "wucatgoty") {
      return HttpResponse.json(
        {
          errorCode: "ERR_PLAYER_NOT_FOUND",
          message: `Player not found: ${player}`,
          details: null,
        },
        { status: 404 },
      );
    }
    return HttpResponse.json({ ...playerProfile, player });
  }),
];
