# SKILL-ROUTER — które skille z `.agents/skills/` do jakiego zadania

Tabela mapuje **zadanie** na **skill** i **pierwszy krok**. Agent ma czytać
`SKILL.md` wskazanego skilla przed pracą, a nie po niej. Wszystkie 77 skilli
są w `.agents/skills/` (`.claude/skills/` to symlinki).

## Strony i UI

| Zadanie | Skille (kolejność) | Pierwszy krok |
| --- | --- | --- |
| Nowa strona / landing / portfolio | `strony-www` → `ui-ux-pro-max` → `web-quality` | `cat .agents/skills/strony-www/SKILL.md`; stack: czysty HTML+CSS+JS |
| Krytyka i poprawa istniejącego UI | `ui-ux-pro-max` (`scripts/search.py "<intencja>" --domain ux`) → `web-quality` | search po intencji + constraint, np. `"dashboard navigation" --domain ux` |
| Kierunek wizualny / design system | `ui-ux-pro-max` (`--design-system`) → `style-sampling` → `apple-design` | najpierw paleta+typografia, potem komponenty |
| Mikrointerakcje i dopracowanie ruchu | `emil-design-eng` → `animate` / `animate-expo` → `review-animations` | sprawdź, czy nie ma już podobnych wzorców w CSS |
| Scroll-driven strona | `gsap-scrolltrigger` (+ `animation-performance`) | ScrollTrigger z pin/scrub, fallback reduced-motion |
| Ikony / ilustracje / logo w SVG | `svg-animations` → (`algorithmic-art`, `canvas-design` jeśli generative) | animacja ścieżek/reveal zamiast ciężkich plików |
| Lottie / Rive / Three.js / Babylon / Framer Motion | `lottie-animations`, `rive-interactive`, `threejs-webgl`, `babylonjs-engine`, `motion-framer` | jeden renderer, mierz budżet FPS |
| Prototyp przed wdrożeniem | `prototype` → `pick-ui-library` → `learn-taste` | prototyp, nie finalny kod |

## Wideo i media

| Zadanie | Skille | Pierwszy krok |
| --- | --- | --- |
| Programowe wideo (MP4 z kodu) | `hyperframes` → `media-use` → `hyperframes-cli` | `hyperframes` trzyma render contract; HF renderuje HTML→wideo |
| Wideo w Remotion | `remotion-create` → `remotion-best-practices` → `remotion-render` | `remotion-create` zakłada projekt i kompozycję |
| Napisy / mapy / elementy / multimedia w Remotion | `remotion-captions`, `remotion-maps`, `remotion-elements`, `remotion-multimedia` | dobierz jeden podskill, nie włączaj wszystkich |
| Odtworzenie cudzego wideo 1:1 | `reverse-any-video` → `hyperframes` | analiza klatka po klatce vs oryginał |
| Prezentacja / deck / slajdy | `slideshow` (HyperFrames `present`) | slajdy + notatki mówcy, hotspoty |
| Muzyka/SFX/lektor/obrazy do wideo | `media-use` (+ `hf-cli`) | resolve → generate → mixing; licencje i credits |
| Subtitle/transkrypcja audio | `media-use` → `npx hyperframes transcribe` | plik audio w projekcie |
| Reverse-engineering filmu informacyjnego w znanym stylu | `style-sampling` | jedna referencja → jeden styl = jeden epizod |
| Zdjęcia/klipy z YouTube do analizy | `youtube-downloader` | tylko materiały, do których masz prawa |
| Grafika generatywna / ComfyUI / HF | `algorithmic-art`, `comfyui`, `hf-cli` | lokalny pipeline, nie chmura bez zgody |
| Animacje GIF do Slacka | `slack-gif-creator` | asset pod kanał, mały rozmiar |

## Research, QA i publikacja

| Zadanie | Skille | Pierwszy krok |
| --- | --- | --- |
| Research webowy, scraping, monitoring | `firecrawl` → `firecrawl-search` / `-scrape` / `-crawl` / `-map` / `-monitor` | jeden podskill pod jedno zadanie, nie cały pakiet |
| Trudne strony (anti-bot, dynamiczne) | `scrapling-official` / `firecrawl-interact` | interakcja dopiero po zawodzie `scrape` |
| Czytanie stron pod agenta (clean markdown) | `defuddle` / `firecrawl-parse` | najpierw parse lokalnych plików |
| Biblioteki/API/błędy | `firecrawl-developer-index` | dokumentacja, nie blog-posty |
| Pytania prawne/regulacyjne US | `firecrawl` → `gov` (jeśli dostępny) | źródła pierwotne |
| Testy E2E / screenshot / klik-kanie | `agent-browser` → `web-quality` | scenariusz: happy path + 2 brzegowe |
| Audyt przed publikacją | `web-quality` (format 🔴/🟡/🟢) | `node --check` + parser HTML + checklisty 1–7 |
| Deploy GitHub Pages / Vercel / domena | `web-deploy` | `gh api repos/<o>/<r>/pages`; Vercel: `npx vercel --prod` |
| Figma → kod | `figma` → `ui-ux-pro-max` | najpierw tokeny, nie pixel-perfect na ślepo |
| iOS/Swift | `write-swift`, `mobile-native`, `gestures` | poza tym statycznym repo — tylko na żądanie |

## Zasady łączenia skilli

1. **Maks. 3 skille na etap.** Więcej = agent gubi kontrakt.
2. **Jeden „właściciel” etapu** (np. build → `strony-www`, test → `web-quality`).
3. Skill to instrukcja, nie licencja: skopiowany `SKILL.md` nie instaluje CLI
   ani nie autoryzuje usług zewnętrznych (patrz `15-DOCUMENTATION/MEDIA-AND-SECURITY.md`).
4. Jeśli skill wymaga konta/klucza (HeyGen, Firecrawl) — najpierw pytaj,
   potem podaj komendę env; nigdy nie wklejaj kluczy do repo.

## Cytowanie skilli w prompcie

W prompcie wystarczy nazwa + plik, np.:

```text
Użyj .agents/skills/ui-ux-pro-max/SKILL.md (--design-system dla palety i typografii),
a na koniec .agents/skills/web-quality/SKILL.md do audytu. Nie używaj innych skilli bez pytania.
```

To odcina agenta od losowego wybierania narzędzi i zostawia ślad: w raporcie
końcowym ma napisać, który skill i który plik SKILL.md faktycznie czytał.
