# Pomodoro Clock

Built on CodePen in 2018: https://codepen.io/adrianwix/pen/ZoVdJd

Rebuilt in React and TypeScript for Coding Campfire: a carriage window with a sleeping tiger beside a focus and break timer (25 + 5 minutes by default, adjustable while idle), counted from a deadline so a throttled tab stays on time. It keeps freeCodeCamp's 25 + 5 Clock ids. The bell (`media/bell.wav`) is rendered by `scripts/render-bell.mjs` and only rings with Sound on. The 2018 version drew two p5.js clocks; it lives on the `original-2018` branch.

## Run

One of the routes of the site (`/pomodoro-clock`):

```sh
npm install                 # once, at the repo root
npm run dev                 # http://localhost:5173/pomodoro-clock
```

Build the whole site with `npm run build`; the code is in `src/projects/03-front-end/pomodoro-clock`.
