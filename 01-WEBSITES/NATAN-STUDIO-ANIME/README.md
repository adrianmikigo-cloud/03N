# NATAN STUDIO ANIME

Filmowe portfolio HTML/CSS/Vanilla JS. Dane w JSON, bez backendu, CDN, płatnych API,
instalacji zależności ani etapu budowania do codziennego użycia.

## Start

Z katalogu głównego repozytorium:

```sh
python3 -m http.server 8080 --bind 0.0.0.0
```

Otwórz `/01-WEBSITES/NATAN-STUDIO-ANIME/`. Serwowanie samego folderu strony nie
udostępni filmów poza nim; zawsze serwuj root repo lub przygotowany katalog publikacji.

## Pliki

- `content/content.json`: cała zwykła treść, filmy, postacie, odcinki i etykiety UI.
- `content/design-config.json`: 8 kompozycji, 6 pełnych palet i wartości domyślne.
- `content/EDITING-GUIDE.txt`: instrukcja edycji po polsku z przykładami.
- `js/content-loader.js`: pobieranie JSON, bezpieczne adresy i awaryjny ekran.
- `js/main.js`: renderowanie wspólnej treści, Design Studio, pamięć i atmosfera.
- `js/gallery.js`: filtrowana galeria.
- `js/video-player.js`: jeden modal, natywne sterowanie, Escape i zwalnianie pliku.
- `css/style.css`: komponenty i 8 różnych kompozycji.
- `css/responsive.css`: układy desktop/tablet/mobile.
- `css/animations.css`: wejścia, reveal, cząsteczki i reduced-motion.
- `assets/ASSET-INVENTORY.md`: pochodzenie mediów i parametry.
- `tests/browser.cjs`: testy Chromium, w tym 48 kombinacji.
- `RAPORT.md`: raport dostawy i ograniczeń.

## Osiem układów

1. Cinematic Movie: pełnoekranowy plakat, nawigacja górna, duży wyróżniony film.
2. Anime Studio: dzielona okładka, postacie przed galerią, poziome wiersze produkcji.
3. Dark Neon: boczny stały rail desktop, obramowane ekrany i gęstsza siatka.
4. Manga Experience: skośny tytuł, komiksowe ramki, odchylone panele i grube kontury.
5. Video Showcase: centralna sala projekcyjna, filmy przed projektem, pozioma rolka.
6. Minimal Premium: nagłówek w normalnym przepływie, tekst nad panoramą, pojedyncza kolumna.
7. Immersive Story: numerowana nawigacja boczna, rozdziały pełnej wysokości, duże sceny.
8. Creative Grid: asymetryczna okładka, zróżnicowane rozmiary kart i przesunięcia.

Każdy układ korzysta z tego samego drzewa treści i jednego odtwarzacza; przełączanie
nie przeładowuje strony ani nie resetuje odtwarzacza. Na małych ekranach układy
adaptują geometrię, zachowując kolejność i charakter bez ściskania desktopu.
Palety aktualizują tło, tekst, akcenty, obramowania, przyciski i oba modale.
Zmiany są zapisywane w localStorage na urządzeniu, nie w GitHubie.

## Publikacja GitHub Pages

Zmodyfikowany istniejący workflow `.github/workflows/pages.yml` zachowuje dashboard
root. Skrypt `.github/scripts/stage-pages.py` dodaje publiczny katalog portfolio i
kopiuje WYŁĄCZNIE wskazane w JSON pliki MP4/WebM z `03-ANIMATION/NatanAnime001/`.
Zachowuje strukturę względnych ścieżek. Oryginały pozostają nietknięte, a filmy nie
są duplikowane w repo. Powielane są jedynie w artefakcie publikacji, co jest konieczne
przy statycznym hostingu. Inne katalogi produkcyjne i skille nie są publikowane.

1. Scal aktualną gałąź do `main` przez Pull Request.
2. Settings → Pages → Source: GitHub Actions (już wybrane w tym repo).
3. Poczekaj na zielony workflow Deploy NATAN STUDIO.
4. Adres docelowy po udanej publikacji:
   `https://adrianmikigo-cloud.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/`
5. Sprawdź filmy i dopiero wtedy wpisz rzeczywisty adres live w root `assets/js/projects.js`.

To przewidywany adres, nie deklaracja wykonanego wdrożenia. Pliki MP4 są ignorowane
przez ogólną regułę repo; nowe małe pliki zatwierdzaj jawnie (`git add -f`), a duże
hostuj zewnętrznie lub zgodnie z ustaloną polityką LFS. Zewnętrzny serwer musi
umożliwiać odtwarzanie w przeglądarce. Nie dodawaj prywatnych linków/tokenów.

## Sprawdzenie artefaktu i testy

```sh
python3 .github/scripts/stage-pages.py /tmp/natan-public
python3 -m http.server 8081 --bind 0.0.0.0 --directory /tmp/natan-public
npm install --prefix /tmp/anime-test playwright @sparticuz/chromium
NODE_PATH=/tmp/anime-test/node_modules BASE_URL=http://127.0.0.1:8081/01-WEBSITES/NATAN-STUDIO-ANIME/ node 01-WEBSITES/NATAN-STUDIO-ANIME/tests/browser.cjs
```

Chromium wymaga bibliotek systemowych (m.in. NSS/NSPR). Możesz użyć istniejącej
przeglądarki przez CHROMIUM_PATH zamiast pakietu @sparticuz/chromium. To zależności
wyłącznie testowe, nie zależności strony. Natywne fullscreen i dekodowanie MP4/WebM
zależą od obsługi kodeków w danej przeglądarce. Brak wsparcia zgłasza czytelny błąd.

## Braki i rzetelność

5 prawdziwych klipów 720p, nie gotowe odcinki. Brak potwierdzonego zwiastuna,
nazw odcinków, dat, oryginalnego logo i danych kontaktowych. Zwiastun jest opisany
jako w produkcji, odcinki mają jawny komunikat. Plansza episode-artwork-PLACEHOLDER.svg
jest podpisana jako zastępcza, nie imituje gotowego materiału. Jedyny dostępny arkusz
postaci jest pokazany w całości; zdolności i biografie nie zostały wymyślone.
Awaryjny ekran i startowy tekst istnieją w HTML/JS, aby działały bez JSON; cała
normalna treść strony pochodzi z content.json i design-config.json.
