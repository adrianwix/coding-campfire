# freeCodeCamp projects

My certification projects from the 2018–2019 freeCodeCamp curriculum, collected in one repo.
Each project used to live in its own repository; their git history was carried over when they
were merged here.

Two branches keep snapshots of the projects:

- [`original-2018`](https://github.com/adrianwix/coding-campfire/tree/original-2018): every project as
  it was originally written.
- [`updated-2018`](https://github.com/adrianwix/coding-campfire/tree/updated-2018): the same projects
  converted to TypeScript and current dependencies, with the bugs that blocked them from running
  fixed, but the original look kept.

The redesign happens on `main`. Compare the branches to see what changed.

The **Spec** links point to the project's user stories in the freeCodeCamp curriculum as it was in
late 2018.

## Running the projects

One npm package and one Vite + React app. Every project lives in `src/projects/<section>/<project>`
and is a route of the site, e.g. `/drum-machine`. Requires Node 22 or newer.

```sh
npm install                          # once, at the repo root
npm run dev                          # the site: http://localhost:5173 (index of all projects)
npm run dev:node                     # the same, with each backend project calling its real Node server
npm run api -- url-shortener-microservice   # a project's API-only Node/Express server (add --watch to reload)
npm run dev:hackathon                # the hackathon's Express API + the site

npm run typecheck
npm run build                        # typecheck + production build into dist/ (BASE_URL=/repo/ for a subpath)
npm run preview                      # serve the production build
npm test                             # Vitest, all projects
npx vitest run src/projects/06-security-qa/issue-tracker   # a single project's tests
```

### The backends run in the browser

The site is static (GitHub Pages), so the ten Express projects and the hackathon API also run **inside the
visitor's browser**: a service worker (`src/backend/sw.ts`, built to `sw.js`) answers `fetch` requests to
`<base>_api/<project>/...` with the project's own route handlers. Nothing else is intercepted.

- Each backend is a list of framework-agnostic routes (`src/projects/.../src/core.ts`: a handler takes an
  `ApiRequest` and returns an `ApiResponse`; see `src/backend/types.ts`). Two thin hosts run them: Express
  for Node (`src/backend/express.ts`, keeping the freeCodeCamp HTTP contract and the chai-http tests) and the
  Fetch API for the service worker (`src/backend/browser.ts`).
- MongoDB can't run in a browser. The Mongoose apps' data goes through a small Mongoose-like model layer
  (`src/backend/db`) with an IndexedDB store in the browser; Node keeps real Mongoose models. Data is per
  browser, and every data-backed page has a "Reset this project's data" button.
- Before the worker controls a freshly loaded page, calls are answered by the same handlers in the page.
- Limits that follow from running in a browser: the Request Header Parser can't see the visitor's public IP
  (it says so); Stock Price Checker likes count per browser, not per IP; the URL Shortener checks hosts with
  DNS-over-HTTPS instead of `node:dns`; File Metadata reads the `File` itself instead of using multer;
  helmet and CORS only exist on the Node servers.
- The hackathon project has a recorded-demo mode and a live mode where the visitor pastes their own Anthropic
  API key (kept in memory in the tab only, sent only to Anthropic).

`npm run dev` serves the worker too (rebuilt on each request). With `VITE_BACKEND=node` (`npm run dev:node`)
Vite proxies `<base>_api/<project>` to the project's Node server instead; start the servers with `npm run api -- <project>`.
The Node servers are API-only (`GET /` is a one-line pointer); the UI of every project is its React page in the site.

Projects that use MongoDB on Node connect to `MONGO_URI` from their `.env` if it is set and otherwise start
a temporary in-memory database, so they run with no setup. Each project's `.env.example` lists its
variables; the hackathon's Node API needs `ANTHROPIC_API_KEY` for its `/api/analyze` route.

## Languages

The site is in English (at the root), Spanish (`/es/…`) and German (`/de/…`), with a switcher in the header.
Messages live next to the code in `i18n.ts` files, typed against English. **Translating a project:** see
[docs/i18n.md](docs/i18n.md#translating-a-project).

## Deploy

The site is hosted on GitHub Pages at <https://adrianwix.github.io/coding-campfire/>.

- `.github/workflows/deploy.yml` runs on every push to `main` (and by hand via *Run workflow*): `npm ci`, typecheck, tests, then `BASE_URL=/coding-campfire/ npm run build`, and publishes `dist/` with `actions/deploy-pages`.
- `.github/workflows/ci.yml` runs the same typecheck, tests and build on pull requests, without deploying.
- The build writes `404.html` (a copy of `index.html`, so a hard reload of a nested link such as `/coding-campfire/issue-tracker/apitest` still renders the route), `<slug>.html` for every page so direct links answer 200, the same under `es/` and `de/` (plus `es.html`, `de.html`) with each language's `<html lang>`, title, description and `hreflang` alternates, `sw.js` (the in-browser backends, scoped to `/coding-campfire/`) and `.nojekyll`.

One-time manual step: in the repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

To check a Pages-style build locally: `BASE_URL=/coding-campfire/ npm run build`, then serve `dist/` under `/coding-campfire/` with a static server that answers unknown paths with `404.html` and status 404.

## JavaScript Algorithms and Data Structures

| Project | Spec |
|---|---|
| [Palindrome Checker](src/projects/02-algorithms/palindrome-checker) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/02-javascript-algorithms-and-data-structures/javascript-algorithms-and-data-structures-projects/palindrome-checker.english.md) |
| [Roman Numeral Converter](src/projects/02-algorithms/roman-numeral-converter) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/02-javascript-algorithms-and-data-structures/javascript-algorithms-and-data-structures-projects/roman-numeral-converter.english.md) |
| [Caesars Cipher](src/projects/02-algorithms/caesars-cipher) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/02-javascript-algorithms-and-data-structures/javascript-algorithms-and-data-structures-projects/caesars-cipher.english.md) |
| [Telephone Number Validator](src/projects/02-algorithms/telephone-number-validator) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/02-javascript-algorithms-and-data-structures/javascript-algorithms-and-data-structures-projects/telephone-number-validator.english.md) |
| [Cash Register](src/projects/02-algorithms/cash-register) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/02-javascript-algorithms-and-data-structures/javascript-algorithms-and-data-structures-projects/cash-register.english.md) |

## Front End Libraries

React + Vite apps; the Pomodoro Clock (originally on CodePen) uses p5.js.

| Project | Spec |
|---|---|
| [Random Quote Machine](src/projects/03-front-end/random-quote-machine) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/03-front-end-libraries/front-end-libraries-projects/build-a-random-quote-machine.english.md) |
| [Markdown Previewer](src/projects/03-front-end/markdown-previewer) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/03-front-end-libraries/front-end-libraries-projects/build-a-markdown-previewer.english.md) |
| [Drum Machine](src/projects/03-front-end/drum-machine) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/03-front-end-libraries/front-end-libraries-projects/build-a-drum-machine.english.md) |
| [JavaScript Calculator](src/projects/03-front-end/javascript-calculator) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/03-front-end-libraries/front-end-libraries-projects/build-a-javascript-calculator.english.md) |
| [Pomodoro Clock](src/projects/03-front-end/pomodoro-clock) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/03-front-end-libraries/front-end-libraries-projects/build-a-pomodoro-clock.english.md) |

## Data Visualization

D3 7 + Vite.

| Project | Spec |
|---|---|
| [Bar Chart](src/projects/04-data-visualization/bar-chart) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects/visualize-data-with-a-bar-chart.english.md) |
| [Scatterplot Graph](src/projects/04-data-visualization/scatterplot-graph) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects/visualize-data-with-a-scatterplot-graph.english.md) |
| [Heat Map](src/projects/04-data-visualization/heat-map) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects/visualize-data-with-a-heat-map.english.md) |
| [Choropleth Map](src/projects/04-data-visualization/choropleth-map) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects/visualize-data-with-a-choropleth-map.english.md) |
| [Treemap Diagram](src/projects/04-data-visualization/treemap-diagram) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects/visualize-data-with-a-treemap-diagram.english.md) |

## APIs and Microservices

Express 5 APIs, originally hosted on Glitch. Each also runs in the browser on the site.

| Project | Spec |
|---|---|
| [Timestamp Microservice](src/projects/05-apis/timestamp-microservice) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/05-apis-and-microservices/apis-and-microservices-projects/timestamp-microservice.en.md) |
| [Request Header Parser](src/projects/05-apis/request-header-parser-microservice) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/05-apis-and-microservices/apis-and-microservices-projects/request-header-parser-microservice.en.md) |
| [URL Shortener](src/projects/05-apis/url-shortener-microservice) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/05-apis-and-microservices/apis-and-microservices-projects/url-shortener-microservice.en.md) |
| [Exercise Tracker](src/projects/05-apis/exercise-tracker) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/05-apis-and-microservices/apis-and-microservices-projects/exercise-tracker.en.md) |
| [File Metadata Microservice](src/projects/05-apis/file-metadata-microservice) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/05-apis-and-microservices/apis-and-microservices-projects/file-metadata-microservice.en.md) |

## Information Security and Quality Assurance

Express 5 + MongoDB apps with Vitest/chai tests, originally hosted on Glitch. Each also runs in the browser on the site (IndexedDB instead of MongoDB).

| Project | Spec |
|---|---|
| [Metric-Imperial Converter](src/projects/06-security-qa/metric-imperial-converter) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/06-information-security-and-quality-assurance/information-security-and-quality-assurance-projects/metric-imperial-converter.english.md) |
| [Issue Tracker](src/projects/06-security-qa/issue-tracker) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/06-information-security-and-quality-assurance/information-security-and-quality-assurance-projects/issue-tracker.english.md) |
| [Personal Library](src/projects/06-security-qa/personal-library) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/06-information-security-and-quality-assurance/information-security-and-quality-assurance-projects/personal-library.english.md) |
| [Stock Price Checker](src/projects/06-security-qa/stock-price-checker) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/06-information-security-and-quality-assurance/information-security-and-quality-assurance-projects/stock-price-checker.english.md) |
| [Anonymous Message Board](src/projects/06-security-qa/anonymous-message-board) | [spec](https://github.com/freeCodeCamp/freeCodeCamp/blob/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/06-information-security-and-quality-assurance/information-security-and-quality-assurance-projects/anonymous-message-board.english.md) |

## Hackathons

| Project | Notes |
|---|---|
| [JAMstack Video–Audio Matcher](src/projects/07-hackathon/video-audio-matcher) | freeCodeCamp JAMstack hackathon, Nov 2018. Team project with Julien Demarque and Ahmed Ihsan Tawfeeq ([original repo](https://github.com/JulienDemarque/JAMstack-hackathon-video-audio-matcher)). |
