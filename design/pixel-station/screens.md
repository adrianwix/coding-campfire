# Pixel Station: screens for the other sixteen projects

Screen designs for 01–05 (Algorithms), 16–20 (APIs), 21–25 (Security & QA), 26 (Hackathon) and the shared
Request Flow. They extend [IMPECCABLE.md](IMPECCABLE.md) and the world already built in `src/site/` (the
index, the station chrome and the Drum Machine). They are designed but not built yet: these pages are being
rewritten (in-browser backends, new React pages, small algorithm UIs, demo and own-key modes for the
hackathon) and get this treatment once that work is merged.

Every screen sits under the existing station chrome (header, then the project bar with `Projects / NN`, the
title, Next project and Sound). Nothing here changes the chrome.

## Rules that hold on every screen

- **Working before decorative.** The form or control is in the first viewport at 360 px, above any artwork.
  Artwork never waits on, wraps or replaces a working control.
- **Real or clearly labeled.** Anything shown from a recording carries the `SourceTag` "Recorded example";
  anything the in-browser backend cannot know (a real IP address, a live stock price) says so in one plain
  sentence next to the value, not in a footnote.
- **One authored moment per screen.** Each screen gets one piece of motion tied to its result (listed per
  project). With `prefers-reduced-motion` that moment becomes an instant state change; nothing loops unless
  it has the scenery pause control.
- **Sound stays optional.** Cues go through `useSound().play()` (off by default, no hover or typing sounds).
  Existing cues: `on`, `open`, `tap`, `bell`, `chirp`, `stamp`, `cartridge`, `pin`. Proposed new cues are
  marked *new* and are short triangle tones or filtered noise at the same quiet level.
- **Results are announced.** Each result region is a polite live region (`DepartureBoard` and
  `RequestTicket` already are); errors are linked to their field with `aria-describedby` and `aria-invalid`.
- **Keep freeCodeCamp's contract.** The ids, form field names and API routes listed per project stay exactly
  as they are; restyling never renames them.
- **Sizes.** Content is 1280 px max with the site gutters. At 1440 px the console is two columns (work left,
  result right); at 768 px it stays two columns where both fit 320 px, otherwise it stacks; at 360 px it is
  one column: field, primary button, result, then everything else. Tap targets are 44 px.

## Shared components (built in `src/site/kit/`)

| Component | Use |
|---|---|
| `Console` | The station control panel: paper-deep face, 2 px ink rule, hard shadow, corner screws, optional title strip. One per screen; never nested. |
| `Field`, `TextInput`, `TextArea`, `Select` | Labeled inputs with an ink rule, a yellow focus face plus the blue focus ring, hint and error text wired to `aria-describedby`. |
| `PressButton` | Primary (signal orange), secondary (paper) and quiet buttons. 2 px rule, 4 px hard shadow, presses 4 px on activation, `busy` state with stepped dots and `aria-busy`. |
| `ExampleChips` | A row of example inputs from the freeCodeCamp tests; one click fills the field and runs. |
| `DepartureBoard` | The result readout: an ink board with cream split-flap rows (`label`, `value`, `tone`). Rows flap once on change (steps, 180 ms); instant with reduced motion. Polite live region. |
| `StatusLamp` | A square lamp with a text label beside it: idle, working, ok, warn, error. Never colour alone. |
| `RequestTicket` | The request and response as a ticket: method, route, query or body, status, the JSON response pretty-printed and tinted, a `SourceTag`, and Copy. Polite live region. |
| `SourceTag` | "Runs in your browser" (live), "Recorded example" or "Your own key". |
| `JsonView` | Pretty JSON with ink keys, forest strings, deep red numbers and violet literals; tabular mono. |

Two page templates come from these:

- **Algorithm template (01–05):** `Console` with the input column left and a `DepartureBoard` right; a
  small object sprite (the same pixel object as the ticket icon, at scale 6) sits on the console's title
  strip; below the console, the function signature in mono (`palindrome(str)`), three plain sentences on how
  it works, the example chips and a link to the source. Results update as you type (no submit), except the
  Cash Register, which has a Ring up button.
- **Backend template (16–25):** `Console` with the "Try it" form left and the `RequestTicket` right, then
  the Request Flow for this service (collapsed to its text summary on phones), then an "API" card that lists
  every route as method plus path with a copyable example, then one line: "This backend runs in your
  browser, in a service worker; data lives in this browser only."

---

## 01 Palindrome Checker: the waiting-room mirror

| Composition and behavior | Motion and optional sound |
|---|---|
| A tall station mirror in a wooden frame. Left: the text field ("Type a word or sentence"). Right: two rows of letter tiles inside the mirror: the cleaned string (letters and digits, lower-cased) and, below it, the same string reversed. Matching pairs are mint; the first pair that differs is peach with an ink outline, and the verdict board reads **Palindrome** or **Not a palindrome** with that pair named ("position 4: c ≠ e"). The young tiger sits in front of the mirror; its reflection matches only when the text is a palindrome. Empty state: tiles show dotted placeholders and the board reads "Type something to check". Long input: tiles wrap; above 60 characters the rows scroll inside the mirror, not the page. Examples from the tests: `eye`, `_eye`, `race car`, `not a palindrome`, `A man, a plan, a canal. Panama`, `My age is 0, 0 si ega ym.`, `1 eye for of 1 eye.` At 360 px the mirror becomes a band under the field and the tiger is dropped. | The reflection settles from 1 px offset to aligned in 3 steps when the verdict turns true. Reduced motion: instant. No typing sounds; `tap` when an example chip is chosen. |

Keeps: `palindrome(str)` from `palindromeChecker.ts`, called as-is.

## 02 Roman Numeral Converter: the milestone

| Composition and behavior | Motion and optional sound |
|---|---|
| A trackside stone milestone. Left: a number field (whole numbers 1–3999, with − and + steppers; arrow keys step). Right: the numeral carved on the stone in Jersey 10 at 96 px (64 px on phones), and under it the breakdown as value tiles, e.g. 1994 → `M 1000` `CM 900` `XC 90` `IV 4`. Errors: empty → "Enter a whole number from 1 to 3999"; 0, negatives, decimals or 4000+ → the same message with the reason ("4000 is too large"). The stone stays visible with a dashed outline while invalid. Examples: 2, 4, 9, 29, 44, 649, 1994, 3999. | Three pixels of stone dust fall once when the numeral changes. Reduced motion: none. *New cue* `chisel` (a 25 ms filtered-noise tick), only when an example or stepper sets the value. |

Keeps: `convertToRoman(num)`.

## 03 Caesars Cipher: the signal-box cipher wheel

| Composition and behavior | Motion and optional sound |
|---|---|
| A brass cipher wheel from the signal box, drawn as two pixel rings: outer A–Z (plain), inner A–Z shifted by 13. Left: the message field ("SERR PBQR PNZC") and the decoded output below it in a `DepartureBoard` row, with Copy. As you type, the last letter lights on both rings (yellow on outer, orange on inner). A one-line note: "ROT13 is its own inverse: run the result through again to get your text back", with a Swap button that moves the output into the input. Non-letters pass through unchanged and are shown in grey on the board. Examples: `SERR PBQR PNZC`, `SERR CVMMN!`, `SERR YBIR?`, `GUR DHVPX OEBJA SBK WHZCF BIRE GUR YNML QBT.` At 360 px the wheel shrinks to scale 2 and moves under the output. | On load the inner ring turns 13 steps into place once (520 ms, stepped). Reduced motion: drawn in place. `tap` on Swap and examples only. |

Keeps: `rot13(str)`.

## 04 Telephone Number Validator: the station payphone

| Composition and behavior | Motion and optional sound |
|---|---|
| A red station payphone with a small LCD. Left: the number field (`inputmode="tel"`). Right: the LCD shows the digits grouped as they are read; the `DepartureBoard` reads **Valid US number** or **Not a valid US number**, plus the rule that decided it ("country code must be 1", "parentheses must be balanced", "10 digits after the country code"). Below, a short stack of the last five checks as torn tickets (valid ones mint, invalid peach), each re-runnable. Empty state: LCD shows `--- --- ----`. Examples: `555-555-5555`, `1 (555) 555-5555`, `(555)555-5555`, `5555555555`, `1 555)555-5555` (invalid), `2 (757) 622-7382` (invalid), `55 55-55-555-5` (invalid). | The handset lifts 2 px when a valid number lands. Reduced motion: instant. *New cue* `dial`: two short triangle tones for valid, one low tone for invalid, only after an example or Enter. |

Keeps: `telephoneCheck(str)`. The explanation rule is derived in the UI and must agree with the function's result.

## 05 Cash Register: the ticket-office till

| Composition and behavior | Motion and optional sound |
|---|---|
| The ticket office's brass till. Left: Price and Cash fields (dollars, two decimals) and the drawer: nine compartments (Penny … One hundred) each with an editable amount and the count it implies. Primary button: **Ring up**. Right: a `StatusLamp` with the status word exactly as returned (`OPEN`, `CLOSED`, `INSUFFICIENT_FUNDS`) and the change as a tray of coins and notes, highest first, with the total. Errors: cash below price → "Cash must cover the price" before calling the function. Presets from the tests: "19.50 paid with 20", "3.26 paid with 100", "Not enough change", "Exactly the drawer". At 360 px the drawer becomes a two-column list under the fields and the tray stacks. | The drawer slides out 8 px in 2 steps on OPEN and CLOSED; nothing moves on INSUFFICIENT_FUNDS. Reduced motion: instant. *New cue* `till`: a bright two-tone bell for OPEN/CLOSED, `tap` for INSUFFICIENT_FUNDS. |

Keeps: `checkCashRegister(price, cash, cid)` and its `{status, change}` shape, shown verbatim in a collapsible `JsonView`.

---

## 16 Timestamp Microservice: the station clock

| Composition and behavior | Motion and optional sound |
|---|---|
| A big platform clock (pixel face, Jersey 10 numerals) shows the parsed time in UTC with the date on a board beneath it. Form: one field "Date or Unix milliseconds" (empty means now) and **Get timestamp**. `RequestTicket`: `GET /api/timestamp/:date?` with the actual path sent and the JSON response (`unix`, `utc`). Invalid input: the clock shows `--:--`, the lamp goes to error and the response is shown verbatim. Chips: (empty) now, `2015-12-25`, `1451001600000`, `05 October 2011, GMT`, `this-is-not-a-date`. At 360 px the clock is 160 px and sits above the ticket. | The minute hand steps to the new time in 4 steps. Reduced motion: instant. `bell` on a valid response. |

Keeps: `GET /api/timestamp/:date?` and its response shape.

## 17 Request Header Parser: the luggage tag

| Composition and behavior | Motion and optional sound |
|---|---|
| A luggage tag on a string, three lines: IP address, Language, Software. One button: **Who am I?** `RequestTicket`: `GET /api/whoami` with the request headers the page sent and the JSON (`ipaddress`, `language`, `software`). Under the IP line, one sentence: "In the browser there is no server to see your IP address, so the in-browser backend reports a placeholder." (Use the backend's actual behaviour once merged.) The Software line wraps at the tag's width; long user agents are never truncated. | The tag swings once (2° steps, 300 ms) when filled. Reduced motion: none. `stamp` on response. |

Keeps: `GET /api/whoami`.

## 18 URL Shortener: the platform number board

| Composition and behavior | Motion and optional sound |
|---|---|
| Left: field `url` (id `url_input`) and **Shorten**. Right: the short URL as a platform-number plate ("Platform 3"), the original URL beneath, and two actions: Open (follows `/api/shorturl/3`, which redirects) and Copy. Invalid URL: the response `{"error":"invalid URL"}` shown verbatim plus "Use a full address starting with http:// or https://". Below: "Your short links" (this browser's list), newest first. The Request Flow for this service shows the DNS lookup then MongoDB. | The plate flips once to the new number. Reduced motion: instant. *New cue* `punch`: a ticket-punch noise click on success. |

Keeps: `POST /api/shorturl/new` (form field `url`), `GET /api/shorturl/:shorturl` redirect.

## 19 Exercise Tracker: the training timetable

| Composition and behavior | Motion and optional sound |
|---|---|
| A station timetable. Three steps across the top as tabs (stacked on phones): **1 New passenger** (field `username`, id `uname`), **2 Log a trip** (`userId` id `uid`, `description` id `desc`, `duration` id `dur` in minutes, `date` id `dat`, optional, date picker plus text), **3 Timetable** (`userId`, `from`, `to`, `limit`). The created user's `_id` is copied into steps 2 and 3 automatically, with a "Use this passenger" button on every user in the list (`GET /api/exercise/users`). The log renders as a timetable table (Date, Description, Minutes) with the count in the header; empty log: "No trips logged yet". Validation errors from the API are shown verbatim under the relevant field. | A new row slides into the timetable in 2 steps. Reduced motion: instant. `chirp` on a logged trip. |

Keeps: `POST /api/exercise/new-user`, `GET /api/exercise/users`, `POST /api/exercise/add`, `GET /api/exercise/log?userId=&from=&to=&limit=`, and the form ids above.

## 20 File Metadata Microservice: the left-luggage counter

| Composition and behavior | Motion and optional sound |
|---|---|
| A left-luggage counter with a hatch. The whole counter is a drop zone and also a real file input (`name="upfile"`, id `inputfield`) with the button (id `button`) **Check in file**. Result (id `output`): a luggage tag with name, type and size (bytes, plus a human size). Note: "The file stays in this browser; the in-browser backend reads its name, type and size." Drag over: counter face turns yellow with a dashed ink rule. No file: button disabled with "Choose a file first". | The hatch drops the tag in 3 steps. Reduced motion: instant. `stamp` on response. |

Keeps: `POST /api/fileanalyse` with field `upfile`, ids `inputfield`, `button`, `output`.

---

## 21 Metric-Imperial Converter: the platform scale

| Composition and behavior | Motion and optional sound |
|---|---|
| A freight platform scale with a dial. Form `convertForm`: field `input` (id `convertField`, placeholder `3.1mi`) and submit (id `convert`) **Convert**; unit chips under the field insert `gal`, `L`, `lbs`, `kg`, `mi`, `km`. Result (id `result`): the sentence from the API ("3.1 miles converts to 4.98895 kilometers") set large, with two tiles `3.1 mi` → `4.98895 km`; the JSON (id `jsonResult`) in the `RequestTicket`. Errors exactly as returned: "invalid number", "invalid unit", "invalid number and unit". Chips: `4gal`, `1/2km`, `5.4/3lbs`, `kg`, `3/7.2/4kg` (invalid). | The dial needle swings to the converted value in 4 steps. Reduced motion: instant. `tap` on result. |

Keeps: `GET /api/convert?input=`, ids `convertForm`, `convertField`, `convert`, `result`, `jsonResult`.

## 22 Issue Tracker: the maintenance board

| Composition and behavior | Motion and optional sound |
|---|---|
| The station's maintenance board for a project (field "Project", default `apitest`; the URL keeps it, e.g. `/issue-tracker/apitest`). Two columns of tag cards: **Open** and **Closed**; each card shows title, text, created by, assigned to, status text, created and updated times, and the `_id` with Copy. Filter row (open, created by, assigned to) builds the query string. Forms: New issue (`issue_title`, `issue_text`, `created_by` required; `assigned_to`, `status_text`), Update (`_id` plus any field, `open` checkbox to close) and Delete (`_id`). Card actions Close, Edit and Delete fill those forms. Responses shown verbatim in the `RequestTicket` ("successfully updated", "no updated field sent", "could not update …", "deleted …", "_id error"). At 360 px the columns become tabs. Empty: "No open issues on this line". | A closed card slides to the Closed column in 3 steps. Reduced motion: instant. `stamp` on create, `tap` on update. |

Keeps: `GET/POST/PUT/DELETE /api/issues/:project`, field names above, form ids `newIssue`, `testForm`, `testForm2`.

## 23 Personal Library: the station lending shelf

| Composition and behavior | Motion and optional sound |
|---|---|
| A lending-library shelf in the waiting room: each book is a pixel spine with its title and a comment-count badge. Add form `newBookForm` (field `title`, id `bookTitleToAdd`) and **Add to shelf**. Selecting a spine opens its card beside the shelf (below on phones): title, `_id`, comments list, add-comment field (`comment`) and Delete book. **Clear the shelf** (DELETE `/api/books`) asks for confirmation inline with the count ("Delete all 7 books? This cannot be undone") and a second press. Responses verbatim ("no book exists", "complete delete successful", "delete successful"). Empty shelf: "The shelf is empty. Add the first book." | A new spine slides onto the shelf in 2 steps; the tiger sometimes sleeps on top of the shelf (static sprite, no loop). Reduced motion: instant. `tap` on add, `stamp` on delete. |

Keeps: `GET/POST/DELETE /api/books`, `GET/POST/DELETE /api/books/:id`, ids `newBookForm`, `bookTitleToAdd`, `commentTest`, `idinputtest`.

## 24 Stock Price Checker: the ticker departure board

| Composition and behavior | Motion and optional sound |
|---|---|
| A departure board where each row is a stock: symbol, price, likes (or relative likes when comparing). Two forms as in the original: one symbol (`testForm`: `stock`, `like`) and compare two (`testForm2`: two `stock` fields, `like`). The like checkbox reads "Like (one like per visitor)". Label next to the price: "Recorded price from freeCodeCamp's proxy" whenever the in-browser backend serves a recording, never a fake live quote. Unknown symbols: the board row reads "Unknown symbol" with the response verbatim. The Request Flow shows the proxy then MongoDB. | Each row flaps once. Reduced motion: instant. *New cue* `flap`: three 8 ms noise ticks. |

Keeps: `GET /api/stock-prices?stock=&stock=&like=`, the `{ stockData }` shape, form ids `testForm`, `testForm2`.

## 25 Anonymous Message Board: the station noticeboard

| Composition and behavior | Motion and optional sound |
|---|---|
| A cork noticeboard per board name (`general` by default), with nested shareable routes: `/anonymous-message-board/b/:board/` and `/anonymous-message-board/b/:board/:threadid`. Board view: the 10 most recent threads as pinned paper notes, each with its 3 latest replies, reply count, Report and Delete (password field). New thread form (`text`, `delete_password`). Thread view: the note full width with all replies and a reply form (`text`, `delete_password`, `thread_id`). Responses verbatim ("success", "incorrect password", "reported"); reported notes get a small red tag. Delete password fields use `type="password"` with a show toggle and the hint "Needed to delete it later. Stored hashed in this browser's database." | A new note is pinned with a 2-step drop. Reduced motion: instant. `pin` when a note is pinned. |

Keeps: `/api/threads/:board` (GET/POST/PUT/DELETE), `/api/replies/:board` (GET/POST/PUT/DELETE), field names `text`, `delete_password`, `thread_id`, `reply_id`, `report_id`, form ids `newThread`, `reportThread`, `deleteThread`, `newReply`, `reportReply`, `deleteReply`.

---

## 26 JAMstack Video–Audio Matcher: the observation car

| Composition and behavior | Motion and optional sound |
|---|---|
| The observation car's big window is the video screen; beside it a jukebox lists matching songs. Top of the page: a two-way switch **Recorded demo** / **Use your own key**. **Recorded demo** (default) offers the four demo videos (Dunes, Istanbul, Coffee, Traffic) as film-strip tickets; choosing one plays it in the window and shows the recorded analysis (six frames, the genre, the descriptive words) under a `SourceTag` "Recorded example"; nothing is sent anywhere. **Use your own key** shows the key field (`type="password"`, `autocomplete="off"`, show toggle) with this statement directly under it, in full: "Your key stays in this browser. It goes only to Anthropic's API, and it is never stored or logged." Then the video URL field (CORS note: "The video host must allow cross-origin access"), **Match music**, and the six grabbed frames appear as a strip while the analysis runs (lamp: working, "Looking at 6 frames…"). Errors (no key, bad key, CORS, API error) are stated with the fix. Result: genre on a board, songs in the jukebox (title, artist, Play), the player synced to the video. "Register a song" (`/video-audio-matcher/createsong`) is a ticket-office form: title, artist, genre select, music URL. At 360 px: switch, key/URL fields and button first, then the window, then the jukebox. | The six frames slide into the strip in sequence (60 ms steps); the jukebox's needle drops on Play. Reduced motion: frames appear together, no needle. `cartridge` on mode switch, `bell` when the match arrives. |

Keeps: the nested routes `/video-audio-matcher/`, `/match`, `/createsong`; the frame grabbing in `src/client/frames.ts`; the API shapes in `src/shared/types.ts` (`/api/genres`, `/api/songs`, `/api/analyze`), whatever transport the rewrite uses.

---

## Request Flow (shared by 16–25)

Follows the brief's row exactly; this is where it lives and how it reads.

- **Placement:** on every backend page, under the console, as "How this request travels", pre-selected to
  that page's service and showing the last request the visitor made (or the service's example request,
  labeled "Example", before the first one). A Service select switches to any other backend's flow.
- **Diagram:** pixel sprites for Browser, Service worker, Express, Handler and each dependency (DNS,
  MongoDB, Proxy, File reader), connected by 2 px ink tracks. Branches leave the Handler to each dependency
  and return to it. Sprites are draggable; the canvas pans and zooms; **Fit**, **Arrange**, **Back** and a
  speed select (0.5×, 1×, 2×) sit in its toolbar. Keyboard: Tab through nodes, arrow keys move the focused
  node 8 px, `+`/`-` zoom, `0` fits. At 360 px the diagram stacks vertically and pan/zoom are off.
- **Playback:** **Play**, **Pause**, **Step**, **Reset**. An orange parcel travels outbound, a mint parcel on
  the way back, each with a direction arrow and the stage label ("Express routes GET /api/stock-prices",
  "Handler asks the proxy", "MongoDB stores the like"). Timestamp runs Express then Handler; URL Shortener
  adds DNS then MongoDB; Stock Price adds Proxy then MongoDB; the response returns through the Handler.
- **Text equivalent:** beside (or under) the diagram, the current method, route and payload in mono and a
  numbered list of stages that highlights the current one; this list is the accessible version and works
  without the diagram.
- **Motion and sound:** the parcels step along the tracks (`steps()`), never smooth tweening. Reduced
  motion: no travel; Step moves the highlight from stage to stage. One `bell` when the response arrives.
- **Truth:** the flow is driven by the in-browser backend's actual run; any stage that is a recording
  (the stock proxy) is labeled "Recorded".

## Open questions

- 17 Header Parser: what exactly the in-browser backend returns for `ipaddress` (placeholder, `127.0.0.1`,
  or omitted); the copy above assumes a labeled placeholder.
- 25 Message Board and 22 Issue Tracker need nested routes under their project slug (like the hackathon's
  `/*`); that is a router change in `src/site/App.tsx`.
- 26: whether the recorded demo stores the six frames as images (best) or only the analysis text.
