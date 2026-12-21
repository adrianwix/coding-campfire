# Chart datasets

The five Data Visualization projects read these files from the site itself (`<base>data/<file>`, through
`src/site/datasets.ts`), so the charts no longer depend on raw.githubusercontent.com. Each file is an
unmodified copy of freeCodeCamp's project data, downloaded once on 2026-12-21 from the URL the project
used before. Don't edit them by hand; to refresh one, download it again from its URL and update the hash.

## `gdp.json` (11 Bar Chart)

- Downloaded from: https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json
- Data: US GDP, quarterly 1947–2015, billions of dollars, seasonally adjusted annual rate. The file names Federal Reserve Economic Data (FRED), series GDP, as its source.
- SHA-256: `902b6caacf2b01461fc3313dce856bd96232afc8b582c4c31448f5a20377fe01`

## `cyclists.json` (12 Scatterplot Graph)

- Downloaded from: https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json
- Data: The 35 fastest climbs of Alpe d'Huez with any doping allegation; each allegation carries its own source link (`URL`, mostly Wikipedia).
- SHA-256: `5aeefb9b6f2c1060e13369671d5e9bc384326ac38cbfae71d3d38257c0b26950`

## `global-temperature.json` (13 Heat Map)

- Downloaded from: https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json
- Data: Monthly global land-surface temperature, 1753–2015, as variance from an 8.66 °C base. The file names no upstream source.
- SHA-256: `f722086a4e006ea538933f242c4b0cff8347f707e5caf7acc3a5ddc01d45dbd9`

## `counties.json` (14 Choropleth Map)

- Downloaded from: https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/counties.json
- Data: US county, state and nation geometry as TopoJSON, already projected (Alaska and Hawaii inset).
- SHA-256: `46b171a91284999ce348a7e88abb3c6a40090ba8d47c4f36583094f864a7e38f`

## `education.json` (14 Choropleth Map)

- Downloaded from: https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/for_user_education.json
- Data: Adults 25 and over with a bachelor's degree or higher, 2010–14, by county. freeCodeCamp's project cites the USDA Economic Research Service: https://www.ers.usda.gov/data-products/county-level-data-sets/download-data.aspx
- SHA-256: `e6dcefb06a1b2f5b46a3e37381877420999fc88be5ab16d4fef14477ac250d47`

## `video-game-sales.json` (15 Treemap Diagram)

- Downloaded from: https://raw.githubusercontent.com/freeCodeCamp/testable-projects-fcc/a80ce8f9/src/data/tree_map/video-game-sales-data.json
- Data: Top 100 video games by sales, in millions of copies. The project's original cdn.rawgit.com URL for the same commit is dead.
- SHA-256: `7e2cda556c7fd569b5a399f0217a2bec658483abbe55f61441b18f65d07c8e4a`

## Licences

- **testable-projects-fcc** (`counties.json`, `education.json`, `video-game-sales.json`): BSD-3-Clause, as
  published in freeCodeCamp/testable-projects-fcc and its fork no-stack-dub-sack/testable-projects-fcc.
- **ProjectReferenceData** (`gdp.json`, `cyclists.json`, `global-temperature.json`): the repository has no
  licence file. freeCodeCamp publishes it as the reference data for these curriculum projects; it is copied
  here only to serve this portfolio's charts, with the attribution above, and each chart links its source.
