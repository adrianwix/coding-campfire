# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Hiring managers and engineers** evaluating Adrian's front-end craft. They skim fast, open a project or two, and should leave convinced he ships polished, working UI.
- **Fellow developers and freeCodeCamp learners** who come to play with the projects, see how they work, and read the code.

Both arrive from a link (CV, GitHub, social) and expect every project to work immediately, with no setup, sign-in or keys.

## Product Purpose

A static showcase site, hosted on GitHub Pages, that presents every project in this repository as a playable, working piece rather than a screenshot. It turns a 2018–2019 freeCodeCamp certification archive, since modernized to TypeScript, into a portfolio. Success means a visitor can reach any project in one click from the index and use it for real in the browser.

## Positioning

Every project runs live in the browser, including the Express and MongoDB backends, which are served by an in-browser service worker instead of a remote server. The repo also keeps an honest record of growth: the `original-2018` and `updated-2018` branches preserve the projects as first written and as first modernized, and the redesign happens on `main`.

## Operating Context

- Visitors land on the index from an external link, on desktop or phone, often with the sound off.
- Developers compare branches on GitHub and read the per-project code and freeCodeCamp spec links listed in `README.md`.
- Every project is an npm workspace (Node 22+). Browser projects use Vite. The Express projects keep their Node server and mocha/chai tests for local development.

## Capabilities and Constraints

**Scope: every project in the repo appears on the site (26).**

- JavaScript Algorithms and Data Structures (5): Palindrome Checker, Roman Numeral Converter, Caesars Cipher, Telephone Number Validator, Cash Register.
- Front End Libraries (5): Random Quote Machine, Markdown Previewer, Drum Machine, JavaScript Calculator, Pomodoro Clock (React 19; the Pomodoro Clock uses p5.js).
- Data Visualization (5): Bar Chart, Scatterplot Graph, Heat Map, Choropleth Map, Treemap Diagram (D3 7).
- APIs and Microservices (5): Timestamp, Request Header Parser, URL Shortener, Exercise Tracker, File Metadata (Express 5).
- Information Security and QA (5): Metric-Imperial Converter, Issue Tracker, Personal Library, Stock Price Checker, Anonymous Message Board (Express 5 + MongoDB).
- Hackathon (1): JAMstack Video–Audio Matcher, a team project with Julien Demarque and Ahmed Ihsan Tawfeeq (freeCodeCamp JAMstack hackathon, Nov 2018).

**Hosting:** GitHub Pages, static files only. It can't set custom response headers and runs no server.

**Backends run in a service worker (decided).** Each backend's `/api/...` requests are intercepted in the browser and answered by its existing route handlers through an Express-compatible adapter (or a browser router such as Hono). The Node server and mocha/chai tests keep working locally. Known consequences:

- MongoDB can't run in a browser. The six Mongoose apps use a Mongoose-like store over IndexedDB or memory covering `find`, `findOne`, `findById`, `save`, `updateOne`, `deleteOne/Many` and `countDocuments`. Data is per browser.
- The visitor's public IP isn't visible to the browser. The Request Header Parser must state this honestly, or use a public IP-echo service. Stock Price Checker likes count per browser, not per IP.
- URL Shortener: `node:dns` becomes DNS-over-HTTPS.
- Stock Price Checker: the freeCodeCamp quote proxy allows cross-origin requests and is called directly.
- File Metadata: multer is replaced by the browser's own `File` handling.
- The old server-rendered `views/*.html` pages and jQuery are gone: the Node servers are API-only and every UI is the site's React page.

**Hackathon app, two modes:** a recorded demo (the demo videos plus saved Claude analyses, labeled as recorded) and a live mode where visitors paste their own Anthropic API key. The site must show a clear declaration that the key stays in the browser, is sent only to Anthropic's API, and is never stored or logged.

**Data integrity:** charts use the original freeCodeCamp datasets. Never ship synthetic or illustrative data as real data. The `pixel-station-flow.html` study's temperatures and sample stock price are illustrative only.

## Brand Commitments

- **Binding visual brief:** `design/pixel-station/IMPECCABLE.md`, its mockups in `design/pixel-station/references/` and the motion and sound study `design/pixel-station/pixel-station-flow.html`. Future design work starts there.
- **Name: Coding Campfire** (matches the repo and the site URL). The hero headline is the author's own line: "The start of my developer journey from 2018, with a new coat of paint." "Pixel Station" and "Project Express" were working titles and are retired.
- Literal, fast navigation: every project is one click from the index. No intro gate, background music, fake scores or forced sequences.
- Sound is off by default and optional. Every state has a visual equivalent.

## Evidence on Hand

- Screenshots of the modernized builds: `docs/screenshots/` (01–11, including the backend request-flow GIF/HTML and the hackathon app).
- Hackathon demo videos and test media: `hackathons/jamstack-video-audio-matcher/` (public assets and test fixtures).
- Original freeCodeCamp spec links for every project: `README.md`.
- History: the `original-2018` and `updated-2018` branches.
- There are no testimonials, metrics, employer endorsements or usage numbers. Don't invent any.

## Product Principles

1. **Real or clearly labeled.** Everything that looks live is live. Recorded demos, examples and unavoidable limits (no IP, a browser-side database) are labeled as such.
2. **Working before decorative.** The scenery never blocks a project, adds a wait or replaces a working control.
3. **One click to anything.** All 26 projects are reachable from the index, each with a shareable URL.
4. **Preserve the work.** Keep each project's logic, freeCodeCamp test selectors, datasets and routes. The redesign reframes the projects; it doesn't rewrite what they do.
5. **Visitors' secrets stay theirs.** Nothing a visitor types in, API keys especially, leaves the browser except to the service it's meant for.

## Accessibility & Inclusion

From the original visual brief (`design/pixel-station/IMPECCABLE.md`): keyboard-only operation, strong focus visibility, 44 px tap targets, WCAG contrast, 200% zoom without page-level horizontal overflow, reduced motion honored (static scenes, instant state changes), a pause control for looping artwork, accessible data tables and keyboard and touch selection on charts, and the full project set reachable without sound or animation. Test at 360, 768 and 1440 px.
