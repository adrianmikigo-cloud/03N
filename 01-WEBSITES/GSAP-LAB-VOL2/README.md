# GSAP LAB VOL. 2 — Plugins & Physics

Druga część laboratorium **GSAP 3.15** — **45 zupełnie nowych efektów** opartych na niewykorzystanych w VOL. 1 pluginach:
`Draggable`, `InertiaPlugin`, `Observer`, `Physics2DPlugin`, `PhysicsPropsPlugin`, `CustomEase`, `EasePack` (`RoughEase`, `SlowMo`, `ExpoScaleEase`) oraz `ScrollToPlugin`.

## Lokalizacja

- Kod źródłowy (Vite): `01-WEBSITES/GSAP-LAB-VOL2/`
- Gotowy build statyczny dla GitHub Pages: `gsap-lab-vol2/` (`base: './'`)
- Workflowy CI/CD: `.github/workflows/test-vol2.yml`, `.github/workflows/deploy-vol2.yml`

## Najważniejsze cechy

- **45 unikalnych animacji** (0 duplikatów wewnątrz VOL. 2 oraz **0 kolizji z VOL. 1** `GSAP-LAB-2027` — weryfikowane automatycznie w `npm test`).
- **8 nowych layoutów:** Blueprint Grid, Feature Hero, Wide Lab Deck, Micro Atlas, Lab Workbench, Conveyor Strip, Checker Editorial, Waterfall Masonry.
- **8 nowych motywów:** Graphite Cyan, Ivory Vermilion, Midnight Gold, Mint Blueprint, Slate Coral, Tokyo Neon, Sand Espresso, Carbon Lime.
- **Interaktywna piaskownica Draggable + Inertia** nad katalogiem z przyciskiem `Impulse Blast ⚡`.
- **Cinematic Intro V2** z kurtyną i przyciskami `Pomiń` (`Esc`) / `Intro` oraz obsługą `prefers-reduced-motion`.

## Komendy

```bash
cd 01-WEBSITES/GSAP-LAB-VOL2
npm ci
npm run dev      # serwer deweloperski
npm run build    # buduje ../../gsap-lab-vol2/
npm test         # testy wszystkich 45 efektów, zero kolizji z VOL. 1, CSS, linki i build
```
