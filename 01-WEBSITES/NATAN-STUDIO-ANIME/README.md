# NATAN STUDIO ANIME

Cinematic anime production-studio portfolio for **NATAN STUDIO ANIME** — showcasing original anime created with Google Flow, centered on the flagship series **NATAN: THE HIDDEN WARRIOR**.

Static website: HTML5 + CSS3 + vanilla JavaScript + JSON content. No build tools, no backend, no database.

## Quick start

The site loads `content/content.json` with `fetch()`, so it must be served over HTTP (opening `index.html` via `file://` shows a built-in fallback copy instead).

From the **repository root**:

```bash
python3 -m http.server 8000
```

Then open: <http://localhost:8000/01-WEBSITES/NATAN-STUDIO-ANIME/>

(An equivalent local server, e.g. `npx serve`, works too.)

## Features

- Full-screen cinematic hero with muted background video, particles and letterbox mode
- Featured project panel (NATAN: THE HIDDEN WARRIOR)
- Video portfolio with 6 category filters (TRAILERS / EPISODES / ACTION SCENES / CHARACTER SCENES / CINEMATIC MOMENTS / BEHIND THE SCENES) and a cinematic modal player (keyboard: `Esc` closes, `Space` play/pause)
- Character showcase, episodes (marked **IN PRODUCTION**), about, footer
- **DESIGN STUDIO** (button, bottom-right): 8 genuinely different layouts × 6 color themes = **48 combinations**
  - Live preview toggle, RESET DESIGN, SAVE MY DESIGN
  - Selection persisted in `localStorage` (survives refresh), no page reload on switch
  - Defaults: layout `cinematic-movie`, theme `midnight-blue`
- All visible text editable in `content/content.json` (see `content/EDITING-GUIDE.txt`, in Polish)
- Respects `prefers-reduced-motion`; lazy-loaded videos; no autoplay with sound; responsive down to 320 px

## File structure

```
01-WEBSITES/NATAN-STUDIO-ANIME/
├── index.html         the site itself
├── admin.html         Studio Treści — reorder sections/lists, pick hero background, export final content.json (Polish UI)
├── assets/video/             natan-rooftop-mask-reveal.mp4 (MAIN HERO — dash + zdejmowanie maski) · natan-cinematic-showcase · natan-discovered · natan-bedroom · warrior-rescue (MP4, 1280×720)
├── assets/images/posters/    5 klatek-plakatów 16:9 (poster fallback + gallery thumbs)
├── assets/images/natan/      reference-sheet.png (zatwierdzony arkusz NATANA)
├── assets/images/screenshots/ 100 klatek z sekwencji AI + screenshots.json (BTS gallery)
├── assets/images/series/     key-visual.jpg · school.jpg · industrial-building.jpg · ancient-room.jpg (concept arts)
├── series/natan-the-hidden-warrior/
│   ├── index.html         official series page (Season 1 hub, adapts to all 8 layouts × 6 themes)
│   └── screenplay.html    interactive screenplay viewer (search, copy prompts, print)
├── content/series/season-01/
│   ├── series.json        all series-page copy (teaser, synopsis, episodes, characters, locations, timeline)
│   ├── season-overview.md · teaser.md · story-bible.md · character-bible.md · location-bible.md
│   ├── visual-style-guide.md · continuity-guide.md · production-plan.md
│   └── episodes/episode-01…05/  screenplay.md + scene-list.json + flow-prompts.md
├── README.md
├── assets/
│   ├── images/        placeholder.svg
│   ├── thumbnails/    (reserved for video posters you add)
│   ├── backgrounds/   (reserved for background artwork)
│   ├── logos/         logo.svg
│   └── icons/         play.svg, close.svg, fullscreen.svg, arrow-down.svg
├── content/
│   ├── content.json        all editable text & data
│   ├── design-config.json  layouts, themes, defaults
│   └── EDITING-GUIDE.txt   Polish editing guide
├── css/               style.css · animations.css · layouts.css · responsive.css
└── js/                main.js · gallery.js · video-player.js · content-loader.js · design-studio.js
```

## Asset policy

The project is **self-contained** — it has no dependencies outside its own folder:

```
assets/shots/renders/     45 rendered Full HD shots (16:9 + 9:16)
assets/shots/thumbs/      45 matching thumbnails
assets/source-clips/       9 raw Google Flow source clips
assets/characters/         NATAN · LENA · animals character bible
assets/environments/       21 cinematic environments + prompts
docs/shots/                SHOT_REPORT.md · SHOT_LIST.csv
docs/production-archive/   trailer build scripts · FFmpeg/Numpy beds · TRAILER_REPORT.md
```

Everything is stored inside the project folder, so the site works both as a standalone
deployment and when the whole repository is served. See "Publishing with GitHub Pages" below.

Placeholders used and why they exist:

| Placeholder | Location | Replace with |
|---|---|---|
| `assets/images/placeholder.svg` | Character "New Character" card | Official artwork for the new character (PNG/JPG) |
| No poster images | Video cards | Optional: drop poster JPGs in `assets/thumbnails/` and set `poster` per video in `content.json` |
| No logo file in source project | `assets/logos/logo.svg` | Official NATAN STUDIO ANIME logo (keep the same filename) |

## Publishing with GitHub Pages

1. In the GitHub repo go to **Settings → Pages**.
2. **Source: Deploy from a branch**, branch `main` (or your working branch), folder **`/ (root)`** — the project folder `01-WEBSITES/NATAN-STUDIO-ANIME/` is self-contained, so it can also be published on its own.
3. Save. The site will be available at `https://<user>.github.io/<repo>/01-WEBSITES/NATAN-STUDIO-ANIME/`.

If you prefer the website to be served from the folder itself (root of Pages), copy — never move — the media into the site folder, e.g. `assets/media/`, and rewrite the `src`/`poster`/`image` paths in `content.json` accordingly. Do **not** duplicate the large videos into git unless you accept the repo growing by ~13 MB per copy; referencing the shared source keeps one copy.

## Editing content

See `content/EDITING-GUIDE.txt` (Polish): how to change texts, add a video, add a character, add an episode, change thumbnails, update project descriptions.

For a no-code way to set section order/visibility, reorder videos/characters/episodes, pick the hero background and generate the final `content.json`, open **`admin.html`** (Studio Treści, Polish UI). It never publishes by itself — it exports the file; you commit it to the repo.

## Tech notes

- Relative paths only → safe to host under a subdirectory.
- Videos: MP4/WebM supported by the modal player; thumbnails lazy-load first frames.
- Only one video plays at a time; hover previews are muted; hero background is muted.
- `prefers-reduced-motion` disables particles, parallax and transitions.
