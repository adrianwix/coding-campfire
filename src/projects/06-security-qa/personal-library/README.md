**FreeCodeCamp**- Information Security and Quality Assurance
------

# Personal Library

The user stories are listed on the project's page in the site (the React UI).

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/personal-library`), served by an in-browser service worker, at `_api/personal-library/...` with IndexedDB instead of MongoDB: `npm run dev`, then http://localhost:5173/personal-library.
- **On Node** (Express, Mongoose): `npm run api -- personal-library` (add `--watch` to reload) listens on http://localhost:3063. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

Books are stored in this browser (IndexedDB); the page has a "Reset this project's data" button.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/06-security-qa/personal-library   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3063); `MONGO_URI`, a MongoDB connection string. If it is unset, an in-memory MongoDB is started.


The old freeCodeCamp Glitch test hooks (`test-runner.js`, `assertion-analyser.js`, `/_api/*`) and the `zombie` browser tests were removed.
