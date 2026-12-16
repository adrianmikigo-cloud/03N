# GSAP LAB 2027

Interaktywne laboratorium **45 działających demonstracji GSAP 3.15 + ScrollTrigger**, zbudowane na **Vite** jako modułowa aplikacja statyczna gotowa na GitHub Pages (w repozytorium `adrianmikigo-cloud/03N`).

## Lokalizacja w repozytorium

- Kod źródłowy (Vite): `01-WEBSITES/GSAP-LAB-2027/`
- Gotowy build statyczny dla GitHub Pages: `gsap-lab-2027/` (`base: './'`)
- Workflowy GitHub Actions:
  - `.github/workflows/test.yml`
  - `.github/workflows/deploy.yml`

## Co zawiera projekt

- **45 unikalnych animacji GSAP** (0 atrap, każda w osobnym `gsap.context()`):
  - **Text & Type (6):** Mask Wipe, SplitText 3D Characters, SplitText Words Spring, ScrambleText Decode, Typewriter & Cursor, Letter Tracking Wave
  - **Scroll & Parallax (6):** Multi-Layer Parallax, Horizontal Scroll Track, Pinned Section Story, Scroll Progress Ring, Scroll Velocity Skew, Scrubbed Card Assembly (wszystkie na realnym `ScrollTrigger` z wewnętrznym `scroller` + automatycznym przewijaniem na Play!)
  - **Motion & Layout (6):** 3D Flip Card, FLIP Grid Shuffle (`Flip`), Morphing Accordion, Sliding Pill Indicator, Orbital Float System, Perspective Card Deck
  - **SVG & Morph (6):** SVG Stroke Draw (`DrawSVGPlugin`), SVG Shape Morph (`MorphSVGPlugin`), SVG Motion Path (`MotionPathPlugin`), Animated Wave Curve, Radial Telemetry Gauge, Organic Liquid Blob
  - **Buttons & Cursor (6):** Magnetic Button (`quickTo`), Cursor Spotlight Card, Cursor Comet Trail, Liquid Ripple CTA, Targeting Reticle Button, Elastic Dock Magnifier
  - **Image & Mask (5):** Circular Iris Mask Reveal, Diagonal Curtain Split, SVG Displacement Distortion (`feTurbulence` + `feDisplacementMap`), Venetian Blinds Slices, Chromatic Split Glitch
  - **Stagger & Timeline (5):** 2D Grid Ripple Stagger, Domino Chain Reaction, Mini Cinematic Intro, Master/Sub Timeline Sequencer, Audio Spectrum Bars
  - **Physics & FX (5):** Kinetic Particle Burst, Damped Spring Pendulum, Telemetry KPI Odometer, Canvas Hyperspace Warp, 3D Glass Card Tilt
- **8 wariantów layoutu:** Editorial Grid, Bento Lab, Cinema Stack, Compact Matrix, Split Studio, Timeline Rail, Magazine Spread, Masonry Wall
- **8 motywów kolorystycznych:** Obsidian Pulse, Cobalt Studio, Paper Ink, Nordic Frost, Amber Terminal, Crimson Noir, Forest Synth, Ultra Violet
- **Cinematic Intro** z przyciskami Pomiń (`Esc`) i Odtwórz intro (oraz wsparciem `prefers-reduced-motion`)
- **Live ScrollTrigger Lab** na samej stronie (pasek postępu, paralaksa hero, przypięty tor poziomy `pin: true`)
- **Wyszukiwarka**, filtry kategorii z licznikami, **Play / Replay / Pauza / Speed slider**, **Copy Code** oraz **Modal podglądu na żywo** (`← / → / Esc`).

## Komendy

```bash
cd 01-WEBSITES/GSAP-LAB-2027
npm ci
npm run dev      # serwer deweloperski
npm run build    # buduje statyczny wynik do ../../gsap-lab-2027/
npm test         # uruchamia weryfikację wszystkich 45 efektów, linków, CSS i buildu
```
