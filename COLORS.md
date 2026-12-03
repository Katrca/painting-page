# Colours

The page uses **dusty blue with sage, and dusty rose for small marks**.
The idea: two colours that sit close on the colour wheel (dusty blue and sage) carry the page,
and one colour from further away (dusty rose) shows up only in small places.
The button is never the accent colour.

## In use: dusty blue, sage, rose marks

Roughly 60:30:10: a pale base, dusty blue for the header and text accents, and sage plus rose in small amounts.

| Role | Light | Dark | CSS variable | Where |
|---|---|---|---|---|
| Base 60% | `#DFE6E9` | `#1C2226` | `--sky` | Quick cards and value plan bands |
| Page | `#E9EEF0` | `#15191C` | `--bg` | Page background |
| Cards | `#F2F5F0` | `#20272C` | `--card` | Cards and panels |
| Dusty blue 30% | `#5C7489` | `#3D4F5E` | `--hdr` | Header band (white text on it) |
| Dusty blue, text | `#5C7489` | `#9FB4C6` | `--sh` | Links, die outline |
| Dusty blue, deep | `#3E5263` | `#C9D7E3` | `--shd` | Bold labels in lists |
| Sage | `#B4C2AA` | `#B4C2AA` | `--sage` | Roll and Done buttons, rule box borders, ticked checkboxes and ticked rule boxes |
| Sage ink | `#26331F` | `#26331F` | `--sageink` | Text on the sage button |
| Sage tint | `#DFE6DA` | `#27302A` | `--sagebg` | Wildcards panel |
| Sage line | `#B4C2AA` | `#6F8467` | `--sageline` | Wildcards panel border |
| Dusty rose 10% | `#C9958F` | `#D9A9A3` | `--acc` | Die pips, ring around the selected card, underline under section titles, favicon brush tip |
| Text | `#23292E` | `#E8ECEF` | `--ink` | Body text |
| Soft text | `#5A636B` | `#AAB4BC` | `--soft` | Notes, checkbox outlines |
| Lines | `#C9D3D8` | `#33404A` | `--line` | Dividers and borders |

Stats charts use the dusty blue text colour (`--sh`) for bars, `--shd` for the bar under the finger.
Confetti mixes the page's own colours: blue, sage, rose and the pale tints.

Header text: rule labels `#DCE6D5`, rule text `#F0F4F6`, intro `#E3EAF0`.

The small house sketches in the value plan keep their own greys and the warm lit window: they illustrate values, not the theme.

### Rules for later changes

- No pure white surfaces: the page is dusty blue mist, cards are sage-tinged paper. White is only for text on the header blue.
- Keep the rose for small marks only. Don't put it on buttons or large areas.
- New buttons use sage with sage ink text.
- New tinted panels use the sage tint, or the base band colour.
- White text only goes on the header blue (`#5C7489`, `#3D4F5E` in dark), which keeps it readable.

## Favicon

`favicon.svg` is the source: a paintbrush on the header blue, with a white handle, a sage ferrule and a dusty rose tip.
`favicon.ico` (16, 32, 48 px) and `apple-touch-icon.png` (180 px) are rendered from the same drawing.
Redraw all three if the colours change.

## Alternatives considered

Kept for reference if the page is restyled.

| Scheme | Base | Header | Neighbour | Accent / button |
|---|---|---|---|---|
| Blue header, cream button, terracotta marks | `#F2EFE9` | `#5A7287` | sage tint `#DCE5D8` | marks `#C38774`, button cream `#F2EFE9` |
| Sage header, pale blue button, mauve marks | `#F1F3EF` | `#647B68` | blue tint `#DCE4EB` | marks `#B98F99`, button `#C9D6E2` |
| Blue header, outline button, blush marks | `#EEF1F4` | `#5F7A8F` | sage tint `#E0E7DC` | marks `#E2B3A3`, white outline button |
| Blue and mist, terracotta | `#EDF1F4` | `#5F7A8F` | mist `#C2D3CC` | `#C38774` |
| Blue and lavender grey, dusty rose | `#EEF1F5` | `#5D7590` | lavender grey `#B9B6D3` | `#D2A39A` |
| Deep denim and blue, mauve | `#EEF2F5` | `#3F5568` | dusty blue `#8698A8` | `#C4A0A6` |
| Blue and sage, clay | `#F1F3F0` | `#607581` | sage `#B4C2AA` | `#B97A64` |

Source palettes these came from: terracotta `#9A6146`, dusty rose `#A88786`, olive `#67735B`, sage `#B4C2AA`, dusty blue `#8698A8`;
and the muted pastels `#ECE8DD`, `#DEDACF`, `#F2E2D7`, `#C38774`, `#B8B8A6`, `#7A8580`, `#C2D3CC`, `#607581`.
