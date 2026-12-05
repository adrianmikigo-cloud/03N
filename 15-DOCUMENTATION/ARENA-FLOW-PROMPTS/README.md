# Prompty do flow — Arena AI Agent Mode × GitHub × skille 03N

Zestaw gotowych promptów do wklejenia w **Arena.ai → Agent Mode**. Agent pracuje
bezpośrednio na tym repozytorium (`adrianmikigo-cloud/03N`), więc prompt = zadanie,
a nie opis zadania. Do każdego promptu dobrane są **realne skille z `.agents/skills/`**
(77 sztuk, źródła w `skills-lock.json`).

> **Flow** w tym repo ma dwa znaczenia — nie mieszaj ich w jednym prompcie:
> 1. **Arena flow** — sekwencja kroków agenta (plan → kod → test → commit → PR → deploy).
> 2. **Google Flow** — generator wideo (Veo) opisany niżej. Prompty Flow są już w repo,
>    np. `01-WEBSITES/NATAN-STUDIO-ANIME/content/series/season-01/episodes/episode-01/flow-prompts.md`
>    i builder envów w `01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/`.

## Zawartość

| Plik | Do czego |
| --- | --- |
| [`PROMPT-MASTER.md`](PROMPT-MASTER.md) | **Produkcyjny prompt etapowy** — 8 faz, skill per faza, gate'y kontrolne, konwencje Git (to jest „przykładowy prompt do flow”) |
| [`SKILL-ROUTER.md`](SKILL-ROUTER.md) | Mapa: zadanie → skill + komenda startowa (żeby agent nie zgadywał) |
| [`GOOGLE-FLOW-BRIEF.md`](GOOGLE-FLOW-BRIEF.md) | Prompt do flow wideo: od scenopisu do katalogu promptów + archiwum RAW |
| [`PROMPT-VARIANTS.md`](PROMPT-VARIANTS.md) | 5 krótkich promptów do wklejenia od razu (nowa strona, audyt, deploy, serial, migracja strony) |
| [`GUARDRAILS.md`](GUARDRAILS.md) | Zasady repo: prawda w `projects.js`, media poza Git, sekrety, Pages/Vercel |
| [`EXAMPLE-RUN.md`](EXAMPLE-RUN.md) | Zapis realnego przebiegu flow (env 21: JSON jako jedyne źródło) — wzór raportu i testów |

## Konwencje branchy obowiązujące w tych promptach

Arena przypina sesję do **jednego brancha**. Prompty poniżej zakładają więc:

- praca na branchu sesji, nigdy bezpośrednio na `main` (Pages i auto-index
  odpalają się tylko z `main` — patrz `.github/workflows/`);
- `git push origin <branch-sesji>` i PR do `main` na końcu flow;
- nie zmieniaj nazwy brancha sesji, nie pushuj innych branchy.

## Dwa sposoby użycia

**A. Prompt flow (agent sam przechodzi etapy)**

Wklej `PROMPT-MASTER.md` i podmień sekcję `ZADANIE`. Agent sam wybierze skille,
zrobi plan, napisze kod, przetestuje i zaproponuje commit.

**B. Prompt jednorazowy (jeden konkret)**

Wybierz gotowca z `PROMPT-VARIANTS.md` — każdy ma w sobie listę skilli,
kryteria akceptacji i warunki stopu.
