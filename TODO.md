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

- **One-tap start (revisit).** The setup step starts with the last choices in one tap; options fold away.
  Check after some real nights whether the options are ever changed. If never, drop them from the setup step.
- **Optional look back after Done.** One tap: did the plan hold (yes / partly / no), plus an optional
  "next time try…" line that shows when the next paint night starts.
- **Focus decks.** Composition is the first focus. Others: value, colour temperature, edges, mark-making,
  drawing and proportion, perspective, portrait light. A focus = its own 6 quick cards, full card and wildcards.
  Picked for a few weeks on a relaxed day, like the guest palette. Stats per focus.
- **Minimum night.** A 5-minute notan or value thumbnail counts, between a quick card and a rest night.
- **References from a board.** Show the next reference from a saved board instead of searching for one.
  Options: Are.na (open API, works from the browser), or a Pinterest board through a small Cloudflare Worker.
- **Challenges for energy nights.** Bigger constraints than wildcards (e.g. paint loosely: no pencil, two brushes).
  Never on the default path.
- **Toward my own tag.** Optionally mark a night as copy with one change / borrowed treatment / fully my own,
  so the stats show movement up that ladder. Could be part of the look back.
- **Wording beyond houses and watercolor.** "Sky mood" → mood of the light; "house" → main subject;
  check which questions only make sense in watercolor.
