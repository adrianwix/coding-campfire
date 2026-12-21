# Bar Chart

freeCodeCamp Data Visualization project: a bar chart of United States GDP over time. Built with [D3](https://d3js.org/) (plus jQuery for the data request), Vite and TypeScript.

Original project spec and user stories: https://github.com/freeCodeCamp/freeCodeCamp/tree/746925eb4bc8c465ba67dc9096d649f7df917529/curriculum/challenges/english/04-data-visualization/data-visualization-projects

## Run

```sh
npm install
npm run dev      # http://localhost:5111
npm run build    # typecheck + production build into dist/
npm run preview  # serve the build on http://localhost:5111
```

The freeCodeCamp test suite script (`testable-projects-fcc`) is still loaded from its CDN in `index.html`.
Data is fetched at runtime from freeCodeCamp's ProjectReferenceData repo on raw.githubusercontent.com.
