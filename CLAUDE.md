# Paint Night Card

A static page (GitHub Pages, `Katrca/painting-page`, served at https://painting.kopina.si through Cloudflare).
No build step: `index.html`, `stats.html`, `style.css`, `store.js`, `app.js`, `stats.js`.
History is kept in the browser's localStorage only; see `TODO.md` for syncing.

## Who uses it, and on what

- Mainly on a 12.9" iPad Pro, in both orientations, often added to the Home Screen. Design for touch first:
  tap targets at least 44px, nothing that needs hover, check 1024×1366 and 1366×1024.
- Light and dark mode both matter.

## How the page must always behave

- **Picking a card means focus mode.** Selecting a card (by tapping it or rolling) never just highlights it in the grid.
  It goes through a short setup step (timer, avoid card, wildcard) and then the card expands to nearly the whole
  screen over a dimmed page.
- **Focus mode is locked.** Once started, it closes only through **Done painting** (logs the night)
  or **Stop without logging** (asks first). No ×, no Escape, no tapping the backdrop.
  A reload reopens it where it was.
- **Order inside the card follows the night:** Reference, Palette (top) → the card's questions → wildcard → avoid card
  → **Done looks like** (bottom, last thing checked) → Done painting.
- **Reference, Palette and Done looks like are reminders, not checklist rows.** They look like boxes with a title and
  a short line, and can still be ticked. The card's own questions are the checklist with checkboxes.
- **Value plan is hidden by default.** A toggle widens the card and shows it as a second column beside the questions;
  turning it off returns the card to one narrower column.
- **Timer and avoid card are optional,** chosen in the setup step. Timer choices: off, 5, 10, 15, 20, 30 minutes.
  When the timer ends it only shows it; it never blocks or closes anything.
- **Wildcard:** pick one or "Surprise me"; it becomes an extra tickable line on the card and is saved with the night.
- The screen stays awake while focus mode is open.
- The grid cards stay calm: no die, no borders, a lighter background than the band behind them, generous gaps.
  Their questions read as a checklist (empty squares, dividers) but can't be ticked; ticking only happens in focus mode.
- Info panels (not the cards) highlight on tap as a reading aid, one at a time. Panels in a grid are all the same size.

## Look

- Colours: `COLORS.md` is the reference. No pure white surfaces; rose only for small marks; buttons are sage.
- Fonts are self-hosted in `fonts/` (Young Serif, Nunito Sans).

## Working on it

- Show a mockup and get it approved before building any visible UI change.
- After a change, check it in the browser at both iPad sizes in light and dark mode before pushing.
- Pushing to `main` deploys; check `gh api repos/Katrca/painting-page/pages --jq .status` reaches `built`.
