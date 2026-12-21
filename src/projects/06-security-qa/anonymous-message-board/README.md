**FreeCodeCamp**- Information Security and Quality Assurance
------

Project Anon Message Board

1) Set `NODE_ENV` to `test` when running tests (the test file does this itself): `POST /api/threads/:board` then returns the new thread as JSON instead of redirecting to `/b/general/`. `MONGO_URI` points to your database (in `.env`).
2) Routing lives in `src/core.ts`, shared by the Express server and the in-browser backend (`src/browser.ts`).
3) Security features (helmet: same-origin frames, no DNS prefetching, same-origin referrer) are in `src/server.ts`.
4) Functional tests are in `tests/2_functional-tests.ts`.

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/anonymous-message-board`), served by an in-browser service worker, at `_api/anonymous-message-board/...` with IndexedDB instead of MongoDB: `npm run dev`, then http://localhost:5173/anonymous-message-board.
- **On Node** (Express, Mongoose): `npm run api -- anonymous-message-board` (add `--watch` to reload) listens on http://localhost:3065. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

Threads are stored in this browser (IndexedDB); the page has a "Reset this project's data" button. Boards live at `/anonymous-message-board/b/<board>`.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/06-security-qa/anonymous-message-board   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3065); `MONGO_URI`, a MongoDB connection string. If it is unset, an in-memory MongoDB is started.
