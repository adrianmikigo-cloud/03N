# PROMPT-VARIANTS — 5 gotowych promptów do wklejenia

Każdy działa w Arena Agent Mode na tym repo. Każdy ma **cel, scope, skille,
kryteria akceptacji i warunki stopu**. Skracaj tylko szczegóły w `<...>`.

---

## 1. Nowa podstrona portfolio (np. „Flow Prompt Lab”)

```text
Pracujesz w repo adrianmikigo-cloud/03N, branch sesji.

ZADANIE: Zbuduj podstronę /01-WEBSITES/NATAN-STUDIO-ANIME/flow-lab/
— biblioteka promptów Google Flow z 21 środowisk (dane z
01-WEBSITES/NATAN-STUDIO-ANIME/content/ oraz 01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/).
Wymagania:
- jedno źródło danych JSON, brak duplikacji promptów w HTML
- karta: miniatura 16:9, nazwa ENV, opis PL/EN/DE, prompt EN, przycisk Kopiuj
- filtr po kategorii + search, stan pusty bez wyników, klawiatura (Tab, Enter)
- style spójne z istniejącym css strony anime; mobile-first, 375 px bez scrolla X
- zero nowych zależności (czysty HTML/CSS/JS)

SKILLE: .agents/skills/strony-www/SKILL.md (struktura),
.agents/skills/ui-ux-pro-max/SKILL.md (--domain ux + typography),
.agents/skills/web-quality/SKILL.md (audyt), .agents/skills/agent-browser/SKILL.md (screenshoty).

DONE: 21 kart działa, kopiowanie działa (clipboard API + fallback),
node --check czysty, brak błędów w konsoli, Lighthouse a11y bez 🔴,
screenshoty 375/768/1440 px w odpowiedzi.

STOP: gdy trzeba wymyślić opisy, których nie ma w repo — zapytaj, nie zmyślaj.
```

## 2. Audyt istniejącej strony (bez przebudowy)

```text
ZADANIE: Audyt 01-WEBSITES/NATAN-STUDIO-ANIME/ (tylko index.html + js/main.js + css).
SKILLE: .agents/skills/web-quality/SKILL.md (format 🔴/🟡/🟢),
.agents/skills/ui-ux-pro-max/SKILL.md (--domain ux), .agents/skills/agent-browser/SKILL.md.

Zakres: HTML/CSS/JS correctness, a11y (kontrast, focus, aria, klawiatura),
SEO/meta, wydajność (waga obrazów, lazy-loading, CLS), RWD 375/768/1440.
Napraw TYLKO 🔴 w scope; 🟡/🟢 opisz w tabeli z plik:linia.
Nie zmieniaj treści merytorycznej i nie dodawaj zależności.
Raport: max 30 wierszy, priorytet → co → gdzie → poprawka.
```

## 3. Deploy GitHub Pages / Vercel + weryfikacja

```text
ZADANIE: Sprawdź i dokończ publikację repo 03N na GitHub Pages oraz (opcjonalnie)
na Vercel. Najpierw stan faktyczny, potem minimum zmian.
SKILLE: .agents/skills/web-deploy/SKILL.md.

Kroki: gh api repos/adrianmikigo-cloud/03N/pages (404 = Pages wyłączone),
gh run list --workflow=pages.yml --limit 5, sprawdź czy workflow w ogóle
przechodzi i czy nowe pliki są w _site (paths w .github/workflows/pages.yml).
Vercel: statyczny import, framework "Other", build "" , output ".".
Weryfikacja: URL w incognito, twardy refresh, konsola bez 404, klik nav,
375 px, asset paths względne (działa pod /03N/).
DONE: podajesz realny URL (tylko jeśli odpowiada 200) i log workflow.
Nie zmieniaj BRANCH w assets/js/app.js bez mojej zgody.
```

## 4. Nowy odcinek serialu — komplet pakietu

```text
ZADANIE: Przygotuj odcinek <XX> (tytuł ma istnieć w season-overview.md).
Dostarcz: screenplay.md (5–6 min), scene-list.json (walidny JSON, te same pola co EP1),
flow-prompts.md (klipy 6–8 s wg GOOGLE-FLOW-BRIEF.md), aktualizację
series.json (episode: numer, title, runtime ~5:00, status "IN PRODUCTION").
SKILLE: style-sampling (styl EP1), reverse-any-video (jeśli odtwarzasz ujęcie),
media-use (plan montażu/lektorów), web-quality (jeśli dotykasz HTML).

Kanon: character-bible.md + continuity-guide.md + location-bible.md +
visual-style-guide.md. Nie zmieniaj EP1–EP5 bez uzasadnienia.
DONE: python3 -m json.tool na scene-list.json i series.json OK;
wszystkie sceny mają flowPrompt EN z negatywami; raport: liczba klipów,
sceny krytyczne, co idzie do postprodukcji.
```

## 5. Migracja / odchudzenie dużego repo (np. media poza Git)

```text
ZADANIE: Przygotuj plan i wykonaj bezpieczny krok 1 przeniesienia surowych mediów
poza Git (bez utraty historii i bez psucia media-index.json).
SKILLE: .agents/skills/web-quality/SKILL.md (weryfikacja stron po zmianie),
.agents/skills/media-use/SKILL.md (manifest i provenance),
.agents/skills/web-deploy/SKILL.md (co realnie idzie na Pages).

Krok 1 (bez usuwania): inwentarz — ile MB per folder, co jest w .gitignore,
co łamie limity GitHuba, które pliki są linkowane z HTML/JSON.
Krok 2 (tylko po OK): manifest external-storage (nazwa, sha256, licencja, owner)
+ zmiany w skryptach indeksujących, jeśli ścieżki się zmieniają.
STOP: każde realne usunięcie pliku z repo wymaga mojej pisemnej zgody w czacie.
DONE: raport MB przed/po + lista plików do decyzji + zero zerwanych linków
na stronach (sprawdź media-index.json i odwołania w JS).
```

---

## Jak łączyć warianty w jeden flow

Najczęstszy realny przebieg: **1 → 2 → 3** (zbuduj → zaudytuj → opublikuj).
Wklej je jako trzy kolejne wiadomości, a nie jeden mega-prompt: agent
po każdej fazie oddaje raport i commit, więc łatwiej cofnąć zły kierunek.

Przy pracy na branchu sesji (Arena): commit + `git push origin <branch>`,
PR do `main` przez `gh pr create`, a deploy Pages i auto-index odpalają się
dopiero po merge — workflow'y w `.github/workflows/` słuchają `main`.
