# Treemap Diagram

freeCodeCamp Data Visualization project: a treemap of the top 100 video game sales. Built with [D3](https://d3js.org/), Vite and TypeScript.

Original project spec and user stories: https://github.com/freeCodeCamp/freeCodeCamp/tree/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects

## Run

```sh
npm install
npm run dev      # http://localhost:5115
npm run build    # typecheck + production build into dist/
npm run preview  # serve the build on http://localhost:5115
```

The freeCodeCamp test suite script (`testable-projects-fcc`) is still loaded from its CDN in `index.html`.
Data is fetched at runtime from the testable-projects-fcc repo (pinned commit) on raw.githubusercontent.com; the original cdn.rawgit.com URL is dead (rawgit shut down), so the same commit is fetched from raw.githubusercontent.com instead.
