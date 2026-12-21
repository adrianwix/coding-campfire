# Pixel Station — implementation brief for Impeccable UI

Build a responsive, playable portfolio of all 26 projects in this repository: my freeCodeCamp certification projects plus the hackathon app. Use the three PNGs as visual direction and pixel-station-flow.html as a motion and sound study. Start with the index and one complete drum-machine route, establish reusable components, then implement the rest. Inspect the existing repository first. Preserve working project logic, required test selectors, original datasets and routes where available. Flag missing sources. Screenshots alone cannot supply working apps or complete datasets.

## What to keep

Open on an illustrated mountain railway at golden hour. A little ginger cat reappears across projects. The train and landscape should feel like a place visitors can return to. Keep navigation literal and fast. Every project is one click from the index. No intro gate, background music, fake scores or forced travel sequence.

Use 00-index.png for the navigation and ticket grid, 01-pomodoro.png for the illustrated split view and 02-drums.png for tactile controls. Build real text, links and inputs. Commission or draw separate scene layers, object sprites and animation frames. Avoid embedding whole mockups in production. Remove invented markings and duplicate ticket numbers. Use only a single consistent 01–26 index and meaningful English labels. Treat Pixel Station and Project Express as working titles.

- Paper #FFF3D6, ink #30192A, active ticket #FFCF53, signal orange #FF7143, deep red #B93412 for links, forest #286052. Use ink on light colors and cream on deep red.
- Try a locally hosted chunky bitmap face like Jersey 10 for headings and timer digits, a readable sans for labels and prose, and tabular mono for values. Test 64/40 px desktop/mobile headings, 16–18 px body. Keep chart annotations at least 12 px.
- 1280 px maximum content width. Use 24–48 px page gutters, 16 px on phones. Fine 2 px ink rules and 4 px hard shadows on pressable objects. Use square pixel clusters, nearest-neighbor rendering and integer sprite scales.
- Index order is fixed and follows the curriculum order in the root README, numbered 01–26. Filter All, Algorithms (01–05), Front End (06–10), Data (11–15), APIs (16–20), Security & QA (21–25), Hackathon (26). Use five columns on wide screens, three on tablet, two compact columns on phones. Drop side stubs before shrinking labels. At narrow widths put the title above the train. Keep the train and cat in frame. 
- Detail header has Projects, number, title, Next project and Sound. Restore the last filter and focus when returning. Give each project a shareable URL. On phones shorten artwork above controls and keep the main action in reach.

## Project screens

Nine projects and the shared Request Flow have worked-out screens below, grouped by section. The other seventeen projects have no screen design yet: build them from the same components and flag them for a design pass. Every project runs for real on the static site; the Express backends run in an in-browser service worker (see PRODUCT.md).

| Project | Composition and behavior | Motion and optional sound |
|---|---|---|
| Algorithms: Palindrome Checker, Roman Numeral Converter, Caesars Cipher, Telephone Number Validator, Cash Register | No screen design yet. | — |
| Pomodoro Clock | Carriage window left, timer right. Focus 25 and break 5 minutes, adjustable while idle. Start, pause, resume, reset. Calculate remaining time from a deadline. Fill one tomato per completed focus session. | Steam rises in four frames. The cat wakes when focus ends. One soft two-note arrival bell, no ticking. |
| Drum Machine | A platform DJ beside a 3×3 sampler. Q W E / A S D / Z X C with the exact labels in the study. Add a second kit, volume and last-hit readout. Support touch chords and keyboard. | Depress 4 px on strike, recover in 140 ms. Burst of square stars. One voice per hit, no extra click. |
| JavaScript Calculator | A compact ticket machine with a pale green LCD. Show the expression above the result. Keep AC, CE, decimal, wide zero and tall equals. A paper receipt holds recent calculations and collapses below on mobile. | Equals advances the receipt by one line with a brief printer chirp. Show a recoverable divide-by-zero message. |
| Markdown Previewer | A travel notebook. Balanced resizable source and preview panes, edit/preview tabs on small screens. Preserve text and cursor. Sanitize rendered content, handle broken images, support code blocks and copy. | A tiny bookmark moves on save. No typing sounds. |
| Random Quote Machine | A postcard on a wooden station counter. Put the quote first, then attribution. New quote, Copy and Share. Avoid immediate repeats. | Stamp lands once on a new quote with a dry tap. Announce the full text immediately. |
| Bar Chart (US GDP) | Wide quarterly bar chart with zero baseline, unclipped dollar units and a persistent selection strip. Reproduce Q1 1997 at $8,402.1 billion with the original dataset. | Selected bar changes to vermilion and gets an outline. Silent scrubbing. |
| Scatterplot Graph | No screen design yet. Same data-view rules as the other charts. | — |
| Heat Map | Use the study’s matrix layout. Restore all 12 months and 1753–2015 source coverage. Center a diverging scale on 8.66 °C when showing differences. Show absolute value and difference together. January 1878 reads 8.02 °C, −0.64 °C. | Move a one-cell outline. Provide a year window on phones. Never play sound per cell. |
| Choropleth Map (US counties) | Accurate US county geometry, Alaska and Hawaii insets, sequential color ramp and a searchable county detail panel. Show adults 25+ with a bachelor’s degree or higher, 2010–14. Check Franklin County, WA at 15.4%. | A small location pin drops on explicit selection. Keep the selected boundary visible. |
| Treemap Diagram (game sales) | Top 100 treemap. Area represents sales and color represents platform. Place a filterable platform legend above the tiles. Hide labels that do not fit. Provide ranked list and pinned details. Check Wii Fit on Wii at 22.7 in the source units. | Selection outlines the tile. Preserve positions during hover. Optional cartridge click on filter change. |
| Request Flow (shared by the API and Security & QA sections) | Explains how the backend projects handle a request; each backend project also has its own working page. Use the interactive node diagram in the latest prototype. Show separate branches from the handler to each dependency and return each result to the handler. Preserve draggable pixel sprites, pan, zoom, Fit, Arrange, Back, speed selection and keyboard controls. Stack the diagram vertically on phones. Show the current method, route and payload in text. Timestamp runs through Express and handler. URL shortener adds DNS then MongoDB. Stock price adds proxy then MongoDB. Show the response returning through the handler. Keep Play, Pause, Step, Reset and service selection. | Orange parcel outbound, mint on return, with direction arrows and stage labels. One bell on arrival. Runs against the in-browser backends; label anything that is a recorded example. |
| APIs: Timestamp, Request Header Parser, URL Shortener, Exercise Tracker, File Metadata | No screen design yet. | — |
| Security & QA: Metric-Imperial Converter, Issue Tracker, Personal Library, Stock Price Checker, Anonymous Message Board | No screen design yet. | — |
| Hackathon: JAMstack Video–Audio Matcher | No screen design yet. Two modes: a recorded demo labeled as recorded, and a live mode with the visitor's own Anthropic API key, shown with a clear statement that the key stays in the browser, goes only to Anthropic's API and is never stored or logged. | — |

## Interaction and acceptance checks

Default sound off. Unlock Web Audio on user action. Give mute immediate effect, retain preference and provide visual equivalents. Keep interface sounds quieter than drums. Use short triangle tones and filtered noise. No hover sounds. Honor reduced motion with static scenes and instantaneous state changes. Offer pause for looping artwork.

For data views keep scenery outside the plot. Use accurate vector geometry, visible units, source links, keyboard selection, touch pinning and an accessible table. Never ship the study’s synthetic temperatures or sample stock price as live data.

Test at 360, 768 and 1440 px, 200% zoom, keyboard only, touch and reduced motion. Check 44 px tap targets, strong focus visibility, contrast and no page-level horizontal overflow. Verify audio on phone and desktop speakers. Confirm the full project set is reachable without sound or animation. The supplied HTML study had logic checks only. Verify its rendering and sound in a browser before matching it.
