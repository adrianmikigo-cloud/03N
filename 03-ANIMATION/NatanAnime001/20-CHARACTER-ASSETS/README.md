# 20-CHARACTER-ASSETS — NATAN chars master library

Master, high-quality character library for **NATAN: THE HIDDEN WARRIOR**.
Web-ready copies live inside the site (`01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/`) and are
consumed by `content/characters.json` — never referenced cross-repo at runtime.

## Status per character
| Character | Status | Count |
|---|---|---|
| **NATAN** | Reference sheet approved → extracted + generated | **31** (12 expressions · 7 head angles · 8 body poses · 4 details) |
| **LENA** | ❌ NO approved reference — nothing generated (no canon design invented) | 0 |
| **KAEL** | ❌ NO approved reference — nothing generated | 0 |
| **NOAH** | ❌ NO approved reference — nothing generated | 0 |

## NATAN — sources
- 21 cells cropped 1:1 from the approved sheet `../Anime Character Reference Sheet(1).png` (original untouched).
- 10 generated with the sheet as identity reference (same face/hair/proportions): DETERMINED, SMILING, SERIOUS, SCARED expressions; LOOKING-LEFT/RIGHT head angles; WALKING/ACTION/HERO poses; FACE detail.
- Pending (turn limit hit): DETAIL-MASK, DETAIL-OUTFIT.
- Natan crops are limited to the sheet's 1536×1024 resolution — generated cells are 1024px class.

## Folder layout (per character)
`01-EXPRESSIONS/` · `02-HEAD-ANGLES/` · `03-BODY-POSES/` · `04-DETAILS/` · `05-CHARACTER-GALLERY/` (all of the above, flat)

## Naming
`<CHAR>-<CATEGORY>-<ITEM>.jpg` — e.g. `NATAN-EXPRESSION-NEUTRAL.jpg`, `NATAN-HEAD-FRONT.jpg`.
File names must match `web` copies exactly (the site gallery reads `content/characters.json`).

## Rules
- Never overwrite the original reference sheets.
- Any new Lena/Kael/Noah artwork requires an approved reference first; then it goes to `<CHAR>/0N-…` + `characters.json` + a README status update.
- No AI-image approval claims without the studio sign-off sheet.
