**FreeCodeCamp**- Information Security and Quality Assurance
------

# Metric/Imperial Converter

The user stories are listed on the app's home page (`views/index.html`).

## Run

```
npm install
npm run dev -w metric-imperial-converter    # from the repo root (npm workspaces)
# or, inside this folder:
npm install && npm run dev
```

Serves on `PORT` (default 3061). No database. See `.env.example`.

- `npm test` — unit + functional tests (mocha, `--ui tdd`)
- `npm run typecheck`

The old freeCodeCamp Glitch test hooks (`test-runner.js`, `assertion-analyser.js`, `/_api/*`) were removed.
