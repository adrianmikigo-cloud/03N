# GUARDRAILS — co agentowi wolno, a czego nie

Prawa pochodzą z `15-DOCUMENTATION/` (README, PROJECTS.md, MEDIA-AND-SECURITY.md,
DEPLOYMENT.md) i z `.gitignore`. Prompt bez tych zasad produkuje ładne strony
z fałszywymi danymi — a to w tym repo jest błędem krytycznym.

## Twarde zasady

| # | Zasada | Dlaczego | Jak egzekwować w prompcie |
| --- | --- | --- | --- |
| 1 | **Zero fiction w danych** | `projects.js` napędza dashboard; fałszywy „Completed” psuje cały system | „brak URL = \"\", status Completed tylko po 200 na live URL” |
| 2 | **Pracujesz tylko na branchu sesji** | Arena przypina sesję do brancha; Pages i auto-index reagują na `main` | „nie twórz branchy, nie pushuj main; PR przez gh” |
| 3 | **Sekrety tylko w env** | `.env*`, `*.key`, `credentials.json` są ignorowane | „nigdy nie wklejaj kluczy; podaj nazwę zmiennej i plik env” |
| 4 | **Duże media poza Git** | .gitignore wycina mp4/psd/aep; wyjątki tylko dla ścieżek produkcyjnych | „nowe pliki >5 MB: manifest + external storage, nie commit” |
| 5 | **Skille to instrukcje, nie usługi** | Skopiowany SKILL.md nie instaluje CLI ani nie autoryzuje HeyGen/Firecrawl | „skill wymaga konta → pytaj przed użyciem” |
| 6 | **Tylko `main` publikuje** | `pages.yml` i `update-media-gallery.yml` mają trigger `branches: [main]` | „deploy dopiero po merge; przed merge nie obiecuj URL-a” |
| 7 | **Względne ścieżki** | GitHub Pages serwuje pod `/03N/` | „żadnych `/css/style.css` ani `localhost` w kodzie przeglądarki” |
| 8 | **Nie ruszaj skilli** | `.agents/skills/**` i `skills-lock.json` to kopie upstream (77 skilli, hash w lockfile) | „scope wyklucza .agents/**” |

## Czego agent nie może obiecać

- **Live URL** bez sprawdzenia odpowiedzi 200 (Pages potrafi mieć deploy „success”
  przy wyłączonym Pages lub brakującym pliku w `_site`).
- **Wygenerowania wideo** — Arena nie ma Veo; Google Flow to ręczne UI Google.
- **Spójności twarzy w klipie** — to ocena człowieka; agent sprawdzi tylko metadane.
- **Automatycznej aktualizacji dashboardu** — indeksy (`data/*.json`,
  `media-index.json`) budują skrypty `scripts/scan_media.py` i
  `scripts/build_command_center.py`, uruchamiane workflow'em po pushu do `main`.

## Minimalny „Definition of Done” dla każdej zmiany

```text
[ ] tylko pliki w scope; git status czysty po commicie
[ ] node --check na zmienionych .js; json.tool na zmienionych .json
[ ] brak nowych zależności / CDN bez zgody
[ ] ścieżki względne; test pod /03N/ (python3 -m http.server 8080 --bind 0.0.0.0)
[ ] a11y: focus, kontrast, aria; 375 px bez poziomego scrolla
[ ] raport: co, gdzie, jak testowane, które skille czytane, co do decyzji
[ ] brak sekretów i mediów binarnych w diffie
```

## Szybka checklista przed PR

```bash
git status --short
node --check <zmienione>.js
python3 -m json.tool <zmieniony>.json > /dev/null
gh pr create --base main --head arena/de540e61-03n
```

Jeśli agent nie potrafi wypełnić checklisty, w prompcie ma **zatrzymać się
i zapytać** — nie „dokończyć na wyczucie”.
