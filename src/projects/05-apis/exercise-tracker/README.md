# Exercise Tracker REST API

#### A microservice project, part of Free Code Camp's curriculum

### User Stories

1. I can create a user by posting form data username to /api/exercise/new-user and returned will be an object with username and \_id.
2. I can get an array of all users by getting api/exercise/users with the same info as when creating a user.
3. I can add an exercise to any user by posting form data userId(\_id), description, duration, and optionally date to /api/exercise/add. If no date supplied it will use current date. Returned will the the user object with also with the exercise fields added.
4. I can retrieve a full exercise log of any user by getting /api/exercise/log with a parameter of userId(\_id). Return will be the user object with added array log and count (total exercise count).
5. I can retrieve part of the log of any user by also passing along optional parameters of from & to or limit. (Date format yyyy-mm-dd, limit = int)


## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/exercise-tracker`), served by an in-browser service worker, at `_api/exercise-tracker/...` with IndexedDB instead of MongoDB: `npm run dev`, then http://localhost:5173/exercise-tracker.
- **On Node** (Express, Mongoose): `npm run api -- exercise-tracker` (add `--watch` to reload) listens on http://localhost:3054. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

Users and exercises are stored in this browser (IndexedDB); the page has a "Reset this project's data" button.

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/05-apis/exercise-tracker   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3054); `MONGO_URI`, a MongoDB connection string. If it is unset, an in-memory MongoDB is started.
