**FreeCodeCamp**- Information Security and Quality Assurance
------

# Metric/Imperial Converter

The user stories are listed on the project's page in the site (the React UI).

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/metric-imperial-converter`), served by an in-browser service worker, at `_api/metric-imperial-converter/...`: `npm run dev`, then http://localhost:5173/metric-imperial-converter.
- **On Node** (Express): `npm run api -- metric-imperial-converter` (add `--watch` to reload) listens on http://localhost:3061. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/06-security-qa/metric-imperial-converter   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3061).


The old freeCodeCamp Glitch test hooks (`test-runner.js`, `assertion-analyser.js`, `/_api/*`) were removed.
