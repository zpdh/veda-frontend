# Veda frontend

Web client for **Veda**, a Monumenta data tracker. It presents:

- **Leaderboards** for every Monumenta objective, filtered by category with a searchable picker, infinite-scroll scores and shareable URLs.
- **Global Veda weight** standings as the default leaderboard view.
- **Player profiles** with Veda weight, global rank, board entries, top-10 badges and per-objective rankings.
- **Achievement progress** (completed advancements against the current eligible total) on player profiles.
- No playtime tracking — Veda intentionally does not display or request playtime data.

## Stack

- React 19 + TypeScript (strict)
- Vite 8
- React Router 7 data router with lazy-loaded route chunks
- TanStack Query 5
- Tailwind CSS 4 with semantic design tokens
- Vitest + Testing Library + MSW for unit/integration tests
- Playwright for end-to-end smoke tests

## Routes

| Route | Description |
| --- | --- |
| `/` | Home page with links to leaderboards and players |
| `/leaderboards?objective=` | Global weight board or an objective leaderboard |
| `/players?q=` | Player search |
| `/players/:playerName` | Player profile |

Category selection is local UI state that narrows the leaderboard list; it is
not stored in the URL. Only `objective` is shareable.

The app calls the backend under `/api/v1` (`/leaderboards`, `/leaderboards/weight`, `/leaderboards/{objective}`, `/players`, `/players/{player}`, `/players/{player}/head`, `/players/{player}/achievements`).

## Project structure

```
src/
  app/          # Router, layout, providers, error/not-found pages
  core/         # API client, shared components, hooks, lib helpers, styles/tokens
  features/     # home, leaderboards, players (api/components/pages)
  test/         # Vitest setup and MSW handlers/server
e2e/            # Playwright smoke specs and mocked API support
scripts/        # check-colors.mjs design token / contrast checker
public/         # Static assets (favicon)
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check with `tsc -b` and build production bundle |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |
| `npm run typecheck` | Run TypeScript project build checks |
| `npm run test` | Run Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright smoke tests (starts Vite dev server on `127.0.0.1:4173`) |
| `npm run check:colors` | Enforce design token usage and AA contrast |

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | empty | API base URL. When empty, requests go to the current origin (relative `/api/v1/...`). Set to an absolute URL for split deployments. |
| `VITE_API_PROXY_TARGET` | `http://localhost:8000` | Vite dev server proxy target for `/api` requests. |

## Design tokens

- Raw color literals (`#hex`, `rgb()`, `hsl()`, arbitrary color utilities) are **only** allowed in `src/core/styles/tokens.css`.
- `src/core/styles/tailwind.css` maps semantic tokens into Tailwind theme utilities.
- Category colors are resolved through the typed `categoryToken()` map in `src/core/lib/categoryToken.ts` with a neutral fallback; components must never invent inline colors.
- `npm run check:colors` scans `src/`, `index.html` and `public/` for raw colors and verifies WCAG AA contrast for semantic text/surface token pairs.

## Testing

- **Vitest + MSW**: unit and integration tests live next to the code (`*.test.ts(x)`), with shared handlers in `src/test/msw/handlers.ts`.
- **Playwright**: `e2e/` contains smoke tests for the home page, leaderboards (global weight, objective selection, pagination, deep links, category chips, error retry) and player profiles/search. Tests mock `/api/v1/**` with `page.route` so no backend is required.
  - First run requires a browser: `npx playwright install chromium`.
  - Config starts `npm run dev -- --host 127.0.0.1 --port 4173` and reuses an existing server when not in CI.

## Deployment

- **Vercel** (`vercel.json`): SPA rewrite to `/index.html` for client routes (API paths excluded) and immutable long-term caching for `/assets/*`. Set `VITE_API_URL` to the backend origin (and `CORS_ORIGINS` on the backend) for split deployments, or proxy `/api/*` to the backend at the edge.
- **Docker** (`Dockerfile`): multi-stage build on `node:24-alpine`; pass `--build-arg VITE_API_URL=...` to bake the API URL into the bundle. Runtime image is `nginx:alpine`.
- **nginx** (`nginx.conf`): proxies `/api/` to the compose `backend` service on port 8000, SPA fallback to `index.html`, gzip for text/CSS/JS/JSON/SVG, immutable caching for `/assets/`, and `no-cache` for `index.html`.

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests to `dev`/`main`: `npm ci`, `check:colors`, `lint`, `typecheck`, `test`, `build`, Playwright Chromium install and `test:e2e`.
