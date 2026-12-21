# API Project: URL Shortener Microservice for freeCodeCamp


### User Stories

1. I can POST a URL to `[project_url]/api/shorturl/new` and I will receive a shortened URL in the JSON response. Example : `{"original_url":"www.google.com","short_url":1}`
2. If I pass an invalid URL that doesn't follow the valid `http(s)://www.example.com(/more/routes)` format, the JSON response will contain an error like `{"error":"invalid URL"}`. *HINT*: to be sure that the submitted url points to a valid site you can use the function `dns.lookup(host, cb)` from the `dns` core module.
3. When I visit the shortened URL, it will redirect me to my original link.


#### Creation Example:

POST [project_url]/api/shorturl/new - body (urlencoded) :  url=https://www.google.com

#### Usage:

[this_project_url]/api/shorturl/3

#### Will redirect to:

http://forum.freecodecamp.com

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/url-shortener-microservice`), served by an in-browser service worker, at `_api/url-shortener-microservice/...` with IndexedDB instead of MongoDB: `npm run dev`, then http://localhost:5173/url-shortener-microservice.
- **On Node** (Express, Mongoose): `npm run api -- url-shortener-microservice` (add `--watch` to reload) listens on http://localhost:3053. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

In the browser the host name is checked with DNS-over-HTTPS (Cloudflare) instead of `node:dns`, so it is sent to `cloudflare-dns.com`. Short URLs are stored in this browser (IndexedDB).

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/05-apis/url-shortener-microservice   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3053); `MONGO_URI`, a MongoDB connection string. If it is unset, an in-memory MongoDB is started.
