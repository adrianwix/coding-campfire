# video-audio-matcher {

Greetings from Team Haptreyscorwix, and welcome to video-audio-matcher.
This app was built by our team for the online JAMstack hackathon 2018 and is the winner of the 1st place and winner of the Clarifai API sponsor!
This app allows you to quickly found suitable music for your video. It is using AI image recognition on your video to determine a best fitting musical genre to it. You can then play the song of your choice along your video. See a live demo [here][1]?.

## Modernized stack (2026)

The original services are gone, so the app was rebuilt on a current stack with the same look and behavior:

- **Clarifai was replaced by Claude Haiku 5.5** (`claude-haiku-5-5`, official Anthropic TypeScript SDK). Claude cannot take video, so the browser grabs six frames from the video (video element + canvas; for remote videos the host must allow CORS, otherwise upload the file from your computer), sends them as JPEG base64 to the server, and Claude returns concepts per frame as structured output. The same genre-matching logic (`src/shared/genre-to-descriptive.ts`) turns the concepts into a genre. The API key stays on the server.
- **Hasura was replaced by an Express 5 + TypeScript API** (`src/server/`) with Mongoose + MongoDB: `GET /api/genres`, `GET /api/songs?keyword=`, `POST /api/songs`, plus `POST /api/analyze`.
- **react-static + Apollo were replaced by Vite + React + react-router** (TypeScript), still using styled-components, Font Awesome and Bootstrap.

## Run

```
$ npm install
$ cp .env.example .env   # set ANTHROPIC_API_KEY
$ npm run dev            # Express on :3070 + Vite on :5120 (open http://localhost:5120)
```

Production: `npm run build` then `npm start` (Express serves the built client and the API on :3070).
Other scripts: `npm run typecheck`, `npm run preview`.

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | Required for video analysis. Without it `/api/analyze` returns a clear error that the UI shows. |
| `MONGO_URI` | MongoDB connection string. If unset, an in-memory MongoDB is used (data is lost on restart). |
| `PORT` | Express port (default 3070). |

On startup the genres from `genre-to-descriptive.ts` are seeded if the database is empty, with a few placeholder songs by Kevin MacLeod ([incompetech.com](https://incompetech.com), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The team's original 2018 song data was lost; there are no placeholders for rock and folk. Register your own on the "Register Songs" page.

## Related

- [Vite][2] - Build tool and dev server
- [React Router][3] - Routing
- [Anthropic Claude][4] - AI image understanding (Claude Haiku 5.5); originally [Clarifai][11]
- [Express][5] with [Mongoose][12] - API and storage; originally [Hasura][13]
- [styled-components][6] - Stylizing React components
- Originally built with [React Static][14], [React Apollo][15], [Prettier][7] and [Travis CI][8]

## Project Reference

- [Our App][1] - Where our app is hosted
- [Our Trello][9] - Project management
- [Our Figma][10] - Basic UI mock-up

      	## License

The MIT License (MIT)
Copyright (c) 2018 Team Haptreyscorwix

> :fork_and_knife: Fork away!

# }

[1]: https://zealous-curran-ccefa0.netlify.com
[2]: https://vite.dev
[3]: https://reactrouter.com
[4]: https://www.anthropic.com/claude
[5]: https://expressjs.com
[6]: https://github.com/styled-components/styled-components
[7]: https://github.com/prettier/prettier
[8]: https://travis-ci.org
[9]: https://trello.com/b/IRt2kuYk/jamstack-hackathon-video-audio-matcher
[10]: https://www.figma.com/file/U0WP1Bju8ZRfYtKaouYQ2LiF/UI?node-id=0%3A1
[11]: https://github.com/Clarifai/clarifai-javascript
[12]: https://mongoosejs.com
[13]: https://github.com/hasura
[14]: https://github.com/nozzle/react-static
[15]: https://github.com/apollographql/react-apollo
