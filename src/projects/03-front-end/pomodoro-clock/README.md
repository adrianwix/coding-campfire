# Pomodoro Clock

Built on CodePen in 2018: https://codepen.io/adrianwix/pen/ZoVdJd

Rebuilt in React and TypeScript for Pixel Station: a carriage window with a sleeping cat beside a focus and break timer (25 + 5 minutes by default, adjustable while idle), counted from a deadline so a throttled tab stays on time. It keeps freeCodeCamp's 25 + 5 Clock ids. The bell (`media/bell.wav`) is rendered by `scripts/render-bell.mjs` and only rings with Sound on. The 2018 version drew two p5.js clocks; it lives on the `original-2018` branch.

## Run

```sh
npm install
npm run dev      # http://localhost:5110
npm run build    # typecheck + production build into dist/
npm run preview  # serve the build on http://localhost:5110
```

Styles live in `src/style.sass` (compiled by Vite through the `sass` package).

User stories from the pen:

- I can start a 25 minute pomodoro, and the timer will go off once 25 minutes has elapsed.
- I can reset the clock for my next pomodoro.
- I can customize the length of each pomodoro.
