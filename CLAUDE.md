# Paint Night Card

A static page (GitHub Pages, `Katrca/painting-page`, served at https://painting.kopina.si through Cloudflare).
No build step: `index.html`, `studio.html`, `challenges.html`, `stats.html`, `style.css`, `content.js` (the checks library),
`store.js`, `photo.js`, `app.js`, `studio.js`, `challenges.js`, `stats.js`.
History is kept in the browser's localStorage only (the night's photo in IndexedDB); see `TODO.md` for syncing.

## Who uses it, and on what

- Mainly on a 12.9" iPad Pro, in both orientations, often added to the Home Screen. Design for touch first:
  tap targets at least 44px, nothing that needs hover, check 1024×1366 and 1366×1024.
- Light and dark mode both matter.

## Design principle: simple and clean first

The page exists to start painting with minimum friction, and to keep progressing.
The default night is a **low-energy night**: that path must stay short, calm and uncluttered.
A busy screen is overwhelming exactly on the nights the page is needed most.

- Every new feature is opt-in and stays out of the way until asked for (energy nights, relaxed days, the Studio page).
- Before adding something, ask what it removes or where it hides. If the main path gets longer or busier, don't.
- Fewer words, fewer choices, more space. When in doubt, leave it out.

## How the page must always behave

- **Picking a card means focus mode.** Selecting a card (by tapping it or rolling) never just highlights it in the grid.
  It opens the start wizard, then the card expands to nearly the whole screen over a dimmed page.
- **Start wizard.** Step 1 is all a low-energy night sees: Start painting (with the last choices) or Customize.
  Customize asks one thing per step: thumbnail first, timer, avoid card, wildcard. Skip means "without it". In the wildcard step
  Surprise me comes first and is preselected.
- **Focus mode is locked.** Once started, it closes only through **Done painting** (logs the night)
  or **Stop without logging** (asks first). No ×, no Escape, no tapping the backdrop.
  A reload reopens it where it was.
- **Order inside the card follows the night:** Reference, Thumbnail first, Palette (top) → the card's questions → wildcard → avoid card
  → **Done looks like** (bottom, last thing checked) → Done painting.
- **Reference, Thumbnail first, Palette and Done looks like are reminders, not checklist rows.** They look like boxes with a title and
  a short line, and can still be ticked. The card's own questions are the checklist with checkboxes.
- **Value plan is hidden by default.** A toggle widens the card and shows it as a second column beside the questions;
  turning it off returns the card to one narrower column.
- **Reference photo is hidden by default.** The Photo toggle, on every card, opens the iPad's photo picker the first time;
  after that it shows or hides the photo beside the questions. Photo and value plan share the second column, one at a time.
  Adding a photo ticks the reference reminder. Tapping the photo grows it to the whole screen, never cropped; tapping again
  shrinks it back. Only the timer shows on top of it, and only when the timer is on.
  The photo never leaves the device (`photo.js`, IndexedDB) and is forgotten when the night ends.
- **Timer and avoid card are optional,** chosen in the start wizard. Timer choices: off, 5, 10, 15, 20, 30 minutes.
  When the timer ends it only shows it; it never blocks or closes anything.
- **Thumbnail first** is on by default on every card (full card and copy mode too), turned off with Not tonight
  in Customize. With the timer on, the thumbnail gets its own 2 minutes first; ticking its box starts the painting
  time. If its 2 minutes run out, the timer waits for the tick; it never switches on its own.
- **Header buttons:** Roll a card, Full card, Copy a painting, Plan a photo (own row in portrait). Full card opens the same wizard; its section
  further down stays for reading.
- **Copy mode** ("Copy a painting", next to Roll a card) is for nights spent copying someone else's painting.
  It goes through the same wizard and locked focus card: The painting and Palette reminders, pick one change,
  three checks, Done looks like. It counts as step 1 toward my own by itself.
- **Plan a photo** is a pen-only night for tired evenings: it ends with thumbnails and counts as a full night.
  Its wizard only offers the timer; no thumbnail box, palette, wildcard or avoid card. Done planning goes straight to the toast.
- **After Done painting** (the night is already logged) one small screen offers Just done, One question or Full look back.
  Just done is always one tap; writing is optional and shows under the night in Stats.
- **Toward my own:** on that same screen, one optional tap says which step the night was (not in copy mode).
  The stats page shows nights per step.
- **Wildcard:** pick one or "Surprise me"; it becomes an extra tickable line on the card and is saved with the night.
- The screen stays awake while focus mode is open.
- The grid cards stay calm: no die, no borders, a lighter background than the band behind them, generous gaps.
  Their questions read as a checklist (empty squares, dividers) but can't be ticked; ticking only happens in focus mode.
- Info panels (not the cards) highlight on tap as a reading aid, one at a time. Panels in a grid are all the same size.
- **Pages:** the card page holds only what's needed at the easel (quick cards, full card, value plan).
  The Studio page is information only (rules and plans, grouped in sections). Challenges have their own page,
  without deadlines or streaks: Plan a photo nights count by themselves, finished paintings are tapped by hand.
  Stats has its own page.

## Checks library

`content.js` is the master copy of every painting check (name, question, skill) and of the cards built from them:
quick cards, full card, wildcards, avoid card, copy mode. Change wording there, never in the HTML.
The old "Painting Checks Library" doc on claude.ai is no longer the source; port anything new from it into
`content.js`. Checks not on any card yet stay in the library for future cards and focus decks.

## Look

- Colours: `COLORS.md` is the reference. No pure white surfaces; rose only for small marks; buttons are sage.
- Fonts are self-hosted in `fonts/` (Young Serif, Nunito Sans).

## Working on it

- Show a mockup and get it approved before building any visible UI change.
- After a change, check it in the browser at both iPad sizes in light and dark mode before pushing.
- Run `python3 tools/stamp.py` before committing a change to `style.css` or any `.js` file. Cloudflare tells
  browsers to cache CSS/JS for 8 days; the stamp gives changed files a new URL so the iPad picks them up.
- Pushing to `main` deploys; check `gh api repos/Katrca/painting-page/pages --jq .status` reaches `built`.
