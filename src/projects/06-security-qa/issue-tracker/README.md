**FreeCodeCamp**- Information Security and Quality Assurance
------

# Issue Tracker

The user stories are listed on the app's home page (`views/index.html`).

## Run

```
npm install
npm run dev -w issue-tracker    # from the repo root (npm workspaces)
# or, inside this folder:
npm install && npm run dev
```

Environment (see `.env.example`):

- `MONGO_URI` — MongoDB connection string. If unset, an in-memory MongoDB (`mongodb-memory-server`) is started and data is lost on exit.
- `PORT` — default 3062.

- `npm test` — functional tests (mocha, `--ui tdd`; uses the in-memory MongoDB unless `MONGO_URI` is set)
- `npm run typecheck`

The old freeCodeCamp Glitch test hooks (`test-runner.js`, `assertion-analyser.js`, `/_api/*`) and the `zombie` browser tests were removed.
