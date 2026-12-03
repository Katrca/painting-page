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

## Ideas

- Note per paint night (what was painted, one line).
- Show the selected card's name in the header on narrow screens, so the Done button is easy to find.
