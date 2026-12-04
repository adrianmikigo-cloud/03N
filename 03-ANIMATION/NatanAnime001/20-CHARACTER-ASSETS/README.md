# 20-CHARACTER-ASSETS — NATAN STUDIO ANIME Master Character Library

Master, high-quality character library for **NATAN: THE HIDDEN WARRIOR**.
Web-ready copies live inside the site (`01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/`) and are
consumed by `content/characters.json` — never referenced cross-repo at runtime.

## Status per character / asset group
| Character / Group | Status | Count |
|---|---|---|
| **NATAN** | ✅ Reference sheet approved → extracted + generated | **31** (12 expressions · 7 head angles · 8 body poses · 4 details) |
| **LENA** | ✅ Reference sheet approved → extracted cleanly from official sheet | **18** (8 expressions · 3 head angles · 3 full-body poses · 3 details · full sheet) |
| **ANIMALS** | ✅ 9-Species Reference Sheet approved → extracted cleanly | **10** (Dog, Cat, Wolf, Fox, Panda, Rabbit, Bear, Penguin, Lion + master sheet) |
| **KAEL** | ⏳ Pending approved reference sheet (honest placeholder on site) | 0 |
| **NOAH** | ⏳ Pending approved reference sheet (honest placeholder on site) | 0 |

## Sources & Cleanup Log (`2026-12-04`)
- **NATAN**: 21 cells cropped 1:1 from `../Anime Character Reference Sheet(1).png` (original untouched) + 10 identity-matched generated cells.
- **LENA**: Extracted cleanly from the uploaded official sheet (`WhatsApp Image 2026-12-04 at 18.58.58555.jpeg`), archived cleanly as `LENA/LENA-REFERENCE-SHEET.jpg` (1312×1199) and mirrored to `01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/lena/`.
- **ANIMALS**: Extracted cleanly from the uploaded 9-species sheet (`WhatsApp Image 2026-12-04 at 18.58.58.jpeg`), archived as `ANIMALS/ANIMAL-COMPANIONS-REFERENCE-SHEET.jpg` (1536×1024) + 9 individual species cards, mirrored to `01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/animals/`.
- **ENV_021_NIGHT_LIVING_ROOM**: Moved the uploaded night living room artwork (`WhatsApp Image 2026-12-04 at 18.58.57.jpeg`, 1600×900) out of `03-ANIMATION/NatanAnime001/` into `NATAN_STUDIO/ENVIRONMENTS/ENV_021_NIGHT_LIVING_ROOM/` and `01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_021_NIGHT_LIVING_ROOM/`.

## Folder layout (per character)
`01-EXPRESSIONS/` · `02-HEAD-ANGLES/` · `03-BODY-POSES/` · `04-DETAILS/` · `05-CHARACTER-GALLERY/` (flat)

## Naming
`<CHAR>-<CATEGORY>-<ITEM>.jpg` — e.g. `NATAN-EXPRESSION-NEUTRAL.jpg`, `LENA-EXPRESSION-HAPPY.jpg`, `ANIMAL-WOLF.jpg`.
File names match web copies in `01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/<id>/` 1:1.

## Rules
- Never overwrite original MP4 clips or reference sheets.
- Any new Kael/Noah artwork requires an approved reference sheet first; then it goes to `<CHAR>/0N-…` + `characters.json` + a README status update.
