
# API Project: Timestamp Microservice for FCC

### User stories :

1. The API endpoint is `GET [project_url]/api/timestamp/:date_string?`
2. A date string is valid if can be successfully parsed by `new Date(date_string)` (JS) . Note that the unix timestamp needs to be an **integer** (not a string) specifying **milliseconds**. In our test we will use date strings compliant with ISO-8601 (e.g. `"2016-11-20"`) because this will ensure an UTC timestamp.
3. If the date string is **empty** it should be equivalent to trigger `new Date()`, i.e. the service uses the current timestamp.
4. If the date string is **valid** the api returns a JSON having the structure 
`{"unix": <date.getTime()>, "utc" : <date.toUTCString()> }`
e.g. `{"unix": 1479663089000 ,"utc": "Sun, 20 Nov 2016 17:31:29 GMT"}`.
5. If the date string is **invalid** the api returns a JSON having the structure `{"unix": null, "utc" : "Invalid Date" }`. It is what you get from the date manipulation functions used above.

#### Example usage:
* https://curse-arrow.hyperdev.space/api/timestamp/2015-12-15
* https://curse-arrow.hyperdev.space/api/timestamp/1450137600000

#### Example output:
* { "unix": 1450137600, "natural": "December 15, 2015" }


## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/timestamp-microservice`), served by an in-browser service worker, at `_api/timestamp-microservice/...`: `npm run dev`, then http://localhost:5173/timestamp-microservice.
- **On Node** (Express): `npm run api -- timestamp-microservice` (add `--watch` to reload) listens on http://localhost:3051. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/05-apis/timestamp-microservice   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3051).
