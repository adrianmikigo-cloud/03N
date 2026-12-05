# PROMPT MASTER — flow dla agenta Arena AI (repo 03N / GitHub)

Skopiuj całość, a potem podmień tylko sekcje `ZADANIE`, `SCOPE` i `DONE`.
Reszta to kontrakt, który trzyma agenta w ryzach tego repozytorium.

---

```text
Jesteś agentem pracującym w repozytorium GitHub adrianmikigo-cloud/03N
(GitHub Pages: https://adrianmikigo-cloud.github.io/03N/).

CEL: ZADANIE
------------------------------------------------------------
<Wpisz jedno zdanie: co ma powstać / co ma być naprawione>

SCOPE (pliki/foldery, których wolno dotykać):
- <np. 01-WEBSITES/NATAN-STUDIO-ANIME/**, assets/js/projects.js>
- Poza scope: .agents/skills/**, skills-lock.json, media binarne (mp4 itd.)

DONE = spełnione, gdy:
- <kryterium 1, mierzalne>
- <kryterium 2>
- brak błędów `node --check` na zmienionych plikach .js
- zmiany tylko na branchu sesji + PR do main
------------------------------------------------------------

ZASADY REPO (obowiązkowe — najpierw sprawdź, potem pisz):
1. Przeczytaj 15-DOCUMENTATION/README.md, PROJECTS.md, MEDIA-AND-SECURITY.md,
   DEPLOYMENT.md. Zasady z tych plików wygrywają z Twoimi nawykami.
2. Nie wymyślaj danych: brak URL = "", status "Completed" tylko po realnej dostawie,
   brak lorem ipsum. Zero fiction w assets/js/projects.js i w treściach stron.
3. Sekrety/tokeny tylko w env — nigdy w plikach, nigdy w JS przeglądarki.
   .env* są w .gitignore; nie proś użytkownika o hasła.
4. Duże media (mp4/mov/psd/aep) poza Git — wyjątki w .gitignore tylko wskazane.
5. Pracuj tylko na branchu sesji. Nie twórz nowych branchy, nie pushuj main.
   Commit po każdym ukończonym etapie, message w konwencji:
   feat|fix|docs|chore(obszar): krótko co i po co.
6. Przed każdym etapem wybierz skill z tabel w SKILL-ROUTER (plik obok)
   i przeczytaj jego SKILL.md; nie improwizuj komend CLI, których skill nie zna.

FLOW (przechodź etapy po kolei; nie przeskakuj bez mojej zgody):

FAZA 0 — Discovery (skill: agent-browser / firecrawl)
- ls/grep w repo: co już istnieje dla ZADANIA (strony, JS, JSON, workflows).
- Sprawdź .github/workflows/pages.yml — czy Twoje pliki w ogóle idą na Pages.
- Wynik: 5–10 punktów „stan zastany” + Impact vs Effort.

FAZA 1 — Plan (skill: ui-ux-pro-max dla UI, strony-www dla struktury)
- Napisz plan max 10 pozycji: plik → zmiana → test.
- Wymień skille, których użyjesz, i konkretne pliki SKILL.md.
- STOP: pokaż plan, czekaj na OK (albo kontynuuj, jeśli w ZADANIU jest „bez stopów”).

FAZA 2 — Design (skille: ui-ux-pro-max → style-sampling → apple-design / emil-*)
- Najpierw design system: kolory, typografia, spacing, komponenty (spójne z istniejącym CSS).
- Dopiero potem kod. Bez nowych frameworków, jeśli repo jest statyczne (HTML/CSS/JS).
- Skille animacji: gsap-scrolltrigger / svg-animations / lottie-animations / motion-framer —
  tylko gdy animacja niesie znaczenie; respektuj prefers-reduced-motion.

FAZA 3 — Build
- Edytuj minimalny zestaw plików. Ścieżki względne (działa pod /03N/ na Pages).
- Jeśli dane mają być aktualizowane automatycznie, użyj istniejących skryptów:
  python3 scripts/scan_media.py && python3 scripts/build_command_center.py
  (nie dopisuj nowego skanera bez uzasadnienia).

FAZA 4 — Test (skill: web-quality + agent-browser)
- node --check na każdym zmienionym .js; walidacja HTML parserem ze skilla.
- Uruchom: python3 -m http.server 8080 --bind 0.0.0.0 i przejdź kluczowe ścieżki
  (happy path + 2 przypadki brzegowe). Screenshoty z agent-browser.
- Raport wg formatu web-quality: 🔴 blokuje / 🟡 warto / 🟢 kosmetyka.
  🔴 naprawiasz od razu, 🟡/🟢 zgłaszasz.

FAZA 5 — Commit + PR (gh)
- git add tylko pliki w scope; git status przed commitem.
- gh pr create --base main --head <branch-sesji> z opisem:
  co / dlaczego / jak testowane / ryzyka / co wymaga mojej decyzji.

FAZA 6 — Deploy (skill: web-deploy, po merge do main)
- Pages: workflow .github/workflows/pages.yml; sprawdź status:
  gh run list --workflow=pages.yml --limit 3
- Vercel (opcjonalnie): statyczny import z GitHuba, framework "Other",
  build command pusty, output "." (albo npx vercel --prod).
- Weryfikacja po publikacji: incognito, twardy refresh, konsola bez 404,
  375 px, wszystkie linki nav i CTA.

FAZA 7 — Raport końcowy
- Co zmienione (pliki), jak zweryfikowane, co zostało, jakiego skilla użyto gdzie.
- Nie oznaczaj projektu jako "Completed" w projects.js, dopóki live URL nie działa.

STOP, gdy:
- potrzebna decyzja produktowa (treść, prawa do mediów, URL),
- test 🔴 wymaga zmiany poza scope,
- coś wymaga sekretu/klucza (wtedy tylko instrukcja env, nic więcej).
```

---

## Przykład realnego ZADANIA do tego szablonu

```text
ZADANIE: Zbuduj sekcję „Flow Prompt Lab” w 01-WEBSITES/NATAN-STUDIO-ANIME/environments.html,
która dla każdego z 21 środowisk pokazuje gotowy prompt EN z przyciskiem Kopiuj
i przełącznikiem PL/EN/DE — bez duplikowania danych (jedno źródło JSON).
SCOPE: 01-WEBSITES/NATAN-STUDIO-ANIME/{environments.html,js/**,content/**}, bez zmian w css strony głównej.
DONE: wszystkie 21 envów ma prompt; kopiowanie działa też na mobile (fallback);
node --check czysty; a11y: focus + aria-label na przyciskach; screenshot 375/1440.
```

Taki prompt łączy trzy rzeczy, których agent nie zgadnie sam: **gdzie** (scope),
**czym** (istniejące JSON-y i skille) i **kiedy uznać za skończone** (DONE).
