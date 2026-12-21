---
name: Coding Campfire
description: A golden-hour mountain railway where each of the 26 projects is a ticket you can ride for real.
colors:
  paper: "#FFF3D6"
  paper-deep: "#FFE9BD"
  paper-card: "#FFFAF0"
  paper-bright: "#FFFCF2"
  white: "#FFFFFF"
  paper-dim: "#E9D6C3"
  ink: "#30192A"
  ink-soft: "#5B3F52"
  ink-mute: "#7D6573"
  ink-lift: "#4A2B3F"
  ink-lift-2: "#432638"
  ticket-yellow: "#FFCF53"
  active-pale: "#FFF6D0"
  signal-orange: "#FF7143"
  deep-red: "#B93412"
  red-deep: "#7A2210"
  forest: "#286052"
  forest-deep: "#1C4038"
  forest-lit: "#3F7F6A"
  focus-blue: "#1665BB"
  blue: "#3E6FA8"
  violet: "#5E3F7A"
  sky: "#8CC4DE"
  stone: "#A396A4"
  lamp-on: "#4FD06A"
  lcd: "#CFE8B4"
  lcd-ink: "#3D4A33"
  mint: "#BADEAA"
  peach: "#FFBD94"
  butter: "#FFDF89"
typography:
  display:
    fontFamily: "'Jersey 10', 'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "96px"
    fontWeight: 400
    lineHeight: 0.82
    letterSpacing: "0.01em"
  headline:
    fontFamily: "'Jersey 10', 'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 400
    lineHeight: 0.95
  headline-compact:
    fontFamily: "'Jersey 10', 'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "'Jersey 10', 'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.25
  value:
    fontFamily: "'Atkinson Hyperlegible Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: "'tnum'"
  annotation:
    fontFamily: "'Atkinson Hyperlegible Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: "0px"
  key: "6px"
  housing: "10px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  gutter: "clamp(16px, 3.2vw, 48px)"
  max-width: "1280px"
components:
  ticket:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 12px 14px 18px"
    height: "196px"
  ticket-hover:
    backgroundColor: "{colors.ticket-yellow}"
  filter:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "0 14px"
    height: "44px"
  filter-active:
    backgroundColor: "{colors.signal-orange}"
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.signal-orange}"
    textColor: "{colors.ink}"
  button-hover:
    backgroundColor: "{colors.ticket-yellow}"
  input:
    backgroundColor: "{colors.paper-bright}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
    height: "48px"
  sound-toggle-on:
    backgroundColor: "{colors.ticket-yellow}"
    textColor: "{colors.ink}"
    height: "44px"
  data-view-card:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    padding: "24px 28px 22px"
  departure-board:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "16px 18px 18px"
---

# Design System: Coding Campfire

## Overview

**Creative North Star: "The Golden-Hour Branch Line"**

The site is a small mountain station at the end of the day. The index is the ticket office: six railway lines, one per curriculum section, each carrying numbered paper tickets 01 to 26 that open a working project in one click. Every project page is a stop on that line, rebuilt as an object you would find there (a ticket machine, a carriage window, a postcard on the counter, a map board), but the object always serves the working project and never stands in for it.

The materials are warm paper, dark plum ink and pixel art drawn in code. Everything pressable is cut from paper with a 2 px ink rule and a hard offset shadow, and it presses into the page when activated. The pixel art comes from one shared palette at whole-number scales, so the train, the young tiger and the 26 ticket icons all look like one place. The motion is stepped, the way sprites move, and it stops completely for visitors who ask for reduced motion.

The world rejects intro gates, background music, fake scores, forced travel sequences and decoration inside data. The product truth (audiences, scope, the in-browser backends) lives in PRODUCT.md; the binding brief is `design/pixel-station/IMPECCABLE.md`; the sixteen designed-but-unbuilt screens are in `design/pixel-station/screens.md`.

**Key Characteristics:**
- Warm paper ground, plum ink, one yellow for "you are here", one orange for "chosen".
- Hard offset shadows and square corners on paper objects; nothing blurs.
- Pixel art drawn in code, nearest-neighbour, integer scales, one palette.
- Chunky bitmap display face for headings and digits; a hyperlegible sans for everything read.
- Sound off by default; every sound and motion has a visual or static equivalent.

## Colors

A late-afternoon palette: cream paper, plum ink, and a few saturated signal colours, each with one job. Each colour below is a `--ps-*` custom property in `src/site/styles/site.css` (Ticket Yellow is `--ps-active`, Signal Orange `--ps-signal`, Deep Red `--ps-link`, Focus Blue `--ps-focus`; the rest share their name here) and a key of `colors` in `src/site/tokens.ts` for TypeScript.

### Primary
- **Ticket Yellow** (#FFCF53): the hover and focus fill of tickets, filters, buttons and chips; the "on" state of the Sound switch; text selection. It means "this is under your hand".
- **Signal Orange** (#FF7143): the chosen state (the active filter, the primary kit button), the Front End line, the outbound request parcel.

### Secondary
- **Deep Red** (#B93412): links, the Previous and Next project links, the project number on its sign, field errors and the APIs line. Cream text on it, never ink.
- **Forest** (#286052): the Data line, the form `accent-color`, the calculator housing, JSON strings.

- **Pale Ticket Yellow** (#FFF6D0): the face of a focused text field.
- **Red In Shade** (#7A2210): error text on the LCD green, where Deep Red falls short of AA; the palette's red in shade.
- **Deep Forest** (#1C4038) and **Forest Lit** (#3F7F6A): the calculator's LCD bezel; a hovered bar in the bar chart.

### Tertiary
- **Line colours**: each of the six railway lines owns a stub colour with the text colour that passes AA on it (catalog.ts): Algorithms Blue (#3E6FA8, cream text), Front End orange (ink text), Data forest (cream), APIs deep red (cream), Security & QA Violet (#5E3F7A, cream), Hackathon yellow (ink). Violet also marks JSON literals.
- **Mint** (#BADEAA), **Peach** (#FFBD94), **Butter** (#FFDF89): soft fills on light ground (Live and Your-key source tags, success readouts, drum pads and calculator keys, book spines) and the "ok" and "error" values on dark boards and code.
- **Sky** (#8CC4DE): section titles in code blocks; the palette's sky blue.
- **Stone** (#A396A4): an unlit lamp, and the shadow an ink panel casts on paper.
- **Lamp Green** (#4FD06A): a lit "ok" lamp, always inside a 2 px ink rule.
- **LCD Green** (#CFE8B4) with **LCD Ink** (#3D4A33): calculator and drum-machine readouts.
- **Focus Blue** (#1665BB): the focus ring and nothing else.

### Neutral
- **Paper** (#FFF3D6): the page, tickets, buttons and the chrome.
- **Paper Deep** (#FFE9BD): recessed paper surfaces.
- **Paper Card** (#FFFAF0): the data-view card behind every chart.
- **Paper Bright** (#FFFCF2): text fields and code panels, the palette's highlight.
- **Ink** (#30192A): all text, every rule and every shadow.
- **Ink Soft** (#5B3F52): secondary text, hints, ranges, the footer.
- **Ink Mute** (#7D6573): placeholder text, on paper, card, bright paper and white only (4.8:1 on paper; it fails AA on Paper Deep).
- **Ink Lift** (#4A2B3F, #432638): the two halves of a split-flap tile and the inner rule of a departure board.
- **White** (#FFFFFF): a hovered text field, and (at 20 or 45%) the bevel highlight on moulded keys.
- **Paper Dim** (#E9D6C3): secondary text on ink (board keys, a board's empty line, the characters the Caesar cipher passes through, chart source notes, code comments).
- **Ink strengths**: `--ps-ink-12` (wells, gridlines, faint fills), `--ps-ink-20` (hairline dividers, bevel shade), `--ps-ink-35` (dashed rules, underlines), `--ps-ink-45` (strong dashed rules). Any other tint is `color-mix` of a token.

### Named Rules
**The Token Rule.** Every colour in the site and the projects is a `--ps-*` token (in TypeScript, `colors` from `src/site/tokens.ts`), an art colour, or a data scale. Stylesheets never carry a hex, `rgb()` or named colour; tints are the ink and white strengths above or `color-mix` of a token. A new colour is a new token, added to site.css, tokens.ts and this file together. `src/site/tokens.test.ts` checks that site.css and tokens.ts agree and fails on a literal anywhere else.

**The One Palette Rule.** Every sprite draws from the 27 keys in `src/site/art/palette.ts`; painted scenery draws from the named `scene` (golden hour) and `dusk` (the drum machine's platform) palettes in `src/site/art/landscape.ts`. New art adds rows of those keys, never a new hex. CSS that draws art (a wooden counter, a stone milestone, a payphone, a notebook's binding) uses the same colours as `--ps-art-<name>` and `--ps-scene-<name>` from `src/site/styles/palette.css`, never the UI tokens' look-alikes.

**The Data-Scale Rule.** A chart's colour scale encodes data, so it is a named constant in that chart's module rather than a token: the choropleth's nine-step ramp and no-data fill (choropleth-map/src/data.ts), the heat map's diverging ramp (heat-map/src/main.ts) and the treemap's platform fills (treemap-diagram/src/data.ts). Marks, outlines and label colours around a scale still come from `colors`.

**The Ink-On-Light Rule.** Ink goes on paper, yellow, orange, mint, peach and butter; cream goes on deep red, forest, blue and violet. Line colours carry their paired text colour from catalog.ts.

### Night

The station after dark: the same tokens with a second value, set as `light-dark(<day>, <night>)` in site.css and as `nightColors` in tokens.ts (site.test.ts keeps them equal). The page follows the system's colour scheme until the visitor uses the Day/Night switch in the header (stored as `pixel-station:theme`; choosing the system's own scheme again clears it). An inline script in index.html sets `<html data-theme>` before the first paint.

- **Paper becomes night ink** (#1C1320 page, #150E18 recessed, #251A2A card, #2B1F30 fields), warm plum rather than grey. **Ink becomes parchment** (#F3E4C8, soft #CDB9A5, mute #A7907F).
- **Every fill flips its lightness and keeps its hue**, so the Ink-On-Light Rule holds unchanged: the light fills (yellow #7D5512, orange #B0441C, mint #2E4A33, peach #5A2E22, butter #4F3E16) go deep and carry parchment; the dark fills (link #FF8F6E, forest #8FC7A8, blue #8EB4E6, violet #C3A6E0) go light and carry night ink. Focus is #78AEF5. Lit objects (LCD, lamp, stone, sky) are the same day and night.
- **Shadows** are cast in `--ps-cast`, the page's ink resolved on `<html>`: parchment at night.
- **The Day-Object Rule.** Boards, code panels and machines (departure boards, the till, the payphone, the calculator, the cipher wheel, the milestone, the mirror, the choropleth's counties) keep their day colours at night: they set `color-scheme: light` (or the `.ps-day` class), so the tokens inside them resolve to day. Their shadow still follows the page.
- **Charts** draw page-facing marks with `vars` (CSS variables, through `style`), so they switch live; marks on a data colour keep the fixed hex. The data scales do not change.
- **Glyphs.** A one-colour sprite in ink or link red is a glyph (`.ps-glyph`): at night it takes the text colour or the night link.
- **The hero at night** is relit, not redrawn: the land, the train and the camp are painted in day colours and lit again by moonlight (`night.moonlight` plus `night.ambient`), by the platform lantern and by the fire (`night.fire`, four dithered rings, drawn towards the day `firelight` twins). Window glass, the headlamp and the lantern keep their day colours. A deep-blue sky (`night.skyBands`) with seeded stars, a few that twinkle, a full moon, embers that climb higher than by day. Paused or reduced, it is one lit frame.
- The thank-you vignettes and the project paintings (the pomodoro window, the observation car) stay as painted: lit pictures on the dark page.

## Typography

**Display Font:** Jersey 10 (fallback Atkinson Hyperlegible Next, system-ui), self-hosted woff2. A chunky bitmap face for headings, ticket numbers, line names and timer or calculator digits only.
**Body Font:** Atkinson Hyperlegible Next 400/700 (fallback system-ui), self-hosted. Everything people read or press.
**Label/Mono Font:** Atkinson Hyperlegible Mono 400/700 (fallback ui-monospace), self-hosted, with tabular numerals for values, ranges, JSON and chart readouts.

### Hierarchy
- **Display** (400, 96 px, 0.82 line height): the index hero title on wide screens only (64 px on tablets, 40 px on phones).
- **Headline** (400, 64 px desktop / 40 px at 720 px and below, about 0.9–0.95 line height): the project title and the Project index heading.
- **Title** (400, 36 px; 30 px on phones): line names, console titles, the brand name; 40 px for data-view titles.
- **Body** (400, 17 px, 1.55): base text; 14–16 px for hints and descriptions.
- **Label** (700, 15–18 px sans): buttons, filters, ticket names, field labels. Ticket stubs and departure-board keys are the only uppercase text (13–14 px, 0.04–0.06 em tracking).
- **Value** (700, 15–18 px mono, tabular): readouts, ticket ranges, the selection strip.
- **Annotation** (400, 12 px mono): the floor for chart labels and legends.

### Named Rules
**The Bitmap-Is-For-Signs Rule.** Jersey 10 is for headings, numbers and digits that would be painted on a station sign. Sentences, labels and controls are always set in Atkinson.

## Layout

Content sits in a 1280 px column with fluid gutters of 16–48 px (`clamp(16px, 3.2vw, 48px)`); the hero scene and the chrome rules run full bleed. All chrome and kit sizes are in pixels, so a project's own root font size cannot reshape them.

The index is six railway lines, each a heading row (marker, name, range, a sleeper track in the line colour) above a ticket grid: five columns down to 981 px (20 px gaps, 16 px below 1180 px, where the stub narrows to 28 px), three columns to 641 px, then two compact columns with 14 px gaps where the side stubs disappear before any label shrinks. On wide screens (1180 px and up) the hero title sits in the sky above and left of the train; narrower, it stacks above the scene.

Project pages share the project strip, a sign (icon, number, title, Previous and Next) and a full-width stage. Spacing steps are 4, 8, 12, 16, 20, 24, 32 and 48 px; sections of the index open with 36 px (28 px on phones). Every interactive target is at least 44 px tall.

## Elevation & Depth

Depth is printed, not lit: solid ink shadows offset down and right, with no blur and no spread. Surfaces otherwise sit flat on paper, separated by 2 px ink rules.

**Shadow Vocabulary:**
- **Drop** (`--ps-drop`, `4px 4px 0 #30192A`): the one hard shadow. Tickets, filters, every button and small control, request tickets, cards, consoles and machine housings, at every width.
- **Key travel** (`--ps-key`, `0 4px 0 #30192A`): moulded keys (calculator keys, drum pads) sit 4 px up and drop the full 4 px when struck.
- **Inset well** (`--ps-well`, `inset 3px 3px 0` at 12% ink): text fields and readouts.
- **Dark panel**: an ink panel on paper (the treemap board) casts the same 4 px offset in Stone, since ink on ink disappears.

### Named Rules
**The One Shadow Rule.** There is one hard shadow, 4 px (`--ps-shadow`), and everything that lifts off the page casts it; size does not change it and neither does the viewport. Marks inside a drawing (a stamp's print shadow, the milestone's carved letters, a book's shading) are part of the art, not elevation.

**The Press Rule.** A pressable object moves into its shadow on activation (`translate` by `--ps-shadow`, shadow to zero) in two steps over 90 ms. A selected filter stays pressed.

**The Scenery-Outside-The-Plot Rule.** Pixel art may frame a chart (the card's stamp, the page scene) but never sits inside the plot, the legend or the table.

## Shapes

Paper objects are square-cornered. Rounding belongs only to moulded hardware: calculator and drum keys (6 px), the calculator housing (10 px top corners, 4 px bottom), and the semicircular punch holes cut into each ticket's sides. Tickets carry a dashed 2 px perforation before the stub; example chips and recorded-source tags use dashed borders to read as "sample". Pixel art is rendered as SVG rects at whole-number scales with `image-rendering: pixelated`.

## Components

### Ticket (signature)
A paper ticket with a number, a code-drawn icon, a short name and a coloured side stub naming its line. Paper fill, 2 px ink rule, 4 px shadow, 196 px tall (150 px on phones), punch holes on both sides. Hover and focus fill Ticket Yellow; focus adds a 3 px Focus Blue ring offset 4 px; active presses into the shadow. On phones the stub is dropped.

### Filters
A row of 44 px toggle buttons (All plus the six lines). Paper with the 4 px shadow; hover yellow; the pressed one turns Signal Orange and stays pressed. The last filter is restored when returning from a project.

### Buttons (kit)
48 px tall, 0 20px, Atkinson 700 17 px, paper with the pressable shadow; primary is Signal Orange; quiet is a transparent underlined link-button with no shadow. Hover yellow, active pressed, disabled at 55% opacity. Busy shows three square dots that fill in steps.

### Inputs
48 px fields on Paper Bright with a 2 px ink rule and an inset well, caret in Deep Red. Focus turns the fill pale yellow and adds the 3 px focus ring; invalid swaps the rule to Deep Red with a square error mark and a bold message below.

### Chrome: header, project strip, sign, Sound switch
A paper header with a 2 px bottom rule: the train-and-wordmark brand, a tagline (hidden below 860 px), Projects, and the Sound switch. Sound is a toggle button showing "Sound off" by default; on, it fills Ticket Yellow. On project pages a Paper Deep strip under the header holds all 26 projects as miniature tickets (icon, number, short name, the line's stub), grouped under their line's name, which rides along the left edge while its tickets are in view; the current one is lit Ticket Yellow and lifted on the hard shadow, and sits centred. It is one tab stop (arrow keys, Home and End move along it); the square scroll buttons are for pointers and hide on phones. Below it the sign: the project's icon, its Deep Red number and the 64/40 px title, with Deep Red "Previous" and "Next project" links whose arrows step 4 px outward on hover.

Page transitions run through view transitions and are stepped like the rest of the motion: opening a ticket hops its icon up into the sign in four frames (160 ms) while the new page, opaque from the first frame, settles up 8, 4, 0 px; closing hops it back into the ticket, at the index's remembered scroll position; between projects the new page slides in from the direction of travel in four 8 px steps. The old page never lingers, so there is no blank or double-exposed frame, the new page is usable at once, and reduced motion is an instant cut. The chrome is reset in the `chrome-reset` cascade layer so a project's CSS in the `project` layer cannot restyle it.

### Campfire station and pause control
The hero is layered pixel art (a later golden-hour sky, clouds, mountains, catenary, train, platform) drawn in code. Past the platform's end sits the camp, the scene's warm focal point: a stand of firs, a log seat, a campfire, a young tiger sitting up facing it (`src/site/art/tiger.ts`, chosen by `CAMP_COMPANION` in `src/site/art/companion.ts`; the same tiger, redrawn a size down on 16 rows as `tigerSmall` with a sleeping and an awake lying pose, keeps the projects and the thank-you scenes company) and, on scenes 240 art pixels wide or more, a canvas tent. Layout is anchored on the right edge, so the camp, the station and the train's cab stay in frame at every width. The firelight is painted, not blurred: each colour within reach of the fire swaps for its lit twin from `firelight` in `src/site/art/landscape.ts`, in two rings with an ordered-dither edge, and the ring breathes with the flames. Flames flicker and embers rise on a 120 ms tick, the tiger flicks its tail, blinks and twitches an ear, and clouds drift, only while scenery moves; the "Pause scenery" control sits top right in the sky, clear of the train and the camp, and the choice persists. Paused or with reduced motion, the scene is a single lit frame.

### Data-view card
Every chart sits in a Paper Card panel with the pressable shadow: a dashed stamp with the ticket icon, a 40 px title, a description, a persistent selection strip in tabular mono, a controls row, the plot, and an accessible table. Selection is a moved outline, never a sound per mark.

### Kit for the unbuilt screens
`src/site/kit/` holds the parts the remaining screens use: a console with corner screws, fields, buttons, example chips, a departure board (ink panel, yellow title, split-flap value tiles), status lamps, source tags (Live mint, Recorded yellow dashed, Your key peach, Example paper dashed), a JSON view and a request ticket.

## Do's and Don'ts

### Do:
- **Do** draw new pixel art from `palette.ts` keys and render it through `Sprite` at a whole-number scale.
- **Do** give every pressable object the 2 px ink rule and the one 4 px hard ink shadow (`--ps-drop`) and press it on activation.
- **Do** take every colour from a `--ps-*` token (or `colors` in TypeScript); add a token, documented here, before adding a colour.
- **Do** use Ticket Yellow (#FFCF53) for hover and focus fills and a 3 px Focus Blue (#1665BB) outline for keyboard focus.
- **Do** keep Sound off by default and limit site sounds to short interface cues (triangle tones and filtered noise) quieter than any project's own audio; a project's own instrument, such as the drum pads, always plays, while project cues such as the Pomodoro bell follow the Sound switch.
- **Do** make reduced motion mean static scenes and instant state changes, and give any looping artwork a pause control.
- **Do** keep content within 1280 px and every target at least 44 px.
- **Do** load project CSS into the `project` cascade layer so it cannot restyle the station chrome or the kit.

### Don't:
- **Don't** put scenery, sprites or the tiger inside a chart's plot, legend or table.
- **Don't** blur or soften a shadow, or round a paper object; rounding is for moulded keys and housings only.
- **Don't** set sentences, labels or controls in Jersey 10.
- **Don't** add hover sounds, ticking, background music or an intro gate.
- **Don't** embed mockup images or use emoji and font glyphs as icons; icons are drawn pixel art.
- **Don't** set chart annotations below 12 px, or any other text below 13 px.
