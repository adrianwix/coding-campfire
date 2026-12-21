## **FreeCodeCamp**- Information Security and Quality Assurance

Project Stock Price Checker

`GET /api/stock-prices?stock=goog[&stock=msft][&like=true]` returns `{ stockData }` (one object, or an array for two stocks) with `stock`, `likes` and `price`. Likes are counted once per IP.

Prices come from freeCodeCamp's proxy (`https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock/<SYMBOL>/quote`), which only knows some symbols (e.g. TSLA); others return a 404 `{ "error": "Unknown symbol" }`.

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/stock-price-checker`), served by an in-browser service worker, at `_api/stock-price-checker/...` with IndexedDB instead of MongoDB: `npm run dev`, then http://localhost:5173/stock-price-checker.
- **On Node** (Express, Mongoose): `npm run api -- stock-price-checker` (add `--watch` to reload) listens on http://localhost:3064. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

Prices come from the freeCodeCamp proxy, which the browser calls directly. Likes count once per client: per IP on the Node server, per browser on the site.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/06-security-qa/stock-price-checker   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3064); `MONGO_URI`, a MongoDB connection string. If it is unset, an in-memory MongoDB is started.
