
# API Project: File Metadata Microservice for freeCodeCamp

###    User stories:
1. I can submit a form that includes a file upload.
2. The from file input field  has the "name" attribute set to "upfile". We rely on this in testing.
3. When I submit something, I will receive the file name and size in bytes within the JSON response

### Usage :
* Go to the main page, and upload a file using the provided form.

### Hint:
* To handle the file uploading you should use the [multer](https://www.npmjs.com/package/multer) npm package.

## Run

The route handlers live in `src/core.ts` and run in two places:

- **On the site** (`/file-metadata-microservice`), served by an in-browser service worker, at `_api/file-metadata-microservice/...`: `npm run dev`, then http://localhost:5173/file-metadata-microservice.
- **On Node** (Express): `npm run api -- file-metadata-microservice` (add `--watch` to reload) listens on http://localhost:3055. The server is API-only (`GET /` just names the project). The UI is the site's React page: run `npm run dev:node` in another terminal and open `http://localhost:5173/<project>`.

In the browser the page hands the `File` to the in-browser backend; nothing is uploaded anywhere. The Node server uses multer (in memory).

```sh
npm install                 # once, at the repo root
npx vitest run src/projects/05-apis/file-metadata-microservice   # Node tests (chai-http) and the in-browser backend's tests
```

Env vars (see `.env.example`): `PORT` (default 3055).
