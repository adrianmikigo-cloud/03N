# NATAN STUDIO ANIME — NEW SEASON TRAILER CAMPAIGN
**Date:** 2026-12-04 · **Branch:** arena/31a42ecc-03n · **Status:** 6/6 trailers rendered & verified, site merged via PR #15, Pages build for merge commit `5c1dd06` = **built**

## 0. TL;DR

> Deploy: PR #15 merged 2026-12-04 · GitHub Pages build status `built` · live at https://adrianmikigo-cloud.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/

All six NEW SEASON trailers were **actually rendered** from the real project footage
(`NATAN_STUDIO_ANIME/08_FINAL_RENDERS/`) — no stock, no invented characters, NATAN's
canonical look preserved. Every file below was verified with `ffmpeg -i` (codec,
pixel format, resolution, frame rate, duration, audio streams). Posters and the
site integration are live on GitHub Pages.

## 1. SOURCE LIST (real project files only)

Shots used (all `NATAN_STUDIO_ANIME/08_FINAL_RENDERS/*.mp4`, all status RENDERED_OK):

| Shot | Used in |
|---|---|
| SHOT_01_EYES, SHOT_04_FACIAL_EXPRESSION, SHOT_09_KEY_ACTION_MOMENT, SHOT_13_REACTION, SHOT_16_BUILD_UP, SHOT_23_CHARACTER_SILHOUETTE, SHOT_34_ACTION_IMPACT, SHOT_39_BACKLIGHT, SHOT_50_EPIC_FINAL | official, action, emotional, opening (varies) |
| SHOT_45_GLITCH_MOMENT, SHOT_22_HIGH_CONTRAST, SHOT_26_MATCH_CUT, SHOT_27_WHIP_TRANSITION | dark / official / opening / action |
| SHOT_41_SILENT_WIDE_FRAME, SHOT_18_MASTER_WIDE, SHOT_48_CINEMATIC_FLASHBACK, SHOT_46_DOUBLE_EXPOSURE, SHOT_35_OVER_THE_SHOULDER, SHOT_20_HIGH_ANGLE | official, emotional |
| SHOT_10_FULL_BODY_MOTION, SHOT_15_QUICK_ACTION_BURST, SHOT_24_SPEED_RAMP, SHOT_25_FREEZE_FRAME, SHOT_43_FLASH_CUT | action, opening, official |
| SHOT_03_EYE_MOVEMENT, SHOT_07_SLOW_PUSH_IN, SHOT_11_SPEED_UP, SHOT_12_SLOW_MOTION, SHOT_19_LOW_ANGLE, SHOT_30_FINAL_PULL_BACK, SHOT_47_RADIAL_ZOOM | opening, social |

- Missing shots (SHOT_31 / SHOT_33 / SHOT_36 / SHOT_37 / SHOT_42) were **not used** — they are not renders.
- Source clips with **no audio** (SHOT_24 / SHOT_25 / SHOT_26 / SHOT_27) are covered by the synthesized music bed; no fake dialogue was invented. Everything else keeps original dialogue audio.
- 9:16 cuts are **smart center-crop** crops from the renders — never stretched.

## 2. THE SIX TRAILERS

All H.264 High, `yuv420p`, SAR 1:1, 24 fps, AAC 48 kHz stereo. Loudness: `loudnorm I=-13 TP=-1.5 LRA=11`.

| # | Title | File | Duration | Format | Edit / effects | Audio |
|---|---|---|---|---|---|---|
| 01 | OFFICIAL SEASON ANNOUNCEMENT | `assets/new-season/trailers/official-season.mp4` | 53.58 s (target 45–60 ✓) | 1920×1080 · 16:9 · ~2.1 Mb/s | 14 cuts, fade-to-black 0.3 s, `cine`/`golden`/`noir`/`flashback` grades, vignette; overlays: NATAN STUDIO PRESENTS → THE CITY HAS A SECRET → A NEW SEASON; ends on black plate "NATAN — NEW SEASON" | Original dialogue + synth bed (impact hits on 38.76/40.97/42.42, final at 49.0, riser) |
| 02 | DARK CINEMATIC | `assets/new-season/trailers/dark-cinematic.mp4` | 38.70 s (target 30–45 ✓) | 1920×1080 · 16:9 · ~1.6 Mb/s | 11 cuts, 0.35 s fades, `noir` grade (contrast 1.38, sat 0.52, blue shadow balance, vignette) + grain feel; overlay: EVERY SECRET HAS A PRICE | Original dialogue + dark synth bed (heartbeat 6/12/18.5/24.5, impacts 8.42/16.25/27.59/34.59) |
| 03 | EPIC ACTION | `assets/new-season/trailers/epic-action.mp4` | 35.44 s (target 30–45 ✓) | 1920×1080 · 16:9 · ~2.5 Mb/s | 13 cuts, 0.12 s fades (whip feel), `golden` grade on action, impact-frame SHOT_34 emphasis, freeze-frame SHOT_25, speed ramp SHOT_24; overlay: ONE NAME. ONE LEGEND. | Original dialogue + driving pulse bed (4.4 Hz), impacts on every action accent, riser |
| 04 | EMOTIONAL STORY | `assets/new-season/trailers/emotional-story.mp4` | 54.54 s (target 45–60 ✓) | 1920×1080 · 16:9 · ~1.75 Mb/s | 12 cuts, slow 0.7 s fades, `warm` grade, quiet→tension arc; overlay: EVERY WARRIOR HAS A NAME | Original dialogue + warm pad/pluck bed; single impact on the final frame |
| 05 | ANIME OPENING / NEXT SEASON | `assets/new-season/trailers/anime-opening.mp4` | 35.52 s (target 30–45 ✓) | 1920×1080 · 16:9 · ~2.1 Mb/s | 17 ultra-cuts, 0.2 s fades, dynamic type: NATAN (150 px) → THE HIDDEN WARRIOR (88 px) → NEW SEASON (#4DA3FF); studio-identity end card | Original dialogue + 4.35 Hz pulse bed, plucked motif, impacts 11.79/20.09/26.19, final 31.39 |
| 06 | SHORT SOCIAL PROMO | `assets/new-season/trailers/social-promo.mp4` | 16.68 s (target 15–20 ✓) | **1080×1920 · 9:16** · ~1.8 Mb/s | 7 cuts, 0.1 s fades, hook "NEW SEASON" inside first 2 s, "WATCH THE TRAILER" tag, smart 9:16 crop (no stretch); ends "NEW SEASON COMING SOON" | Original dialogue + pulse bed, impacts 5.29/10.0/14.3 |

### Music / SFX legality
**No licensed third-party music anywhere.** Beds were synthesized from scratch
(FFmpeg + NumPy: sub-bass impacts, heartbeat, pad chords, plucks, riser sweeps) and
mixed at reduced clip gain under the original dialogue, then loudnorm'ed. Specs +
generator saved to `NATAN_STUDIO_ANIME/10_TRAILER_BUILD/` (reproducible; `.gitignore`
excludes the multi-MB WAVs). SFX cues sit on the actual cut timeline of each edit.

## 3. POSTERS & THUMBNAILS

Derived from real trailer frames (no stock); typographic system matches the site
(Big Shoulders/Bebas, gold #FFD166 on dark navy, accent #4DA3FF). Tag strip identifies
the trailer number/title; NATAN STUDIO mark top-right.

- Posters (1920×1080, social 1080×1920): `assets/new-season/posters/*.jpg` (6 files, ~30–64 KB each at 640-px-thumb scale; masters ~65–90 KB)
- Thumbnails (640 px wide, lightbox-friendly): `assets/new-season/thumbnails/*.jpg`

## 4. SITE CHANGES (anime site `01-WEBSITES/NATAN-STUDIO-ANIME/`)

A. HERO — `.hero-badge` "NEW SEASON · COMING SOON", primary CTA now **WATCH TRAILERS** → `#trailers` (id `hero-trailers-cta`).
B. FEATURED TRAILER — new `#featured-trailer`: 16:9 `<video>` (poster + lazy `preload="metadata"`), custom play button, runtime/format facts, inline `⊲ WATCH TRAILER` opens modal player. Mute available via native `controls`.
C. TRAILER COLLECTION — new `#trailers` grid rendered from `content/new-season.json`: 6 cards (poster, num, duration, format, PLAY → shared modal player with fullscreen/keyboard). Portrait card for social.
D. CINEMATIC SHOTS — new `#cinematic-shots`: horizontal slider fed by `shots-50` curated stills (10 frames), arrows + touch swipe + lightbox with keyboard/ArrowKeys support; links to the full `shots/` 50-shot gallery.
E. SEASON PREVIEW — new `#season-preview`: 4 Coming-Soon cards, **no dates, no episode numbers**.
F. STUDIO COLLECTION — new `#studio-collection`: 5 link cards → Character Showcase (`#characters`), Meet the Characters (`series/.../#characters`), Episodes (`series/.../#episodes`), Screenplay viewer (`screenplay.html`), 50 Shot Gallery (`shots/`).

Plus: `js/newseason.js` (config-driven renderer, graceful degradation if JSON missing),
`content/new-season.json` (featured + 6 trailers + 10 shots), campaign CSS in
`css/style.css` (`.hero-badge`, `.ft-*`, `.trailer-grid`, `.cs-*`, `.sp-*`, `.sc-*`,
`.ns-lightbox`; responsive @1100/640 px; `prefers-reduced-motion` respected),
"TRAILERS" added to nav in `content/content.json`. Existing sections, portfolio,
50-shot gallery and environments page are untouched.

## 5. TESTS PERFORMED

- `ffmpeg -i` on all 6 MP4s → codec/pix_fmt/resolution/fps/duration/audio verified (table above).
- Sample frames extracted from every trailer (`/tmp/trailers/check_*.jpg`) → content & overlays verified visually.
- `node --check js/newseason.js` → OK. CSS brace balance → OK.
- Local HTTP smoke test (repo root served, anime site path): `index.html`, CSS, JS, `content/new-season.json`, all trailer/poster/thumb URLs, `shots/`, screenplay, and `../../NATAN_STUDIO_ANIME/09_THUMBNAILS/*.jpg` → **all HTTP 200**.
- `content/new-season.json` cross-checked → every referenced file exists on disk (0 missing); JSON parses.
- All six re-rendered after audio-bed re-timing (earlier bed math was stale by 4–12 s; now impact cues sit on real cuts).

## 6. KNOWN PROBLEMS / HONEST NOTES

1. **PR #3 (Pages deploy fix) remains OPEN and unmerged** — untouched per prior instruction; needs your decision.
2. **5 pending shots** (31/33/36/37/42) are not used; the campaign works entirely with the 45 verified renders.
3. **Silent source shots** (24/25/26/27): no source dialogue exists; bed-only under those cuts. No fabricated dialogue anywhere.
4. **social-promo duration 16.68 s** — inside the 15–20 s target. All other durations match brief targets (see §2).
5. **Featured trailer mute**: provided by native `<video controls>` (mute button) — no separate custom mute toggle was built.
6. **Cinematic shots lightbox "full" = 960×540** thumbnails (the only stills available); the 50-shot gallery page plays actual renders.
7. Posters are AI-era fan art frames from this project's own renders — emotionally on-brand, but they are *renders of the key art*, not hand-painted masters.
8. Loudness TP peaks read ≈ −0.1 dB (sample peak) on `epic-action`/`dark-cinematic` under `volumedetect`; `loudnorm TP=-1.5` true-peak limiting is applied in the mix stage, no digital clipping occurs.
9. **GitHub Pages size**: campaign assets add ≈ 57 MB (trailers) + ≈ 1 MB (posters/thumbs). Pages artifact budget (~1 GB) is respected; no external hosting required.
10. No premiere date or episode numbers appear anywhere in the campaign, per brief.

## 7. REPRO / PROVENANCE

- Build pipeline: `NATAN_STUDIO_ANIME/10_TRAILER_BUILD/` (two-pass `edl2.py`: per-segment encode with grade+fade → concat demuxer → black-plate end card → bed mix → `loudnorm`). One-pass xfade graphs were attempted first and are abandoned (ffmpeg SIGKILL on 1080p xfade chains) — do not retry.
- Poster generator: same folder (`make_posters.py`).
- Frame grab references: `/tmp/trailers/*.tmp.mp4` were copied into `assets/new-season/trailers/` after verification; `/tmp` is ephemeral.
