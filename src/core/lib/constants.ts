export const SITE_NAME = "Veda";
export const SITE_TAGLINE = "Monumenta leaderboards, player profiles and achievement progress.";
export const API_PREFIX = "/api/v1";
export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;
export const GLOBAL_BOARD_ID = "weight";
export const GLOBAL_BOARD_LABEL = "Global weight";
export const PLAYER_SEARCH_LIMIT = 12;
export const TOP_RANK_THRESHOLD = 10;
export const MAX_BOARD_BADGES = 10;
export const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/leaderboards", label: "Leaderboards", end: false },
  { to: "/players", label: "Players", end: false },
] as const;
export const REPOSITORY_URL = "https://github.com/zpdh/monumenta-veda";
export const MONUMENTA_API_URL = "https://api.playmonumenta.com";
