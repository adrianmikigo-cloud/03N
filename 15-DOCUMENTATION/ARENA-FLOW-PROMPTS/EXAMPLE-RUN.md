# Przykładowy przebieg flow — „21 Environments: jedno źródło danych”

Zapis realnego wykonania `PROMPT-MASTER.md` na tym repo (branch
`arena/de540e61-03n`). ZADANIE wypełnione przez użytkownika na podstawie
discovery: prompt'y 21 envów były zaszyte w HTML i rozjechały się ze źródłem.
To jest wzór raportu, którego flow ma wymagać po każdej fazie.

## #ZADANIE (wklejone do promptu)

```text
CEL: środowiska 21 envów — jedno źródło prawdy, zero duplikacji.
SCOPE: 01-WEBSITES/NATAN-STUDIO-ANIME/{environments.html,js/,content/},
       01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/**; poza scope: .agents/skills/**, media binarne.
DONE: 21/21 envów z promptem, opisy PL/EN/DE, lpa PL/EN/DE; brak hardcoded
      promptów w HTML; node --check czysty; fallback dla file://; commit + PR.
```

## Faza 0 — Discovery (dowód, nie opinia)

```text
21 folderów 01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_* (każdy: google_flow_prompt.txt,
description.txt, lighting_perspective_atmosphere.txt, main.png, preview.png)
21/21 main.png istnieje w assets/environments/
20/21 promptów w environments.html różniło się od google_flow_prompt.txt
      (differ: dopisane frazy, np. ENV_001 "...on the laptop screen",
       ENV_003 "kitchen window")
0 wywołań sieciowych na stronie — dane były wyłącznie w inline <script>
```

## Faza 1 — Plan (przyjęty bez stopu, zgodnie z wybraną opcją)

```text
1. scripts/build_environments.py — generator JSON ze źródłowych TXT (+ --check)
2. content/environments.json — jedno źródło: flow + tytuły/opisy PL/EN/DE + lpa
3. js/environments.js — fetch JSON, render, PL/EN/DE, search, kopiowanie, fallback
4. environments.html — usunięty inline <script>, dodany toolbar + a11y + CSS
5. testy: node --check, parser HTML, jsdom (render/lang/search/fallback), kontrast
6. commit + PR do main
```

## Faza 3 — Build (co powstało)

| Plik | Zmiana |
| --- | --- |
| `scripts/build_environments.py` | nowy generator: `--check` wykrywa dryf, PL z TXT wygrywa, EN/DE z JSON |
| `01-WEBSITES/NATAN-STUDIO-ANIME/content/environments.json` | 21 envów × 3 języki × (title, desc, lpa) + `flow` |
| `01-WEBSITES/NATAN-STUDIO-ANIME/js/environments.js` | render z JSON, search, PL/EN/DE + localStorage, clipboard + fallback, offline fallback |
| `01-WEBSITES/NATAN-STUDIO-ANIME/environments.html` | −~180 linii hardcoded danych, +toolbar/search/count, +a11y (aria-pressed, focus-visible, 44 px), +kontrast |

## Faza 4 — Test (wynik)

```text
node --check js/environments.js          OK
parser HTML (void-aware)                 unclosed: [] misordered: 0
build_environments.py --check            OK — 21 envs in sync
jsdom render                             21 kart, 21 promptów, 21 copy
jsdom prompt === JSON flow               true
jsdom PL→EN                              tytuły EN, lang="en", licznik EN
jsdom search "deszcz"                    ENV_016_RAINY_CITY
jsdom search "zzzz"                      empty state (PL/EN/DE)
jsdom fetch fail                         fallback 21 kart + widoczny notice
kontrast: copy-btn #fff/#5b5ce8          5.07 (było 4.47 — poprawione)
kontrast: placeholder #8b9ab1/#141824    6.20 (było 3.72 — poprawione)
HTTP 200: environments.html + content JSON + js
```

Raport wg `web-quality`:

| Priorytet | Co | Gdzie | Status |
| --- | --- | --- | --- |
| 🔴 | prompt w HTML ≠ źródło (20/21) | environments.html | naprawione (JSON) |
| 🔴 | brak jakiegokolwiek ładowania danych → nie da się aktualizować | environments.html | naprawione (fetch) |
| 🟡 | kontrast przycisku 4.47 (<4.5) | `--accent2` | naprawione `#5b5ce8` |
| 🟡 | brak pola search przy 21 kartach | toolbar | dodane |
| 🟢 | ENV_021 miesza EN/PL w plikach źródłowych | 01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments | ujednolicone na PL (2. commit); EN tylko w `PL:/EN:/DE:` description + prompt Flow |

## Faza 5–6 — Git i publikacja

```bash
git add scripts/build_environments.py \
  01-WEBSITES/NATAN-STUDIO-ANIME/{environments.html,js/environments.js,content/environments.json}
git commit -m "feat(anime-env): single source of truth for 21 Flow environment prompts"
git push origin arena/de540e61-03n
gh pr create --base main --head arena/de540e61-03n
```

Pages (`pages.yml`) publikuje `01-WEBSITES/NATAN-STUDIO-ANIME/**` — bez zmian
w workflow. Deploy i auto-index startują dopiero po merge do `main`, dlatego
w PR nie ma obiecanego URL-a (zgodnie z `GUARDRAILS.md`, punkt 6).

## Po merge — jak dodać ENV_022

```bash
mkdir 01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_022_NEW_PLACE
# google_flow_prompt.txt + description.txt (PL) + lighting_perspective_atmosphere.txt
python3 scripts/build_environments.py     # dopisze env, ostrzeże o braku EN/DE
# uzupełnij EN/DE desc + tytuły w content/environments.json
python3 scripts/build_environments.py --check   # musi być OK
```

## Czego ten przebieg nie zrobił (świadomie)

- nie ruszał `.agents/skills/**` ani `skills-lock.json`,
- nie zmieniał `01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/**/*.txt` (źródło zostaje źródłem),
- nie obiecywał URL-a Pages przed merge,
- nie dodawał zależności frontendu (jsdom użyty tylko lokalnie w testach).

## Follow-up: ujednolicenie ENV_021

```text
01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_021_NIGHT_LIVING_ROOM/
  description.txt                      # PL:/EN:/DE: (dozwolony wyjątek)
  lighting_perspective_atmosphere.txt  # PL: Oświetlenie:/Perspektywa:/Atmosfera:
  google_flow_prompt.txt               # EN (prompt Flow — zawsze EN)
mirror assets/environments/ENV_021…    # identyczny (zweryfikowane diff -q)
content/environments.json              # PL z TXT, EN/DE z tłumaczeń
scripts/build_environments.py          # BILINGUAL_ALLOWED = {ENV_021}; guard
                                       # looks_like_english() ostrzega, gdy
                                       # polski plik źródłowy zastąpi angielski
```

Test guardu (temp env): angielski `description.txt` i
`lighting_perspective_atmosphere.txt` → 2 ostrzeżenia; env PL → 0 ostrzeżeń;
`Lighting: ...` z ENV_021 sprzed zmiany → wykryte jako `looks_like_english=True`.
