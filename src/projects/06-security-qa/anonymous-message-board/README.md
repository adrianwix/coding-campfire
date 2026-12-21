**FreeCodeCamp**- Information Security and Quality Assurance
------

Project Anon Message Board

1) Set `NODE_ENV` to `test` when running tests (the test file does this itself); `MONGO_URI` points to your database (in `.env`).
2) Routing lives in `src/routes/api.ts`.
3) Security features (helmet: same-origin frames, no DNS prefetching, same-origin referrer) are in `src/server.ts`.
4) Functional tests are in `tests/2_functional-tests.ts`.

### Run

```
npm install
npm run dev -w anonymous-message-board      # or: npm start (inside this folder)
npm test -w anonymous-message-board
npm run typecheck -w anonymous-message-board
```

Environment (see `.env.example`):

- `MONGO_URI`: MongoDB connection string. If unset, an in-memory MongoDB is started.
- `PORT`: defaults to 3065.
- `NODE_ENV=test`: `POST /api/threads/:board` returns the new thread as JSON instead of redirecting to `/b/general/`.
