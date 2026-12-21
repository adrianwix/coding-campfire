**FreeCodeCamp**- Information Security and Quality Assurance
------

# Metric/Imperial Converter

The user stories are listed on the app's home page (`views/index.html`).

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/metric-imperial-converter`), served by an in-browser service worker, at `_api/metric-imperial-converter/...`: `npm run dev`, then http://localhost:5173/metric-imperial-converter.
- **On Node** (Express): `npm run api -- metric-imperial-converter` (add `--watch` to reload) listens on http://localhost:3061. To point the site's page at it, run `npm run dev:node` in another terminal.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/06-security-qa/metric-imperial-converter   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3061).


The old freeCodeCamp Glitch test hooks (`test-runner.js`, `assertion-analyser.js`, `/_api/*`) were removed.
