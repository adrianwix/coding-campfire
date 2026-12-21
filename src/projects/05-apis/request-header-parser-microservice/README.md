# API Project: Request Header Parser Microservice for freeCodeCamp

### User stories:
1. I can get the IP address, preferred languages (from header `Accept-Language`) and system infos (from header `User-Agent`) for my device.

#### Example usage:
* [base_url]/api/whoami

#### Example output:
* `{"ipaddress":"159.20.14.100","language":"en-US,en;q=0.5","software":"Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:50.0) Gecko/20100101 Firefox/50.0"}`

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/request-header-parser-microservice`), served by an in-browser service worker, at `_api/request-header-parser-microservice/...`: `npm run dev`, then http://localhost:5173/request-header-parser-microservice.
- **On Node** (Express): `npm run api -- request-header-parser-microservice` (add `--watch` to reload) listens on http://localhost:3052. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

In the browser the visitor's public IP isn't visible, so the in-browser backend makes one up: a stable, made-up IPv4 address seeded from the browser's language and time zone, shown with a country guessed from the same two signals (region subtag, then time zone, then language alone; see `src/simulated-ip.ts`). Nothing is looked up or sent anywhere; `language` and `software` come from `navigator`. The Node server returns the real address.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/05-apis/request-header-parser-microservice   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3052).
