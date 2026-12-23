# To do

## History across devices

Today the paint-night history lives in the browser's localStorage, on one device only.
`stats.html` has Export and Import (a JSON file) for backups and moving between devices.

If the page grows into a small app, sync it instead:

- A tiny backend, self-hosted or a Cloudflare Worker with KV/D1 on the existing kopina.si account.
- A private key or login, so strangers can't read or write the history.
- Same entry shape as now: `{ "t": <epoch ms>, "card": "1".."6" | "full" }`, so exported backups import straight in.
- Merge rule: entries are unique by `t`; deleting needs a tombstone so it doesn't come back from another device.

Effort is roughly a day (server, auth, backups). Worth it only once more than one device is in use.


## Backlog

Keep every item opt-in and out of the low-energy path (see CLAUDE.md, "simple and clean first").

- **Start wizard (revisit).** Built: Start painting with the last choices, or Customize (timer, avoid card, wildcard).
  After some real nights, check whether Customize is ever used. If never, drop it.
- **Optional look back after Done.** One tap: did the plan hold (yes / partly / no), plus an optional
  "next time try…" line that shows when the next paint night starts.
- **Focus decks.** Composition is the first focus. Others: value, colour temperature, edges, mark-making,
  drawing and proportion, perspective, portrait light. A focus = its own 6 quick cards, full card and wildcards.
  Picked for a few weeks on a relaxed day, like the guest palette. Stats per focus.
  Built from the skill of each check in `content.js`; needs a few more checks per skill first
  (today: Value 5, Composition 4, Color 4, Edges and marks 2, Mood 1).
- **Stats by skill.** Count the skills of each night's checks, to see what's practised and what isn't.
- **Plan a photo (replaces "minimum night").** A mode like Copy a painting that ends with thumbnails and counts as a
  night, about 15 minutes with a pen: what it's about in one sentence; three thumbnails; three tones, 4 to 6 big
  shapes, lightest against darkest at the subject; remove or move one thing; pick the best.
  Copy mode's thumbnail line also gets "What did they leave out?".
- **References from a board (decide later).** Show the next reference from a saved board instead of searching.
  Pinterest: a board's `.rss` feed works (newest 25 pins, images included) but can't be read from the browser,
  so it needs a server: the point to turn this into a real self-hosted app. Are.na: open API readable from the
  browser, so the page can stay static. Raindrop.io: needs a personal token.
- **Challenges for energy nights.** Bigger constraints than wildcards (e.g. paint loosely: no pencil, two brushes).
  In this order:
  1. Ten photos, three thumbnails each (different crop or horizon, three tones). Practises deciding, not painting.
  2. Ten finished paintings.
  Their own page, linked from the header. Never on the default path.
- **Wording beyond houses and watercolor.** Media now: gouache and watercolor, maybe pastels; digital is on hold.
  "Sky mood" → mood of the light; "house" → main subject;
  check which questions only make sense in watercolor.
- **Reference photo beside the checks.** In focus mode, a Reference toggle (like the value plan toggle) widens the
  card and shows the night's reference photo next to the checklist. Pick it from Photos at start (kept only for that
  night), or later the next pin from a reference board. Until then: iPad Split View / Slide Over with Photos.
- **Thumbnail first, next.** Built (each logged night saves `thumb: true/false`). Later: a habit count on the stats page ("7 of the last 10 nights"); Surprise me skips Notan when thumbnails are on.
