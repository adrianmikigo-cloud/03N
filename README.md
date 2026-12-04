# 03N

Skille (Agent Skills / `SKILL.md`) skopiowane z repozytorium
[`adrianmikigo-cloud/02Bielon`](https://github.com/adrianmikigo-cloud/02Bielon)
(branch `main`, stan na 2026-12-04). Kopia jest wierna źródłu — te same
pliki, te same symlinki, ten sam `skills-lock.json`.

## Struktura

```text
.
├── .agents/skills/          # kanoniczna lokalizacja — 77 skilli, 978 plików (~16 MB)
│   └── <skill>/SKILL.md     # każdy skill ma własny SKILL.md (+ scripts/, references/, assets/)
├── skills/                  # 54 symlinki -> ../.agents/skills/* + 3 skille lokalne + README.md
│   ├── strony-www/          # kopia (identyczna z .agents/skills/strony-www)
│   ├── web-deploy/          # kopia (identyczna z .agents/skills/web-deploy)
│   ├── web-quality/         # kopia (identyczna z .agents/skills/web-quality)
│   └── README.md            # opis pakietu Kowalski Skills (pochodzi z repo 01)
├── .claude/skills/          # 77 symlinków -> ../../.agents/skills/*
└── skills-lock.json         # 77 wpisów: źródło (repo upstream), commit i hash każdego skilla
```

Uwagi:

- `.agents/skills/` to jedyne miejsce z prawdziwymi plikami. `skills/` i
  `.claude/skills/` zawierają wyłącznie symlinki (poza trzema lokalnymi
  skillami w `skills/`, których treść jest identyczna z wersjami
  w `.agents/skills/`).
- W `skills/` znajduje się 57 z 77 skilli (54 symlinki + 3 lokalne).
  Pozostałe 20 (`animate`, `animate-expo`, `animation-performance`,
  `animation-vocabulary`, `apple-design`, `ask-emil`, `ask-sonner`,
  `break-ui`, `choreograph`, `emil-design-eng`,
  `find-animation-opportunities`, `gestures`, `improve-animations`,
  `learn-taste`, `mobile-native`, `pick-ui-library`, `prototype`,
  `remove-animations`, `review-animations`, `write-swift`) są dostępne
  w `.agents/skills/` i `.claude/skills/` — tak samo jak w 02Bielon.
- Wszystkie 131 symlinków zostało zweryfikowanych po skopiowaniu
  (0 uszkodzonych).

## Skille (77)

| Skill | Źródło upstream (`skills-lock.json`) |
| --- | --- |
| `agent-browser` | `vercel-labs/agent-browser` |
| `algorithmic-art` | `anthropics/skills` |
| `animate` | `emilkowalski/skills` |
| `animate-expo` | `emilkowalski/skills` |
| `animation-performance` | `emilkowalski/skills` |
| `animation-vocabulary` | `emilkowalski/skills` |
| `apple-design` | `emilkowalski/skills` |
| `ask-emil` | `emilkowalski/skills` |
| `ask-sonner` | `emilkowalski/skills` |
| `babylonjs-engine` | `freshtechbro/claudedesignskills` |
| `break-ui` | `emilkowalski/skills` |
| `canvas-design` | `anthropics/skills` |
| `choreograph` | `emilkowalski/skills` |
| `comfyui` | `NousResearch/hermes-agent` |
| `defuddle` | `obsidianmd/obsidian-skills` |
| `emil-design-eng` | `emilkowalski/skills` |
| `figma` | `heygen-com/hyperframes` |
| `find-animation-opportunities` | `emilkowalski/skills` |
| `firecrawl` | `firecrawl/cli` |
| `firecrawl-agent` | `firecrawl/cli` |
| `firecrawl-alexandria` | `firecrawl/cli` |
| `firecrawl-crawl` | `firecrawl/cli` |
| `firecrawl-developer-index` | `firecrawl/cli` |
| `firecrawl-download` | `firecrawl/cli` |
| `firecrawl-interact` | `firecrawl/cli` |
| `firecrawl-map` | `firecrawl/cli` |
| `firecrawl-monitor` | `firecrawl/cli` |
| `firecrawl-parse` | `firecrawl/cli` |
| `firecrawl-research-index` | `firecrawl/cli` |
| `firecrawl-scrape` | `firecrawl/cli` |
| `firecrawl-search` | `firecrawl/cli` |
| `gestures` | `emilkowalski/skills` |
| `gsap-scrolltrigger` | `freshtechbro/claudedesignskills` |
| `hf-cli` | `huggingface/skills` |
| `hyperframes` | `heygen-com/hyperframes` |
| `hyperframes-cli` | `heygen-com/hyperframes` |
| `hyperframes-registry` | `heygen-com/hyperframes` |
| `improve-animations` | `emilkowalski/skills` |
| `learn-taste` | `emilkowalski/skills` |
| `lottie-animations` | `freshtechbro/claudedesignskills` |
| `media-use` | `heygen-com/hyperframes` |
| `mobile-native` | `emilkowalski/skills` |
| `motion-framer` | `freshtechbro/claudedesignskills` |
| `pick-ui-library` | `emilkowalski/skills` |
| `prototype` | `emilkowalski/skills` |
| `react-three-fiber` | `freshtechbro/claudedesignskills` |
| `remotion-best-practices` | `remotion-dev/skills` |
| `remotion-captions` | `remotion-dev/skills` |
| `remotion-create` | `remotion-dev/skills` |
| `remotion-docs` | `remotion-dev/skills` |
| `remotion-elements` | `remotion-dev/skills` |
| `remotion-interactivity` | `remotion-dev/skills` |
| `remotion-license` | `remotion-dev/skills` |
| `remotion-maps` | `remotion-dev/skills` |
| `remotion-markup` | `remotion-dev/skills` |
| `remotion-multimedia` | `remotion-dev/skills` |
| `remotion-render` | `remotion-dev/skills` |
| `remotion-saas` | `remotion-dev/skills` |
| `remotion-studio` | `remotion-dev/skills` |
| `remotion-to-hyperframes` | `heygen-com/hyperframes` |
| `remotion-upgrade` | `remotion-dev/skills` |
| `remove-animations` | `emilkowalski/skills` |
| `reverse-any-video` | `heygen-com/hyperframes` |
| `review-animations` | `emilkowalski/skills` |
| `rive-interactive` | `freshtechbro/claudedesignskills` |
| `scrapling-official` | `D4Vinci/Scrapling` |
| `slack-gif-creator` | `anthropics/skills` |
| `slideshow` | `heygen-com/hyperframes` |
| `strony-www` | `adrianmikigo-cloud/01` |
| `style-sampling` | `heygen-com/hyperframes` |
| `svg-animations` | `supermemoryai/skills` |
| `threejs-webgl` | `freshtechbro/claudedesignskills` |
| `ui-ux-pro-max` | `nextlevelbuilder/ui-ux-pro-max-skill` |
| `web-deploy` | `adrianmikigo-cloud/01` |
| `web-quality` | `adrianmikigo-cloud/01` |
| `write-swift` | `emilkowalski/skills` |
| `youtube-downloader` | `daymade/claude-code-skills` |

## Użycie

Skille są gotowe do użycia przez agentów obsługujących format
[Agent Skills](https://agentskills.io/specification) (Claude Code, Cursor,
Codex itd.) — wystarczy, że agent odczyta `SKILL.md` z `.agents/skills/`
lub `.claude/skills/`.

Instalacja z GitHuba przez [`npx skills`](https://skills.sh)
(obejmuje skille widoczne w `skills/`):

```bash
npx skills add adrianmikigo-cloud/03N
npx skills list
```
