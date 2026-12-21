# Pomodoro Clock

Built on CodePen in 2018: https://codepen.io/adrianwix/pen/ZoVdJd

Vite + TypeScript, Sass and [p5.js](https://p5js.org/) (instance mode), Bootstrap and normalize.css from npm.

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
